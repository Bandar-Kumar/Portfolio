// On Windows, Next's static export writes "__next.about/__PAGE__.txt" but the browser asks for
// "__next.about.__PAGE__.txt". Copy each file to the name that is requested. Harmless elsewhere.
import { copyFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

for (const entry of readdirSync("out", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".txt")) continue;
  const parts = relative("out", join(entry.parentPath, entry.name)).split(sep);
  const at = parts.findIndex((p) => p.startsWith("__next.") && !p.endsWith(".txt"));
  if (at < 0) continue;
  const target = join("out", ...parts.slice(0, at), parts.slice(at).join("."));
  copyFileSync(join("out", ...parts), target);
  if (dirname(target) === "out" && at > 0) throw new Error(`Unexpected prefetch path: ${target}`);
}
