import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import { company } from './data';
import { brand, code128, navy, slate, tint, white } from './label';
import { fmtDate, short, type Shipment } from './shipments';
import { fit, lines, safe } from './pdfText';

// A6 (105 x 148 mm) label for thermal printers. The barcode carries the plain tracking code (short, so bars stay wide enough
// to scan at 203 dpi); the QR code opens the shipment page.
export async function buildLabelA6(s: Shipment, trackUrl: string, phone = company.phone): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`A6 label ${s.code}`);
  const W = 298, H = 420, page = pdf.addPage([W, H]);
  const reg = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold), mono = await pdf.embedFont(StandardFonts.CourierBold);
  const L = 10, R = W - 10, IW = R - L, Y = (t: number) => H - t;
  let top = 10;
  const text = (t: string, x: number, ty: number, size: number, font: PDFFont, color = navy, align: 'l' | 'c' | 'r' = 'l', box = 0, space = 0) => {
    t = safe(font, t);
    const w = font.widthOfTextAtSize(t, size) + space * (t.length - 1);
    let cx = align === 'l' ? x : align === 'c' ? x + (box - w) / 2 : x + box - w;
    if (!space) return page.drawText(t, { x: cx, y: Y(ty) - size * 0.8, size, font, color });
    for (const ch of t) { page.drawText(ch, { x: cx, y: Y(ty) - size * 0.8, size, font, color }); cx += font.widthOfTextAtSize(ch, size) + space; }
  };
  const wrap = (t: string, x: number, ty: number, width: number, size: number, font: PDFFont) => {
    let line = '', y = ty;
    for (const w of t.split(/\s+/)) { if (font.widthOfTextAtSize(`${line} ${w}`.trim(), size) > width) { text(line, x, y, size, font); y += size + 2; line = w; } else line = `${line} ${w}`.trim(); }
    if (line) text(line, x, y, size, font);
  };
  const line = (x1: number, t1: number, x2: number, t2: number, th = 1) => page.drawLine({ start: { x: x1, y: Y(t1) }, end: { x: x2, y: Y(t2) }, thickness: th, color: navy });
  const label = (t: string, x: number, ty: number) => text(t.toUpperCase(), x, ty, 5.5, bold, slate, 'l', 0, 1.2);
  const row = (h: number, fn?: () => void) => { fn?.(); top += h; line(L, top, R, top); };
  const frameTop = top;

  // header
  text('VLIET SHIPPING C.V.', L + 10, top + 10, 11, bold, navy, 'l', 0, 0.6);
  text(`${phone}`, L + 10, top + 25, 6.5, reg, slate);
  page.drawRectangle({ x: R - 56, y: Y(top + 30), width: 46, height: 20, color: navy });
  text(s.mode, R - 56, top + 15, 10, bold, white, 'c', 46, 2);
  text(fmtDate(s.date), R - 96, top + 33, 6.5, reg, navy, 'r', 86);
  top += 40;
  page.drawRectangle({ x: L, y: Y(top + 4), width: IW, height: 4, color: brand }); top += 4;

  // origin / destination
  const mid = L + IW / 2, half = IW / 2 - 14;
  row(54, () => {
    line(mid, top, mid, top + 54);
    ([[s.origin, 'Origin', L], [s.dest, 'Destination', mid]] as const).forEach(([p, t, x]) => {
      text(t.toUpperCase(), x, top + 7, 5.5, bold, slate, 'c', IW / 2, 1.4);
      const f = fit(bold, (p.country || short(p)).toUpperCase(), 20, half, 9); text(f.t, x, top + 19 - (f.size - 20) / 2, f.size, bold, navy, 'c', IW / 2);
      if (p.country && short(p) !== p.country) { const g = fit(reg, short(p), 8, half, 6); text(g.t, x, top + 42, g.size, reg, slate, 'c', IW / 2); }
    });
  });

  // ship to
  row(92, () => {
    label('Ship to', L + 10, top + 7);
    const n = fit(bold, s.to.name, 13, IW - 20, 8); text(n.t, L + 10, top + 18, n.size, bold);
    lines(reg, s.dest.label, 9, IW - 20, 3).forEach((l, i) => text(l, L + 10, top + 36 + i * 11, 9, reg));
    const p = fit(reg, `Tel. ${s.to.phone || '-'}`, 7.5, IW - 20, 6), e = fit(reg, s.to.email, 7.5, IW - 20, 6);
    text(p.t, L + 10, top + 71, p.size, reg, slate); if (s.to.email) text(e.t, L + 10, top + 81, e.size, reg, slate);
  });
  page.drawRectangle({ x: L, y: Y(top + 24), width: IW, height: 24, color: tint });
  label('From', L + 10, top + 5);
  const fr = fit(bold, `${s.from.name} · ${short(s.origin)}`, 7.5, IW - 20, 6); text(fr.t, L + 10, top + 14, fr.size, bold); top += 24; line(L, top, R, top);

  // quantity / weight / package
  row(34, () => {
    const cw = IW / 3;
    [['Quantity', s.qty ? String(s.qty) : ''], ['Weight', s.weight ?? ''], ['Package', s.pkg ?? '']].forEach(([k, v], i) => {
      if (i) line(L + cw * i, top, L + cw * i, top + 34);
      label(k, L + cw * i + 10, top + 6);
      const f = fit(bold, v || '-', 10.5, cw - 16, 7); text(f.t, L + cw * i + 10, top + 17, f.size, bold);
    });
  });

  // barcode (plain code)
  const bars = code128(s.code), total = bars.reduce((a, b) => a + b, 0), unit = Math.min(1.5, (IW - 20) / total), bw = total * unit;
  row(64, () => {
    let x = L + (IW - bw) / 2;
    bars.forEach((w, i) => { if (i % 2 === 0) page.drawRectangle({ x, y: Y(top + 40), width: w * unit, height: 32, color: rgb(0, 0, 0) }); x += w * unit; });
    text(s.code, L, top + 46, 11, mono, navy, 'c', IW, 3);
  });

  // QR + reference / status
  const qh = 420 - 10 - top;
  const qr = QRCode.create(trackUrl, { errorCorrectionLevel: 'M' }).modules, n = qr.size, cell = Math.min(74, qh - 18) / n, qx = L + 12, qy = top + 6;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.get(c, r)) page.drawRectangle({ x: qx + c * cell, y: Y(qy + (r + 1) * cell), width: cell + 0.15, height: cell + 0.15, color: rgb(0, 0, 0) });
  text('Scan to track', L + 6, qy + n * cell + 3, 6, reg, slate, 'c', n * cell + 12);
  const st = fit(bold, s.status, 9.5, R - L - 122, 7);
  label('Status', L + 112, top + 8); text(st.t, L + 112, top + 17, st.size, bold);
  label('Contents', L + 112, top + 36);
  lines(reg, s.contents || '-', 8.5, R - L - 122, 4).forEach((l, i) => text(l, L + 112, top + 46 + i * 10, 8.5, reg));
  top += qh;

  page.drawRectangle({ x: L, y: Y(top), width: IW, height: top - frameTop, borderColor: navy, borderWidth: 1.6 });
  return pdf.save();
}
