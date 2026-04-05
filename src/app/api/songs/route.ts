import { isCountryCode } from "@/lib/countries";
import { NextRequest, NextResponse } from "next/server";
import { searchTracksByYearRange } from "@/lib/spotify";

const MIN_YEAR = 1960;
const MAX_YEAR = new Date().getFullYear();

function parseYear(value: string | null) {
  const year = Number(value);

  if (!Number.isInteger(year)) {
    return null;
  }

  return year;
}

export async function GET(request: NextRequest) {
  const fromYear = parseYear(request.nextUrl.searchParams.get("from"));
  const toYear = parseYear(request.nextUrl.searchParams.get("to"));
  const market = request.nextUrl.searchParams.get("market")?.toUpperCase() ?? "TR";

  if (!fromYear || !toYear) {
    return NextResponse.json(
      { error: "Baslangic ve bitis yili gerekli." },
      { status: 400 },
    );
  }

  if (
    fromYear < MIN_YEAR ||
    toYear > MAX_YEAR ||
    fromYear > toYear ||
    toYear - fromYear > 20
  ) {
    return NextResponse.json(
      {
        error: `Yil araligi ${MIN_YEAR}-${MAX_YEAR} arasinda olmali ve en fazla 20 yil secilebilmeli.`,
      },
      { status: 400 },
    );
  }

  if (!isCountryCode(market)) {
    return NextResponse.json(
      { error: "Gecerli bir ulke secmelisin." },
      { status: 400 },
    );
  }

  try {
    const tracks = await searchTracksByYearRange(fromYear, toYear, {
      market,
      limit: 10,
    });

    return NextResponse.json({
      range: { fromYear, toYear },
      market,
      total: tracks.length,
      tracks,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Beklenmeyen bir hata olustu.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
