import Link from "next/link";

export default function SpotifyCallbackPage() {
  return (
    <main className="grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(circle_at_top,#8f6744_0%,#402312_24%,#1b0f12_56%,#090608_100%)] px-6 text-white">
      <section className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-black/30 p-8 text-center shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <p className="text-[11px] uppercase tracking-[0.42em] text-amber-100/62">
          Spotify Callback
        </p>
        <h1 className="mt-4 font-[var(--font-display)] text-4xl leading-none text-amber-50 md:text-5xl">
          Giris Donusu Hazir
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-amber-50/72 md:text-base">
          Bu sayfa Spotify giris akisi icin ayrildi. Simdilik muzikler preview
          URL&apos;leriyle caliyor; ileride tam hesap baglantisi acilirsa donus
          burada islenecek.
        </p>
        <Link
          href="/"
          className="launch-button mt-8 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.28em] text-[#31190f]"
        >
          Ana Sayfaya Don
        </Link>
      </section>
    </main>
  );
}
