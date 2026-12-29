export default function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="bg-navy py-16 text-white">
      <div className="wrap max-w-3xl! text-center">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">{title}</h1>
        {text && <p className="mt-4 text-white/70">{text}</p>}
      </div>
    </section>
  );
}
