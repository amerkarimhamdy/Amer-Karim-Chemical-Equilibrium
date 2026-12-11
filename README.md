# Amer Karim - Chemical Equilibrium

The equilibrium chapter of the Thanawiya chemistry course as a working page: the equilibrium constant from
concentrations, the reaction quotient and which way the reaction shifts, the conversion between Kc and Kp,
and how far a simple reaction goes before it settles.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Kc** from the products and reactants with their coefficients, using the same expression for the
  reaction quotient at any moment.
- **The direction**: Q against K, answered as forward, reverse or already at equilibrium, in Arabic on the
  page.
- **Kp = Kc (R T)^(delta n)** both ways, with R = 0.082057 L atm/(mol K), and the check that no change in
  the moles of gas leaves Kp equal to Kc.
- **How far it goes**: for a simple A to B reaction with a given Kc, the change, both equilibrium amounts
  and the percentage converted.
- Refusals: a negative concentration, a coefficient of zero, a reactant at zero concentration (which would
  divide by zero), a negative starting amount and text that is not a number all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/equilibrium.test.mjs` - the suite.

## License

MIT, Amer Karim.