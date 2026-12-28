// GitHub Pages has no SPA fallback. Write one HTML file per route so direct
// links and refreshes work, plus a 404 page for unknown addresses.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Node strips the types; the catalog index imports component modules only on demand.
import { componentCatalog } from "../src/catalog/index.ts";

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
const shell = await readFile(join(dist, "index.html"), "utf8");
const titlePattern = /<title>[^<]*<\/title>/;
const descriptionPattern = /(<meta name="description" content=")[^"]*(")/;

const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function page(title, description) {
  if (!titlePattern.test(shell) || !descriptionPattern.test(shell)) throw new Error("index.html must contain a title and description.");
  return shell
    .replace(titlePattern, () => `<title>${escapeHtml(title)}</title>`)
    .replace(descriptionPattern, (_match, start, end) => `${start}${escapeHtml(description)}${end}`);
}

for (const { id, name, description } of componentCatalog) {
  const directory = join(dist, "components", id);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "index.html"), page(`${name} · FrilCraft`, description));
}

await mkdir(join(dist, "examples"), { recursive: true });
await writeFile(join(dist, "examples/index.html"), page("Examples · FrilCraft", "A product menu, a news card, and a video scene built with FrilCraft."));

const notFound = page("Not found · FrilCraft", "There is no component at this address.")
  .replace("</title>", '</title>\n    <meta name="robots" content="noindex" />');
await writeFile(join(dist, "404.html"), notFound);
console.log(`Prerendered ${componentCatalog.length} component page(s), the examples page, and 404.html.`);
