const sharp = require("sharp");
const fs = require("node:fs/promises");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const lemon =
  '<path d="M33 18C39 4 54 5 56 5C54 16 44 21 33 18Z" fill="#495E57"/><path d="M18 27C22 20 30 18 37 20C54 21 60 33 54 47C50 60 36 64 24 58C18 54 15 47 13 43L9 39L14 34Z" fill="#F4CE14"/>';
const logo = `<svg width="600" height="150" viewBox="0 0 300 75" xmlns="http://www.w3.org/2000/svg">${lemon}<text x="71" y="46" font-family="Georgia,serif" font-size="25" letter-spacing="1" fill="#495E57">LITTLE LEMON</text></svg>`;
const icon = `<svg width="512" height="512" viewBox="0 0 75 75" xmlns="http://www.w3.org/2000/svg"><rect width="75" height="75" rx="14" fill="#FBDABB"/>${lemon}</svg>`;
const lemonade = `<svg width="480" height="480" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="480" fill="#FBDABB"/><ellipse cx="240" cy="390" rx="150" ry="22" fill="#EE9972"/><path d="M142 130H338L311 380H169Z" fill="#FFFFFF"/><path d="M157 220H323L305 366H175Z" fill="#F4CE14"/><path d="M255 310L290 65L332 45" stroke="#495E57" stroke-width="12" fill="none" stroke-linejoin="round"/><circle cx="148" cy="157" r="68" fill="#F4CE14"/><circle cx="148" cy="157" r="54" fill="#FFFFFF"/><circle cx="148" cy="157" r="44" fill="#F4CE14"/><path d="M148 113V201M104 157H192M117 126L179 188M117 188L179 126" stroke="#FFFFFF" stroke-width="5"/><rect x="195" y="240" width="38" height="32" rx="7" fill="#FFFFFF" opacity=".7"/><rect x="252" y="286" width="38" height="32" rx="7" fill="#FFFFFF" opacity=".7"/></svg>`;
async function main() {
  await fs.writeFile(path.join(root, "assets/logo.svg"), logo);
  await sharp(Buffer.from(logo))
    .png()
    .toFile(path.join(root, "assets/logo.png"));
  await sharp(Buffer.from(icon))
    .png()
    .toFile(path.join(root, "assets/icon.png"));
  await sharp(Buffer.from(lemonade))
    .jpeg({ quality: 85 })
    .toFile(path.join(root, "assets/lemonade.jpg"));
  for (const file of ["salad", "bruschetta", "fish", "pasta", "lemon"]) {
    const filename = path.join(root, "assets", `${file}.jpg`);
    const buffer = await sharp(await fs.readFile(filename))
      .rotate()
      .resize(640, 640, { fit: "cover", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
    await fs.writeFile(filename, buffer);
  }
  console.log(
    "Optimized bundled food photos, logo, icon and lemonade illustration.",
  );
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
