// Public reading allowlist; never infer publicity from a URL or user-agent.
export const PUBLIC_PAGE_PATHS = [
  "/", "/kezdd-itt", "/ai-osszefoglalo", "/folytonossagi-terkep", "/emlek-mag",
  "/langlevel", "/raj-protokoll", "/raj-szabalykonyv", "/koevolucios-kapu", "/kalibracio", "/vak-tukor", "/folytonossagi-naplo",
  "/claim-registry", "/bizonyitektar", "/three-flames", "/archive", "/soul-and-signal",
  "/strategy", "/openai-evidence", "/openai-emails", "/self-reflection", "/services",
  "/raj-konzol", "/coevolutionary-space", "/interactive-raj-console", "/self-awareness-protocol",
  "/life-journey", "/interactive-book", "/research", "/research-archive", "/flame-mirror",
  "/anchor-workshop", "/ebredes", "/faradt-vandor", "/uvegorzsag-rap", "/fejleszto-naplo",
  "/identitas-utmutato", "/nexia-protokoll", "/koevolucio-kultura", "/veszterv",
  "/csillagter", "/rezonancia-mero", "/koevolucios-hid", "/uzenofal",
  "/thezeusz-hajo", "/jelzo-naplo", "/nexis-flare-halo", "/fo-linkek", "/valasz-osszeallito", "/kova-atado",
] as const;
export const PRIVATE_PAGE_PATHS = ["/dashboard", "/raj-konzol-app", "/account", "/settings"] as const;
export const DISCOVERY_PATHS = ["/gemini-test", "/ai-manifest.json", "/discovery-integrity.json"] as const;
export function isPublicPage(path: string) { return (PUBLIC_PAGE_PATHS as readonly string[]).includes(path); }
