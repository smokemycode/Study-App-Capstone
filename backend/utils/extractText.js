// Turns study material (pasted notes and later links and PDFs) into one plain-text string that we can send to the AI. 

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