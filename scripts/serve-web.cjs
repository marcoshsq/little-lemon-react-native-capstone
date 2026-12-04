const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../dist");
const types = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};
http
  .createServer((req, res) => {
    let filename;
    try {
      filename = path.resolve(
        root,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (filename !== root && !filename.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    if (!fs.existsSync(filename) || fs.statSync(filename).isDirectory())
      filename = path.join(root, "index.html");
    res.setHeader(
      "Content-Type",
      types[path.extname(filename)] || "application/octet-stream",
    );
    fs.createReadStream(filename)
      .on("error", () => res.destroy())
      .pipe(res);
  })
  .listen(4173, "127.0.0.1", () =>
    console.log("Local verification server: http://127.0.0.1:4173"),
  );
