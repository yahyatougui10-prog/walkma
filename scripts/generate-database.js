#!/usr/bin/env node
/**
 * Generates /data/morocco-cities.json — a gallery database of real, freely
 * licensed photographs of Morocco's 8 major cities, sourced live from
 * Wikimedia Commons.
 *
 * For each city the script pulls candidates from curated landmark categories
 * (max 2 photos per landmark so the gallery stays diverse), then fills the
 * remainder from the city's general category and a geo search of files
 * actually tagged in that city.
 *
 * Every selected photo is verified with a HEAD request (original + thumbnail)
 * before it is written to the database. Authors, licenses and file pages are
 * read from the file's extmetadata on Commons — nothing is invented.
 *
 * Usage:  node scripts/generate-database.js
 * Re-run any time to refresh the gallery with newly uploaded photos.
 */

const fs = require("node:fs");
const path = require("node:path");

const API = "https://commons.wikimedia.org/w/api.php";
const THUMB_WIDTH = 1200;
const PER_CITY = 10;
const MAX_PER_LANDMARK = 2;
const OUT_FILE = path.join(__dirname, "..", "data", "morocco-cities.json");

const CITIES = [
  {
    id: "casablanca",
    name: "Casablanca",
    nameAr: "الدار البيضاء",
    description: "White city, Atlantic soul",
    landmarks: [
      "Category:Hassan II Mosque",
      "Category:Quartier Habous",
      "Category:Place Mohammed V, Casablanca",
      "Category:Medina of Casablanca",
    ],
    general: "Category:Casablanca",
    lat: 33.5731,
    lon: -7.5898,
  },
  {
    id: "chefchaouen",
    name: "Chefchaouen",
    nameAr: "شفشاون",
    description: "The blue pearl of the Rif",
    landmarks: ["Category:Kasbah of Chefchaouen"],
    general: "Category:Chefchaouen",
    lat: 35.1688,
    lon: -5.2696,
  },
  {
    id: "fes",
    name: "Fes",
    nameAr: "فاس",
    description: "The world's oldest living medina",
    landmarks: [
      "Category:Chouara Tannery",
      "Category:Bab Bou Jeloud",
      "Category:Al-Qarawiyyin",
      "Category:Bou Inania Madrasa, Fes",
      "Category:Fes el Bali",
    ],
    general: "Category:Fes",
    lat: 34.0595,
    lon: -4.9752,
  },
  {
    id: "marrakech",
    name: "Marrakech",
    nameAr: "مراكش",
    description: "The Red City of a thousand souks",
    landmarks: [
      "Category:Jamaa El Fna",
      "Category:Koutoubia Mosque",
      "Category:Bahia Palace",
      "Category:Ben Youssef Madrasa",
      "Category:Majorelle Garden",
      "Category:Saadian Tombs",
    ],
    general: "Category:Medina of Marrakech",
    lat: 31.6258,
    lon: -7.9891,
  },
  {
    id: "agadir",
    name: "Agadir",
    nameAr: "أكادير",
    description: "Bay of sun, reborn from the earth",
    landmarks: ["Category:Marina of Agadir", "Category:Beach of Agadir"],
    general: "Category:Agadir",
    lat: 30.418,
    lon: -9.598,
  },
  {
    id: "tangier",
    name: "Tangier",
    nameAr: "طنجة",
    description: "Where the Mediterranean greets the Atlantic",
    landmarks: [
      "Category:Café Hafa",
      "Category:Grand Socco",
      "Category:Petit Socco",
      "Category:Kasbah of Tangier",
    ],
    general: "Category:Tangier",
    lat: 35.7796,
    lon: -5.8038,
  },
  {
    id: "essaouira",
    name: "Essaouira",
    nameAr: "الصويرة",
    description: "Windy city of blue boats and gnawa",
    landmarks: ["Category:Port of Essaouira", "Category:Medina of Essaouira"],
    general: "Category:Essaouira",
    lat: 31.5085,
    lon: -9.7679,
  },
  {
    id: "rabat",
    name: "Rabat",
    nameAr: "الرباط",
    description: "Capital of light and gardens",
    landmarks: [
      "Category:Kasbah of the Udayas",
      "Category:Hassan Tower",
      "Category:Chellah",
      "Category:Mausoleum of Mohammed V",
      "Category:Medina of Rabat",
    ],
    general: "Category:Rabat",
    lat: 34.0209,
    lon: -6.8498,
  },
];

