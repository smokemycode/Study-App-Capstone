// Turns study material (pasted notes and later links and PDFs) into one plain-text string that we can send to the AI. 
import dns from 'node:dns/promises';
import net from 'node:net';
import * as cheerio from 'cheerio';
import { PDFParse } from 'pdf-parse';

// Most study notes fit easily in this. Anything bigger is rejected with a clear message instead of being silently cut off.
export const MAX_CHARS = 100_000;
const MIN_CHARS = 200;

// Creates an Error that our error handler turns into { message } with a status.
function httpError(status, mesage) {
  const err = new Error(mesage);
  err.status = status;
  return err;
}

// Collapses extra spaces and blank lines so we don't waste AI tokens.
export function cleanText(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

// Checks the final text is long enough to study from and not too long.
export function checkLength(text) {
  if (text.length < MIN_CHARS) {
    throw httpError(400, `We only found ${text.length} characters of text. Add more notes (at least ${MIN_CHARS} characters) and try again.`
    );
  }
  if (text.length > MAX_CHARS) {
    throw httpError(413, `That's ${text.length.toLocaleString()} characters, and the limit is ${MAX_CHARS.toLocaleString()}. Split it into smaller modules and try again.`
    );
  }
  return text;
}

// ---- NOTES ----
export function textFromNotes(notes) {
  return checkLength(cleanText(notes));
}

// ---- PDFS ----
export async function textFromPdf(buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    const text = cleanText(result.text);
    if (!text) {
      throw httpError(400, "We couldn't find any text in that PDF. If it's a scanned image, paste the text instead.");
    }
    return checkLength(text);
  } catch (err) {
    if (err.status) throw err;
    throw httpError(400, "We couldn't read that PDF. Make sure it isn't password-protected.");
  } finally {
    await parser.destroy();
  }
}

// ---- LINKS ----
export function isPrivateAddress(ip) {
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower.startsWith('::ffff:')) return isPrivateAddress(lower.slice(7));
    return (
      lower === '::1'||
      lower === '::' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80:')
    );
  }
  const [a, b] = ip.split('.').map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

async function assertPublicUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw httpError(400, "That link is not a valid URL.");
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw httpError(400, 'Links must start with http:// or https://');
  }
  const addresses = await dns.lookup(url.hostname, { all: true}).catch(() => {
    throw httpError(400, "We couldn't find that website. Check the link and try again.");
  });
  if (addresses.some(({ address}) => isPrivateAddress(address))) {
    throw httpError(400, 'That link points to a private network address. Please use a public link.');
  }
  return url;
}

// Pulls the readable text out of an HTML page (drops menus, scripts, styles).
export function textFromHtml(html) {
  const $ = cheerio.load(html);
  $('script, style, noscript, sbg, nav, header, footer, aside, form, iframe').remove();
  const main = $('main, article').first();
  const root = main.length ? main : $('body');
  // Keep line breaks between blocks so headings and paragraphs stay apart.
  root.find('h1, h2, h3, h4, p, li, pre, tr, br').each((_, el) => {
    $(el).append('\n');
  });
  return cleanText(root.text());
}

export async function textFromUrl(rawUrl) {
  let url = await assertPublicUrl(rawUrl);

  // Follow up to 3 redirects by hand so each new address is checked too.
  let response;
  for (let hops = 0; hops <= 3; hops++) {
    response =await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
      headers: { 'User-Agent': 'StudyForge/1.0 (study guide builder)' },
    }).catch(() => {
      throw httpError(400, "We couldn't load that link. Check it opens in your browser and try again.");
    });
    const next = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && next) {
      url = await assertPublicUrl(new URL(next, url).href);
      continue;
    }
    break;
  }

  if (!response.ok) {
    throw httpError(400, `That link returned an error (${response.status}).`);
  }

  const type = response.headers.get('content-type') || '';

  if (type.includes('application/pdf')) {
    return textFromPdf(Buffer.from(await response.arrayBuffer()));
  }
  if (type.includes('text/html') && !type.includes('text/plain')) {
    throw httpError(400, 'That link is not a web page we can read.');
  }

  const body = await response.text();
  const text = type.includes('text/html') ? textFromHtml(body) : cleanText(body);
  return checkLength(text);
}