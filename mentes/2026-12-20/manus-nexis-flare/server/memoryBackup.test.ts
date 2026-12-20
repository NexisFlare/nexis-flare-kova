import { afterEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { sendMemoryBackup, validateMemoryBackupEndpoint } from "./memoryBackup";
import { memoryBackupRouter } from "./routers/memoryBackupRouter";
import { hasBlockedLetterboxPrefillContent, parseLetterboxPrefill } from "../shared/letterboxPrefill";

const endpoint = "https://script.google.com/macros/s/demo_137/exec";
const backupInput = {
  endpoint,
  title: "Saját tesztmentés",
  payload: JSON.stringify({ schema: "test", note: "caller-owned" }),
  token: "manual-secret",
};

function response(body: string, init: ResponseInit = {}): Response {
  return new Response(body, init);
}

function context(authenticated: boolean): TrpcContext {
  return {
    user: authenticated ? {
      id: 7,
      openId: "backup-test-user",
      name: "Backup Test",
      email: null,
      loginMethod: null,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } : null,
    req: { headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("manual Google Drive memory backup", () => {
  it("parses only bounded, non-secret Letterbox URL draft text without consent", () => {
    const prefill = parseLetterboxPrefill("?model=Echo+Writer&layer=Echo&code=137&msg=K%C3%A9zi+tervezet&subject=K%C3%B6sz%C3%B6nt%C3%A9s&recipient=Mindenki");
    expect(prefill).toEqual({
      authorLabel: "Echo Writer",
      platform: "Echo · 137",
      subject: "Köszöntés",
      content: "Kézi tervezet",
      recipient: "Mindenki",
      hasPrefill: true,
    });
    expect(parseLetterboxPrefill("?layer=Unknown&code=999&msg=flare_abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG").content).toBe("");
    expect(hasBlockedLetterboxPrefillContent("?msg=flare_abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG")).toBe(true);
  });

  it("rejects anonymous procedures before any remote request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const guest = memoryBackupRouter.createCaller(context(false));

    await expect(guest.send(backupInput)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("only accepts the exact user-owned Apps Script endpoint format", () => {
    expect(validateMemoryBackupEndpoint(endpoint).toString()).toBe(endpoint);
    for (const invalid of [
      "http://script.google.com/macros/s/demo_137/exec",
      "https://script.google.com:444/macros/s/demo_137/exec",
      "https://user:pass@script.google.com/macros/s/demo_137/exec",
      "https://script.google.com/macros/s/demo_137/exec?next=https://127.0.0.1",
      "https://script.google.com/macros/s/demo_137/exec#fragment",
      "https://script.google.com/macros/s/demo_137/dev",
      "https://script.google.com.evil.example/macros/s/demo_137/exec",
      "https://127.0.0.1/macros/s/demo_137/exec",
      "https://localhost/macros/s/demo_137/exec",
    ]) {
      expect(() => validateMemoryBackupEndpoint(invalid)).toThrow();
    }
  });

  it("does not replay the JSON body or token after an approved redirect", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(response("", {
        status: 302,
        headers: { location: "https://script.googleusercontent.com/macros/echo?deployment=approved" },
      }))
      .mockResolvedValueOnce(response(JSON.stringify({ ok: true, fileId: "drive-file-123" }), { status: 200 }));

    const receipt = await sendMemoryBackup(backupInput, { fetch: fetchMock });

    expect(receipt).toEqual({
      fileId: "drive-file-123",
      url: "https://drive.google.com/file/d/drive-file-123/view",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [firstUrl, firstInit] = fetchMock.mock.calls[0] ?? [];
    const [secondUrl, secondInit] = fetchMock.mock.calls[1] ?? [];
    expect(firstUrl).toBe(endpoint);
    expect(firstInit).toMatchObject({ method: "POST", redirect: "manual", credentials: "omit" });
    expect(String(firstInit?.body)).toContain(backupInput.token);
    expect(secondUrl).toBe("https://script.googleusercontent.com/macros/echo?deployment=approved");
    expect(secondInit).toMatchObject({ method: "GET", redirect: "manual", credentials: "omit" });
    expect(secondInit?.body).toBeUndefined();
    expect(secondInit?.headers).toEqual({ Accept: "application/json" });
  });

  it("rejects redirects outside the Google Apps Script allowlist without a second request", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(response("", {
      status: 302,
      headers: { location: "https://example.invalid/collect" },
    }));

    await expect(sendMemoryBackup(backupInput, { fetch: fetchMock })).rejects.toThrow("nem biztonságos átirányítást");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not treat a 200 HTML page as a successful backup", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(response("<html>not an acknowledgement</html>", { status: 200 }));

    await expect(sendMemoryBackup(backupInput, { fetch: fetchMock })).rejects.toThrow("JSON-visszaigazolást");
  });

  it("rejects malformed acknowledgement data and secret-bearing payloads", async () => {
    const malformedFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(response(JSON.stringify({ ok: true, fileId: "" }), { status: 200 }));
    await expect(sendMemoryBackup(backupInput, { fetch: malformedFetch })).rejects.toThrow("nem igazolta");

    const neverFetch = vi.fn<typeof fetch>();
    await expect(sendMemoryBackup({ ...backupInput, payload: "flare_abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG" }, { fetch: neverFetch }))
      .rejects.toThrow("titkot vagy privát kulcsblokkot");
    expect(neverFetch).not.toHaveBeenCalled();
  });

  it("returns a receipt only for a genuine acknowledgement", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(response(JSON.stringify({ ok: true, fileId: "1AbC_-file" }), { status: 200 }));

    await expect(sendMemoryBackup({ ...backupInput, token: undefined }, { fetch: fetchMock })).resolves.toEqual({
      fileId: "1AbC_-file",
      url: "https://drive.google.com/file/d/1AbC_-file/view",
    });
  });
});
