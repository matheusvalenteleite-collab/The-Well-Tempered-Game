/** D2106: the browser build's MORE BACH and CHORALES (tools/touch/extras-split.ts): light stubs, each piece's notes fetched with its work's by loadPiece. */
import stubs from "virtual:extras-stub";
import loaders from "virtual:extras-loaders";
import { addLoaders } from "./pieces-source.web.ts";

addLoaders(loaders);
export const MORE_DATA: unknown = stubs.more;
export const CHORALE_DATA: unknown = stubs.chorales;
