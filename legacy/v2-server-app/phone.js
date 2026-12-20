/* Phone helpers shared by the browser and the server (UMD). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NNPhone = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Canonical form: digits only with country code, e.g. 919961440644. Bare 10-digit numbers are Indian.
  function norm(p) {
    const d = String(p == null ? '' : p).replace(/\D/g, '');
    if (!d) return '';
    if (d.length === 10) return '91' + d;
    if (d.length === 11 && d[0] === '0') return '91' + d.slice(1);
    return d;
  }
  function display(p) {
    const n = norm(p);
    if (n.length === 12 && n.startsWith('91')) return '+91 ' + n.slice(2, 7) + ' ' + n.slice(7);
    return n ? '+' + n : '';
  }
  return { norm, display };
});
