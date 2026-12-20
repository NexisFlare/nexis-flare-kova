/**
 * Normalizes whitespace only for comparison. Callers always receive text from
 * the original capture, so punctuation, capitalization, and line breaks in a
 * novel source block are never rewritten.
 */
export function normalizeReadingWhitespace(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(/\s+/g, " ").trim();
}

/**
 * True when candidate text was already captured, allowing for DOM/layout
 * whitespace differences between a portal and the root it was rendered in.
 */
export function hasCapturedReadingText(capturedText: string, candidateText: string): boolean {
  const candidate = normalizeReadingWhitespace(candidateText);
  return candidate.length > 0 && normalizeReadingWhitespace(capturedText).includes(candidate);
}

/**
 * A dialog may be rendered through a portal outside #root. Keep its historical
 * source text only when the root capture did not already include that dialog.
 */
export function appendPortalHistoricalGreeting(capturedRootText: string, greetingText: string): string {
  if (!greetingText.trim() || hasCapturedReadingText(capturedRootText, greetingText)) return capturedRootText;
  const separator = capturedRootText.trim() ? "\n\n" : "";
  return `${capturedRootText}${separator}Történeti belépő — a felületen megőrzött forrás\n${greetingText.trim()}`;
}

type ReadingBlock = { source: string; key: string };

function splitReadingBlocks(text: string): ReadingBlock[] {
  // A blank line is the capture format's section boundary. Do not split on
  // ordinary newlines: source quotations and preformatted multi-line passages
  // must remain one block.
  return text.replace(/\r\n?/g, "\n").split(/\n[ \t]*\n+/)
    .map(source => source.replace(/^\n+|\n+$/g, ""))
    .map(source => ({ source, key: normalizeReadingWhitespace(source) }))
    .filter(block => block.key.length > 0);
}

function pairKey(first: string, second: string): string {
  // This separator cannot be produced by the whitespace normalizer.
  return `${first}\u0000${second}`;
}

function isSubstantialSingleBlock(block: ReadingBlock): boolean {
  // Do not globally deduplicate short labels/headings. A long paragraph or a
  // multi-line passage is sufficiently specific to be a technical re-capture.
  return block.key.length >= 160 || (block.key.length >= 80 && block.source.includes("\n"));
}

/**
 * Appends only source blocks that are novel relative to an earlier capture.
 *
 * Later UI snapshots generally re-render nearly the entire page after an
 * accordion opens or a tab changes. This compares contiguous *block runs*,
 * not individual words or headings, so it removes that technical overlap while
 * retaining changed context and all repetitions already present in the first
 * capture. Matching uses normalized whitespace; appended blocks retain their
 * original captured spelling and multi-line formatting.
 */
export function appendNovelReading(previousText: string, incomingText: string): string {
  if (!incomingText.trim()) return previousText;
  if (!previousText.trim()) return incomingText;
  if (normalizeReadingWhitespace(previousText) === normalizeReadingWhitespace(incomingText)) return previousText;

  const previous = splitReadingBlocks(previousText);
  const incoming = splitReadingBlocks(incomingText);
  if (!previous.length || !incoming.length) return `${previousText}\n\n${incomingText}`;

  // Index pairs rather than individual blocks. That avoids stripping a common
  // short heading just because it happens to occur in two independently useful
  // sections. A repeated pair is strong evidence of a whole-view re-capture.
  const previousPairs = new Map<string, number[]>();
  for (let index = 0; index < previous.length - 1; index++) {
    const key = pairKey(previous[index].key, previous[index + 1].key);
    const positions = previousPairs.get(key);
    if (positions) positions.push(index);
    else previousPairs.set(key, [index]);
  }

  const novel: string[] = [];
  for (let incomingIndex = 0; incomingIndex < incoming.length;) {
    let longestRun = 0;
    if (incomingIndex < incoming.length - 1) {
      const candidates = previousPairs.get(pairKey(incoming[incomingIndex].key, incoming[incomingIndex + 1].key)) ?? [];
      // In repetitive feeds a pair can recur many times. The first 64 are more
      // than enough to find page-sized overlap without turning capture into a
      // quadratic scan over comments or buttons.
      for (const previousIndex of candidates.slice(0, 64)) {
        let length = 2;
        while (
          incomingIndex + length < incoming.length
          && previousIndex + length < previous.length
          && incoming[incomingIndex + length].key === previous[previousIndex + length].key
        ) length++;
        if (length > longestRun) longestRun = length;
      }
    }

    if (longestRun >= 2) {
      incomingIndex += longestRun;
      continue;
    }

    // A sole, substantial paragraph can be a complete compact page. This is
    // intentionally narrower than global block deduplication, preserving
    // ordinary repeated labels and headings in later snapshots.
    const sameSubstantialBlock = isSubstantialSingleBlock(incoming[incomingIndex])
      && previous.some(block => block.key === incoming[incomingIndex].key);
    if (!sameSubstantialBlock) novel.push(incoming[incomingIndex].source);
    incomingIndex++;
  }

  if (!novel.length) return previousText;
  return `${previousText}\n\n${novel.join("\n\n")}`;
}
