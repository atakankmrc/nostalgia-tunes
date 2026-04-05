import { SongSearch } from "@/components/song-search";

export default function Home() {
  return (
    <main className="relative h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#8f6744_0%,#402312_24%,#1b0f12_56%,#090608_100%)] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute left-[8%] top-[10%] h-48 w-48 rounded-full bg-amber-200/12 blur-3xl" />
        <div className="absolute right-[10%] top-[18%] h-56 w-56 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="absolute bottom-[14%] left-[20%] h-64 w-64 rounded-full bg-rose-600/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:120px_120px] [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
      </div>

      <SongSearch />
    </main>
  );
}
