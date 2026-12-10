import "server-only";
import { existsSync } from "node:fs";
import puppeteer, { type Browser } from "puppeteer-core";

// PDF's maken met de Chromium in de container (in Docker: apk add chromium).
// De app opent zijn eigen pagina via 127.0.0.1, met de sessie van de gebruiker die de PDF vraagt.

const candidates = ["/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/google-chrome"];
const executablePath = () => process.env.CHROMIUM_PATH || candidates.find((p) => existsSync(p)) || candidates[0];
const internalUrl = () => `http://127.0.0.1:${process.env.PORT || 3000}`;

let queue: Promise<unknown> = Promise.resolve();

/** Eén PDF tegelijk, zodat een paar gelijktijdige downloads de server niet vol laten lopen. */
export function renderPdf(path: string, sessionToken: string): Promise<Buffer> {
  const job = queue.then(() => render(path, sessionToken));
  queue = job.catch(() => undefined);
  return job;
}

async function render(path: string, sessionToken: string) {
  let browser: Browser | null = null;
  try {
    browser = await puppeteer.launch({
      executablePath: executablePath(),
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
    });
    const page = await browser.newPage();
    const base = internalUrl();
    if (sessionToken) await browser.setCookie({ name: "eo_session", value: sessionToken, domain: "127.0.0.1", path: "/", httpOnly: true });
    await page.goto(base + path, { waitUntil: "networkidle0", timeout: 30_000 });
    await page.evaluate(() => document.fonts.ready);
    // De site zet voor gewoon printen een marge via @page; de PDF loopt tot de rand door.
    await page.addStyleTag({ content: "@page { size: A4; margin: 0 !important; }" });
    const pdf = await page.pdf({ format: "A4", printBackground: true, scale: 0.72, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    return Buffer.from(pdf);
  } finally {
    await browser?.close();
  }
}
