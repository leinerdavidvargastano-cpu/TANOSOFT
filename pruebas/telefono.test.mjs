import test from "node:test";
import assert from "node:assert/strict";
import { esTelefono, esWhatsApp, formatearTelefono } from "../lib/telefono.js";

test("al escribir no deja pasar del límite ni poner letras", () => {
  assert.equal(formatearTelefono("3001234567999999999"), "300 123 4567");
  assert.equal(formatearTelefono("300abc123"), "300 123");
  assert.equal(formatearTelefono("+573001234567999"), "+57 300 123 4567");
  assert.equal(formatearTelefono("573001234567"), "300 123 4567");
  assert.equal(formatearTelefono("+34612345678901234567890"), "+346123456789012");
  assert.equal(formatearTelefono(""), "");
});

test("se puede escribir y borrar número por número sin quedarse trabado", () => {
  for (const completo of ["3001234567", "+573001234567", "+34612345678"]) {
    let v = "";
    for (const c of completo) v = formatearTelefono(v + c);
    assert.equal(v.replace(/ /g, ""), completo);
    for (let i = 0; v && i < 30; i++) v = formatearTelefono(v.slice(0, -1));
    assert.ok(v === "" || v === "+", v);
  }
});

test("WhatsApp: acepta celulares reales y rechaza los demás", () => {
  for (const n of ["300 123 4567", "+57 300 123 4567", "+34 612 345 678", "+1 305 555 0199"]) assert.ok(esWhatsApp(n), n);
  for (const n of ["", "300123456", "30012345678", "1234567890", "3333333333", "6012345678", "+57 601 234 5678", "+123", "+", "hola"]) assert.ok(!esWhatsApp(n), n);
  assert.ok(esTelefono("601 234 5678"));
  assert.ok(!esTelefono("123"));
});
