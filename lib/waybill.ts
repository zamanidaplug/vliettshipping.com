import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import { company } from './data';
import { brand, code128, drawMap, navy, slate, tint, white } from './label';
import { fmtDate, short, type Place, type Shipment } from './shipments';
import { fit, lines, safe } from './pdfText';

const TITLE = { AIR: 'AIR WAYBILL', SEA: 'SEA WAYBILL', ROAD: 'ROAD CONSIGNMENT NOTE' } as const;
// ponytail: generic terms text; have your lawyer replace it with your real conditions of carriage.
const TERMS = 'The shipper certifies that the particulars above are correct and that the goods are properly described, packed and marked, and are not prohibited or dangerous unless declared. Carriage is subject to the carrier\'s standard terms and conditions of carriage. Freight charges are as per the invoice referenced above. The carrier is not liable for delay or for loss or damage beyond the limits set out in those conditions. Signature of the consignee confirms receipt of the goods in good order unless noted otherwise.';

export async function buildWaybill(s: Shipment, trackUrl: string, scanUrl = trackUrl, phone = company.phone, address = company.address): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Waybill ${s.code}`);
  const page = pdf.addPage([595, 842]);
  const reg = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold), mono = await pdf.embedFont(StandardFonts.CourierBold);
  const H = 842, L = 28, R = 567, W = R - L;
  let top = 28;
  const Y = (t: number) => H - t;

  const text = (t: string, x: number, topY: number, size: number, font: PDFFont, color = navy, space = 0, align: 'l' | 'c' | 'r' = 'l', box = 0) => {
    t = safe(font, t);
    const w = font.widthOfTextAtSize(t, size) + space * (t.length - 1);
    let cx = align === 'l' ? x : align === 'c' ? x + (box - w) / 2 : x + box - w;
    if (!space) return page.drawText(t, { x: cx, y: Y(topY) - size * 0.8, size, font, color });
    for (const ch of t) { page.drawText(ch, { x: cx, y: Y(topY) - size * 0.8, size, font, color }); cx += font.widthOfTextAtSize(ch, size) + space; }
  };
  const wrap = (t: string, x: number, topY: number, width: number, size: number, font: PDFFont, color = navy, lead = size + 2.5) => {
    let line = '', y = topY;
    for (const word of t.split(/\s+/)) {
      if (font.widthOfTextAtSize(`${line} ${word}`.trim(), size) > width) { text(line, x, y, size, font, color); y += lead; line = word; } else line = `${line} ${word}`.trim();
    }
    if (line) text(line, x, y, size, font, color);
  };
  const line = (x1: number, t1: number, x2: number, t2: number, th = 1.2) => page.drawLine({ start: { x: x1, y: Y(t1) }, end: { x: x2, y: Y(t2) }, thickness: th, color: navy });
  const label = (t: string, x: number, t0: number) => text(t.toUpperCase(), x, t0, 6.5, bold, slate, 1.6);
  const row = (h: number, fn?: () => void) => { fn?.(); top += h; line(L, top, R, top); };
  const cells = (items: [string, string][], h: number) => row(h, () => {
    const cw = W / items.length;
    items.forEach(([k, v], i) => { if (i) line(L + cw * i, top, L + cw * i, top + h); label(k, L + cw * i + 14, top + 9); const f = fit(bold, v || '-', 11, cw - 28, 7.5); text(f.t, L + cw * i + 14, top + 22, f.size, bold); });
  });
  const frameTop = top;

  // header
  const title = TITLE[s.mode] ?? 'WAYBILL', tw = bold.widthOfTextAtSize(title, 13) + 2 * title.length + 28, hw = R - tw - 14 - (L + 18) - 14;
  const nm = fit(bold, 'VLIET SHIPPING C.V.', 18, hw, 12); text('VLIET SHIPPING C.V.', L + 18, top + 18, nm.size, bold, navy, 1);
  const ad = fit(reg, address, 8, hw, 6), ct = fit(reg, `${phone} · ${company.email}`, 8, hw, 6);
  text(ad.t, L + 18, top + 44, ad.size, reg, slate);
  text(ct.t, L + 18, top + 56, ct.size, reg, slate);
  page.drawRectangle({ x: R - tw - 14, y: Y(top + 40), width: tw, height: 30, color: navy });
  text(title, R - tw - 14, top + 18, 13, bold, white, 2, 'c', tw);
  text(`Issued ${fmtDate(s.date)}`, R - 214, top + 52, 9, reg, navy, 0, 'r', 200);
  top += 72;
  page.drawRectangle({ x: L, y: Y(top + 5), width: W, height: 5, color: brand });
  top += 5;

  cells([['Waybill no.', s.code], ['Ship date', fmtDate(s.date)], ['Service', [s.mode, s.pkg].filter(Boolean).join(' · ')], ['Status', s.status]], 40);

  // shipper | consignee
  const mid = L + W / 2, pw = W / 2 - 28;
  const party = (title: string, name: string, place: string, phone: string | undefined, email: string, x: number) => {
    label(title, x, top + 9);
    const n = fit(bold, name, 12.5, pw, 9); text(n.t, x, top + 22, n.size, bold);
    lines(reg, place, 9.5, pw, 3).forEach((l, i) => text(l, x, top + 42 + i * 12.5, 9.5, reg));
    if (phone) { const p = fit(reg, `Tel. ${phone}`, 9, pw, 7); text(p.t, x, top + 84, p.size, reg, slate); }
    if (email) { const e = fit(reg, email, 9, pw, 7); text(e.t, x, top + 96, e.size, reg, slate); }
  };
  row(112, () => {
    line(mid, top, mid, top + 112);
    party('Shipper (from)', s.from.name, s.origin.label, s.from.phone, s.from.email, L + 14);
    party('Consignee (to)', s.to.name, s.dest.label, s.to.phone, s.to.email, mid + 14);
  });

  const where = (p: Place) => [short(p), p.country && p.country !== short(p) ? p.country : ''].filter(Boolean).join(', ');
  cells([['Origin', where(s.origin)], ['Destination', where(s.dest)]], 40);
  cells([['Quantity', s.qty ? String(s.qty) : ''], ['Gross weight', s.weight ?? ''], ['Package type', s.pkg ?? '']], 40);

  row(52, () => {
    label('Description of goods', L + 14, top + 9);
    lines(bold, s.contents || '-', 11, W - 28, 2).forEach((l, i) => text(l, L + 14, top + 24 + i * 13, 11, bold));
  });

  // route map
  row(122, () => drawMap(page, reg, s, L + 14, top + 10, W - 28, 102, Y));

  // barcode + QR
  const bars = code128(scanUrl), total = bars.reduce((a, b) => a + b, 0), unit = Math.min(1.2, (W - 170) / total), bw = total * unit;
  row(100, () => {
    let x = L + 14;
    bars.forEach((w, i) => { if (i % 2 === 0) page.drawRectangle({ x, y: Y(top + 62), width: w * unit, height: 46, color: rgb(0, 0, 0) }); x += w * unit; });
    text(s.code, L + 14, top + 72, 13, mono, navy, 4, 'c', bw);
    text('Scan to open this shipment online', L + 14, top + 88, 7.5, reg, slate, 0, 'c', bw);
    const qr = QRCode.create(trackUrl, { errorCorrectionLevel: 'M' }).modules, n = qr.size, cell = 78 / n, qx = R - 94, qy = top + 11;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.get(c, r)) page.drawRectangle({ x: qx + c * cell, y: Y(qy + (r + 1) * cell), width: cell + 0.2, height: cell + 0.2, color: rgb(0, 0, 0) });
  });

  // terms
  page.drawRectangle({ x: L, y: Y(top + 62), width: W, height: 62, color: tint });
  label('Conditions', L + 14, top + 8);
  wrap(TERMS, L + 14, top + 20, W - 28, 6.8, reg, slate, 9);
  top += 62; line(L, top, R, top);

  // signatures
  const sh = 74, cw = W / 3;
  ([['Shipper signature and date'], ['Carrier — Vliet Shipping C.V.'], ['Consignee: received in good', 'order, signature and date']] as string[][]).forEach((ls, i) => {
    if (i) line(L + cw * i, top, L + cw * i, top + sh);
    ls.forEach((t, k) => label(t, L + cw * i + 10, top + 8 + k * 9));
    line(L + cw * i + 10, top + sh - 16, L + cw * (i + 1) - 10, top + sh - 16, 0.6);
  });
  top += sh;

  page.drawRectangle({ x: L, y: Y(top), width: W, height: top - frameTop, borderColor: navy, borderWidth: 2.4 });
  return pdf.save();
}
