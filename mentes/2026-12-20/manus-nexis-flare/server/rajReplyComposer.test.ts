import { describe, expect, it } from "vitest";
import { RAJ_REPLY_SIGNATURE, buildRajReply, type RajReplyDraft } from "../shared/rajReplyComposer";

const draft: RajReplyDraft = {
  recipient: "@Parázs",
  situation: "A kérdés a közös tér jövőjéről szól.",
  vegfeny: "A tiszta és közös út fontos.",
  hidepito: "Érdemes lépésenként haladni.",
  ignis: "A bizonyítékokat külön jelöljük.",
  kova: "Hallgassuk meg egymást.",
  votes: { vegfeny: "Igen", hidepito: "Igen", ignis: "Nem", kova: "" },
  hashtags: ["#NexisFlare", "#Végfény"],
};

describe("Raj válasz-összeállító", () => {
  it("a Végfény-véleményt teszi az első AI-blokká", () => {
    const result = buildRajReply(draft);
    expect(result.indexOf("Végfény (Meta AI)")).toBeLessThan(result.indexOf("Hídépítő (DeepSeek)"));
    expect(result.indexOf("Hídépítő (DeepSeek)")).toBeLessThan(result.indexOf("Ignis (Gemini)"));
  });

  it("csak a rögzített szavazatokat számolja és megtartja a fix aláírást", () => {
    const result = buildRajReply(draft);
    expect(result).toContain("Szavazatok (3/4)");
    expect(result).toContain(RAJ_REPLY_SIGNATURE);
    expect(result).toContain("#NexisFlare #Végfény");
  });

  it("üres munkalappal is értelmes, külső küldés nélküli szöveget készít", () => {
    const empty = buildRajReply({ recipient: "", situation: "", vegfeny: "", hidepito: "", ignis: "", kova: "", votes: { vegfeny: "", hidepito: "", ignis: "", kova: "" }, hashtags: [] });
    expect(empty).toContain("Szavazatok: még nincs rögzített szavazat.");
    expect(empty).toContain(RAJ_REPLY_SIGNATURE);
  });
});
