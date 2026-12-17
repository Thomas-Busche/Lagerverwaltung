import { Logger } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';

const logger = new Logger('PuppeteerLaunch');

/** Merkt sich nach dem ersten Versuch, ob die Chromium-Sandbox auf diesem Host läuft. */
let sandboxWorks: boolean | undefined;

function baseOptions(sandbox: boolean) {
  return {
    headless: true as const,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
    args: [
      ...(sandbox ? [] : ['--no-sandbox', '--disable-setuid-sandbox']),
      '--disable-dev-shm-usage',
    ],
  };
}

/**
 * Startet Chromium für den PDF-Export.
 *
 * PUPPETEER_DISABLE_SANDBOX:
 *  - "true":  immer ohne Sandbox
 *  - "false": immer mit Sandbox (Start schlägt fehl, wenn der Host sie nicht erlaubt)
 *  - nicht gesetzt (Standard): zuerst mit Sandbox; verweigert der Host die nötigen
 *    Namespaces (z. B. Docker auf NAS-Systemen ohne SYS_ADMIN/seccomp-Anpassung),
 *    einmalig ohne Sandbox. Der Prozess läuft im Container als Nicht-Root.
 */
export async function launchPdfBrowser(): Promise<Browser> {
  const mode = process.env.PUPPETEER_DISABLE_SANDBOX;
  if (mode === 'true') return puppeteer.launch(baseOptions(false));
  if (mode === 'false') return puppeteer.launch(baseOptions(true));

  if (sandboxWorks === false) return puppeteer.launch(baseOptions(false));

  try {
    const browser = await puppeteer.launch(baseOptions(true));
    sandboxWorks = true;
    return browser;
  } catch (err) {
    sandboxWorks = false;
    logger.warn(
      `Chromium-Sandbox auf diesem Host nicht verfügbar, PDF-Export läuft ohne Sandbox weiter (${
        (err as Error)?.message?.split('\n')[0] ?? err
      })`,
    );
    return puppeteer.launch(baseOptions(false));
  }
}
