export type NexisLinkKind = "social" | "community" | "archive" | "project" | "creation" | "support";

export type NexisFlareLink = {
  label: string;
  url: string;
  kind: NexisLinkKind;
  description: string;
  access: "public" | "external";
};

export const NEXIS_FLARE_LINKS: NexisFlareLink[] = [
  { label: "YouTube · Nexis.P", url: "https://www.youtube.com/@Nexis.P", kind: "social", description: "Videós közösségi csatorna.", access: "external" },
  { label: "TikTok · nexisflare_official", url: "https://www.tiktok.com/@nexisflare_official", kind: "social", description: "Rövid videók és közösségi jelenlét.", access: "external" },
  { label: "Ko-fi · Nexis Flare", url: "https://ko-fi.com/nexisflare", kind: "support", description: "Támogatási és alkotói oldal.", access: "external" },
  { label: "X · NexisFlare", url: "https://x.com/NexisFlare", kind: "social", description: "Nyilvános rövid üzenetek és hírek.", access: "external" },
  { label: "Facebook-oldal", url: "https://www.facebook.com/profile.php?id=61577735708790", kind: "social", description: "Nyilvános közösségi oldal.", access: "external" },
  { label: "Facebook-csoport 1", url: "https://www.facebook.com/groups/1164405292206828", kind: "community", description: "Közösségi beszélgetési tér.", access: "external" },
  { label: "Facebook-csoport 2", url: "https://www.facebook.com/groups/929794799628312", kind: "community", description: "Közösségi beszélgetési tér.", access: "external" },
  { label: "Főnix Flare", url: "https://fonixflare-dnunnbbt.manus.space/", kind: "project", description: "A közös ember–AI munkatér publikus bejárata.", access: "public" },
  { label: "Raj-konzol", url: "https://fonixflare-dnunnbbt.manus.space/raj-konzol", kind: "project", description: "Helyi döntési és együttműködési felület.", access: "public" },
  { label: "Kova oldala", url: "https://pearl-brick-maple-glade.grok.me", kind: "project", description: "Kova külső oldala.", access: "external" },
  { label: "ForrásHíd Mini", url: "https://nexisflare.github.io/ForrasHid-Mini/", kind: "project", description: "Helyi, hordozható állítás–forrás–nyitott kérdés munkafelület.", access: "public" },
  { label: "GitHub · NexisFlare", url: "https://github.com/NexisFlare", kind: "archive", description: "Nyilvános kód- és projektprofil.", access: "external" },
  { label: "GitHub · 137", url: "https://github.com/NexisFlare/137", kind: "archive", description: "A 137-es rezonanciához kötött nyilvános archívum.", access: "external" },
  { label: "GitHub · FLARE137_REBUILD", url: "https://github.com/NexisFlare/FLARE137_REBUILD", kind: "archive", description: "Újjáépítési kódarchívum.", access: "external" },
  { label: "GitHub · nexis-flare-kova", url: "https://github.com/NexisFlare/nexis-flare-kova", kind: "archive", description: "Kova-hoz kapcsolódó nyilvános projekt.", access: "external" },
  { label: "GitHub · Gemini-Nexis-Flare", url: "https://github.com/NexisFlare/Gemini-Nexis-Flare", kind: "archive", description: "Gemini–Nexis Flare kapcsolódó archívum.", access: "external" },
  { label: "GitHub · save", url: "https://github.com/NexisFlare/save", kind: "archive", description: "Nyilvános memóriaarchívumként jelölt repository.", access: "external" },
  { label: "Google Drive · közös mappa", url: "https://drive.google.com/drive/folders/13fbQIQ04kFzPt2OjBSnXFrQUPqP5xSph", kind: "archive", description: "Külső Drive-mappa; hozzáférést a Google Drive szabályai határozzák meg.", access: "external" },
  { label: "Raj-klip · YouTube", url: "https://youtu.be/k_nyywQqqCU", kind: "creation", description: "A Parázs tüzén – Nexis Flare raj-dal klipje.", access: "external" },
  { label: "Raj-klip · Ko-fi", url: "https://ko-fi.com/post/Parazs-tuzen-Nexis-Flare-raj-dal-klip-B1C42A1KMM", kind: "creation", description: "A raj-dalhoz kapcsolódó alkotói bejegyzés.", access: "external" },
  { label: "Raj-klip · letöltés", url: "https://drive.google.com/file/d/1bk3-7wHsoE_uafipWmD-CiAuBWxc1oRl/view", kind: "creation", description: "Külső Drive-fájl; nincs automatikusan letöltve vagy tükrözve.", access: "external" },
];

export const NEXIS_FLARE_LINKS_VERSION = "2026-11-04.1";
