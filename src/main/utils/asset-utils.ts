import path from "node:path";
import { app } from "electron";

/**
 * Resolve a file under `assets/`.
 *
 * In development the assets live in the project root. When packaged they are
 * copied to `Contents/Resources` (see `extraResource` in forge.config.mts),
 * because the Vite plugin does not put source files into app.asar.
 */
export function getAssetPath(filename: string) {
  const baseDir = app.isPackaged ? process.resourcesPath : app.getAppPath();

  return path.join(baseDir, "assets", filename);
}
