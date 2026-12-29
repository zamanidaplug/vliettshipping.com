import { PDFDocument, PDFFont, PDFPage, StandardFonts, clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb } from 'pdf-lib';
import { arc, mapView } from './geo';
import QRCode from 'qrcode';
import { company } from './data';
import { fmtDate, short, type Place, type Shipment } from './shipments';
import { fit, lines, safe } from './pdfText';

// Code 128 bar/space widths for symbol values 0..105, then STOP (106).
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

export function code128(text: string): number[] {
  const vals = [...text].map((c) => c.charCodeAt(0) - 32);
  const sum = vals.reduce((s, v, i) => s + v * (i + 1), 104);
  return [104, ...vals, sum % 103, 106].flatMap((v) => [...C128[v]].map(Number));
}

export const navy = rgb(0.035, 0.07, 0.14), brand = rgb(0.957, 0.663, 0), slate = rgb(0.39, 0.45, 0.55), tint = rgb(0.937, 0.953, 0.976), white = rgb(1, 1, 1);

export async function buildLabel(s: Shipment, trackUrl: string, scanUrl = trackUrl, phone = company.phone): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Shipping label ${s.code}`);
  const page = pdf.addPage([595, 842]);
  const reg = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold), mono = await pdf.embedFont(StandardFonts.CourierBold);
  const H = 842, L = 28, R = 567, W = R - L;
  let top = 28; // distance from top of page; rows stack downwards
  const Y = (t: number) => H - t;

  const text = (t: string, x: number, topY: number, size: number, font: PDFFont, color = navy, space = 0, align: 'l' | 'c' | 'r' = 'l', box = 0) => {
    t = safe(font, t);
    const w = font.widthOfTextAtSize(t, size) + space * (t.length - 1);
    let cx = align === 'l' ? x : align === 'c' ? x + (box - w) / 2 : x + box - w;
    if (!space) return page.drawText(t, { x: cx, y: Y(topY) - size * 0.8, size, font, color });
    for (const ch of t) { page.drawText(ch, { x: cx, y: Y(topY) - size * 0.8, size, font, color }); cx += font.widthOfTextAtSize(ch, size) + space; }
  };
  const line = (x1: number, t1: number, x2: number, t2: number, th = 1.2) => page.drawLine({ start: { x: x1, y: Y(t1) }, end: { x: x2, y: Y(t2) }, thickness: th, color: navy });
  const label = (t: string, x: number, t0: number) => text(t.toUpperCase(), x, t0, 6.5, bold, slate, 1.6);

  // outer frame is drawn last once the height is known
  const frameTop = top;

  // header
  text('VLIET SHIPPING C.V.', L + 18, top + 22, 20, bold, navy, 1);
  text(`${phone} · ${company.email}`, L + 18, top + 50, 8, reg, slate);
  page.drawRectangle({ x: R - 118, y: Y(top + 44), width: 100, height: 32, color: navy });
  text(s.mode, R - 118, top + 21, 14, bold, white, 4, 'c', 100);
  text(fmtDate(s.date), R - 118, top + 56, 9, reg, navy, 0, 'r', 100);
  top += 72;
  page.drawRectangle({ x: L, y: Y(top + 5), width: W, height: 5, color: brand });
  top += 5;

  // origin / destination
  const row = (h: number, fn?: () => void) => { fn?.(); top += h; line(L, top, R, top); };
  const mid = L + W / 2, half = W / 2 - 36;
  row(84, () => {
    line(mid, top, mid, top + 84);
    ([[s.origin, 'Origin', L], [s.dest, 'Destination', mid]] as [Place, string, number][]).forEach(([p, t, x]) => {
      text(t.toUpperCase(), x, top + 14, 6.5, bold, slate, 2, 'c', W / 2);
      const big = (p.country || short(p)).toUpperCase(), f = fit(bold, big, 32, half, 13);
      text(f.t, x, top + 30 - (f.size - 32) / 2, f.size, bold, navy, 0, 'c', W / 2);
      if (p.country && short(p) !== p.country) { const g = fit(reg, short(p), 9.5, half, 7); text(g.t, x, top + 66, g.size, reg, slate, 0, 'c', W / 2); }
    });
  });

  // ship to | from
  const party = (title: string, name: string, place: string, phone: string | undefined, email: string, x: number) => {
    const w = W / 2 - 36;
    label(title, x, top + 12);
    const n = fit(bold, name, 15, w, 9.5); text(n.t, x, top + 26, n.size, bold);
    lines(reg, place, 10.5, w, 3).forEach((l, i) => text(l, x, top + 48 + i * 13, 10.5, reg));
    if (phone) { const p = fit(reg, `Tel. ${phone}`, 8.5, w, 6.5); text(p.t, x, top + 92, p.size, reg, slate); }
    if (email) { const e = fit(reg, email, 8.5, w, 6.5); text(e.t, x, top + 104, e.size, reg, slate); }
  };
  row(120, () => {
    page.drawRectangle({ x: mid, y: Y(top + 120), width: R - mid, height: 120, color: tint });
    line(mid, top, mid, top + 120);
    party('Ship to', s.to.name, s.dest.label, s.to.phone, s.to.email, L + 18);
    party('From', s.from.name, s.origin.label, s.from.phone, s.from.email, mid + 18);
  });

  // quantity / weight / package / status
  const cells = (items: [string, string][], h: number) => row(h, () => {
    const cw = W / items.length;
    items.forEach(([k, v], i) => {
      if (i) line(L + cw * i, top, L + cw * i, top + h);
      label(k, L + cw * i + 18, top + 9);
      const f = fit(bold, v || '-', 12.5, cw - 30, 8); text(f.t, L + cw * i + 18, top + 22, f.size, bold);
    });
  });
  cells([['Quantity', s.qty ? String(s.qty) : ''], ['Weight', s.weight ?? ''], ['Package', s.pkg ?? ''], ['Status', s.status]], 42);

  // route map
  const mh = 148;
  row(mh, () => {
    const mx = L + 18, my = top + 18, mw = W - 36, mhh = mh - 30;
    label('Route', L + 18, top + 7);
    drawMap(page, reg, s, mx, my, mw, mhh, Y);
  });

  // barcode
  const bars = code128(scanUrl), total = bars.reduce((a, b) => a + b, 0), unit = Math.min(1.6, (W - 80) / total);
  row(92, () => {
    let x = L + (W - total * unit) / 2;
    bars.forEach((w, i) => { if (i % 2 === 0) page.drawRectangle({ x, y: Y(top + 58), width: w * unit, height: 46, color: rgb(0, 0, 0) }); x += w * unit; });
    text(s.code, L, top + 66, 15, mono, navy, 5, 'c', W);
  });

  // QR + contents
  const qh = 112;
  const qr = QRCode.create(trackUrl, { errorCorrectionLevel: 'M' }).modules, n = qr.size, cell = 76 / n, qx = L + 26, qy = top + 10;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.get(c, r)) page.drawRectangle({ x: qx + c * cell, y: Y(qy + (r + 1) * cell), width: cell + 0.2, height: cell + 0.2, color: rgb(0, 0, 0) });
  text('Scan to track', L, top + 93, 8, reg, slate, 0, 'c', 128);
  line(L + 128, top, L + 128, top + qh);
  label('Contents', L + 128 + 18, top + 12);
  lines(reg, s.contents || '-', 11.5, W - 128 - 36, 3).forEach((l, i) => text(l, L + 128 + 18, top + 28 + i * 14, 11.5, reg));
  text('Vliet Shipping C.V.', L + 128 + 18, top + 82, 10.5, bold);
  text(company.email.split('@')[1], L + 128 + 18, top + 96, 9, reg, slate);
  top += qh;

  page.drawRectangle({ x: L, y: Y(top), width: W, height: top - frameTop, borderColor: navy, borderWidth: 2.4 });
  return pdf.save();
}

export function drawMap(page: PDFPage, font: PDFFont, s: Shipment, x: number, y: number, w: number, h: number, Y: (t: number) => number) {
  const m = mapView([s.origin, s.dest], w, h), p1 = m.P(s.origin), p2 = m.P(s.dest), ar = arc(p1, p2);
  page.drawRectangle({ x, y: Y(y + h), width: w, height: h, color: rgb(0.86, 0.92, 0.97) });
  page.pushOperators(pushGraphicsState(), rectangle(x, Y(y + h), w, h), clip(), endPath());
  for (const ring of m.land.split(/(?=M)/)) page.drawSvgPath(ring, { x, y: Y(y), color: rgb(0.96, 0.96, 0.94), borderColor: rgb(0.72, 0.76, 0.8), borderWidth: 0.4 });
  page.pushOperators(popGraphicsState());
  page.drawRectangle({ x, y: Y(y + h), width: w, height: h, borderColor: rgb(0.8, 0.84, 0.9), borderWidth: 0.8 });
  if (ar.len > 1) for (let i = 0; i < 40; i += 2) { // dashed route arc
    const u = ar.at(i / 40), v = ar.at((i + 1) / 40);
    page.drawLine({ start: { x: x + u.x, y: Y(y + u.y) }, end: { x: x + v.x, y: Y(y + v.y) }, thickness: 1.8, color: brand });
  }
  ([[p1, s.origin, navy, 'From'], [p2, s.dest, brand, 'To']] as const).forEach(([p, pl, col, tag]) => {
    const px = x + p.x, py = y + p.y;
    page.drawCircle({ x: px, y: Y(py), size: 5.5, color: col, borderColor: white, borderWidth: 1.5 });
    const f = fit(font, `${tag}: ${short(pl)}`, 7.5, w / 2 - 10, 6), t = f.t, tw = font.widthOfTextAtSize(t, f.size), above = p.y < h / 2;
    const tx = Math.min(Math.max(px - tw / 2, x + 4), x + w - tw - 4), ty = Y(py) + (above ? 9 : -14);
    page.drawRectangle({ x: tx - 2, y: ty - 2, width: tw + 4, height: 10, color: white, opacity: 0.85 });
    page.drawText(t, { x: tx, y: ty, size: f.size, font, color: navy });
  });
}
