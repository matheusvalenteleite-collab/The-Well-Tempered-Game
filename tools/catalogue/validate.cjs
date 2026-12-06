// A small JSON-Schema checker (no libraries: ajv is not installed). Handles what docs/catalogue/schema.json uses:
// type, enum, required, properties, additionalProperties (false or schema), items, minItems, uniqueItems,
// minimum, maximum, maxLength, pattern, propertyNames, $ref (#/$defs/x). Returns a list of error strings.
function validate(schema, data) {
  const errs = [];
  const root = schema;
  const ref = (r) => r.replace("#/", "").split("/").reduce((o, k) => o[k], root);
  const typeOk = (t, v) => t === "array" ? Array.isArray(v) : t === "object" ? v && typeof v === "object" && !Array.isArray(v) : t === "integer" ? Number.isInteger(v) : t === "number" ? typeof v === "number" : typeof v === t;
  function go(s, v, at) {
    if (s.$ref) return go(ref(s.$ref), v, at);
    if (s.enum && !s.enum.includes(v)) errs.push(`${at}: ${JSON.stringify(v)} not in enum ${JSON.stringify(s.enum)}`);
    if (s.type && !typeOk(s.type, v)) { errs.push(`${at}: expected ${s.type}`); return; }
    if (typeof v === "string") {
      if (s.pattern && !new RegExp(s.pattern).test(v)) errs.push(`${at}: "${v}" does not match ${s.pattern}`);
      if (s.maxLength && v.length > s.maxLength) errs.push(`${at}: longer than ${s.maxLength}`);
    }
    if (typeof v === "number") {
      if (s.minimum !== undefined && v < s.minimum) errs.push(`${at}: below ${s.minimum}`);
      if (s.maximum !== undefined && v > s.maximum) errs.push(`${at}: above ${s.maximum}`);
    }
    if (Array.isArray(v)) {
      if (s.minItems && v.length < s.minItems) errs.push(`${at}: fewer than ${s.minItems} items`);
      if (s.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size !== v.length) errs.push(`${at}: items not unique`);
      if (s.items) v.forEach((x, i) => go(s.items, x, `${at}[${i}]`));
    } else if (v && typeof v === "object") {
      for (const r of s.required || []) if (!(r in v)) errs.push(`${at}: missing "${r}"`);
      for (const k of Object.keys(v)) {
        if (s.propertyNames) go(s.propertyNames, k, `${at}.<key ${k}>`);
        if (s.properties && k in s.properties) go(s.properties[k], v[k], `${at}.${k}`);
        else if (s.additionalProperties === false) errs.push(`${at}: unexpected field "${k}"`);
        else if (s.additionalProperties && typeof s.additionalProperties === "object") go(s.additionalProperties, v[k], `${at}.${k}`);
      }
    }
  }
  go(schema, data, "$");
  return errs;
}
module.exports = { validate };
