import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { extname, join } from "node:path";
const root = new URL("..", import.meta.url).pathname;
createServer(async (req, res) => {
  const p = req.url === "/" ? "web/index.html" : req.url.slice(1);
  try { const data = await readFile(join(root, p));
    res.writeHead(200, { "content-type": extname(p) === ".svg" ? "image/svg+xml" : "text/html" }); res.end(data);
  } catch { res.writeHead(404); res.end("not found"); }
}).listen(4173, () => console.log("http://localhost:4173"));
