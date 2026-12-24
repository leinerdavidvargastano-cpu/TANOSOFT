import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PAGINAS } from "../datos/seo.js";
import { seo } from "../lib/seo.js";

test("títulos y descripciones: largo correcto y sin repetir", () => {
  const paginas = Object.entries(PAGINAS);
  for (const [ruta, p] of paginas) {
    assert.ok(p.titulo.length <= 60, `${ruta}: título de ${p.titulo.length}`);
    assert.ok(p.descripcion.length >= 70 && p.descripcion.length <= 160, `${ruta}: descripción de ${p.descripcion.length}`);
  }
  assert.equal(new Set(paginas.map(([, p]) => p.titulo)).size, paginas.length);
});

test("cada servicio tiene su texto para Google", () => {
  const slugs = [...readFileSync("datos/servicios.jsx", "utf8").matchAll(/^\s+slug: "([^"]+)"/gm)].map((m) => `/servicios/${m[1]}`);
  assert.deepEqual(slugs.sort(), Object.keys(PAGINAS).filter((r) => r.startsWith("/servicios/")).sort());
});

test("la imagen para compartir existe", () => {
  for (const ruta of Object.keys(PAGINAS)) assert.ok(existsSync("public" + seo(ruta).openGraph.images[0].url), ruta);
});
