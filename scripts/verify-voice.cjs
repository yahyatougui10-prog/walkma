const { chromium } = require("playwright-core");

const BASE = process.env.BASE_URL || "http://localhost:3100";
let failures = 0;

function check(name, ok, detail = "") {
  const mark = ok ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function checkApi() {
  const empty = await fetch(`${BASE}/api/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  check("assistant rejects an empty question", empty.status === 400, `status ${empty.status}`);

  const question = await fetch(`${BASE}/api/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Which WalkMa city is known for blue streets?",
      language: "en",
    }),
  });
  const payload = await question.json().catch(() => ({}));
  if (question.status === 503 && payload.code === "AI_NOT_CONFIGURED") {
    check(
      "assistant reports missing AI configuration instead of faking an answer",
      true,
      `status ${question.status}`,
    );
  } else {
    check(
      "assistant returns a real AI answer when configured",
      question.status === 200 && typeof payload.answer === "string" && payload.answer.length > 0,
      `status ${question.status}`,
    );
  }

  const offTopic = await fetch(`${BASE}/api/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Write Python code to sort a list.",
      language: "en",
    }),
  });
  const offTopicPayload = await offTopic.json().catch(() => ({}));
  check(
    "assistant refuses off-topic questions before calling the provider",
    offTopic.status === 200 &&
      offTopicPayload.scope === "morocco-only" &&
      /Morocco/i.test(offTopicPayload.answer ?? ""),
    `status ${offTopic.status}`,
  );

  const noAudio = await fetch(`${BASE}/api/transcribe`, {
    method: "POST",
    body: new FormData(),
  });
  check("transcription rejects a request without audio", noAudio.status === 400, `status ${noAudio.status}`);
}

async function checkBrowser() {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: [
      "--no-sandbox",
      "--disable-gpu",
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
    ],
  });
  const context = await browser.newContext({ permissions: ["microphone"] });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  try {
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    const launcher = page.getByRole("button", { name: /Ask WalkMa/i }).first();
    check("voice launcher is present", (await launcher.count()) > 0);
    if (await launcher.count()) await launcher.click();

    const mic = page.getByRole("button", { name: /Tap to speak/i }).first();
    check("voice panel exposes a microphone control", (await mic.count()) > 0);
    if (await mic.count()) {
      await mic.click();
      await page.waitForTimeout(2000);
      const stop = page.getByRole("button", { name: /Stop listening/i }).first();
      const advanced =
        (await stop.count()) > 0 ||
        (await page.getByText(/Listening|Transcribing|Thinking|Try again/i).count()) > 0;
      check("microphone flow leaves the idle state", advanced);
      if (await stop.count()) await stop.click();
    }

    check("no uncaught browser errors during voice flow", pageErrors.length === 0, pageErrors.join(" | "));
  } finally {
    await browser.close();
  }
}

(async () => {
  await checkApi();
  await checkBrowser();
  console.log(failures === 0 ? "\nVoice verification passed." : `\n${failures} voice check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