const stripHtml = (value) =>
  String(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const decodeTitle = (title) => title.replace(/^File:/, "").replace(/_/g, " ");

const isUnsuitable = (title) =>
  /map|plan\b|logo|coat of arms|blason|seal\b|flag of|diagram|chart|locator|cemetery|grave|tombstone|colombarium|military cemetery/i.test(
    title,
  );

const isAcceptable = (candidate) => {
  const info = candidate.info;
  if (info.mime !== "image/jpeg") return false;
  if (decodeTitle(candidate.title).length > 120) return false;
  if (isUnsuitable(candidate.title)) return false;
  if (info.width < 1200 || info.height < 800) return false;
  if (info.width <= info.height) return false;
  return true;
};

const subjectKey = (title) =>
  decodeTitle(title)
    .toLowerCase()
    .replace(/\d+/g, " ")
    .replace(/[^a-zà-ÿ ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join(" ");

const apiGet = async (params) => {
  const url = new URL(API);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, {
    headers: { "User-Agent": "WalkMa/1.0 (https://walkma.example; gallery@walkma.example)" },
  });
  if (!response.ok) {
    throw new Error(`Commons API ${response.status} for ${url.search}`);
  }
  return response.json();
};

const fetchCategoryFiles = async (category, limit = 80) => {
  const data = await apiGet({
    action: "query",
    format: "json",
    generator: "categorymembers",
    gcmtitle: category,
    gcmlimit: limit,
    gcmtype: "file",
    gcmnamespace: 6,
    prop: "imageinfo",
    iiprop: "url|mime|size|extmetadata",
    iiurlwidth: THUMB_WIDTH,
    iiextmetadatafilter:
      "ImageDescription|Artist|Credit|LicenseShortName|LicenseUrl|Attribution",
  });
  const pages = data?.query?.pages ?? {};
  return Object.values(pages)
    .filter((page) => page.imageinfo?.[0])
    .map((page) => ({
      pageid: page.pageid,
      title: page.title,
      info: page.imageinfo[0],
    }));
};

const fetchGeoFiles = async (city, limit = 150) => {
  const data = await apiGet({
    action: "query",
    format: "json",
    generator: "geosearch",
    ggscoord: `${city.lat}|${city.lon}`,
    ggsradius: 10000,
    ggslimit: limit,
    ggsnamespace: 6,
    prop: "imageinfo",
    iiprop: "url|mime|size|extmetadata",
    iiurlwidth: THUMB_WIDTH,
    iiextmetadatafilter:
      "ImageDescription|Artist|Credit|LicenseShortName|LicenseUrl|Attribution",
  });
  const pages = data?.query?.pages ?? {};
  return Object.values(pages)
    .filter((page) => page.imageinfo?.[0])
    .map((page) => ({
      pageid: page.pageid,
      title: page.title,
      info: page.imageinfo[0],
    }));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const verifyUrl = async (url, attempt = 0) => {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": "WalkMa/1.0 (https://walkma.example; gallery@walkma.example)" },
      redirect: "follow",
    });
    if (response.status === 429 && attempt < 4) {
      await sleep(1200 * (attempt + 1));
      return verifyUrl(url, attempt + 1);
    }
    return response.ok;
  } catch {
    return false;
  }
};

const toPhoto = (candidate, index, cityId, landmark) => {
  const { info, pageid, title } = candidate;
  const meta = info.extmetadata ?? {};
  const artist =
    stripHtml(meta.Artist?.value) ||
    stripHtml(meta.Credit?.value) ||
    stripHtml(meta.Attribution?.value) ||
    "Unknown author";
  const license = stripHtml(meta.LicenseShortName?.value) || "See file page";
  const licenseUrl =
    stripHtml(meta.LicenseUrl?.value) ||
    (license.toLowerCase().includes("public domain")
      ? "https://commons.wikimedia.org/wiki/Commons:Public_domain"
      : "");
  const description =
    stripHtml(meta.ImageDescription?.value) ||
    `${decodeTitle(title)} — ${cityId}, Morocco.`;
  const cleanUrl = (value) => String(value ?? "").split("?")[0];

  return {
    id: `${cityId}-${String(index + 1).padStart(3, "0")}`,
    pageid,
    title: decodeTitle(title),
    description: description.slice(0, 400),
    landmark,
    image_url: cleanUrl(info.url),
    thumbnail_url: cleanUrl(info.thumburl),
    width: info.width,
    height: info.height,
    photographer: artist,
    license,
    license_url: licenseUrl,
    file_page: info.descriptionurl,
    attribution: `${artist} — ${license}, via Wikimedia Commons${licenseUrl ? ` (${licenseUrl})` : ""}`,
  };
};

const buildCity = async (city, usedPageIds) => {
  console.log(`\n→ ${city.name} (${city.id})`);
  const gallery = [];
  const subjectCounts = new Map();

  const tryAdd = async (candidate, landmark) => {
    if (gallery.length >= PER_CITY) return false;
    if (usedPageIds.has(candidate.pageid)) return false;
    const key = subjectKey(candidate.title);
    if ((subjectCounts.get(key) ?? 0) >= 2) return false;
    const { info } = candidate;
    if (!info.url || !info.thumburl) return false;
    await sleep(250);
    const [originalOk, thumbOk] = await Promise.all([
      verifyUrl(info.url),
      verifyUrl(info.thumburl),
    ]);
    if (!originalOk || !thumbOk) {
      console.warn(`  ✗ URL check failed: ${decodeTitle(candidate.title)}`);
      return false;
    }
    usedPageIds.add(candidate.pageid);
    subjectCounts.set(key, (subjectCounts.get(key) ?? 0) + 1);
    gallery.push(toPhoto(candidate, gallery.length, city.id, landmark));
    console.log(`  ✓ ${gallery.length}/${PER_CITY} [${landmark}] ${decodeTitle(candidate.title)}`);
    return true;
  };

  const drainPool = async (candidates, landmark, max) => {
    const acceptable = candidates.filter(isAcceptable);
    acceptable.sort((a, b) => b.info.width * b.info.height - a.info.width * a.info.height);
    let added = 0;
    for (const candidate of acceptable) {
      if (added >= max || gallery.length >= PER_CITY) break;
      if (await tryAdd(candidate, landmark)) added += 1;
    }
    return added;
  };

  for (const landmark of city.landmarks) {
    if (gallery.length >= PER_CITY) break;
    try {
      const files = await fetchCategoryFiles(landmark);
      const added = await drainPool(files, landmark, MAX_PER_LANDMARK);
      console.log(`  ${landmark}: ${files.length} files, added ${added}`);
    } catch (error) {
      console.warn(`  ${landmark} failed: ${error.message}`);
    }
  }

  if (gallery.length < PER_CITY && city.general) {
    try {
      const files = await fetchCategoryFiles(city.general, 200);
      await drainPool(files, city.general, PER_CITY - gallery.length);
    } catch (error) {
      console.warn(`  ${city.general} failed: ${error.message}`);
    }
  }

  if (gallery.length < PER_CITY) {
    try {
      const files = await fetchGeoFiles(city);
      await drainPool(files, `${city.name} (geo)`, PER_CITY - gallery.length);
    } catch (error) {
      console.warn(`  geosearch failed: ${error.message}`);
    }
  }

  if (gallery.length < PER_CITY) {
    throw new Error(
      `${city.name}: only ${gallery.length}/${PER_CITY} valid photos found — refusing to write an incomplete database`,
    );
  }

  return {
    id: city.id,
    name: city.name,
    name_ar: city.nameAr,
    country: "Morocco",
    description: city.description,
    cover_image: { ...gallery[0], role: "cover" },
    gallery,
  };
};

const validate = (db) => {
  const errors = [];
  if (db.total_cities !== 8) errors.push(`total_cities=${db.total_cities}`);
  if (db.total_photos !== 80) errors.push(`total_photos=${db.total_photos}`);
  const ids = new Set();
  const pageIds = new Set();
  const urls = new Set();
  for (const city of db.cities) {
    if (city.gallery.length !== PER_CITY) {
      errors.push(`${city.id}: ${city.gallery.length} photos`);
    }
    const cover = city.cover_image;
    if (
      !cover?.image_url ||
      !city.gallery.some((photo) => photo.id === cover.id)
    ) {
      errors.push(`${city.id}: cover image missing or not selected from gallery`);
    }
    for (const photo of city.gallery) {
      if (ids.has(photo.id)) errors.push(`duplicate id ${photo.id}`);
      ids.add(photo.id);
      if (pageIds.has(photo.pageid)) errors.push(`duplicate pageid ${photo.pageid}`);
      pageIds.add(photo.pageid);
      if (urls.has(photo.image_url)) errors.push(`duplicate url ${photo.image_url}`);
      urls.add(photo.image_url);
      if (!photo.photographer || !photo.license || !photo.file_page || !photo.attribution) {
        errors.push(`${photo.id}: missing metadata`);
      }
    }
  }
  if (ids.size !== 80) errors.push(`unique ids: ${ids.size}`);
  return errors;
};

const STOP_CATEGORIES = {
  marrakech: {
    "jemaa-el-fnaa": ["Category:Jamaa El Fna"],
    koutoubia: ["Category:Koutoubia Mosque"],
    "souk-semmarine": ["Category:Souk Semmarine", "Category:Medina of Marrakech"],
    "ben-youssef": ["Category:Ben Youssef Madrasa"],
    "bahia-palace": ["Category:Bahia Palace"],
    "jemaa-el-fnaa-food": ["Category:Jamaa El Fna"],
    "rahba-kedima": ["Category:Rahba Kedima", "Category:Medina of Marrakech"],
    "cafe-des-epices": ["Category:Medina of Marrakech"],
    "mellah-market": ["Category:Mellah (Marrakech)", "Category:Medina of Marrakech"],
    "bahia-gardens": ["Category:Bahia Palace"],
    "saadian-tombs": ["Category:Saadian Tombs"],
    "el-badi-palace": ["Category:El Badi Palace", "Category:Medina of Marrakech"],
    "bab-agnau": ["Category:Bab Agnaou", "Category:Medina of Marrakech"],
    "kasbah-rooftop": ["Category:Kasbah of Marrakech", "Category:Medina of Marrakech"],
  },
  fes: {
    "bab-boujloud": ["Category:Bab Bou Jeloud"],
    "bou-inania": ["Category:Bou Inania Madrasa, Fes"],
    "talaa-kebira": ["Category:Talaa Kebira", "Category:Fes el Bali"],
    "al-qarawiyyin": ["Category:Al-Qarawiyyin"],
    "al-attarine": ["Category:Al-Attarine Madrasa", "Category:Fes el Bali"],
    chouara: ["Category:Chouara Tannery"],
    "chouara-crafts": ["Category:Chouara Tannery"],
    nejarine: ["Category:Foundouk El Nejjarine", "Category:Fes el Bali"],
    seffarine: ["Category:Seffarine Square", "Category:Fes el Bali"],
    "henna-souk": ["Category:Fes el Bali"],
    "talaa-seghira": ["Category:Talaa Seghira", "Category:Fes el Bali"],
    "place-rcif": ["Category:Fes el Bali"],
    "borj-sud": ["Category:Borj Sud", "Category:Fes el Bali"],
  },
  chefchaouen: {
    "uta-el-hammam": ["Category:Chefchaouen"],
    "uta-el-hammam-east": ["Category:Chefchaouen"],
    "kasbah-museum": ["Category:Kasbah of Chefchaouen"],
    "blue-alleys": ["Category:Chefchaouen"],
    "spanish-mosque": ["Category:Chefchaouen"],
    "ras-el-ma": ["Category:Chefchaouen"],
    "aqueduct-lane": ["Category:Chefchaouen"],
    "medina-walls": ["Category:Chefchaouen"],
    "souika-market": ["Category:Chefchaouen"],
    "hammam-oven": ["Category:Chefchaouen"],
    "tagine-square": ["Category:Chefchaouen"],
    "tea-terrace": ["Category:Chefchaouen"],
  },
  casablanca: {
    "sqala-casablanca": ["Category:Medina of Casablanca"],
    "central-market": ["Category:Medina of Casablanca"],
    "mohammed-v-square": ["Category:Place Mohammed V, Casablanca"],
    "art-deco-boulevard": ["Category:Casablanca"],
    "habous-entrance": ["Category:Quartier Habous"],
    "habous-souk": ["Category:Quartier Habous"],
    "mahkama-casablanca": ["Category:Quartier Habous"],
    "palace-avenue": ["Category:Quartier Habous"],
    "hassan-ii-mosque": ["Category:Hassan II Mosque"],
    "ain-diab-corniche": ["Category:Casablanca"],
    "el-hank-lighthouse": ["Category:Casablanca"],
  },
  rabat: {
    "bab-oudaya": ["Category:Kasbah of the Udayas"],
    "andalusian-gardens": ["Category:Kasbah of the Udayas"],
    "kasbah-lane": ["Category:Kasbah of the Udayas"],
    "oudayas-cafe": ["Category:Kasbah of the Udayas"],
    "chellah-necropolis": ["Category:Chellah"],
    "hassan-tower": ["Category:Hassan Tower"],
    "mausoleum-mohammed-v": ["Category:Mausoleum of Mohammed V"],
    "bab-el-had": ["Category:Medina of Rabat"],
    "souk-el-ghezel": ["Category:Medina of Rabat"],
    "rue-des-consuls": ["Category:Medina of Rabat"],
    "medina-tea-house": ["Category:Medina of Rabat"],
  },
  essaouira: {
    "skala-du-port": ["Category:Port of Essaouira"],
    "essaouira-harbour": ["Category:Port of Essaouira"],
    "seafood-grills": ["Category:Port of Essaouira"],
    "skala-de-la-ville": ["Category:Medina of Essaouira"],
    "medina-grid": ["Category:Medina of Essaouira"],
    "thuya-souk": ["Category:Medina of Essaouira"],
    "gnawa-quarter": ["Category:Medina of Essaouira"],
    "essaouira-beach": ["Category:Essaouira"],
  },
  tangier: {
    "grand-socco": ["Category:Grand Socco"],
    "petit-socco": ["Category:Petit Socco"],
    "american-legation": ["Category:Tangier"],
    "kasbah-museum-tangier": ["Category:Kasbah of Tangier"],
    "kasbah-gate-tangier": ["Category:Kasbah of Tangier"],
    "marshan-cliffs": ["Category:Kasbah of Tangier"],
    "cafe-hafa": ["Category:Café Hafa"],
  },
  agadir: {
    "agadir-marina": ["Category:Marina of Agadir"],
    "promenade-palms": ["Category:Beach of Agadir"],
    "agadir-beach": ["Category:Beach of Agadir"],
    "souk-el-had": ["Category:Agadir"],
    "memory-museum": ["Category:Agadir"],
    "oufella-kasbah": ["Category:Agadir"],
  },
};

const categoryCache = new Map();

const fetchCategoryFilesCached = async (category, limit) => {
  const key = `${category}:${limit}`;
  if (!categoryCache.has(key)) {
    try {
      categoryCache.set(key, await fetchCategoryFiles(category, limit));
    } catch {
      categoryCache.set(key, []);
    }
  }
  return categoryCache.get(key);
};

const resolveStopImages = async (city, cityEntry, usedPageIds) => {
  const stops = STOP_CATEGORIES[city.id] ?? {};
  const stopImages = {};
  let resolved = 0;

  for (const [stopId, categories] of Object.entries(stops)) {
    let photo = null;
    for (const category of categories) {
      if (photo) break;
      const files = await fetchCategoryFilesCached(category, 80);
      const acceptable = files.filter((f) => isAcceptable(f) && !usedPageIds.has(f.pageid));
      acceptable.sort((a, b) => b.info.width * b.info.height - a.info.width * a.info.height);
      for (const candidate of acceptable) {
        const { info } = candidate;
        if (!info.url || !info.thumburl) continue;
        await sleep(250);
        const [originalOk, thumbOk] = await Promise.all([
          verifyUrl(info.url),
          verifyUrl(info.thumburl),
        ]);
        if (!originalOk || !thumbOk) continue;
        usedPageIds.add(candidate.pageid);
        photo = toPhoto(candidate, 0, city.id, category);
        photo.id = `stop-${stopId}`;
        break;
      }
    }
    if (!photo) {
      photo = { ...cityEntry.cover_image, id: `stop-${stopId}`, role: "stop-fallback" };
    } else {
      resolved += 1;
    }
    stopImages[stopId] = photo;
    console.log(
      `  ⛶ ${stopId} → ${resolved ? "" : "(cover fallback) "}${photo.title.slice(0, 60)}`,
    );
  }

  return { stopImages, resolved, total: Object.keys(stops).length };
};

const main = async () => {
  const usedPageIds = new Set();
  const cityEntries = [];
  for (const city of CITIES) {
    cityEntries.push(await buildCity(city, usedPageIds));
  }

  console.log("\n→ resolving a real photograph for every walking-tour stop...");
  const stopImages = {};
  for (let i = 0; i < CITIES.length; i++) {
    console.log(`\n→ ${CITIES[i].name} stops`);
    const result = await resolveStopImages(CITIES[i], cityEntries[i], usedPageIds);
    Object.assign(stopImages, result.stopImages);
    console.log(
      `  dedicated photos: ${result.resolved}/${result.total} (rest fall back to the city cover)`,
    );
  }

  console.log("\n→ re-verifying all URLs in the final database...");
  const allPhotos = [
    ...cityEntries.flatMap((city) => city.gallery),
    ...Object.values(stopImages).filter((p) => p.role !== "stop-fallback"),
  ];
  for (const photo of allPhotos) {
    await sleep(150);
    if (!(await verifyUrl(photo.image_url))) {
      throw new Error(`original URL failed final check: ${photo.image_url}`);
    }
  }

  const db = {
    database_name: "Morocco Cities Gallery",
    version: "1.1.0",
    generated_at: new Date().toISOString(),
    source: "Wikimedia Commons",
    source_api: API,
    total_cities: cityEntries.length,
    total_photos: cityEntries.reduce((n, c) => n + c.gallery.length, 0),
    cities: cityEntries,
    stop_images: stopImages,
  };

  const errors = validate(db);
  const stopIds = Object.keys(stopImages);
  if (stopIds.length !== 82) {
    errors.push(`stop_images: ${stopIds.length}/82 stops`);
  }
  for (const [stopId, photo] of Object.entries(stopImages)) {
    if (!photo.image_url || !photo.attribution) {
      errors.push(`stop ${stopId}: missing photo metadata`);
    }
  }
  if (errors.length) {
    throw new Error(`validation failed:\n  ${errors.join("\n  ")}`);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(db, null, 2)}\n`);

  console.log(
    `\n✓ wrote ${OUT_FILE} — ${db.total_cities} cities, ${db.total_photos} photos, all validated`,
  );
};

main().catch((error) => {
  console.error(`\n✗ ${error.message}`);
  process.exit(1);
});
