// This is a dependency-free static website. The build validates its entry point
// and local asset references, then Cloudflare uploads public/ unchanged.
import { readFile, access } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
const html = await readFile(resolve(publicDir, "index.html"), "utf8");
const localLinks = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
for (const link of localLinks) {
  if (link.startsWith("#")) {
    if (!ids.has(link.slice(1))) throw new Error("Missing section: " + link);
  } else if (!/^(?:https?:|mailto:|tel:|\/\/)/.test(link)) {
    await access(resolve(publicDir, link.split("?")[0].replace(/^\//, "")));
  }
}
console.log("Build passed: static HTML, section links and assets validated.");
