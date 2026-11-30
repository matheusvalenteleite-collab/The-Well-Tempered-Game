// Deep snapshot of every export of a module: values, Maps/Sets, and functions by source text.
const mod = await import(process.argv[2]);
const seen = new WeakMap<object, string>();
function ser(v: unknown, path: string): unknown {
  if (typeof v === "function") return "fn:" + v.toString();
  if (v === null || typeof v !== "object") return typeof v === "number" && !Number.isFinite(v) ? String(v) : v;
  if (seen.has(v)) return "ref:" + seen.get(v);
  seen.set(v, path);
  if (v instanceof Map) return { __map: [...v].map(([k, x], i) => [ser(k, path + ".k" + i), ser(x, path + "." + String(k))]) };
  if (v instanceof Set) return { __set: [...v].map((x, i) => ser(x, path + "[" + i + "]")) };
  if (ArrayBuffer.isView(v)) return { __typed: Array.from(v as unknown as ArrayLike<number>) };
  if (Array.isArray(v)) return v.map((x, i) => ser(x, path + "[" + i + "]"));
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(v).sort()) o[k] = ser((v as Record<string, unknown>)[k], path + "." + k);
  return o;
}
const out: Record<string, unknown> = {};
for (const k of Object.keys(mod).sort()) out[k] = ser(mod[k], k);
process.stdout.write(JSON.stringify(out, null, 1));
