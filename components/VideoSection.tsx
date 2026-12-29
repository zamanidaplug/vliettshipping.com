'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';

const VIDEO_ID = 'f4KFytT1_k8';

// Poster until clicked, then the YouTube player loads and autoplays (privacy-friendly nocookie domain, nothing is requested before the click).
export default function VideoSection() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="video" className="wrap py-20">
      <div className="grid overflow-hidden rounded-3xl bg-navy text-white shadow-xl2 md:grid-cols-2">
        <div className="p-10 md:p-14">
          <p className="eyebrow">Our Commitment</p>
          <h2 className="mt-3 text-3xl font-extrabold">See How We Deliver Excellence Every Day</h2>
          <p className="mt-4 text-sm text-white/60">Watch our video to learn how we ensure safe, efficient, and reliable shipping solutions for businesses worldwide.</p>
          <button type="button" onClick={() => setPlaying(true)} className="btn btn-brand mt-8"><Play size={14} /> Watch Video</button>
        </div>
        <div className="relative aspect-video md:aspect-auto md:min-h-72">
          {playing ? (
            <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`} title="Vliet Shipping C.V. — Global Shipping. Personal Commitment." allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label="Play video" className="group absolute inset-0">
              <Image src="/images/video-poster.jpeg" alt="Container terminal at dusk" fill className="object-cover" />
              <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-xl2 transition group-hover:scale-110"><Play size={22} /></span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
