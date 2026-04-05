export const COUNTRY_OPTIONS = [
  {
    code: "TR",
    label: "Turkiye",
    seedArtists: [
      "Baris Manco",
      "Ajda Pekkan",
      "Sezen Aksu",
      "Mogollar",
      "Cem Karaca",
      "Nilufer",
      "Erkin Koray",
      "Kayahan",
      "Neco",
      "Fikret Kizilok",
      "Erol Buyukburc",
      "Emel Sayin",
      "Zeki Muren",
      "Muzeyyen Senar",
      "Bulent Ersoy",
      "Selda Bagcan",
      "Edip Akbayram",
      "Yesim",
      "Ersen",
      "Alpay",
    ],
  },
  {
    code: "US",
    label: "Amerika",
    seedArtists: [
      "Elvis Presley",
      "Aretha Franklin",
      "Stevie Wonder",
      "Frank Sinatra",
      "Marvin Gaye",
      "Diana Ross",
      "Michael Jackson",
      "Donna Summer",
      "Carpenters",
      "Billy Joel",
      "Ray Charles",
      "Bee Gees",
    ],
  },
  {
    code: "GB",
    label: "Birlesik Krallik",
    seedArtists: [
      "The Beatles",
      "David Bowie",
      "Queen",
      "Elton John",
      "The Rolling Stones",
      "Dusty Springfield",
      "The Kinks",
      "The Who",
      "George Michael",
      "Cliff Richard",
    ],
  },
  {
    code: "DE",
    label: "Almanya",
    seedArtists: [
      "Scorpions",
      "Nena",
      "Boney M.",
      "Kraftwerk",
      "Nico",
      "Falco",
      "Sandra",
      "Alphaville",
    ],
  },
  {
    code: "FR",
    label: "Fransa",
    seedArtists: [
      "Charles Aznavour",
      "Francoise Hardy",
      "Serge Gainsbourg",
      "Edith Piaf",
      "France Gall",
      "Dalida",
      "Johnny Hallyday",
      "Claude Francois",
    ],
  },
  {
    code: "IT",
    label: "Italya",
    seedArtists: [
      "Adriano Celentano",
      "Mina",
      "Eros Ramazzotti",
      "Lucio Battisti",
      "Toto Cutugno",
      "Patty Pravo",
      "Umberto Tozzi",
      "Ricchi E Poveri",
    ],
  },
  {
    code: "ES",
    label: "Ispanya",
    seedArtists: [
      "Julio Iglesias",
      "Rocio Jurado",
      "Mecano",
      "Raphael",
      "Nino Bravo",
      "Camilo Sesto",
      "Jose Luis Perales",
      "Massiel",
    ],
  },
  {
    code: "BR",
    label: "Brezilya",
    seedArtists: [
      "Caetano Veloso",
      "Gilberto Gil",
      "Elis Regina",
      "Gal Costa",
      "Jorge Ben Jor",
      "Tim Maia",
      "Roberto Carlos",
      "Milton Nascimento",
    ],
  },
  {
    code: "JP",
    label: "Japonya",
    seedArtists: [
      "Hikaru Utada",
      "Mariya Takeuchi",
      "Yumi Matsutoya",
      "Seiko Matsuda",
      "Yellow Magic Orchestra",
      "Akina Nakamori",
      "Anri",
      "Tatsuro Yamashita",
    ],
  },
] as const;

export type CountryCode = (typeof COUNTRY_OPTIONS)[number]["code"];

export function isCountryCode(value: string): value is CountryCode {
  return COUNTRY_OPTIONS.some((country) => country.code === value);
}

export function getCountryLabel(code: string) {
  return COUNTRY_OPTIONS.find((country) => country.code === code)?.label ?? code;
}

export function getCountrySeedArtists(code: CountryCode) {
  return COUNTRY_OPTIONS.find((country) => country.code === code)?.seedArtists ?? [];
}
