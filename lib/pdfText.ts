import type { PDFFont } from 'pdf-lib';

// Helvetica only encodes Latin-1 text and throws on anything else, so unknown characters are swapped for the nearest plain one (or "?").
export function safe(font: PDFFont, t: string) {
  const ok = new Set(font.getCharacterSet());
  return [...t.replace(/\s+/g, ' ').trim()].map((ch) => {
    if (ok.has(ch.codePointAt(0)!)) return ch;
    const base = ch.normalize('NFD')[0];
    return ok.has(base.codePointAt(0)!) ? base : '?';
  }).join('');
}

/** One line that fits maxW: shrinks the font down to `min`, then cuts the text and adds "...". */
export function fit(font: PDFFont, text: string, size: number, maxW: number, min = size * 0.65) {
  let t = safe(font, text), s = size;
  while (s > min && font.widthOfTextAtSize(t, s) > maxW) s -= 0.5;
  if (font.widthOfTextAtSize(t, s) > maxW) {
    while (t.length > 1 && font.widthOfTextAtSize(`${t}...`, s) > maxW) t = t.slice(0, -1);
    t = `${t.trimEnd()}...`;
  }
  return { t, size: s };
}

/** Word-wraps into at most maxLines lines of width maxW; the last line is cut with "..." if the text is longer. */
export function lines(font: PDFFont, text: string, size: number, maxW: number, maxLines: number) {
  const out: string[] = [];
  let cur = '';
  for (let w of safe(font, text).split(' ').filter(Boolean)) {
    while (font.widthOfTextAtSize(w, size) > maxW) { // a single word wider than the box: split it
      let k = w.length - 1;
      while (k > 1 && font.widthOfTextAtSize(w.slice(0, k), size) > maxW) k--;
      if (cur) { out.push(cur); cur = ''; }
      out.push(w.slice(0, k)); w = w.slice(k);
    }
    const next = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxW) cur = next; else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > maxLines) {
    out.length = maxLines;
    let l = out[maxLines - 1];
    while (l.length > 1 && font.widthOfTextAtSize(`${l}...`, size) > maxW) l = l.slice(0, -1);
    out[maxLines - 1] = `${l.trimEnd()}...`;
  }
  return out;
}
