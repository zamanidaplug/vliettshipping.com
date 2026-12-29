'use client';
export default function DeleteButton({ action, code, className = '', children = 'Delete' }: { action: (f: FormData) => void | Promise<void>; code: string; className?: string; children?: React.ReactNode }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Delete shipment ${code} permanently? This cannot be undone.`)) e.preventDefault(); }}>
      <input type="hidden" name="code" value={code} />
      <button className={`font-semibold text-red-600 ${className}`}>{children}</button>
    </form>
  );
}
