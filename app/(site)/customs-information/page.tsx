import InfoPage from '@/components/InfoPage';

export const metadata = { title: 'Customs Information', description: 'Customs documents, duties and restricted goods explained for international shipments with Vliet Shipping C.V.' };

export default function Page() {
  return (
    <InfoPage
      eyebrow="Cross-Border Shipping" title="Customs Information"
      intro="Every international shipment passes through customs. Having the right paperwork ready is the best way to avoid delays, storage costs and unexpected fees."
      blocks={[
        { title: 'Documents you will usually need', items: ['Commercial invoice with a clear description and value of the goods', 'Packing list (what is in each box, weights and sizes)', 'Air waybill, sea waybill or consignment note — we prepare this for you', 'Certificate of origin, where the destination country asks for one', 'Import or export licences for controlled goods'] },
        { title: 'Duties and taxes', text: 'The destination country usually charges import duty and VAT or sales tax, based on the goods’ value, type and origin. Who pays — sender or receiver — depends on the terms agreed for the shipment (Incoterms). Tell us upfront which terms you want to use so there are no surprises at delivery.' },
        { title: 'Restricted and prohibited goods', text: 'Some goods need permits or cannot be shipped at all, for example:', items: ['Live animals and plants', 'Food, medicines and medical devices', 'Batteries, chemicals and other dangerous goods', 'Weapons, counterfeit goods and cash'] },
        { title: 'Tips for a smooth clearance', items: ['Describe goods precisely — “cotton T-shirts”, not “clothes”', 'Declare the true value; under-declaring can cause fines and seizure', 'Make sure sender and receiver details match the documents', 'Keep the receiver reachable by phone in case customs have questions'] },
      ]}
      note="This page is general guidance, not legal or tax advice. Customs rules, duty rates and permit requirements differ by country and change often — check with the authorities of the destination country or ask us."
    />
  );
}
