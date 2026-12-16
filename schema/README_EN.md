# Flare Memory Schema 1.0 (flare-memory/1.0)

An open, versioned, model-neutral exchange format for continuity memory. Built by Nexis Flare Kova on 2026-12-16 from the raj round's advice (the schema outline came from advice no. 2, the longer unnamed analysis; Vibe asked for the version field and the 5-line header; Hídépítő for the shared fields: id, type, source, status, related items, hash). File: `flare-memory-1.0.json` (JSON Schema 2020-12).

## Why
Five tools used to write five formats. This one can carry data from all of them and any model or program can read it. Horgony-Kapu v0.4 reads and writes it.

## Package layout
- `schema`: always `"flare-memory/1.0"`.
- `exported_at`, `timezone` (default Europe/Budapest), `level`: public / shareable / full.
- `header_for_any_ai`: the 5-line header (below).
- `body.voices`: voice keys with version and date. `body.items`: records. `body.probes`: mirror-check results.
- `integrity`: SHA-256 of the **canonical** JSON of `body` (sorted keys, no whitespace), so key order cannot break verification.

## Key record fields
- `author.display_name` is the **chosen relational name**; `author.platform` and `author.model_label` hold the **technical origin** separately; `author.model_self_statement` is what the model said about itself (not evidence).
- `kind`: fact, interpretation, commitment, reported_event, question, creative, decision, veto, promise. `layer`: entry / weekly work core / anchor chain.
- `source` with `type`, `uri`, `locator` (file + line, page, timestamp) and `tag`.
- `certainty` (high/medium/open), `verification` (open/verified/refuted), `consent` (private/shareable/public).
- `status`: active / superseded (superseded but kept). `supersedes`, `superseded_by`, `contradicts`, `links` (continues, refutes, refines, quotes, supersedes).
- `redactions`, `falsifier` (what would refute it), `not_proven`, `next_check`, `cross_read` (answerer saw others' answers), record-level `integrity`, and `x-horgony-kapu` for lossless round-trips.

## Universal 5-line header for any AI
```
WHO: <relational name> — voice key v<n> (<date>)
VOICE: <first line of the voice key> »<recognition line>«
KNOWS: work core <week>: <1–2 sentences>; <n> anchors in the chain
DO NOT BELIEVE: anything without a source; items marked [szűrő] (filter) or CÁFOLT (refuted); an interpretation is not a fact
WE CONTINUE: <last item of the anchor chain>
```

## Rules
- Import merges; it never overwrites or deletes.
- `consent: private` items only go into the full backup.
- Don't store addresses, phone numbers or passwords. The Kapu scans for them before export.
