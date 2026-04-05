import type { CountryCode } from "@/lib/countries";

type SpotifyTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

type SpotifyImage = {
  url: string;
  height: number | null;
  width: number | null;
};

type SpotifyTrackItem = {
  id: string;
  name: string;
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  artists: Array<{
    id: string;
    name: string;
  }>;
  album: {
    id: string;
    name: string;
    release_date: string;
    images: SpotifyImage[];
  };
};

type SpotifySearchResponse = {
  tracks: {
    items: SpotifyTrackItem[];
    total: number;
  };
};

type SearchTracksOptions = {
  limit?: number;
  market: CountryCode;
  offset?: number;
};

export type NostalgiaTrack = {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  imageUrl: string;
  previewUrl: string | null;
  previewSource: "spotify" | "itunes" | null;
  spotifyUrl: string;
};

let cachedToken: { accessToken: string; expiresAt: number } | null = null;
const previewCache = new Map<string, string | null>();
const searchCache = new Map<
  string,
  { tracks: NostalgiaTrack[]; expiresAt: number }
>();
const SEARCH_CACHE_TTL_MS = 1000 * 60 * 10;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatRetryWindow(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.ceil((seconds % 3600) / 60);

  if (hours <= 0) {
    return `${Math.max(minutes, 1)} dakika`;
  }

  if (minutes <= 0) {
    return `${hours} saat`;
  }

  return `${hours} saat ${minutes} dakika`;
}

function getRequiredEnv(name: "SPOTIFY_CLIENT_ID" | "SPOTIFY_CLIENT_SECRET") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured.`);
  }

  return value;
}

async function getSpotifyAccessToken() {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.accessToken;
  }

  const clientId = getRequiredEnv("SPOTIFY_CLIENT_ID");
  const clientSecret = getRequiredEnv("SPOTIFY_CLIENT_SECRET");
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64",
  );

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify token request failed: ${errorText}`);
  }

  const data = (await response.json()) as SpotifyTokenResponse;

  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + Math.max(data.expires_in - 60, 60) * 1000,
  };

  return cachedToken.accessToken;
}

type ITunesTrackResult = {
  artistName: string;
  trackName: string;
  previewUrl?: string;
};

type ITunesSearchResponse = {
  results: ITunesTrackResult[];
};

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function findITunesPreview(
  title: string,
  artist: string,
  countryCode: CountryCode,
) {
  const cacheKey = `${title}::${artist}::${countryCode}`;

  if (previewCache.has(cacheKey)) {
    return previewCache.get(cacheKey) ?? null;
  }

  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", `${title} ${artist}`);
  url.searchParams.set("entity", "song");
  url.searchParams.set("limit", "5");
  url.searchParams.set("country", countryCode.toLowerCase());

  const response = await fetch(url, {
    cache: "no-store",
  });

  if (!response.ok) {
    previewCache.set(cacheKey, null);
    return null;
  }

  const data = (await response.json()) as ITunesSearchResponse;
  const normalizedTitle = normalizeText(title);
  const normalizedArtist = normalizeText(artist.split(",")[0] ?? artist);

  const exactMatch =
    data.results.find((result) => {
      const resultTitle = normalizeText(result.trackName);
      const resultArtist = normalizeText(result.artistName);

      return (
        result.previewUrl &&
        resultTitle.includes(normalizedTitle) &&
        resultArtist.includes(normalizedArtist)
      );
    }) ?? data.results.find((result) => result.previewUrl);

  const previewUrl = exactMatch?.previewUrl ?? null;
  previewCache.set(cacheKey, previewUrl);

  return previewUrl;
}

function mapSpotifyTrack(track: SpotifyTrackItem): NostalgiaTrack {
  return {
    id: track.id,
    title: track.name,
    artist: track.artists.map((artist) => artist.name).join(", "),
    album: track.album.name,
    year: track.album.release_date.slice(0, 4),
    imageUrl: track.album.images[0]?.url ?? "",
    previewUrl: track.preview_url,
    previewSource: track.preview_url ? "spotify" : null,
    spotifyUrl: track.external_urls.spotify,
  };
}

function isSpotifyTrackItem(track: SpotifyTrackItem | NostalgiaTrack): track is SpotifyTrackItem {
  return typeof track.album !== "string";
}

