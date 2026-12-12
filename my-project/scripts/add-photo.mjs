import { readFile, writeFile, mkdir, unlink, rename } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import sharp from "sharp";

const catalog = "src/app/photos/captions.json";
const folder = "public/photos";

async function addPhoto() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const args = process.argv.slice(2);
  const ask = async prompt => (args.shift() ?? await rl.question(prompt)).trim();
  let source, title, location;
  try {
    source = (await ask("Photo file path: ")).replace(/^["']|["']$/g, "");
    title = (await ask("Caption: ")).toLowerCase();
    location = await ask("Location: ");
  } finally {
    rl.close();
  }
  if (!source || !title || !location) throw new Error("Please provide a photo path, caption and location.");
  const name = path.parse(source).name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  if (!name) throw new Error("Choose a filename with letters or numbers.");
  const file = name + ".webp";
  const photos = JSON.parse(await readFile(catalog, "utf8"));
  if (photos[file]) throw new Error(file + " is already listed. Use a different filename.");

  const image = sharp(source, {failOn: "error"}).rotate();
  const render = (size, quality) => image.clone()
    .resize(size, size, {fit: "inside", withoutEnlargement: true})
    .webp({quality}).toBuffer();
  await mkdir(path.join(folder, "thumbs"), {recursive: true});
  const created = [];
  async function save(dest, content) {
    await writeFile(dest, content, {flag: "wx"});
    created.push(dest);
  }
  try {
    await save(path.join(folder, file), await render(2400, 90));
    await save(path.join(folder, "thumbs", file), await render(600, 81));
    photos[file] = {title, location};
    const temp = catalog + "." + process.pid + ".tmp";
    await save(temp, JSON.stringify(photos, null, 2) + "\n");
    await rename(temp, catalog);
  } catch (error) {
    await Promise.allSettled(created.map(dest => unlink(dest)));
    throw error;
  }
  console.log("Added " + file + ". Run npm run build to refresh the static preview.");
}

addPhoto().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
