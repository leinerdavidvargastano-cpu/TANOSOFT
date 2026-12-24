import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { LECCIONES, rutaPortada, rutaVideo } from "../datos/escuela.js";

test("cada lección tiene su video, su portada y sus logos", () => {
  assert.equal(new Set(LECCIONES.map((l) => l.id)).size, LECCIONES.length);
  for (const l of LECCIONES) {
    const archivos = [rutaVideo(l.id), rutaPortada(l.id), ...l.logos.map((x) => `/img/tecnologias/${x}.svg`)];
    for (const a of archivos) assert.ok(existsSync("public" + a), `falta ${a}`);
  }
});
