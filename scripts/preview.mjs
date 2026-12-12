import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, statSync } from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const redirects = new Map([
  ["/index.html", "/"],
  ["/about.html", "/about/"],
  ["/services.html", "/services/"],
  ["/portfolio.html", "/portfolio/"],
  ["/contact.html", "/contact/"],
  ["/marketing-en-espanol", "/marketing-digital-en-espanol/"],
  ["/marketing-en-espanol/", "/marketing-digital-en-espanol/"],
  ["/marketing-digital", "/marketing-digital-en-espanol/"],
  ["/marketing-digital/", "/marketing-digital-en-espanol/"],
  ["/free-audit", "/auditoria-ia/"],
  ["/free-audit/", "/auditoria-ia/"],
]);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
};

function safeFile(pathname) {
  const trimmed = pathname.replace(/^\/+/, "");
  const resolved = path.normalize(path.join(root, trimmed));
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

export function start(port = 4173) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    if (req.method === "POST" && url.pathname === "/api/lead-preview") {
      const dir = path.join(root, "preview-leads");
      mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `${Date.now()}-${Math.random().toString(16).slice(2)}.bin`);
      const out = createWriteStream(file);
      req.pipe(out);
      out.on("finish", () => {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      });
      return;
    }

    let pathname = decodeURIComponent(url.pathname);
    if (redirects.has(pathname)) {
      res.writeHead(301, { Location: redirects.get(pathname) });
      res.end();
      return;
    }
    if (pathname !== "/" && !path.extname(pathname) && !pathname.endsWith("/")) {
      const slashIndex = safeFile(`${pathname.slice(1)}/index.html`);
      if (slashIndex && existsSync(slashIndex)) {
        res.writeHead(301, { Location: `${pathname}/` });
        res.end();
        return;
      }
    }

    const relative = pathname === "/"
      ? "index.html"
      : pathname.endsWith("/")
        ? `${pathname.slice(1)}index.html`
        : pathname.slice(1);
    const filePath = safeFile(relative);
    if (filePath && existsSync(filePath) && statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "content-type": types[ext] || "application/octet-stream" });
      createReadStream(filePath).pipe(res);
      return;
    }
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end(readFileSync(path.join(root, "404.html")));
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  start(port).then(() => console.log(`Preview http://127.0.0.1:${port}`));
}
