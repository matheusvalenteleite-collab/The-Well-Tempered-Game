// Code audit, Phase 2 (D1054): the Vite plugin's virtual modules (tools/touch/pieces-split.ts).
declare module "virtual:pieces-stub" {
  const stubs: unknown;
  export default stubs;
}
declare module "virtual:pieces-loaders" {
  const loaders: Record<string, () => Promise<Record<string, unknown>>>;
  export default loaders;
}
/** D2106: the browser build's virtual modules for MORE BACH and CHORALES (tools/touch/extras-split.ts). */
declare module "virtual:extras-stub" {
  const stubs: { more: unknown; chorales: unknown; concertos: unknown };
  export default stubs;
}
declare module "virtual:extras-loaders" {
  const loaders: Record<string, () => Promise<Record<string, unknown>>>;
  export default loaders;
}
