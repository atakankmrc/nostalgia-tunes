"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type FormEvent,
  useEffect,
  useState,
} from "react";
import { COUNTRY_OPTIONS, getCountryLabel } from "@/lib/countries";
import type { NostalgiaTrack } from "@/lib/spotify";

type SearchResponse = {
  range: {
    fromYear: number;
    toYear: number;
  };
  market: string;
  total: number;
  tracks: NostalgiaTrack[];
  error?: string;
};

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 1960;

const STAGE_LAYOUT = [
  {
    size: 228,
    sleeveRotate: -8,
    drift: 0,
    floatX: 10,
    floatY: -12,
    shiftY: -18,
    spin: 20,
  },
  {
    size: 204,
    sleeveRotate: 7,
    drift: 1,
    floatX: -8,
    floatY: 10,
    shiftY: 10,
    spin: 18,
  },
  {
    size: 236,
    sleeveRotate: -5,
    drift: 2,
    floatX: 12,
    floatY: 10,
    shiftY: -8,
    spin: 24,
  },
  {
    size: 190,
    sleeveRotate: 9,
    drift: 3,
    floatX: -8,
    floatY: -10,
    shiftY: 14,
    spin: 16,
  },
  {
    size: 214,
    sleeveRotate: -10,
    drift: 4,
    floatX: 9,
    floatY: 12,
    shiftY: -4,
    spin: 22,
  },
  {
    size: 196,
    sleeveRotate: 8,
    drift: 5,
    floatX: -10,
    floatY: -10,
    shiftY: 20,
    spin: 19,
  },
  {
    size: 220,
    sleeveRotate: -7,
    drift: 6,
    floatX: 12,
    floatY: -8,
    shiftY: -16,
    spin: 26,
  },
  {
    size: 188,
    sleeveRotate: 6,
    drift: 7,
    floatX: -12,
    floatY: 8,
    shiftY: 14,
    spin: 17,
  },
  {
    size: 226,
    sleeveRotate: -8,
    drift: 8,
    floatX: 12,
    floatY: -10,
    shiftY: -20,
    spin: 23,
  },
  {
    size: 176,
    sleeveRotate: 12,
    drift: 9,
    floatX: -8,
    floatY: 12,
    shiftY: 16,
    spin: 15,
  },
] as const;

function formatYearRange(fromYear: number, toYear: number) {
  if (fromYear === toYear) {
    return String(fromYear);
  }

  return `${fromYear} - ${toYear}`;
}

function createRecordStyle(index: number): CSSProperties {
  const layout = STAGE_LAYOUT[index % STAGE_LAYOUT.length];

  return {
    ["--sleeve-rotation" as string]: `${layout.sleeveRotate}deg`,
    ["--drift-variant" as string]: String(layout.drift),
    ["--float-x" as string]: `${layout.floatX}px`,
    ["--float-y" as string]: `${layout.floatY}px`,
    ["--slot-shift-y" as string]: `${layout.shiftY}px`,
    ["--record-scale" as string]: `${(layout.size / 236).toFixed(2)}`,
    ["--spin-duration" as string]: `${layout.spin}s`,
    ["--drift-delay" as string]: `${(index % 6) * 0.55}s`,
    ["--drift-duration" as string]: `${7.5 + (index % 5) * 0.9}s`,
  };
}

function createPosterStyle(index: number): CSSProperties {
  const layout = STAGE_LAYOUT[index % STAGE_LAYOUT.length];
  const posterColumns = [11, 27, 43, 59, 75, 89];
  const posterRows = [22, 49, 76];
  const column = posterColumns[index % posterColumns.length];
  const row = posterRows[Math.floor(index / posterColumns.length) % posterRows.length];

  return {
    left: `${column}%`,
    top: `${row}%`,
    ["--poster-size" as string]: `${Math.max(120, Math.round(layout.size * 0.62))}px`,
    ["--poster-tilt" as string]: `${layout.sleeveRotate}deg`,
  };
}

function getGridColumns(width: number) {
  if (width < 520) {
    return 4;
  }

  if (width < 960) {
    return 5;
  }

  return 6;
}

