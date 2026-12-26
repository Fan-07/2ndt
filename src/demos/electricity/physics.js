// The physics behind the electricity lessons. Nothing here draws.
(function (root) {
  const K = 9e9;            // the value used in class
  const EPS0 = 8.85e-12;
  const E_CHARGE = 1.6e-19;

  const coulomb = (q1, q2, r, er = 1) => K * q1 * q2 / (er * r * r);
  const fieldOf = (q, r) => K * q / (r * r);
  const potentialOf = (q, r) => K * q / r;

  // Field and potential of several point charges in the picture's plane, in simple units (k = 1).
  function fieldAt(charges, x, y) {
    let ex = 0;
    let ey = 0;
    for (const { q, x: cx, y: cy } of charges) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.max(0.05, Math.hypot(dx, dy));
      ex += q * dx / d ** 3;
      ey += q * dy / d ** 3;
    }
    return { x: ex, y: ey, size: Math.hypot(ex, ey) };
  }
  const potentialAt = (charges, x, y) => charges.reduce((sum, { q, x: cx, y: cy }) => sum + q / Math.max(0.05, Math.hypot(x - cx, y - cy)), 0);

  // Null point on the line through two charges a distance d apart, measured from q1. Null if there is none.
  function nullPoint(q1, q2, d) {
    if (q1 === -q2) return null;
    const ratio = Math.sqrt(Math.abs(q2 / q1));
    if (q1 * q2 > 0) return d / (1 + ratio);
    return d / (1 - ratio); // negative: on the far side of q1
  }

  // Field of a charged sphere of radius 1 and total charge 1, at distance r from its centre (k = 1).
  const sphereField = (r, solidInsulator) => (r >= 1 ? 1 / (r * r) : solidInsulator ? r : 0);
  const spherePotential = (r) => (r >= 1 ? 1 / r : 1); // conducting

  const parallel = (...rs) => 1 / rs.reduce((sum, r) => sum + 1 / r, 0);
  const series = (...rs) => rs.reduce((sum, r) => sum + r, 0);
  // An endless ladder of 1 ohm along and 2 ohm across, cut off after n sections.
  function ladder(n) {
    let r = Infinity;
    for (let i = 0; i < n; i++) r = 1 + (r === Infinity ? 2 : parallel(2, r));
    return r;
  }
  const drift = (i, n, a) => i / (n * E_CHARGE * a);
  const atTemperature = (r0, alpha, th) => r0 * (1 + alpha * th);

  const api = { K, EPS0, E_CHARGE, coulomb, fieldOf, potentialOf, fieldAt, potentialAt, nullPoint, sphereField, spherePotential, parallel, series, ladder, drift, atTemperature };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Electric = api;
})(globalThis);
