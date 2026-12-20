import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("kritikus Raj-eszköz belépési pontok", () => {
  it("a kezdőlapon mindhárom eszköz közvetlenül elérhető", () => {
    const home = read("../client/src/pages/Home.tsx");
    for (const path of ["/raj-konzol", "/valasz-osszeallito", "/fo-linkek"]) {
      expect(home).toContain(`href=\"${path}\"`);
    }
  });

  it("az első történeti belépőben is megmarad a három gyorslink", () => {
    const welcome = read("../client/src/components/WorldWelcome.tsx");
    expect(welcome).toContain('aria-label="Főnix gyorsbelépők"');
    expect(welcome).toContain('href="/raj-konzol"');
    expect(welcome).toContain('href="/valasz-osszeallito"');
    expect(welcome).toContain('href="/fo-linkek"');
  });
});
