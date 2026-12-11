// CSS Modules stub: `styles.foo` resolves to the class name itself.
module.exports = new Proxy(Object.create(null), {
  get: (target, key) => (key === '__esModule' ? false : String(key)),
});
