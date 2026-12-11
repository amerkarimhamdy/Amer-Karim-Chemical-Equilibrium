// Amer Karim Chemical Equilibrium - Kc, the reaction quotient, the direction and Kp (no DOM)
(function (root) {
  'use strict';
  var R = 0.082057; // L atm / (mol K)

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function term(species) {
    if (!species || typeof species !== 'object') throw new Error('محتاج قايمة تراكيز');
    var c = Number(species.conc);
    if (!isFinite(c)) throw new Error('التركيز مش رقم');
    if (c < 0) throw new Error('التركيز مش ممكن يكون سالب');
    var n = species.coeff === undefined ? 1 : Number(species.coeff);
    if (!isFinite(n) || n <= 0) throw new Error('المعامل لازم يكون أكبر من صفر');
    return Math.pow(c, n);
  }

  // Kc = product of the products raised to their coefficients over the reactants
  function Kc(products, reactants) {
    if (!Array.isArray(products) || !products.length) throw new Error('محتاج النواتج');
    if (!Array.isArray(reactants) || !reactants.length) throw new Error('محتاج المتفاعلات');
    var top = products.reduce(function (p, s) { return p * term(s); }, 1);
    var bottom = reactants.reduce(function (p, s) { return p * term(s); }, 1);
    if (bottom === 0) throw new Error('تركيز المتفاعل صفر، فالكسر مش معرّف');
    return top / bottom;
  }

  var Qc = Kc; // the same expression, used at any moment rather than at equilibrium

  // Which way the reaction shifts to reach equilibrium
  function direction(q, k) {
    var Q = pos(q, 'Q'), K = pos(k, 'K');
    var ratio = Q / K;
    var where = Math.abs(ratio - 1) < 1e-9 ? 'at equilibrium' : (Q < K ? 'forward' : 'reverse');
    return { ratio: ratio, direction: where, arabic: where === 'forward' ? 'الاتجاه للتفاعل الأمامي' : (where === 'reverse' ? 'الاتجاه للتفاعل العكسي' : 'في حالة اتزان') };
  }

  // Kp = Kc (R T)^(change in moles of gas)
  function Kp(KcValue, deltaN, tempK) {
    var k = pos(KcValue, 'Kc');
    var d = real(deltaN, 'فرق المولات');
    var T = pos(tempK, 'درجة الحرارة');
    return k * Math.pow(R * T, d);
  }
  function KcFromKp(KpValue, deltaN, tempK) {
    var k = pos(KpValue, 'Kp');
    var d = real(deltaN, 'فرق المولات');
    var T = pos(tempK, 'درجة الحرارة');
    return k / Math.pow(R * T, d);
  }

  // A simple A <-> B with initial amounts: how far it goes to reach Kc
  function extent(initialA, initialB, k) {
    var a = real(initialA, 'الكمية الابتدائية'), b = real(initialB, 'الناتج الابتدائي'), K = pos(k, 'Kc');
    if (a < 0 || b < 0) throw new Error('الكميات مش ممكن تكون سالبة');
    if (a + b <= 0) throw new Error('لازم يكون فيه كمية ابتدائية');
    // (b + x) / (a - x) = K  =>  x = (K a - b) / (1 + K)
    var x = (K * a - b) / (1 + K);
    if (a - x < -1e-12) throw new Error('مفيش حل ممكن بالكميات دي');
    return { change: x, aEquilibrium: Math.max(0, a - x), bEquilibrium: Math.max(0, b + x), percentConverted: a > 0 ? x / a * 100 : null };
  }

  var api = {
    R: R,
    Kc: Kc,
    Qc: Qc,
    direction: direction,
    Kp: Kp,
    KcFromKp: KcFromKp,
    extent: extent
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Equilibrium = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);