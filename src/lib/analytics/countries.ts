/*
 * Countries for the public site (Analytics, sign-up, the API route): the
 * ones where iFollowTheMoney is active, in the network's own order. Each
 * keeps the id the platform's data API uses (`country_id`), ISO codes,
 * capital, currency and the caption from the live Analytics page.
 *
 * To add a country where the network starts work, add its ISO2 code to
 * ACTIVE (its details are already in the full list below).
 */
export const ACTIVE = [
  "NG", // Nigeria
  "KE", // Kenya
  "MW", // Malawi
  "SS", // South Sudan
  "GM", // Gambia
  "ET", // Ethiopia
  "ZW", // Zimbabwe
  "LR", // Liberia
  "CM", // Cameroon
  "CV", // Cabo Verde
  "GH", // Ghana
  "SL", // Sierra Leone
] as const;

export type Country = {
  id: number;
  name: string;
  iso2: string;
  iso3: string;
  capital: string;
  currency: string;
  caption: string;
};

/** All African countries the platform knows (the live page's 54). */
const allCountries: Country[] = [
  {
    id: 1,
    name: "Nigeria",
    iso2: "NG",
    iso3: "NGA",
    capital: "Abuja",
    currency: "NGN",
    caption:
      "Nigeria is a federal republic comprising 36 states and the Federal Capital Territory, where the capital, Abuja, is located.",
  },
  {
    id: 2,
    name: "Cameroon",
    iso2: "CM",
    iso3: "CMR",
    capital: "Yaounde",
    currency: "XAF",
    caption:
      "Cameroon officially the Republic of Cameroon (French: République du Cameroun), is a country in west-central Africa.",
  },
  {
    id: 3,
    name: "Cabo Verde",
    iso2: "CV",
    iso3: "CPV",
    capital: "Praia",
    currency: "CVE",
    caption:
      "Officially the Republic of Cabo Verde, is an archipelago and island country in the central atlantic , consisting of ten volcanic islands with a combined land area of about 4,033 square kilometres (1,557 sq mi)",
  },
  {
    id: 4,
    name: "Gambia",
    iso2: "GM",
    iso3: "GMB",
    capital: "Banjul",
    currency: "GMD",
    caption:
      "The Gambia, country in western Africa situated on the Atlantic coast and surrounded by the neighbouring country of Senegal.",
  },
  {
    id: 5,
    name: "Kenya",
    iso2: "KE",
    iso3: "KEN",
    capital: "Nairobi",
    currency: "KES",
    caption:
      "Kenya, officially the Republic of Kenya (Swahili: Jamhuri ya Kenya), is a country in East Africa. With a population of more than 47.6 million in the 2019 census",
  },
  {
    id: 6,
    name: "Liberia",
    iso2: "LR",
    iso3: "LBR",
    capital: "Monrovia",
    currency: "LRD",
    caption:
      "Liberia officially the Republic of Liberia, is a country on the West African coast. It is bordered by Sierra Leone to its northwest, Guinea to its north",
  },
  {
    id: 7,
    name: "Ethiopia",
    iso2: "ET",
    iso3: "ETH",
    capital: "Addis Ababa",
    currency: "ETB",
    caption:
      "Ethiopia, country on the Horn of Africa. The country lies completely within the tropical latitudes and is relatively compact, with similar north-south and east-west dimensions",
  },
  {
    id: 8,
    name: "Libya",
    iso2: "LY",
    iso3: "LBY",
    capital: "Tripolis",
    currency: "LYD",
    caption:
      "Libya, country located in North Africa. Most of the country lies in the Sahara desert, and much of its population is concentrated along the coast and its immediate hinterland, where Tripoli (Ṭarābulus), the de facto capital, and Benghazi (Banghāzī), another major city, are located.",
  },
  {
    id: 9,
    name: "Malawi",
    iso2: "MW",
    iso3: "MWI",
    capital: "Lilongwe",
    currency: "MWK",
    caption:
      "Malawi shares international borders with Tanzania, Zambia and Mozambique. The country covers an area of 118,484 km², making it slightly larger than Bulgaria",
  },
  {
    id: 10,
    name: "South Sudan",
    iso2: "SS",
    iso3: "SSD",
    capital: "Juba",
    currency: "SSP",
    caption:
      "South Sudan, also called Southern Sudan, located in northeastern Africa. Its rich biodiversity includes lush savannas, swamplands, and rainforests that are home to many species of wildlife.",
  },
  {
    id: 11,
    name: "Algeria",
    iso2: "DZ",
    iso3: "DZA",
    capital: "Algiers",
    currency: "DZD",
    caption: "Algeria, largest country of Africa",
  },
  {
    id: 12,
    name: "Angola",
    iso2: "AO",
    iso3: "AGO",
    capital: "Luanda",
    currency: "AOA",
    caption: "Angola, country in southwestern Africa",
  },
  {
    id: 13,
    name: "Benin",
    iso2: "BJ",
    iso3: "BEN",
    capital: "Porto-Novo",
    currency: "XOF",
    caption: "Benin, country in West Africa",
  },
  {
    id: 14,
    name: "Botswana",
    iso2: "BW",
    iso3: "BWA",
    capital: "Gaborone",
    currency: "BWP",
    caption: "Botswana, country in Southern Africa",
  },
  {
    id: 15,
    name: "Burkina Faso",
    iso2: "BF",
    iso3: "BFA",
    capital: "Ouagadougou",
    currency: "XOF",
    caption: "Burkina Faso, landlocked country in West Africa",
  },
  {
    id: 16,
    name: "Burundi",
    iso2: "BI",
    iso3: "BDI",
    capital: "Gitega",
    currency: "BIF",
    caption: "Burundi, country in East Africa",
  },
  {
    id: 17,
    name: "Central African Republic",
    iso2: "CF",
    iso3: "CAF",
    capital: "Bangui",
    currency: "XAF",
    caption: "Central African Republic, landlocked country in Central Africa",
  },
  {
    id: 18,
    name: "Chad",
    iso2: "TD",
    iso3: "TCD",
    capital: "N'Djamena",
    currency: "XAF",
    caption: "Chad, landlocked country in north-central Africa",
  },
  {
    id: 19,
    name: "Comoros",
    iso2: "KM",
    iso3: "COM",
    capital: "Moroni",
    currency: "KMF",
    caption: "Comoros, sovereign archipelago island nation in the Indian Ocean",
  },
  {
    id: 20,
    name: "Congo",
    iso2: "CG",
    iso3: "COG",
    capital: "Brazzaville",
    currency: "XAF",
    caption: "Republic of the Congo, country in Central Africa",
  },
  {
    id: 21,
    name: "DR Congo",
    iso2: "CD",
    iso3: "COD",
    capital: "Kinshasa",
    currency: "CDF",
    caption: "Democratic Republic of the Congo, country in Central Africa",
  },
  {
    id: 22,
    name: "Djibouti",
    iso2: "DJ",
    iso3: "DJI",
    capital: "Djibouti",
    currency: "DJF",
    caption: "Djibouti, country located in the Horn of Africa",
  },
  {
    id: 23,
    name: "Egypt",
    iso2: "EG",
    iso3: "EGY",
    capital: "Cairo",
    currency: "EGP",
    caption:
      "Egypt, transcontinental country spanning the northeast corner of Africa and southwest corner of Asia",
  },
  {
    id: 24,
    name: "Equatorial Guinea",
    iso2: "GQ",
    iso3: "GNQ",
    capital: "Malabo",
    currency: "XAF",
    caption: "Equatorial Guinea, country located in Central Africa",
  },
  {
    id: 25,
    name: "Eritrea",
    iso2: "ER",
    iso3: "ERI",
    capital: "Asmara",
    currency: "ERN",
    caption: "Eritrea, country in the Horn of Africa",
  },
  {
    id: 26,
    name: "Eswatini",
    iso2: "SZ",
    iso3: "SWZ",
    capital: "Mbabane",
    currency: "SZL",
    caption: "Eswatini, country in Southern Africa",
  },
  {
    id: 27,
    name: "Gabon",
    iso2: "GA",
    iso3: "GAB",
    capital: "Libreville",
    currency: "XAF",
    caption: "Gabon, country along the Atlantic coast of Central Africa",
  },
  {
    id: 28,
    name: "Ghana",
    iso2: "GH",
    iso3: "GHA",
    capital: "Accra",
    currency: "GHS",
    caption: "Ghana, country along the Gulf of Guinea and the Atlantic Ocean",
  },
  {
    id: 29,
    name: "Guinea",
    iso2: "GN",
    iso3: "GIN",
    capital: "Conakry",
    currency: "GNF",
    caption: "Guinea, country in West Africa",
  },
  {
    id: 30,
    name: "Guinea-Bissau",
    iso2: "GW",
    iso3: "GNB",
    capital: "Bissau",
    currency: "XOF",
    caption: "Guinea-Bissau, country in West Africa",
  },
  {
    id: 31,
    name: "Ivory Coast",
    iso2: "CI",
    iso3: "CIV",
    capital: "Yamoussoukro",
    currency: "XOF",
    caption: "Ivory Coast, country located on the south coast of West Africa",
  },
  {
    id: 32,
    name: "Lesotho",
    iso2: "LS",
    iso3: "LSO",
    capital: "Maseru",
    currency: "LSL",
    caption: "Lesotho, country in Southern Africa",
  },
  {
    id: 33,
    name: "Madagascar",
    iso2: "MG",
    iso3: "MDG",
    capital: "Antananarivo",
    currency: "MGA",
    caption: "Madagascar, island country in the Indian Ocean",
  },
  {
    id: 34,
    name: "Mali",
    iso2: "ML",
    iso3: "MLI",
    capital: "Bamako",
    currency: "XOF",
    caption: "Mali, landlocked country in West Africa",
  },
  {
    id: 35,
    name: "Mauritania",
    iso2: "MR",
    iso3: "MRT",
    capital: "Nouakchott",
    currency: "MRU",
    caption: "Mauritania, country in Northwest Africa",
  },
  {
    id: 36,
    name: "Mauritius",
    iso2: "MU",
    iso3: "MUS",
    capital: "Port Louis",
    currency: "MUR",
    caption: "Mauritius, island nation in the Indian Ocean",
  },
  {
    id: 37,
    name: "Morocco",
    iso2: "MA",
    iso3: "MAR",
    capital: "Rabat",
    currency: "MAD",
    caption: "Morocco, country located in North Africa",
  },
  {
    id: 38,
    name: "Mozambique",
    iso2: "MZ",
    iso3: "MOZ",
    capital: "Maputo",
    currency: "MZN",
    caption: "Mozambique, country in Southeast Africa",
  },
  {
    id: 39,
    name: "Namibia",
    iso2: "NA",
    iso3: "NAM",
    capital: "Windhoek",
    currency: "NAD",
    caption: "Namibia, country in Southwest Africa",
  },
  {
    id: 40,
    name: "Niger",
    iso2: "NE",
    iso3: "NER",
    capital: "Niamey",
    currency: "XOF",
    caption: "Niger, landlocked country in West Africa",
  },
  {
    id: 41,
    name: "Rwanda",
    iso2: "RW",
    iso3: "RWA",
    capital: "Kigali",
    currency: "RWF",
    caption: "Rwanda, landlocked country in East Africa",
  },
  {
    id: 42,
    name: "Sao Tome & Principe",
    iso2: "ST",
    iso3: "STP",
    capital: "São Tomé",
    currency: "STN",
    caption:
      "São Tomé and Príncipe, island country off the western coast of Africa",
  },
  {
    id: 43,
    name: "Senegal",
    iso2: "SN",
    iso3: "SEN",
    capital: "Dakar",
    currency: "XOF",
    caption: "Senegal, country in West Africa",
  },
  {
    id: 44,
    name: "Seychelles",
    iso2: "SC",
    iso3: "SYC",
    capital: "Victoria",
    currency: "SCR",
    caption:
      "Seychelles, archipelagic state consisting of 115 islands in the Indian Ocean",
  },
  {
    id: 45,
    name: "Sierra Leone",
    iso2: "SL",
    iso3: "SLE",
    capital: "Freetown",
    currency: "SLL",
    caption: "Sierra Leone, country in West Africa",
  },
  {
    id: 46,
    name: "Somalia",
    iso2: "SO",
    iso3: "SOM",
    capital: "Mogadishu",
    currency: "SOS",
    caption: "Somalia, country in the Horn of Africa",
  },
  {
    id: 47,
    name: "South Africa",
    iso2: "ZA",
    iso3: "ZAF",
    capital: "Pretoria",
    currency: "ZAR",
    caption: "South Africa, country at the southern tip of Africa",
  },
  {
    id: 48,
    name: "Sudan",
    iso2: "SD",
    iso3: "SDN",
    capital: "Khartoum",
    currency: "SDG",
    caption: "Sudan, country in Northeast Africa",
  },
  {
    id: 49,
    name: "Tanzania",
    iso2: "TZ",
    iso3: "TZA",
    capital: "Dodoma",
    currency: "TZS",
    caption: "Tanzania, country in East Africa",
  },
  {
    id: 50,
    name: "Togo",
    iso2: "TG",
    iso3: "TGO",
    capital: "Lomé",
    currency: "XOF",
    caption: "Togo, country in West Africa",
  },
  {
    id: 51,
    name: "Tunisia",
    iso2: "TN",
    iso3: "TUN",
    capital: "Tunis",
    currency: "TND",
    caption: "Tunisia, country in North Africa",
  },
  {
    id: 52,
    name: "Uganda",
    iso2: "UG",
    iso3: "UGA",
    capital: "Kampala",
    currency: "UGX",
    caption: "Uganda, landlocked country in East Africa",
  },
  {
    id: 53,
    name: "Zambia",
    iso2: "ZM",
    iso3: "ZMB",
    capital: "Lusaka",
    currency: "ZMW",
    caption: "Zambia, landlocked country in south-central Africa",
  },
  {
    id: 54,
    name: "Zimbabwe",
    iso2: "ZW",
    iso3: "ZWE",
    capital: "Harare",
    currency: "ZWL",
    caption: "Zimbabwe, landlocked country in southern Africa",
  },
];

/** The active countries, in the order of ACTIVE. */
export const countries: Country[] = ACTIVE.map((iso2) => {
  const c = allCountries.find((x) => x.iso2 === iso2);
  if (!c) throw new Error(`Unknown country code ${iso2}`);
  return c;
});

export const countryById = new Map(countries.map((c) => [c.id, c]));
export const countryByIso3 = new Map(countries.map((c) => [c.iso3, c]));
