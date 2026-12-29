export type Faq = { q: string; a: string };
export const faqs: { group: string; items: Faq[] }[] = [
  { group: 'Tracking your shipment', items: [
    { q: 'Where do I find my tracking number?', a: 'It was sent to you in your booking confirmation and it is printed on the shipping label and waybill. It looks like VSC-2026-123456.' },
    { q: 'How do I track my shipment?', a: 'Open the Track Shipment page, enter your tracking number and press Track. You will see the status, the route on the map, the estimated delivery date and every checkpoint so far.' },
    { q: 'My tracking number says “No shipment found”. What should I do?', a: 'Check that you typed the whole number, including the dashes. A brand-new booking can take a little while to appear. If it still does not show, contact us and we will look it up for you.' },
    { q: 'Can I share my tracking link?', a: 'Yes. On the tracking page use “Copy link” or “Share” to send it to the receiver or a colleague.' },
    { q: 'How often is the tracking information updated?', a: 'Every time your shipment reaches a checkpoint, our team records it and it appears on your tracking page.' },
  ] },
  { group: 'Labels and documents', items: [
    { q: 'How do I get my shipping label?', a: 'On your tracking page choose “Shipping label” to download a PDF. It contains the route map, a barcode and a QR code for your shipment.' },
    { q: 'What is the waybill?', a: 'The waybill is the transport document that travels with your cargo. It lists the shipper, the receiver, the goods and the route, and has space for signatures. Download it from the tracking page.' },
    { q: 'What do the QR code and barcode do?', a: 'Scanning the QR code with a phone opens the tracking page for that shipment. The barcode lets us identify the parcel quickly when it is handled.' },
    { q: 'Can I get a smaller label for a thermal printer?', a: 'Yes, ask us and we will send the A6 version, which is made for thermal label printers.' },
  ] },
  { group: 'Shipping and customs', items: [
    { q: 'Which services do you offer?', a: 'Ocean freight, air freight, land transport, warehousing, customs clearance and express delivery. See the Services page for details.' },
    { q: 'What documents do I need for an international shipment?', a: 'Usually a commercial invoice and a packing list. Some goods or countries need more, such as a certificate of origin or a licence. Our Customs Information page explains the basics, and we will tell you what applies to your shipment.' },
    { q: 'Are there goods you cannot ship?', a: 'Some goods are restricted or prohibited, for example dangerous goods, weapons or counterfeit items, and others need permits. Ask us before you book if you are unsure.' },
    { q: 'How long will my delivery take?', a: 'It depends on the route, the transport mode and customs. Air is the fastest, road is fast within Europe and sea is the most economical. Contact us for an estimate for your shipment.' },
  ] },
  { group: 'Insurance, payment and support', items: [
    { q: 'Is my cargo insured?', a: 'Cargo insurance is available on request. Tell us before the shipment leaves and give us the value of the goods. Read more on the Cargo Insurance page.' },
    { q: 'How do I get a quote?', a: 'Send us the details through the Contact page: what you are sending, where it is going and how urgent it is. We reply with a quote.' },
    { q: 'How can I contact you?', a: 'Use the Contact page, call the number at the top of the site, or send us a WhatsApp or chat message when the chat button is shown.' },
    { q: 'Something is wrong with my delivery. What now?', a: 'Contact us as soon as possible with your tracking number. If goods arrive damaged, note it on the delivery document and take photos.' },
  ] },
];
