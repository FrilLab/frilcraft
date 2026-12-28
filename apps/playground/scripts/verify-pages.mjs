// Serve the production output the way GitHub Pages does: below the repository
// path, with directory indexes and 404.html, and without an SPA fallback.
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { componentCatalog } from "../src/catalog/index.ts";

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
const base = "/frilcraft/";
const contentTypes = {
  ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp",
};

export function createPagesServer() {
  return createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    const send = async (status, file) => {
      const extension = file.slice(file.lastIndexOf("."));
      const body = await readFile(file);
      response.writeHead(status, { "content-type": contentTypes[extension] ?? "application/octet-stream" }).end(body);
    };
    const file = pathname.startsWith(base) ? join(dist, decodeURIComponent(pathname.slice(base.length))) : null;
    const info = file?.startsWith(dist) ? await stat(file).catch(() => null) : null;
    if (info?.isFile()) return send(200, file);
    if (info?.isDirectory() && await stat(join(file, "index.html")).catch(() => null)) {
      if (pathname.endsWith("/")) return send(200, join(file, "index.html"));
      return response.writeHead(301, { location: `${request.url.replace(pathname, `${pathname}/`)}` }).end();
    }
    return send(404, join(dist, "404.html"));
  });
}

async function verify() {
  const server = createPagesServer();
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    const assets = new Set();
    const routes = ["", "examples", ...componentCatalog.map(({ id }) => `components/${id}`)];
    for (const route of routes) {
      const response = await fetch(`${origin}${base}${route}`);
      assert.equal(response.status, 200, `/${route} must open directly.`);
      const html = await response.text();
      for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
        assert.ok(url.startsWith(base), `${url} on /${route} must stay below ${base}.`);
        assets.add(url);
      }
      const entry = componentCatalog.find(({ id }) => route.endsWith(`/${id}`));
      if (entry) assert.ok(html.includes(`<title>${entry.name} · FrilCraft</title>`), `/${route} must have its own title.`);
    }
    for (const { id, previewImage, motionImage } of componentCatalog) {
      assert.ok(previewImage && !previewImage.startsWith("/"), `${id} needs a preview image path relative to the public base.`);
      assets.add(`${base}${previewImage}`);
      if (motionImage) {
        assert.ok(!motionImage.startsWith("/"), `${id} needs a motion image path relative to the public base.`);
        assert.match(await readFile(join(dist, motionImage), "utf8"), /prefers-reduced-motion: no-preference/, `${motionImage} must move only when motion is welcome.`);
        assets.add(`${base}${motionImage}`);
      }
    }

    // Root-absolute URLs inside chunks would leave the repository path.
    const files = await readdir(join(dist, "assets"));
    for (const file of files.filter((name) => /\.(?:js|css)$/.test(name))) {
      const text = await readFile(join(dist, "assets", file), "utf8");
      assert.doesNotMatch(text, /["'(]\/(?:assets|previews|samples)\//, `${file} contains a root-absolute asset URL.`);
      assets.add(`${base}assets/${file}`);
    }
    for (const file of await readdir(join(dist, "samples/image-compare"))) assets.add(`${base}samples/image-compare/${file}`);
    for (const url of assets) assert.equal((await fetch(origin + url)).status, 200, `${url} must load.`);

    const missing = await fetch(`${origin}${base}components/missing`);
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /<title>Not found/);
    console.log(`GitHub Pages output verified: ${routes.length} routes and ${assets.size} assets below ${base}.`);
  } finally {
    server.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await verify();
