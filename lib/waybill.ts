import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import { company } from './data';
import { brand, code128, drawMap, navy, slate, tint, white } from './label';
import { fmtDate, type Shipment } from './shipments';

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
    items.forEach(([k, v], i) => { if (i) line(L + cw * i, top, L + cw * i, top + h); label(k, L + cw * i + 14, top + 9); text(v || '—', L + cw * i + 14, top + 22, 11, bold); });
  });
  const frameTop = top;

  // header
  text('VLIET SHIPPING C.V.', L + 18, top + 18, 18, bold, navy, 1);
  text(address.slice(0, 80), L + 18, top + 44, 8, reg, slate);
  text(`${phone} · ${company.email}`, L + 18, top + 56, 8, reg, slate);
  const title = TITLE[s.mode] ?? 'WAYBILL', tw = bold.widthOfTextAtSize(title, 13) + 4 * title.length + 28;
  page.drawRectangle({ x: R - tw - 14, y: Y(top + 40), width: tw, height: 30, color: navy });
  text(title, R - tw - 14, top + 18, 13, bold, white, 4, 'c', tw);
  text(`Issued ${fmtDate(s.date)}`, R - 214, top + 52, 9, reg, navy, 0, 'r', 200);
  top += 72;
  page.drawRectangle({ x: L, y: Y(top + 5), width: W, height: 5, color: brand });
  top += 5;

  cells([['Waybill no.', s.code], ['Ship date', fmtDate(s.date)], ['Reference', s.reference], ['Service', `${s.mode} · ${s.pkg}`]], 40);

  // shipper | consignee
  const mid = L + W / 2;
  row(108, () => {
    line(mid, top, mid, top + 108);
    label('Shipper (from)', L + 14, top + 9);
    text(s.from.name, L + 14, top + 24, 12.5, bold);
    wrap(s.from.address, L + 14, top + 44, W / 2 - 28, 9.5, reg);
    text(`${s.origin.label}, ${s.origin.region}, ${s.origin.country}`, L + 14, top + 82, 9.5, bold);
    label('Consignee (to)', mid + 14, top + 9);
    text(s.to.name, mid + 14, top + 24, 12.5, bold);
    wrap(s.to.address, mid + 14, top + 44, W / 2 - 28, 9.5, reg);
    text(`${s.to.city}, ${s.to.country}`, mid + 14, top + 72, 9.5, bold);
    text(`Tel. ${s.to.phone || '—'}`, mid + 14, top + 88, 9, reg, slate);
  });

  cells([['Origin', `${s.origin.label}, ${s.origin.country}`], ['Destination', `${s.dest.label}, ${s.dest.country}`], ['Est. delivery', fmtDate(s.eta)], ['Status', s.status]], 40);
  cells([['Pieces', String(s.pieces)], ['Gross weight', s.weight], ['Package type', s.pkg]], 40);

  row(52, () => { label('Description of goods', L + 14, top + 9); wrap(s.contents, L + 14, top + 24, W - 28, 11, bold); });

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
  ['Shipper signature and date', 'Carrier — Vliet Shipping C.V.', 'Consignee: received in good order, signature and date'].forEach((t, i) => {
    if (i) line(L + cw * i, top, L + cw * i, top + sh);
    label(t.length > 34 ? t.slice(0, 34) : t, L + cw * i + 10, top + 8);
    if (t.length > 34) label(t.slice(34), L + cw * i + 10, top + 17);
    line(L + cw * i + 10, top + sh - 16, L + cw * (i + 1) - 10, top + sh - 16, 0.6);
  });
  top += sh;

  page.drawRectangle({ x: L, y: Y(top), width: W, height: top - frameTop, borderColor: navy, borderWidth: 2.4 });
  return pdf.save();
}
