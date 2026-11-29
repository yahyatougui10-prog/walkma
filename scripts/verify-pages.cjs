const { chromium } = require("playwright-core");

const pages = [
  "/",
  "/explore",
  "/explore?city=fes",
  "/explore?city=chefchaouen",
  "/routes/marrakech-medina-classics",
  "/routes/fes-el-bali-timeless",
  "/routes/chefchaouen-blue-pearl",
  "/cities/marrakech",
  "/cities/casablanca",
  "/cities/essaouira",
  "/cities/does-not-exist",
  "/profile",
  "/auth",
  "/routes/does-not-exist",
];

(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  let failures = 0;

  for (const path of pages) {
    const page = await browser.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err)));
    page.on("requestfailed", (req) => {
      const url = req.url();
      if (!url.startsWith("http://localhost:3100/_next")) {
        failedRequests.push(`${url} :: ${req.failure()?.errorText}`);
      }
    });

    try {
      const response = await page.goto(
        `http://localhost:3100${path}`,
        // The looping background video keeps a range request open, so
        // `networkidle` never settles. DOMContentLoaded is the reliable
        // signal for these server-rendered pages.
        { waitUntil: "domcontentloaded", timeout: 30000 },
      );
      const status = response.status();
      const title = await page.title();
      const bodyText = (await page.textContent("body")) || "";
      const expectNotFound = path.includes("does-not-exist");
      const ok =
        (expectNotFound
          ? status === 404 || bodyText.includes("404")
          : status < 400) && pageErrors.length === 0;
      if (!ok) failures++;
      console.log(
        `${ok ? "OK " : "FAIL"} ${status} ${path} :: ${title.slice(0, 60)}`,
      );
      if (consoleErrors.length)
        console.log("   console errors:", consoleErrors.slice(0, 4));
      if (pageErrors.length) console.log("   page errors:", pageErrors.slice(0, 4));
      if (failedRequests.length)
        console.log("   failed requests:", failedRequests.slice(0, 5));
      if (path === "/") {
        console.log(
          "   hero tagline present:",
          bodyText.includes("Discover Morocco, one step at a time"),
        );
      }
      if (path.startsWith("/explore")) {
        const cards = await page.locator('[data-slot="button"]').count();
        console.log(`   buttons rendered: ${cards > 0}`);
      }
      if (path.startsWith("/cities/")) {
        const images = await page.locator("img").count();
        console.log(`   gallery images: ${images}`);
      }
      if (path.startsWith("/routes/") && !path.includes("does-not-exist")) {
        const markers = await page.locator(".walkma-marker").count();
        const canvasReady = await page.locator(".maplibregl-canvas").count();
        console.log(
          `   map markers: ${markers}, map canvas: ${canvasReady}`,
        );
      }
    } catch (err) {
      failures++;
      console.log(`FAIL ${path} :: ${String(err).slice(0, 120)}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log(failures === 0 ? "ALL PAGES PASSED" : `${failures} PAGES FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})();
