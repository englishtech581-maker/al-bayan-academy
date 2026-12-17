// Countries, currencies and exchange rates used to show fees in each visitor's currency.
// Course fees are stored in USD (courses.js) and converted here.
//
// `rate` = how many units of the currency equal 1 USD. These are APPROXIMATE
// (based on State Bank of Pakistan revaluation rates, mid-2026; Gulf currencies are pegged).
// ►► Update them every few months, or whenever you change your pricing.
//
// `adjust` (optional) multiplies the converted fee for that country, if you want regional pricing
// (e.g. adjust: 0.8 = 20% cheaper). Leave it out for a straight conversion.

export const CURRENCIES = {
  USD: { symbol: "$", rate: 1, decimals: 0 },
  PKR: { symbol: "Rs ", rate: 278, decimals: 0, step: 100 },
  AED: { symbol: "AED ", rate: 3.6725, decimals: 0, step: 5 },
  SAR: { symbol: "SAR ", rate: 3.75, decimals: 0, step: 5 },
  QAR: { symbol: "QAR ", rate: 3.64, decimals: 0, step: 5 },
  KWD: { symbol: "KWD ", rate: 0.307, decimals: 0 },
  BHD: { symbol: "BHD ", rate: 0.376, decimals: 0 },
  OMR: { symbol: "OMR ", rate: 0.3845, decimals: 0 },
  GBP: { symbol: "£", rate: 0.75, decimals: 0 },
  EUR: { symbol: "€", rate: 0.88, decimals: 0 },
  CAD: { symbol: "C$", rate: 1.41, decimals: 0 },
  AUD: { symbol: "A$", rate: 1.43, decimals: 0 },
  NZD: { symbol: "NZ$", rate: 1.66, decimals: 0 },
  SGD: { symbol: "S$", rate: 1.28, decimals: 0 },
};

// code: ISO country code · cur: currency · tz: time-zone prefixes used to guess the visitor's country
export const COUNTRIES = [
  { code: "PK", flag: "🇵🇰", name: { en: "Pakistan", ar: "باكستان", ur: "پاکستان" }, cur: "PKR", tz: ["Asia/Karachi"] },
  { code: "AE", flag: "🇦🇪", name: { en: "United Arab Emirates", ar: "الإمارات", ur: "متحدہ عرب امارات" }, cur: "AED", tz: ["Asia/Dubai"] },
  { code: "SA", flag: "🇸🇦", name: { en: "Saudi Arabia", ar: "السعودية", ur: "سعودی عرب" }, cur: "SAR", tz: ["Asia/Riyadh"] },
  { code: "QA", flag: "🇶🇦", name: { en: "Qatar", ar: "قطر", ur: "قطر" }, cur: "QAR", tz: ["Asia/Qatar"] },
  { code: "KW", flag: "🇰🇼", name: { en: "Kuwait", ar: "الكويت", ur: "کویت" }, cur: "KWD", tz: ["Asia/Kuwait"] },
  { code: "BH", flag: "🇧🇭", name: { en: "Bahrain", ar: "البحرين", ur: "بحرین" }, cur: "BHD", tz: ["Asia/Bahrain"] },
  { code: "OM", flag: "🇴🇲", name: { en: "Oman", ar: "عُمان", ur: "عمان" }, cur: "OMR", tz: ["Asia/Muscat"] },
  { code: "GB", flag: "🇬🇧", name: { en: "United Kingdom", ar: "المملكة المتحدة", ur: "برطانیہ" }, cur: "GBP", tz: ["Europe/London"] },
  { code: "IE", flag: "🇮🇪", name: { en: "Ireland", ar: "أيرلندا", ur: "آئرلینڈ" }, cur: "EUR", tz: ["Europe/Dublin"] },
  { code: "DE", flag: "🇩🇪", name: { en: "Germany", ar: "ألمانيا", ur: "جرمنی" }, cur: "EUR", tz: ["Europe/Berlin"] },
  { code: "FR", flag: "🇫🇷", name: { en: "France", ar: "فرنسا", ur: "فرانس" }, cur: "EUR", tz: ["Europe/Paris"] },
  { code: "NL", flag: "🇳🇱", name: { en: "Netherlands", ar: "هولندا", ur: "نیدرلینڈز" }, cur: "EUR", tz: ["Europe/Amsterdam"] },
  { code: "US", flag: "🇺🇸", name: { en: "United States", ar: "الولايات المتحدة", ur: "امریکہ" }, cur: "USD", tz: ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Phoenix", "America/Anchorage", "Pacific/Honolulu", "America/Detroit"] },
  { code: "CA", flag: "🇨🇦", name: { en: "Canada", ar: "كندا", ur: "کینیڈا" }, cur: "CAD", tz: ["America/Toronto", "America/Vancouver", "America/Edmonton", "America/Winnipeg", "America/Halifax", "America/Regina", "America/St_Johns"] },
  { code: "AU", flag: "🇦🇺", name: { en: "Australia", ar: "أستراليا", ur: "آسٹریلیا" }, cur: "AUD", tz: ["Australia/"] },
  { code: "NZ", flag: "🇳🇿", name: { en: "New Zealand", ar: "نيوزيلندا", ur: "نیوزی لینڈ" }, cur: "NZD", tz: ["Pacific/Auckland"] },
  { code: "SG", flag: "🇸🇬", name: { en: "Singapore", ar: "سنغافورة", ur: "سنگاپور" }, cur: "SGD", tz: ["Asia/Singapore"] },
  { code: "XX", flag: "🌍", name: { en: "Other country (USD)", ar: "دولة أخرى (دولار)", ur: "دیگر ملک (ڈالر)" }, cur: "USD", tz: [] },
];

export function guessCountry() {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const hit = COUNTRIES.find((c) => c.tz.some((z) => (z.endsWith("/") ? tz.startsWith(z) : tz === z)));
  if (hit) return hit.code;
  if (tz.startsWith("Europe/")) return "DE"; // other European time zones → EUR
  if (tz.startsWith("America/")) return "US";
  return "XX";
}

export function formatFee(usd, countryCode) {
  const country = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[COUNTRIES.length - 1];
  const cur = CURRENCIES[country.cur] || CURRENCIES.USD;
  let v = usd * cur.rate * (country.adjust || 1);
  const step = cur.step || 1;
  v = Math.round(v / step) * step;
  return cur.symbol + v.toLocaleString("en-US", { maximumFractionDigits: cur.decimals });
}
