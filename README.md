# Scientific Calculator & Unit Converter

A fast, dark-themed scientific calculator and unit converter in one web page. No install, no build step.

**Live app:** https://3lcasanova.github.io/scientific-calculator-converter/

## Features

- Scientific keypad: sin, cos, tan and their inverses, ln, log₁₀, eˣ, 10ˣ, √, ³√, x², x³, xʸ, n!, 1/x, %, π, e and ANS
- DEG and RAD angle modes
- Live answer preview while you type, with automatic closing of open brackets
- History of the last 30 answers, tap one to reuse it
- Unit converter for length, weight and temperature, both directions, with the formula and an all-units overview
- "Send" button that moves a value between the calculator and the converter
- Full keyboard support: 0–9, + − * / ^ ( ) ! %, Enter, Backspace, Esc

## Run it

Open `index.html` in any browser. That's it.

## Tests

```
npm install
npm test
```

The tests open `index.html` in a simulated browser and check the calculator and converter answers.

On Codemagic, the `codemagic.yaml` workflow **Calculator tests** runs the same tests.

## Notes

- Very large or very small answers use scientific notation with a capital E (for example `1.5E+15`), so they never mix up with the constant e.
- Implicit multiplication works: `2π`, `3(4+1)`, `2e`.

---

Created by 𝐂𝓪sΔηⓞשα
