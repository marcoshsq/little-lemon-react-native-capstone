// Metro 0.83 passes a path to image-size v1. Patched image-size v2 accepts bytes.
// Keep the security update and make that single call compatible, without changing the app.
const fs = require("node:fs");
const path = require("node:path");
const file = path.join(
  path.dirname(require.resolve("metro/package.json")),
  "src/Assets.js",
);
const original =
  "const dimensions = isImage ? (0, _imageSize.default)(isImageInput) : null;";
const patched =
  'const dimensions = isImage ? (0, _imageSize.default)(typeof isImageInput === "string" ? _fs.default.readFileSync(isImageInput) : isImageInput) : null;';
const source = fs.readFileSync(file, "utf8");
if (source.includes(patched))
  console.log("Metro image-size compatibility patch already applied.");
else if (source.includes(original)) {
  fs.writeFileSync(file, source.replace(original, patched));
  console.log("Applied Metro image-size v2 compatibility patch.");
} else
  throw new Error(
    "Metro changed. Review scripts/patch-metro.cjs before building.",
  );
