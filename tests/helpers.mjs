import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";

export const root = new URL("../", import.meta.url);

export async function readText(path) {
  return readFile(new URL(path, root), "utf8");
}

export function hasAll(text, values) {
  return values.filter((value) => !text.includes(value));
}

// Browsers refuse these ports (Fetch standard, "bad port", those above 1024). The system can hand one out.
const REFUSED = new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080]);

export async function listenForBrowser(server) {
  for (;;) {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    if (!REFUSED.has(port)) return port;
    await new Promise((resolve) => server.close(resolve));
  }
}

export async function withStaticServer(callback) {
  const prototypeRoot = new URL("../prototype/", import.meta.url);
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://127.0.0.1");
      // The server functions are not here: shared cards answer as they do while they are closed.
      if (url.pathname === "/api/cards") { response.writeHead(200, { "content-type": "application/json" }); response.end('{"open":false}'); return; }
      const relativePath = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
      const fileUrl = new URL(relativePath, prototypeRoot);
      const body = await readFile(fileUrl);
      const extension = extname(fileUrl.pathname);
      const contentType = extension === ".html"
        ? "text/html"
        : extension === ".css"
          ? "text/css"
          : (extension === ".js" || extension === ".mjs")
            ? "text/javascript"
            : ({ ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" }[extension] || "application/octet-stream");

      response.writeHead(200, { "content-type": contentType });
      response.end(body);
    } catch {
      response.writeHead(404, { "content-type": "text/plain" });
      response.end("Not found");
    }
  });

  const port = await listenForBrowser(server);

  try {
    return await callback(`http://127.0.0.1:${port}`);
  } finally {
    // The test is over: do not wait for a connection the browser still holds open.
    const closed = new Promise((resolve) => server.close(resolve));
    server.closeAllConnections();
    await closed;
  }
}

