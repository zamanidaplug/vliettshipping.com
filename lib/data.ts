export const company = {
  name: 'Vliet Shipping C.V.',
  phone: '+31970102111',
  email: 'info@vlietshipping.com',
  address: 'Debussystraat 2, 3161WD Rhoon, Netherlands',
  kvk: '87058413',
  establishment: '000052986772',
  vat: 'NL850553933B01',
};

export const services = [
  { slug: 'ocean-freight', title: 'Ocean Freight', img: 'service-ocean', short: 'Cost-effective ocean freight solutions for businesses of all sizes.',
    body: ["Our ocean freight service connects the Port of Rotterdam — Europe's largest deep-sea gateway — with more than 120 destinations worldwide. Whether you ship a single pallet or charter full container loads, we plan the most reliable routing for your cargo and manage every hand-off along the way.", 'We operate weekly consolidation (LCL) departures to major trade lanes and maintain contract space with leading carriers for FCL bookings, protecting your supply chain from seasonal capacity crunches. Every booking includes customs-ready documentation, cargo insurance options, and milestone tracking from gate-in to final delivery.', 'Temperature-controlled reefer equipment, flat racks, and open-top containers are available for cargo that does not fit the standard box, and our project team handles out-of-gauge and break-bulk consignments with method statements and lifting plans.'],
    included: ['FCL & LCL consolidation services', 'Weekly departures from Rotterdam', 'Reefer, flat-rack & open-top equipment', 'Door-to-door and port-to-port terms', 'Cargo insurance & customs documentation', 'Real-time milestone tracking'] },
  { slug: 'air-freight', title: 'Air Freight', img: 'service-air', short: 'Fast and reliable air freight services for urgent shipments.',
    body: ['Our air freight desk is IATA-accredited with block space agreements out of Schiphol and Frankfurt, giving you guaranteed uplift when time is critical.', 'From general cargo to dangerous goods and temperature-sensitive shipments, we select the right carrier and routing and keep you informed at every milestone.'],
    included: ['Guaranteed uplift from Schiphol & Frankfurt', 'IATA-accredited handling', 'Dangerous goods & perishables', 'Door-to-door delivery', 'Customs documentation', 'Real-time milestone tracking'] },
  { slug: 'land-transport', title: 'Land Transport', img: 'service-land', short: 'Efficient land transportation across Europe and beyond.',
    body: ['Daily groupage departures to Germany, France and the Benelux run on fixed linehaul schedules, with full and part-load options for every pallet count.', 'Our dispatch team monitors every trailer so exceptions are escalated within two hours instead of waiting.'],
    included: ['Daily groupage departures', 'FTL & LTL options', 'Fixed linehaul schedules', 'Live trailer monitoring', 'Pallet network coverage', 'Proof of delivery'] },
  { slug: 'warehousing', title: 'Warehousing', img: 'service-warehouse', short: 'Safe and secure warehousing solutions with inventory management.',
    body: ['Our 12,000 m² AEO-certified bonded warehouse near the Port of Rotterdam offers storage, pick & pack and WMS-driven fulfilment.', 'Real-time inventory visibility and customs-bonded storage keep your stock secure and compliant.'],
    included: ['12,000 m² AEO-certified warehouse', 'Customs-bonded storage', 'WMS-driven fulfilment', 'Pick & pack', 'Inventory management', '24/7 security'] },
  { slug: 'customs-clearance', title: 'Customs Clearance', img: 'service-customs', short: 'Smooth customs clearance with expert documentation support.',
    body: ['Our licensed customs declarants handle import, export and transit declarations so your cargo clears without delay.', 'We advise on tariff classification, duties and VAT deferment, and keep your paperwork audit-ready.'],
    included: ['Import & export declarations', 'Tariff classification', 'Duty & VAT deferment', 'Transit documents', 'Compliance advice', 'Audit-ready records'] },
  { slug: 'express-delivery', title: 'Express Delivery', img: 'service-express', short: 'Fast and reliable express delivery to meet your deadlines.',
    body: ['When a deadline cannot move, our express service gets time-critical parcels and pallets to their destination on a dedicated, tracked route.', 'Dedicated vehicles and proactive updates give you certainty from pickup to proof of delivery.'],
    included: ['Dedicated express vehicles', 'Same-day & next-day options', 'Live tracking', 'Proactive status updates', 'Proof of delivery', '24/7 dispatch support'] },
];

export const news = [
  { slug: 'on-time-rate', title: 'Why our 99.1% on-time rate matters to your business', date: '01 May 2026', excerpt: 'A look at the operational discipline behind our reliability numbers.' },
  { slug: 'rotterdam-lagos-route', title: 'New direct route: Rotterdam to Lagos', date: '28 Apr 2026', excerpt: 'Bi-weekly direct sailings open up West African corridor.' },
  { slug: 'sustainability-2026', title: 'Sustainable shipping: our 2026 roadmap', date: '15 Apr 2026', excerpt: 'How we are cutting fleet emissions by 35% over the next two years.' },
];

export const jobs = [
  { slug: 'operations-coordinator', title: 'Operations Coordinator', dept: 'Operations', pay: '€3,200 – €4,000 / month' },
  { slug: 'customs-declarant', title: 'Customs Declarant', dept: 'Customs & Compliance', pay: '€3,500 – €4,500 / month' },
  { slug: 'warehouse-team-lead', title: 'Warehouse Team Lead', dept: 'Warehousing', pay: '€3,000 – €3,600 / month' },
];
