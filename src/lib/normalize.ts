/**
 * Company-name normalization service.
 * Strips legal suffixes, collapses known aliases, and lowercases for matching.
 */

const SUFFIX_RE = /\b(llc|inc\.?|corp\.?|corporation|ltd\.?|limited|gmbh|plc|sa|s\.a\.|co\.|company|platforms?)\b/gi;
const PUNCT_RE = /[.,]/g;
const SPACE_RE = /\s+/g;

const ALIASES: Record<string, string> = {
  facebook: "meta",
  fb: "meta",
  "meta platforms": "meta",
  alphabet: "google",
  goog: "google",
  msft: "microsoft",
  aws: "amazon",
  amzn: "amazon",
  abnb: "airbnb",
  nflx: "netflix",
};

export function normalize(raw: string): string {
  const stripped = raw.toLowerCase().replace(PUNCT_RE, " ").replace(SUFFIX_RE, " ").replace(SPACE_RE, " ").trim();
  return ALIASES[stripped] ?? stripped;
}

export function slugify(name: string) {
  return normalize(name).replace(SPACE_RE, "-");
}
