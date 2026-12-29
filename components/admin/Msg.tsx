export default function Msg({ err, saved }: { err?: string; saved?: string }) {
  if (err) return <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>;
  if (saved) return <p role="status" className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Saved.</p>;
  return null;
}
