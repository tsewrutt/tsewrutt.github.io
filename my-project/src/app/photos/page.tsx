import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import captions from "./captions.json";
import PhotoGallery from "./PhotoGallery";
import "./gallery.css";

export const metadata = {
  title: "Photos | Toushal Sewruttun",
  description: "Photography by Toushal Sewruttun."
};

export default async function Photos() {
  const dir = path.join(process.cwd(), "public", "photos");
  const files = (await readdir(dir)).filter(name => /\.(jpe?g|png|webp|avif)$/i.test(name));
  const thumbs = new Set(await readdir(path.join(dir, "thumbs")));
  const details: Record<string, { title: string; location?: string }> = captions;
  const ordered = [...new Set([...Object.keys(details), ...files.sort()])].filter(name => files.includes(name));
  const photos = await Promise.all(ordered.map(async name => {
    const {width, height, orientation} = await sharp(path.join(dir, name)).metadata();
    if (!width || !height) throw new Error("Missing image dimensions for " + name);
    const src = "/photos/" + encodeURIComponent(name);
    return {
      src, thumb: thumbs.has(name) ? "/photos/thumbs/" + encodeURIComponent(name) : src,
      ratio: orientation && orientation >= 5 ? height / width : width / height,
      location: details[name]?.location,
      title: details[name]?.title ?? path.parse(name).name.replace(/[-_]+/g, " ").toLowerCase()
    };
  }));
  return photos.length ? <PhotoGallery photos={photos}/> : <h1 className="wrap archive">Photos</h1>;
}
