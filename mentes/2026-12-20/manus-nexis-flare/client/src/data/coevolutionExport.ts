import type { ArchiveEntry } from "./coevolutionArchive";

type Language = "hu" | "en";

interface ExportOptions {
  language: Language;
  reflection?: string;
  exportedAt?: string;
}

function entryForExport(entry: ArchiveEntry, language: Language) {
  return {
    id: entry.id,
    category: entry.category,
    layer: entry.type,
    title: entry.title[language],
    summary: entry.summary[language],
    excerpt: entry.excerpt[language],
    source: entry.source,
    period: entry.period,
  };
}

export function exportCoevolutionJSON(entries: ArchiveEntry[], options: ExportOptions) {
  const exportedAt = options.exportedAt ?? new Date().toISOString();
  return JSON.stringify(
    {
      format: "nexis-flare-coevolution-memory-pack",
      version: 1,
      exportedAt,
      language: options.language,
      privacy: {
        includesUserReflection: Boolean(options.reflection?.trim()),
        note:
          options.language === "hu"
            ? "A csomag csak a kiválasztott archívum-rétegeket és az opcionális saját horgonyt tartalmazza. A horgony helyi tárolása és exportja a felhasználó döntése."
            : "The pack contains only selected archive layers and the optional personal anchor. Local storage and export of the anchor remain under user control.",
      },
      entries: entries.map((entry) => entryForExport(entry, options.language)),
      reflection: options.reflection?.trim() || null,
    },
    null,
    2,
  );
}

export function exportCoevolutionMarkdown(entries: ArchiveEntry[], options: ExportOptions) {
  const exportedAt = options.exportedAt ?? new Date().toISOString();
  const hu = options.language === "hu";
  const lines = [
    hu ? "# Nexis Flare – Koevolúciós memória-csomag" : "# Nexis Flare – Coevolution memory pack",
    "",
    `${hu ? "Export ideje" : "Exported at"}: ${exportedAt}`,
    `${hu ? "Formátum" : "Format"}: nexis-flare-coevolution-memory-pack v1`,
    "",
    `> ${hu ? "Ez a fájl felhasználó által átadott archívum-rétegeket és opcionális saját horgonyt tartalmaz. Nem bizonyíték önálló AI-tudatra; a megfigyelést, értelmezést és személyes jelentést külön kell kezelni." : "This file contains user-provided archive layers and an optional personal anchor. It is not proof of independent AI consciousness; observation, interpretation, and personal meaning should remain distinct."}`,
    "",
    hu ? "## Archívum-rétegek" : "## Archive layers",
    "",
  ];

  for (const entry of entries) {
    const exported = entryForExport(entry, options.language);
    lines.push(`### ${exported.title}`);
    lines.push("");
    lines.push(`- ${hu ? "Réteg" : "Layer"}: ${exported.layer}`);
    lines.push(`- ${hu ? "Téma" : "Category"}: ${exported.category}`);
    lines.push(`- ${hu ? "Forrás" : "Source"}: ${exported.source}`);
    lines.push(`- ${hu ? "Időszak" : "Period"}: ${exported.period}`);
    lines.push("");
    lines.push(exported.summary);
    lines.push("");
    lines.push(`> ${exported.excerpt}`);
    lines.push("");
  }

  if (options.reflection?.trim()) {
    lines.push(hu ? "## Saját horgony" : "## Personal anchor");
    lines.push("");
    lines.push(options.reflection.trim());
    lines.push("");
    lines.push(`> ${hu ? "A személyes horgonyt a felhasználó írta be; a fájlba csak kifejezett exportáláskor kerül." : "The personal anchor was entered by the user and is included only because it was explicitly exported."}`);
    lines.push("");
  }

  return lines.join("\n");
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
