import { createReadStream, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createGzip } from "node:zlib";

const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

function isInsideRepo(candidate) {
  const resolved = resolve(candidate);
  return resolved === REPO_ROOT || resolved.startsWith(`${REPO_ROOT}${sep}`);
}

export function confineToRepo(input) {
  if (typeof input !== "string" || input.length === 0 || input.includes("\0")) {
    throw new Error(`directory must stay inside the repository: ${input}`);
  }
  const resolved = resolve(REPO_ROOT, input);
  if (!isInsideRepo(resolved)) {
    throw new Error(`directory must stay inside the repository: ${input}`);
  }
  return resolved;
}

const COMPRESSIBLE = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".svg",
  ".txt",
  ".xml",
  ".webmanifest",
]);

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

function collectStaticFiles(root) {
  const files = new Map();
  const stack = [{ dir: root, urlPrefix: "" }];
  while (stack.length > 0) {
    const { dir, urlPrefix } = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = resolve(dir, entry.name);
      if (!isInsideRepo(fullPath)) continue;
      const urlPath = `${urlPrefix}/${entry.name}`;
      if (entry.isDirectory()) {
        stack.push({ dir: fullPath, urlPrefix: urlPath });
      } else if (entry.isFile() || statSync(fullPath).isFile()) {
        files.set(urlPath, fullPath);
      }
    }
  }
  return files;
}

function lookupStaticFile(staticFiles, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent((urlPath ?? "/").split("?")[0]);
  } catch {
    return null;
  }
  if (decoded === "/") {
    return staticFiles.get("/index.html") ?? null;
  }
  if (decoded.endsWith("/")) {
    return staticFiles.get(`${decoded}index.html`) ?? null;
  }
  return staticFiles.get(decoded) ?? staticFiles.get(`${decoded}/index.html`) ?? null;
}

function wantsGzip(request) {
  return /\bgzip\b/.test(request.headers["accept-encoding"] ?? "");
}

function cacheControl(urlPath) {
  let path = "/";
  try {
    path = decodeURIComponent((urlPath ?? "/").split("?")[0]);
  } catch {
    return "no-cache";
  }
  if (path.startsWith("/assets/css/") || path.startsWith("/assets/js/")) {
    return "public, max-age=31536000, immutable";
  }
  if (path.startsWith("/assets/")) {
    return "public, max-age=604800, must-revalidate";
  }
  return "no-cache";
}

export function startLighthouseServer({ directory, port = 4173, host = "127.0.0.1" }) {
  const root = confineToRepo(directory);
  const staticFiles = collectStaticFiles(root);
  const server = createServer((request, response) => {
    const filePath = lookupStaticFile(staticFiles, request.url ?? "/");
    if (!filePath) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const extension = extname(filePath);
    const headers = {
      "content-type": TYPES[extension] ?? "application/octet-stream",
      "cache-control": cacheControl(request.url ?? "/"),
    };
    const compress = wantsGzip(request) && COMPRESSIBLE.has(extension);
    if (compress) {
      headers["content-encoding"] = "gzip";
      headers.vary = "Accept-Encoding";
    }

    response.writeHead(200, headers);
    const stream = createReadStream(filePath);
    if (compress) {
      stream.pipe(createGzip()).pipe(response);
      return;
    }
    stream.pipe(response);
  });

  return new Promise((resolveServer, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      const address = server.address();
      resolveServer({
        port: typeof address === "object" && address ? address.port : port,
        close: () =>
          new Promise((resolveClose, rejectClose) => {
            server.close((error) => (error ? rejectClose(error) : resolveClose()));
          }),
      });
    });
  });
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    const directory = confineToRepo(process.argv[2] ?? "_site");
    const port = Number(process.argv[3] ?? 4173);
    await startLighthouseServer({ directory, port, host: "127.0.0.1" });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
