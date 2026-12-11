import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("Kc is the products over the reactants, each raised to its coefficient", () => {
  // H2 + I2 <-> 2 HI with all three at 1 mol/L gives 4
  const k = E.Kc([{ conc: 2, coeff: 2 }], [{ conc: 1, coeff: 1 }, { conc: 1, coeff: 1 }]);
  close(k, 4, 1e-12, "two squared over one times one");
  // N2 + 3H2 <-> 2NH3
  const ammonia = E.Kc([{ conc: 0.5, coeff: 2 }], [{ conc: 0.2, coeff: 1 }, { conc: 0.3, coeff: 3 }]);
  close(ammonia, 0.25 / (0.2 * 0.027), 1e-12, "the ammonia synthesis");
  assert.throws(() => E.Kc([], [{ conc: 1 }]), /محتاج النواتج/);
  assert.throws(() => E.Kc([{ conc: 1 }], []), /محتاج المتفاعلات/);
});

test("Q uses the same expression at any moment", () => {
  const q = E.Qc([{ conc: 1, coeff: 1 }], [{ conc: 2, coeff: 1 }]);
  close(q, 0.5, 1e-12, "the reaction quotient now");
});

test("the direction of the shift comes from Q against K", () => {
  assert.equal(E.direction(0.5, 4).direction, 'forward', "Q below K runs forward");
  assert.match(E.direction(0.5, 4).arabic, /الأمامي/);
  assert.equal(E.direction(8, 4).direction, 'reverse', "Q above K runs back");
  assert.equal(E.direction(4, 4).direction, 'at equilibrium', "equal means no shift");
});

test("Kp and Kc convert with the change in moles of gas", () => {
  // N2 + 3H2 <-> 2NH3: delta n = -2
  const kp = E.Kp(0.5, -2, 500);
  close(kp, 0.5 * Math.pow(E.R * 500, -2), 1e-12, "Kp from Kc");
  close(E.KcFromKp(kp, -2, 500), 0.5, 1e-12, "and back");
  close(E.Kp(0.5, 0, 500), 0.5, 1e-12, "no change in moles means Kp equals Kc");
});

test("how far a simple A to B reaction goes", () => {
  const r = E.extent(1, 0, 3);
  close(r.change, 0.75, 1e-12, "three quarters of the way");
  close(r.aEquilibrium, 0.25, 1e-12, "what is left of A");
  close(r.bEquilibrium, 0.75, 1e-12, "and how much B appears");
  close(r.percentConverted, 75, 1e-12, "as a percentage");
  const withProduct = E.extent(1, 1, 1);
  close(withProduct.change, 0, 1e-12, "starting at the equilibrium amounts changes nothing");
  assert.throws(() => E.extent(0, 0, 1), /كمية ابتدائية/);
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => E.Kc([{ conc: -1 }], [{ conc: 1 }]), /سالب/);
  assert.throws(() => E.Kc([{ conc: 1, coeff: 0 }], [{ conc: 1 }]), /المعامل/);
  assert.throws(() => E.Kc([{ conc: 1 }], [{ conc: 0 }]), /مش معرّف/);
  assert.throws(() => E.Kp(0, 1, 300), /أكبر من صفر/);
  assert.throws(() => E.direction("abc", 1), /مش رقم/);
});