function getTrackYear(track: SpotifyTrackItem | NostalgiaTrack) {
  return Number.parseInt(
    isSpotifyTrackItem(track) ? track.album.release_date : track.year,
    10,
  );
}

function isTrackWithinYearRange(
  track: SpotifyTrackItem | NostalgiaTrack,
  fromYear: number,
  toYear: number,
) {
  const releaseYear = getTrackYear(track);

  return Number.isInteger(releaseYear) && releaseYear >= fromYear && releaseYear <= toYear;
}

async function fetchSpotifyTracks(
  token: string,
  query: string,
  options: SearchTracksOptions,
) {
  const url = new URL("https://api.spotify.com/v1/search");
  const safeLimit = Math.min(Math.max(options.limit ?? 10, 1), 10);
  const safeOffset = Math.max(options.offset ?? 0, 0);

  url.searchParams.set("q", query);
  url.searchParams.set("type", "track");
  url.searchParams.set("limit", String(safeLimit));
  url.searchParams.set("offset", String(safeOffset));
  url.searchParams.set("market", options.market);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (response.ok) {
      const data = (await response.json()) as SpotifySearchResponse;
      return data.tracks.items;
    }

    if (response.status === 429) {
      const retryAfterHeader = response.headers.get("retry-after");
      const retryAfterSeconds = Number.parseInt(retryAfterHeader ?? "1", 10);
      const safeRetryAfterSeconds = Math.max(
        Number.isNaN(retryAfterSeconds) ? 1 : retryAfterSeconds,
        1,
      );

      // Spotify bazen saatler süren retry-after döndürüyor. Bu durumda
      // isteği bekletmek yerine hızlıca anlamlı bir hata dönmek daha güvenli.
      if (safeRetryAfterSeconds > 10 || attempt >= 2) {
        throw new Error(
          `Spotify rate limit aktif. Yaklasik ${formatRetryWindow(safeRetryAfterSeconds)} beklenmesi isteniyor. Spotify anahtarlarini yenileyip tekrar dene.`,
        );
      }

      await sleep(safeRetryAfterSeconds * 1000);
      continue;
    }

    const errorText = await response.text();
    throw new Error(`Spotify search failed: ${errorText}`);
  }

  return [];
}

async function searchTracksByMarketAndYear(
  token: string,
  fromYear: number,
  toYear: number,
  options: SearchTracksOptions,
) {
  const safeLimit = Math.min(Math.max(options.limit ?? 10, 1), 10);
  const yearQuery =
    fromYear === toYear ? `year:${fromYear}` : `year:${fromYear}-${toYear}`;
  const items = await fetchSpotifyTracks(token, yearQuery, {
    ...options,
    limit: safeLimit,
    offset: 0,
  });

  return items
    .filter((item) => isTrackWithinYearRange(item, fromYear, toYear))
    .map(mapSpotifyTrack)
    .slice(0, safeLimit);
}

export async function searchTracksByYearRange(
  fromYear: number,
  toYear: number,
  options: SearchTracksOptions,
) {
  const cacheKey = `${options.market}:${fromYear}:${toYear}:${options.limit ?? 10}`;
  const cachedResult = searchCache.get(cacheKey);

  if (cachedResult && cachedResult.expiresAt > Date.now()) {
    return cachedResult.tracks;
  }

  const token = await getSpotifyAccessToken();
  const safeLimit = Math.min(Math.max(options.limit ?? 10, 1), 10);
  const baseTracks = await searchTracksByMarketAndYear(
    token,
    fromYear,
    toYear,
    {
      ...options,
      limit: safeLimit,
    },
  );
  const filteredTracks = baseTracks.filter((track) =>
    isTrackWithinYearRange(track, fromYear, toYear),
  );

  const enrichedTracks = await Promise.all(
    filteredTracks.map(async (track) => {
      if (track.previewUrl) {
        return track;
      }

      const fallbackPreviewUrl = await findITunesPreview(
        track.title,
        track.artist,
        options.market,
      );

      if (!fallbackPreviewUrl) {
        return track;
      }

      return {
        ...track,
        previewUrl: fallbackPreviewUrl,
        previewSource: "itunes" as const,
      };
    }),
  );

  if (enrichedTracks.length > 0) {
    searchCache.set(cacheKey, {
      tracks: enrichedTracks,
      expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
    });
  }

  return enrichedTracks;
}
