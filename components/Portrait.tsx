import { existsSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/site";

/** Shows public/photo.jpg (or .png/.webp) if there is one, and nothing otherwise. */
export default function Portrait() {
  const file = ["photo.jpg", "photo.jpeg", "photo.png", "photo.webp"].find((f) => existsSync(join(process.cwd(), "public", f)));
  return file ? <img className="portrait" src={`/${file}`} alt={site.name} width={320} height={400} /> : null;
}
