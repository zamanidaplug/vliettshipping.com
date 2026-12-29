'use client';
import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';

type Cfg = { enabled: boolean; type?: 'whatsapp' | 'embed'; position?: 'left' | 'right'; whatsapp?: { number: string; message: string }; embed?: string };

// Reads the admin's widget settings and shows a WhatsApp button or injects the pasted chat-provider snippet.
export default function ChatWidget() {
  const [cfg, setCfg] = useState<Cfg>();
  useEffect(() => { fetch('/api/widget').then((r) => r.json()).then(setCfg).catch(() => {}); }, []);
  useEffect(() => {
    if (!cfg?.enabled || cfg.type !== 'embed' || !cfg.embed) return;
    const box = document.createElement('div'); box.innerHTML = cfg.embed; // scripts inserted via innerHTML don't run, so re-create them
    const added: Element[] = [];
    box.querySelectorAll('script').forEach((old) => { const s = document.createElement('script'); [...old.attributes].forEach((a) => s.setAttribute(a.name, a.value)); s.text = old.text; document.body.appendChild(s); added.push(s); });
    return () => added.forEach((n) => n.remove());
  }, [cfg]);
  if (!cfg?.enabled || cfg.type !== 'whatsapp' || !cfg.whatsapp) return null;
  const href = `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(cfg.whatsapp.message)}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
      className={`fixed bottom-20 z-40 flex h-14 items-center gap-2 rounded-full bg-[#25d366] px-4 font-semibold text-white shadow-xl transition active:scale-95 lg:bottom-6 ${cfg.position === 'left' ? 'left-4' : 'right-4'}`}>
      <MessageCircle size={24} /><span className="hidden sm:inline">Chat with us</span>
    </a>
  );
}
