/* Pruebas de regresión de reglas de negocio NexoStock.
   Ejecutar: node evidencias/regresion_validaciones.js
*/
"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const source = fs.readFileSync(require("node:path").join(__dirname, "../app/app.js"), "utf8")
  .replace('document.addEventListener("DOMContentLoaded",()=>{window.nexoStock=new NexoStock();window.nexoStockUI=new NexoStockUI(window.nexoStock);});', "");
const memory = {};
const storage = {
  load(){ return memory.data || null; },
  save(data){ memory.data = JSON.parse(JSON.stringify(data)); }
};
const context = { console, localStorage: { getItem(){return null;}, setItem(){} }, Date, Math, Intl, Map, JSON, Error };
vm.runInNewContext(source + `
const model = new NexoStock(globalThis.__storage);
`, context);
const testSource = `
const model = new NexoStock(globalThis.__storage);
const customer = model.state.customers[0];
const originalName = customer.name;
assert.throws(() => model.updateCustomer(customer.id, {name: "   "}), /nombre del cliente/);
assert.equal(model.state.customers[0].name, originalName, "cliente permanece intacto si la validación falla");
const product = model.state.products[0];
product.stock = 5;
const beforeSales = model.state.sales.length;
assert.throws(() => model.registerSale(customer.id, [
  {productId: product.id, quantity: 3},
  {productId: product.id, quantity: 3}
]), /Stock insuficiente/);
assert.equal(product.stock, 5, "stock permanece intacto si líneas repetidas superan existencias");
assert.equal(model.state.sales.length, beforeSales, "no se registra venta parcial");
const sale = model.registerSale(customer.id, [
  {productId: product.id, quantity: 2},
  {productId: product.id, quantity: 2}
]);
assert.equal(product.stock, 1, "descuento consolidado correcto");
assert.equal(sale.items.length, 2, "se conservan líneas originales de la venta");
`;
const testContext = {console, assert, globalThis: {__storage: storage}, localStorage: {getItem(){return null;},setItem(){}}, Date, Math, Intl, Map, JSON, Error};
vm.runInNewContext(source + testSource, testContext, {filename:"nexostock-regression.js"});
console.log("OK: validación de cliente sin mutación parcial");
console.log("OK: cantidades repetidas consolidadas antes de descontar stock");
console.log("OK: venta válida descuenta existencias correctamente");