export function SongSearch() {
  const [fromYear, setFromYear] = useState(1960);
  const [toYear, setToYear] = useState(1969);
  const [market, setMarket] = useState("TR");
  const [tracks, setTracks] = useState<NostalgiaTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchedRange, setSearchedRange] = useState("");
  const [searchedCountry, setSearchedCountry] = useState("");
  const [activeTrack, setActiveTrack] = useState<NostalgiaTrack | null>(null);
  const [isStageMode, setIsStageMode] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1400);
  const decadeMarks = [1960, 1970, 1980, 1990, 2000, 2010, 2020];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsStageMode(true);
    setLoading(true);
    setError("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(
        `/api/songs?from=${fromYear}&to=${toYear}&market=${market}`,
        { signal: controller.signal },
      );
      const data = (await response.json()) as SearchResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Sarkilar alinamadi.");
      }

      setTracks(data.tracks);
      setSearchedRange(formatYearRange(data.range.fromYear, data.range.toYear));
      setSearchedCountry(getCountryLabel(data.market));
      setActiveTrack(data.tracks[0] ?? null);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.name === "AbortError"
            ? "Arama normalden uzun surdu. Lutfen tekrar dene."
            : requestError.message
          : "Bir hata olustu.";

      setTracks([]);
      setSearchedRange("");
      setSearchedCountry("");
      setActiveTrack(null);
      setIsStageMode(false);
      setError(message);
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  function resetSearch() {
    setIsStageMode(false);
    setTracks([]);
    setActiveTrack(null);
    setSearchedRange("");
    setSearchedCountry("");
    setError("");
  }

  useEffect(() => {
    if (!activeTrack && tracks.length > 0) {
      setActiveTrack(tracks[0]);
    }
  }, [activeTrack, tracks]);

  useEffect(() => {
    function updateViewportWidth() {
      setViewportWidth(window.innerWidth);
    }

    updateViewportWidth();
    window.addEventListener("resize", updateViewportWidth);

    return () => {
      window.removeEventListener("resize", updateViewportWidth);
    };
  }, []);

  const displayRange = formatYearRange(fromYear, toYear);
  const gridColumns = getGridColumns(viewportWidth);
  const gridRows = Math.max(1, Math.ceil(tracks.length / gridColumns));
  const gridStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${gridRows}, minmax(0, 1fr))`,
  };

  if (!isStageMode) {
    return (
      <section className="relative z-10 grid h-dvh place-items-center overflow-hidden px-4 py-6 md:px-8">
        <div className="selector-vinyl selector-vinyl-left" />
        <div className="selector-vinyl selector-vinyl-right" />
        <div className="selector-poster selector-poster-left" />
        <div className="selector-poster selector-poster-right" />

        <form
          onSubmit={handleSubmit}
          className="selector-shell relative grid w-full max-w-5xl gap-8 overflow-hidden rounded-[2.75rem] border border-white/10 p-6 md:p-9"
        >
          <div className="selector-glow" />

          <header className="relative z-10 grid gap-4 text-center">
            <p className="mx-auto inline-flex rounded-full border border-amber-200/15 bg-black/20 px-4 py-2 text-[11px] uppercase tracking-[0.45em] text-amber-100/80">
              Nostalgia Tunes Archive
            </p>
            <h1 className="font-[var(--font-display)] text-5xl leading-[0.92] text-amber-50 md:text-7xl">
              Zamanin Tozunu
              <br />
              Kaldir.
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-8 text-amber-50/72 md:text-base">
              Yili ve ulkeyi sec. Sonra salon kararacak, afisler havalanacak
              ve plaklar sahnenin ortasinda sana dogru bakmaya baslayacak.
            </p>
          </header>

          <div className="relative z-10 grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <section className="grid gap-5 rounded-[2.2rem] border border-white/8 bg-black/22 p-5 md:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.35em] text-amber-100/62">
                  Donem
                </span>
                <span className="rounded-full border border-white/8 bg-white/5 px-4 py-2 font-[var(--font-display)] text-2xl text-amber-50">
                  {displayRange}
                </span>
              </div>

              <div className="grid gap-4">
                <label className="grid gap-2">
                  <span className="flex items-center justify-between text-[11px] uppercase tracking-[0.32em] text-amber-100/58">
                    <span>Baslangic</span>
                    <span>{fromYear}</span>
                  </span>
                  <input
                    type="range"
                    min={MIN_YEAR}
                    max={CURRENT_YEAR}
                    value={fromYear}
                    onChange={(event) => {
                      const nextValue = Number(event.target.value);
                      setFromYear(Math.min(nextValue, toYear));
                    }}
                    className="vinyl-slider"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="flex items-center justify-between text-[11px] uppercase tracking-[0.32em] text-amber-100/58">
                    <span>Bitis</span>
                    <span>{toYear}</span>
                  </span>
                  <input
                    type="range"
                    min={MIN_YEAR}
                    max={CURRENT_YEAR}
                    value={toYear}
                    onChange={(event) => {
                      const nextValue = Number(event.target.value);
                      setToYear(Math.max(nextValue, fromYear));
                    }}
                    className="vinyl-slider"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.28em] text-amber-100/45">
                  {decadeMarks.map((mark) => (
                    <span key={mark}>{mark}</span>
                  ))}
                </div>
              </div>
            </section>

            <section className="grid gap-5 rounded-[2.2rem] border border-white/8 bg-black/20 p-5 md:p-6">
              <div className="grid gap-2">
                <p className="text-xs uppercase tracking-[0.35em] text-amber-100/62">
                  Ulke Secimi
                </p>
                <p className="text-sm leading-7 text-amber-50/68">
                  Her ulke kendi muzik hafizasindan beslenen bir plak galerisi
                  aciyor. Bir ulke sec ve salonu o ruh haliyle doldur.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {COUNTRY_OPTIONS.map((country) => {
                  const isSelected = market === country.code;

                  return (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => setMarket(country.code)}
                      className={`country-chip ${isSelected ? "is-selected" : ""}`}
                    >
                      <span>{country.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="launch-button mt-2 inline-flex items-center justify-center rounded-full px-8 py-4 text-sm font-semibold uppercase tracking-[0.28em] text-[#31190f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Salon Hazirlaniyor" : "Sahneyi Ac"}
              </button>
            </section>
          </div>

          <footer className="relative z-10 grid gap-3 text-center">
            <p className="text-sm text-amber-50/62">
              Sayfa kaymaz. Arama sonrasinda bu panel tamamen kaybolur ve tam
              ekran plak galerisi acilir.
            </p>
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          </footer>
        </form>
      </section>
    );
  }

  return (
    <section className="relative z-10 h-dvh overflow-hidden p-3 md:p-4">
      <div className="stage-shell h-full">
        <section className="stage-main relative h-full overflow-hidden rounded-[2.6rem] border border-white/10">
          <div className="stage-lights" />
          <div className="stage-scanlines" />

          <header className="relative z-20 flex items-start justify-between gap-4 p-4 md:p-5">
            <div className="grid gap-2">
              <p className="text-[11px] uppercase tracking-[0.42em] text-amber-100/62">
                Grand Listening Room
              </p>
              <h2 className="font-[var(--font-display)] text-2xl leading-none text-amber-50 md:text-4xl">
                {searchedCountry} <span className="text-amber-200/55">•</span>{" "}
                {searchedRange}
              </h2>
              <p className="max-w-2xl text-xs leading-6 text-amber-50/68 md:text-sm">
                Tum plaklar tek bakista gorunsun diye salonu kompakt bir retro
                galeri duzenine cektim. Tikladigin plak alttaki oynaticida canlanir.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-full border border-white/8 bg-black/24 px-4 py-2 text-[11px] uppercase tracking-[0.32em] text-amber-100/68">
                {tracks.length} Kayit
              </div>
              <button
                type="button"
                onClick={resetSearch}
                className="rounded-full border border-white/10 bg-black/24 px-4 py-2 text-[11px] uppercase tracking-[0.34em] text-amber-100/80 transition hover:border-amber-200/35 hover:text-amber-50"
              >
                Yeni Arama
              </button>
            </div>
          </header>

          <div className="stage-floor pointer-events-none absolute inset-x-0 bottom-0 h-[24%]" />

          <div className="records-field relative h-[calc(100%-5.75rem)] min-h-[520px]">
            {!loading && tracks.length > 0 ? (
              <div className="poster-wall pointer-events-none absolute inset-0 z-0">
                {tracks.slice(0, 8).map((track, index) => (
                  <div
                    key={`${track.id}-poster`}
                    className="poster-node"
                    style={createPosterStyle(index)}
                  >
                    <div className="poster-frame">
                      {track.imageUrl ? (
                        <Image
                          src={track.imageUrl}
                          alt={`${track.album} poster`}
                          fill
                          sizes="180px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="poster-fallback">{track.year}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {loading ? (
              <div className="absolute inset-0 grid place-items-center px-6 text-center">
                <div className="rounded-[2rem] border border-white/10 bg-black/34 px-8 py-10">
                  <p className="text-[11px] uppercase tracking-[0.42em] text-amber-100/48">
                    Loading
                  </p>
                  <h3 className="mt-4 font-[var(--font-display)] text-4xl text-amber-50">
                    Perdeler Aciliyor
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-7 text-amber-50/66">
                    Secilen zaman araligina ait kapaklar duvarlara asiliyor,
                    plaklar salonun ortasina yerlestiriliyor.
                  </p>
                </div>
              </div>
            ) : tracks.length > 0 ? (
              <div
                className="records-grid absolute inset-x-2 bottom-28 top-2 z-10 grid content-stretch justify-items-stretch gap-1.5 px-1 sm:inset-x-4 sm:bottom-30 sm:gap-2 md:inset-x-5 md:bottom-32 md:gap-2.5 lg:inset-x-6 lg:bottom-34 lg:gap-3"
                style={gridStyle}
              >
                {tracks.map((track, index) => {
                  const isActive = activeTrack?.id === track.id;

                  return (
                    <div key={track.id} className="record-slot">
                      <button
                        type="button"
                        onClick={() => setActiveTrack(track)}
                        className={`record-node ${isActive ? "is-active" : ""}`}
                        style={createRecordStyle(index)}
                      >
                        <span className="record-motion">
                          <span className="record-sleeve">
                            {track.imageUrl ? (
                              <Image
                                src={track.imageUrl}
                                alt={`${track.album} kapagi`}
                                fill
                                sizes="240px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="record-sleeve-fallback">
                                {track.year}
                              </span>
                            )}
                          </span>

                          <span className="record-disc">
                            <span className="record-grooves" />
                            <span className="record-label">
                              {track.imageUrl ? (
                                <Image
                                  src={track.imageUrl}
                                  alt={`${track.album} label`}
                                  fill
                                  sizes="140px"
                                  className="object-cover"
                                />
                              ) : (
                                <span className="record-label-fallback">
                                  {track.year}
                                </span>
                              )}
                            </span>
                            <span className="record-hole" />
                            <span className="record-shine" />
                          </span>
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="absolute inset-0 grid place-items-center px-6 text-center">
                <div className="rounded-[2rem] border border-dashed border-white/10 bg-black/20 px-8 py-10">
                  <p className="text-[11px] uppercase tracking-[0.42em] text-amber-100/48">
                    Empty Room
                  </p>
                  <h3 className="mt-4 font-[var(--font-display)] text-4xl text-amber-50">
                    Bu salonda henuz plak yok
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-7 text-amber-50/66">
                    Yeni arama ile galeriyi tekrar kurabilirsin.
                  </p>
                </div>
              </div>
            )}
          </div>
          <aside className="player-dock absolute inset-x-2 bottom-2 z-20 md:inset-x-4 lg:inset-x-6">
            <div className="player-dock-glow" />
            <div className="player-dock-content relative z-10 grid gap-3 rounded-[1.9rem] border border-white/10 px-3 py-3 sm:px-4 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`player-mini-record ${activeTrack?.previewUrl ? "is-spinning" : ""}`}
                >
                  <span className="player-mini-surface">
                    <span className="player-mini-grooves" />
                    <span className="player-mini-label">
                      {activeTrack?.imageUrl ? (
                        <Image
                          src={activeTrack.imageUrl}
                          alt={`${activeTrack?.album ?? "Album"} plak etiketi`}
                          fill
                          sizes="84px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="player-record-fallback">
                          {activeTrack?.year ?? "PLAY"}
                        </span>
                      )}
                    </span>
                    <span className="player-mini-hole" />
                  </span>
                </div>

                <div className="grid gap-1">
                  <p className="text-[10px] uppercase tracking-[0.34em] text-amber-100/58">
                    Now Playing
                  </p>
                  <h3 className="max-w-[28ch] font-[var(--font-display)] text-xl leading-none text-amber-50 md:text-2xl">
                    {activeTrack ? activeTrack.title : "Bir Plak Sec"}
                  </h3>
                  <p className="text-xs leading-5 text-amber-50/68 md:text-sm">
                    {activeTrack
                      ? `${activeTrack.artist} • ${activeTrack.year}`
                      : "Sahnedeki plaklardan birine tikla."}
                  </p>
                </div>
              </div>

              <div className="grid gap-2 md:min-w-0">
                {activeTrack?.previewUrl ? (
                  <audio
                    key={activeTrack.id}
                    controls
                    autoPlay
                    className="player-dock-audio w-full"
                  >
                    <source src={activeTrack.previewUrl} />
                    Tarayici ses oynatmayi desteklemiyor.
                  </audio>
                ) : (
                  <div className="rounded-[1.2rem] border border-dashed border-white/10 bg-black/20 px-4 py-3 text-xs leading-5 text-amber-50/64 md:text-sm">
                    Bu plak icin onizleme yok. Spotify baglantisindan parcayi
                    acabilirsin.
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-amber-100/58">
                  <span>{activeTrack?.album ?? "Album secimi bekleniyor"}</span>
                  {activeTrack?.previewSource ? (
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-emerald-300/86">
                      {activeTrack.previewSource === "itunes"
                        ? "Apple Preview"
                        : "Spotify Preview"}
                    </span>
                  ) : null}
                </div>
              </div>

              {activeTrack ? (
                <a
                  href={activeTrack.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="spotify-link inline-flex items-center justify-center rounded-full px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-amber-50 md:px-5"
                >
                  Spotify&apos;da Ac
                </a>
              ) : null}
            </div>
          </aside>
        </section>
      </div>
    </section>
  );
}
