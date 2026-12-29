import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import Gallery, { type Photo } from '@/components/Gallery';

export const metadata = { title: 'Gallery', description: 'Photos of our operations, warehouses, transport and team at Vliet Shipping C.V.' };

const photos: Photo[] = [
  { src: '/images/hero-port.jpeg', alt: 'Container terminal with cranes and stacked containers', caption: 'Container terminal' },
  { src: '/images/service-ocean.jpeg', alt: 'Container ship at sea', caption: 'Ocean freight' },
  { src: '/images/service-air.jpeg', alt: 'Cargo aircraft', caption: 'Air freight' },
  { src: '/images/service-land.jpeg', alt: 'Truck on the road', caption: 'Land transport' },
  { src: '/images/service-warehouse.jpeg', alt: 'Warehouse interior with racking', caption: 'Warehousing' },
  { src: '/images/about-warehouse.jpeg', alt: 'Logistics warehouse', caption: 'Our logistics centre' },
  { src: '/images/service-customs.jpeg', alt: 'Customs clearance documents', caption: 'Customs clearance' },
  { src: '/images/service-express.jpeg', alt: 'Express delivery parcels', caption: 'Express delivery' },
  { src: '/images/office-building.jpeg', alt: 'Vliet Shipping office building', caption: 'Our office in Rhoon' },
];

export default function GalleryPage() {
  return (
    <main>
      <PageHero eyebrow="Gallery" title="Our World in Motion" text="A look at the ports, vehicles, warehouses and people behind your shipments." />
      <section className="wrap py-16"><Gallery photos={photos} /></section>
      <CtaBand />
    </main>
  );
}
