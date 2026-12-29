import InfoPage from '@/components/InfoPage';

export const metadata = { title: 'Cargo Insurance', description: 'How cargo insurance works with Vliet Shipping C.V. — what it covers, how to arrange it and how to make a claim.' };

export default function Page() {
  return (
    <InfoPage
      eyebrow="Protect Your Cargo" title="Cargo Insurance"
      intro="Goods can be lost, damaged or stolen in transit, whatever the carrier. Cargo insurance protects the value of your shipment so a problem on the road, at sea or in the air doesn’t become a financial one."
      blocks={[
        { title: 'What it can cover', text: 'Cover depends on the policy you choose. Typical cargo policies protect against:', items: ['Loss of the whole shipment or part of it', 'Physical damage during handling, loading and transport', 'Theft and pilferage', 'Fire, collision, and for sea freight, general average and sinking'] },
        { title: 'What is usually not covered', text: 'Exclusions vary by policy, but commonly include:', items: ['Damage caused by poor or insufficient packing', 'Delay, loss of market or indirect losses', 'Natural wear, leakage and inherent defects of the goods', 'Prohibited, undeclared or incorrectly described goods'] },
        { title: 'How to arrange it', items: ['Tell us before the shipment leaves that you want insurance', 'Give us the commercial value of the goods (invoice value)', 'We confirm the cover and the cost in your booking', 'Keep your invoice, packing list and photos of the packed goods'] },
        { title: 'If something goes wrong', items: ['Note any visible damage on the delivery document before signing', 'Take photos of the goods and the packaging', 'Contact us as soon as possible, within the period stated in your policy', 'Send the invoice, waybill and photos so the claim can be filed'] },
      ]}
      note="This page is general information, not an insurance offer. Cover, limits, deductibles and exclusions are set by the policy issued for your shipment."
    />
  );
}
