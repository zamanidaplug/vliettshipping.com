import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import { company } from './data';
import { fmtDate, type Place, type Shipment } from './shipments';

// Code 128 bar/space widths for symbol values 0..105, then STOP (106).
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

export function code128(text: string): number[] {
  const vals = [...text].map((c) => c.charCodeAt(0) - 32);
  const sum = vals.reduce((s, v, i) => s + v * (i + 1), 104);
  return [104, ...vals, sum % 103, 106].flatMap((v) => [...C128[v]].map(Number));
}

const navy = rgb(0.035, 0.07, 0.14), brand = rgb(0.957, 0.663, 0), slate = rgb(0.39, 0.45, 0.55), tint = rgb(0.937, 0.953, 0.976), white = rgb(1, 1, 1);

export async function buildLabel(s: Shipment, trackUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Shipping label ${s.code}`);
  const page = pdf.addPage([595, 842]);
  const reg = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold), mono = await pdf.embedFont(StandardFonts.CourierBold);
  const H = 842, L = 28, R = 567, W = R - L;
  let top = 28; // distance from top of page; rows stack downwards
  const Y = (t: number) => H - t;

  const text = (t: string, x: number, topY: number, size: number, font: PDFFont, color = navy, space = 0, align: 'l' | 'c' | 'r' = 'l', box = 0) => {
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
  text(`${company.phone} · ${company.email}`, L + 18, top + 50, 8, reg, slate);
  page.drawRectangle({ x: R - 118, y: Y(top + 44), width: 100, height: 32, color: navy });
  text(s.mode, R - 118, top + 21, 14, bold, white, 4, 'c', 100);
  text(fmtDate(s.date), R - 118, top + 56, 9, reg, navy, 0, 'r', 100);
  top += 72;
  page.drawRectangle({ x: L, y: Y(top + 5), width: W, height: 5, color: brand });
  top += 5;

  // origin / destination
  const row = (h: number, fn?: () => void) => { fn?.(); top += h; line(L, top, R, top); };
  const mid = L + W / 2;
  row(84, () => {
    line(mid, top, mid, top + 84);
    ([[s.origin, 'Origin', L], [s.dest, 'Destination', mid]] as [Place, string, number][]).forEach(([p, t, x]) => {
      text(t.toUpperCase(), x, top + 14, 6.5, bold, slate, 2, 'c', W / 2);
      text(p.country.toUpperCase(), x, top + 28, 32, bold, navy, 0, 'c', W / 2);
      text(p.region, x, top + 66, 9.5, reg, slate, 0, 'c', W / 2);
    });
  });

  // ship to
  row(104, () => {
    label('Ship to', L + 18, top + 12);
    text(s.to.name, L + 18, top + 28, 16, bold);
    text(s.to.address, L + 18, top + 50, 10.5, reg);
    text(s.to.city, L + 18, top + 66, 10.5, bold);
    text(s.to.country, L + 18, top + 80, 10, reg);
    text(`Tel. ${s.to.phone}`, L + 18, top + 93, 8, reg, slate);
  });

  // from
  page.drawRectangle({ x: L, y: Y(top + 34), width: W, height: 34, color: tint });
  label('From', L + 18, top + 8);
  text(s.from.name, L + 18, top + 21, 9.5, bold);
  text(` · ${s.from.address}`, L + 18 + bold.widthOfTextAtSize(s.from.name, 9.5), top + 21, 9.5, reg);
  top += 34; line(L, top, R, top);

  // pieces / weight / package, reference / status
  const cells = (items: [string, string][], h: number) => row(h, () => {
    const cw = W / items.length;
    items.forEach(([k, v], i) => {
      if (i) line(L + cw * i, top, L + cw * i, top + h);
      label(k, L + cw * i + 18, top + 9);
      text(v, L + cw * i + 18, top + 22, 12.5, bold);
    });
  });
  cells([['Pieces', String(s.pieces)], ['Weight', s.weight], ['Package', s.pkg]], 42);
  cells([['Reference', s.reference], ['Status', s.status]], 42);

  // route map
  const mh = 148;
  row(mh, () => {
    const mx = L + 18, my = top + 18, mw = W - 36, mhh = mh - 30;
    label('Route', L + 18, top + 7);
    drawMap(page, reg, s, mx, my, mw, mhh, Y);
  });

  // barcode
  const bars = code128(s.code), total = bars.reduce((a, b) => a + b, 0), unit = Math.min(1.6, (W - 80) / total);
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
  label('Contents', L + 128 + 18, top + 22);
  text(s.contents, L + 128 + 18, top + 38, 12, reg);
  text('Vliet Shipping C.V.', L + 128 + 18, top + 62, 10.5, bold);
  text(company.email.split('@')[1], L + 128 + 18, top + 78, 9, reg, slate);
  top += qh;

  page.drawRectangle({ x: L, y: Y(top), width: W, height: top - frameTop, borderColor: navy, borderWidth: 2.4 });
  return pdf.save();
}

function drawMap(page: PDFPage, font: PDFFont, s: Shipment, x: number, y: number, w: number, h: number, Y: (t: number) => number) {
  const { origin: a, dest: b } = s;
  page.drawRectangle({ x, y: Y(y + h), width: w, height: h, color: rgb(0.945, 0.96, 0.98), borderColor: rgb(0.8, 0.84, 0.9), borderWidth: 0.8 });
  const lat0 = (a.lat + b.lat) / 2, lng0 = (a.lng + b.lng) / 2, cos = Math.cos((lat0 * Math.PI) / 180);
  const wDeg = Math.max(Math.abs(a.lng - b.lng) * cos * 1.7, 2), hDeg = Math.max(Math.abs(a.lat - b.lat) * 2.2, 1);
  const k = Math.min((w - 40) / wDeg, (h - 30) / hDeg), cx = x + w / 2, cy = y + h / 2;
  const P = (p: { lat: number; lng: number }) => ({ x: cx + (p.lng - lng0) * cos * k, y: cy - (p.lat - lat0) * k });
  const grid = rgb(0.84, 0.88, 0.93);
  // graticule, clipped to the box
  const spanLat = h / k, spanLng = w / (k * cos);
  const step = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 30].find((st) => spanLng / st <= 7) ?? 30;
  for (let lng = Math.ceil((lng0 - spanLng / 2) / step) * step; lng <= lng0 + spanLng / 2; lng += step) {
    const px = P({ lat: lat0, lng }).x; page.drawLine({ start: { x: px, y: Y(y) }, end: { x: px, y: Y(y + h) }, thickness: 0.5, color: grid });
    page.drawText(`${lng.toFixed(1)}°`, { x: px + 2, y: Y(y + h) + 2, size: 5.5, font, color: slate });
  }
  for (let lat = Math.ceil((lat0 - spanLat / 2) / step) * step; lat <= lat0 + spanLat / 2; lat += step) {
    const py = P({ lat, lng: lng0 }).y; page.drawLine({ start: { x, y: Y(py) }, end: { x: x + w, y: Y(py) }, thickness: 0.5, color: grid });
    page.drawText(`${lat.toFixed(1)}°`, { x: x + 2, y: Y(py) + 2, size: 5.5, font, color: slate });
  }
  const p1 = P(a), p2 = P(b), dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.hypot(dx, dy);
  if (d > 1) { // arced, dashed route
    const c = { x: (p1.x + p2.x) / 2 + (dy / d) * d * 0.25, y: (p1.y + p2.y) / 2 - (dx / d) * d * 0.25 };
    const pt = (t: number) => ({ x: (1 - t) ** 2 * p1.x + 2 * (1 - t) * t * c.x + t * t * p2.x, y: (1 - t) ** 2 * p1.y + 2 * (1 - t) * t * c.y + t * t * p2.y });
    for (let i = 0; i < 40; i += 2) { const u = pt(i / 40), v = pt((i + 1) / 40); page.drawLine({ start: { x: u.x, y: Y(u.y) }, end: { x: v.x, y: Y(v.y) }, thickness: 1.6, color: brand }); }
  }
  ([[p1, a, rgb(0.035, 0.07, 0.14)], [p2, b, brand]] as const).forEach(([p, pl, col], i) => {
    page.drawCircle({ x: p.x, y: Y(p.y), size: 5.5, color: col, borderColor: white, borderWidth: 1.5 });
    const t = `${i ? 'To' : 'From'}: ${pl.label}`, tw = font.widthOfTextAtSize(t, 7.5);
    const tx = Math.min(Math.max(p.x - tw / 2, x + 4), x + w - tw - 4);
    page.drawText(t, { x: tx, y: Y(p.y) + (p.y < cy ? 9 : -14), size: 7.5, font, color: navy });
  });
}
