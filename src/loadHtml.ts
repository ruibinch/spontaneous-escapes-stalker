import axios from 'axios';
import fs from 'fs';
import { HTMLElement, parse } from 'node-html-parser';
import * as puppeteer from 'puppeteer';
import { log } from './utils/log';

const USE_PUPPETEER = !!process.env['USE_PUPPETEER'];
// `/usr/bin/chromium-browser` is the path for Chromium on rpi; setting as default value to avoid it being forgotten
// when installing via brew, the path is `/usr/local/bin/chromium`
const PUPPETEER_EXECUTABLE_PATH =
  process.env['PUPPETEER_EXECUTABLE_PATH'] ?? '/usr/bin/chromium-browser';

const SPONTANEOUS_ESCAPES_URL =
  'https://www.singaporeair.com/en_UK/sg/plan-travel/promotions/global/kf/kf-promo/kfescapes/';

/**
 * Fetches the latest HTML content from the SE webpage, or loads a local HTML file specified by the HTML_FILEPATH env var.
 */
export async function loadHtml({
  htmlFilepath,
}: {
  htmlFilepath: string | undefined;
}): Promise<{
  html: HTMLElement;
  isNewHtml: boolean;
}> {
  if (htmlFilepath) {
    const htmlFileContent = fs.readFileSync(htmlFilepath).toString();
    return { html: parse(htmlFileContent), isNewHtml: false };
  }

  if (USE_PUPPETEER) {
    const html = await loadHtmlViaPuppeteer();
    if (html) {
      return { html, isNewHtml: true };
    }
  }

  // fallback to a basic GET request
  // but this can result in missing extractions of table details
  const response = await axios.get(SPONTANEOUS_ESCAPES_URL, {
    headers: {
      'User-Agent': 'PostmanRuntime/7.33.0',
    },
    timeout: 20000,
  });
  return { html: parse(response.data), isNewHtml: true };
}

/**
 * Load HTML via Puppeteer, and extract out only the table elements.
 */
export async function loadHtmlViaPuppeteer() {
  log('🧦 Loading HTML via Puppeteer');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: PUPPETEER_EXECUTABLE_PATH,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-accelerated-2d-canvas',
    ],
  });

  try {
    const page = await browser.newPage();
    // this is required to avoid ERR_HTTP2_PROTOCOL_ERROR
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
    );
    const response = await page.goto(SPONTANEOUS_ESCAPES_URL);
    if (!response) throw new Error('No response from the SE page');

    const title = await page.title();
    const tables = await page.$$eval('table', (elements) =>
      elements.map((table) => table.outerHTML),
    );
    const summary = `HTTP ${response.status()} | ${title} | ${
      tables.length
    } tables`;
    if (!response.ok()) throw new Error(summary);
    log(summary);

    return parse(`<html>${tables.join('\n')}</html>`);
  } finally {
    await browser.close();
  }
}
