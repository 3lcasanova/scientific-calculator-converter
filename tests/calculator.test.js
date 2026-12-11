// Runs index.html in a simulated browser and checks the calculator and converter.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function openApp() {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true });
  const w = dom.window;
  const d = w.document;
  const app = {
    result: () => d.getElementById("resultDisplay").textContent,
    expr: () => d.getElementById("exprDisplay").textContent,
    key: (k) => d.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true })),
    type: (s) => [...s].forEach(app.key),
    press: (v) => {
      const b = [...d.querySelectorAll(".key-btn")].find((x) => x.dataset.val === v || x.dataset.action === v);
      if (!b) throw new Error(`No key ${v}`);
      b.click();
    },
    clear: () => app.press("clear"),
    w,
    d
  };
  return app;
}

const app = openApp();
function calc(name, steps, want) {
  test(name, () => {
    app.clear();
    steps(app);
    assert.equal(app.result(), want);
  });
}

calc("order of operations", (a) => { a.type("2+3*4"); a.key("Enter"); }, "14");
calc("power with negative exponent", (a) => { a.type("2^-3"); a.key("Enter"); }, "0.125");
calc("negative exponent from keypad", (a) => { a.press("2"); a.press("^"); a.press("-"); a.press("1"); a.press("evaluate"); }, "0.5");
calc("minus binds after power", (a) => { a.type("-2^2"); a.key("Enter"); }, "-4");
calc("10^x after a number", (a) => { a.press("2"); a.press("10^"); a.press("2"); a.press("evaluate"); }, "200");
calc("2e5 uses the e constant", (a) => { a.press("2"); a.press("e"); a.press("5"); a.press("evaluate"); }, "27.1828182846");
calc("second decimal point ignored", (a) => { a.type("1.2.3"); a.key("Enter"); }, "1.23");
calc("leading decimal point", (a) => { a.type(".5+1"); a.key("Enter"); }, "1.5");
calc("sin 30 in DEG", (a) => { a.press("sin("); a.type("30"); a.key("Enter"); }, "0.5");
calc("square root", (a) => { a.press("√("); a.type("9"); a.key("Enter"); }, "3");
calc("factorial", (a) => { a.type("5!"); a.key("Enter"); }, "120");
calc("negative answer squared", (a) => { a.type("0-2"); a.key("Enter"); a.press("²"); a.key("Enter"); }, "4");
calc("overflow", (a) => { a.type("10^400"); a.key("Enter"); }, "Overflow");
calc("divide by zero", (a) => { a.type("1/0"); a.key("Enter"); }, "Math Error");
calc("unbalanced bracket", (a) => { a.type("2)"); a.key("Enter"); }, "Syntax Error");
calc("e^-1", (a) => { a.press("e^"); a.type("-1"); a.key("Enter"); }, "0.367879441171");
calc("big answer continues", (a) => { a.type("10^15*1.5"); a.key("Enter"); a.press("²"); a.key("Enter"); }, "2.25E+30");
calc("scientific notation round trip", (a) => { a.type("10^20"); a.key("Enter"); a.type("/10^19"); a.key("Enter"); }, "10");
calc("power is right associative", (a) => { a.type("3^2^2"); a.key("Enter"); }, "81");
calc("implicit multiplication", (a) => { a.type("2(3+4)"); a.key("Enter"); }, "14");
calc("percent", (a) => { a.type("50%*8"); a.key("Enter"); }, "4");
calc("history value after digits", (a) => {
  a.type("0-5"); a.key("Enter"); a.type("3");
  a.d.querySelector(".history-item").click(); a.key("Enter");
}, "-15");

test("cos(π) in RAD", () => {
  const a = openApp();
  a.d.getElementById("btnRad").click();
  a.press("cos("); a.press("π"); a.key("Enter");
  assert.equal(a.result(), "-1");
});

test("unit converter", () => {
  const a = openApp();
  const fi = a.d.getElementById("fromInput");
  const ti = a.d.getElementById("toInput");
  const set = (el, v) => { el.value = v; el.dispatchEvent(new a.w.Event("input")); };
  a.d.getElementById("tabConv").click();
  set(fi, "1");
  assert.equal(ti.value, "3.28083989501");
  a.d.querySelector('[data-category="temperature"]').click();
  set(fi, "100");
  assert.equal(ti.value, "212");
  set(ti, "32");
  assert.equal(fi.value, "0");
  a.d.querySelector('[data-category="weight"]').click();
  set(fi, "1");
  assert.equal(ti.value, "2.20462262185");
});

test("send converter value into calculator", () => {
  const a = openApp();
  a.type("5");
  a.d.getElementById("tabConv").click();
  const fi = a.d.getElementById("fromInput");
  fi.value = "2"; fi.dispatchEvent(new a.w.Event("input"));
  a.d.getElementById("bridgeBtn").click();
  a.key("Enter");
  assert.equal(a.expr(), "5×6.56167979003");
  assert.equal(a.result(), "32.8083989501");
});

test("creator credit and no debug code", () => {
  assert.ok(html.includes("Created by <strong>𝐂𝓪sΔηⓞשα</strong>"));
  assert.ok(!/console\.(log|debug)|debugger/.test(html));
});
