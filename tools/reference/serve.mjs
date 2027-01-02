// A dev server with no hot reload for one checkout. usage: node serve.mjs <root> <port>
import { createServer } from "vite";
const [root, port] = process.argv.slice(2);
const s = await createServer({ root, logLevel: "error", server: { port: Number(port), strictPort: true, hmr: false, watch: null } });
await s.listen();
console.log("up");
