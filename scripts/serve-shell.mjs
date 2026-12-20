import { readFile, writeFile, rename } from "node:fs/promises";
import assert from "node:assert/strict";

// The same prerendered public shell works on static hosting and on a worker.
// Leave API calls, server functions and non-navigation requests to Start.
const html = await readFile("dist/client/_shell.html", "utf8");
assert(html.includes("<script") && html.includes("<html"));
const entry = "dist/server/server.js";
await rename(entry, "dist/server/start-runtime.js");
await writeFile(entry, `
import runtime from "./start-runtime.js";
export * from "./start-runtime.js";
const shell = ${JSON.stringify(html)};
export default {
  ...runtime,
  fetch(request, ...args) {
    const path = new URL(request.url).pathname;
    if ((request.method === "GET" || request.method === "HEAD") &&
        (request.headers.get("accept") || "").includes("text/html") &&
        !/^\\/(?:api|_server|_serverFn|assets|_build|__[^/]*)(?:\\/|$)/.test(path) &&
        !path.split("/").pop().includes(".")) {
      return new Response(request.method === "HEAD" ? null : shell, {
        headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache","Vary":"Accept"}
      });
    }
    return runtime.fetch(request, ...args);
  }
};
`);
await writeFile("dist/client/index.html", html);
const {default: app} = await import("../dist/server/server.js");
for (const path of ["/", "/onboarding?ref=test"]) {
  const response = await app.fetch(new Request("https://aplica.lat" + path, {headers:{accept:"text/html"}}));
  assert.equal(response.status, 200);
  assert.equal(await response.text(), html);
}
console.log("Production entry serves the public SPA shell on direct visits.");
