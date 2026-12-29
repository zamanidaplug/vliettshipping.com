import { redirect } from 'next/navigation';

// Short link used by the label barcode: /t/VSC-2026-201650 -> tracking page
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  redirect(`/track?tracking_number=${encodeURIComponent((await params).code)}`);
}
