import { requireAdmin } from '@/lib/auth';
import ShipmentForm from '@/components/admin/ShipmentForm';
import Msg from '@/components/admin/Msg';

export default async function New({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  await requireAdmin();
  return (<><h1 className="mb-6 font-display text-2xl font-bold">New shipment</h1><Msg err={(await searchParams).err} /><ShipmentForm /></>);
}
