import { WHATSAPP } from "@/constants/testIds";

export default function FloatingWhatsApp() {
  const message = encodeURIComponent("Hi Lead Troopers, I'd like to discuss a lead generation campaign for my business.");
  return (
    <a
      data-testid={WHATSAPP.fab}
      href={`https://wa.me/919594260575?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 group"
    >
      <span className="absolute inset-0 rounded-full bg-[#00D4AA]/60 pulse-ring" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#00D4AA] text-[#0A1628] shadow-[0_10px_40px_rgba(0,212,170,0.4)] transition-transform group-hover:scale-105">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7"><path d="M20.5 3.5A11 11 0 0 0 3.6 17.3L2 22l4.9-1.6A11 11 0 1 0 20.5 3.5Zm-8.5 18a9 9 0 0 1-4.6-1.3l-.3-.2-2.9 1 .9-2.9-.2-.3A9 9 0 1 1 12 21.5Zm5.2-6.7c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-1 1.1-.2.2-.4.2-.6.1-.3-.1-1.2-.4-2.3-1.4a8.7 8.7 0 0 1-1.6-2c-.2-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.7-1.7c-.2-.5-.4-.4-.6-.4H8c-.2 0-.5.1-.7.4a2.9 2.9 0 0 0-1 2.2c0 1.3.9 2.5 1 2.7.2.2 2 3 4.7 4.2 1.9.8 2.7.9 3.6.7.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4 0-.1-.2-.2-.5-.3Z"/></svg>
      </span>
    </a>
  );
}
