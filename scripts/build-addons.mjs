import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const addonsRoot = path.join(root, "addons");
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const projects = ["comercios", "tiempo", "zonas"];
let built = 0;

function readManifest(file, label) {
  if (!fs.existsSync(file)) throw new Error(`Missing manifest for ${label}: ${file}`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!data.header?.name || !data.header?.uuid || !Array.isArray(data.header?.version)) {
    throw new Error(`Invalid header manifest in ${label}`);
  }
  if (!Array.isArray(data.modules) || data.modules.length === 0) {
    throw new Error(`No modules declared in ${label}`);
  }
  for (const module of data.modules) {
    if (!module.uuid || !Array.isArray(module.version)) {
      throw new Error(`Module missing uuid/version in ${label}`);
    }
  }
}

for (const project of projects) {
  const base = path.join(addonsRoot, project);
  const bp = path.join(base, "BP");
  const rp = path.join(base, "RP");
  const hasBp = fs.existsSync(path.join(bp, "manifest.json"));
  const hasRp = fs.existsSync(path.join(rp, "manifest.json"));

  if (!hasBp && !hasRp) {
    console.log(`SKIP ${project}: packs not implemented yet.`);
    continue;
  }
  if (!hasBp || !hasRp) {
    throw new Error(`${project}: both BP/manifest.json and RP/manifest.json are required.`);
  }

  readManifest(path.join(bp, "manifest.json"), `${project}/BP`);
  readManifest(path.join(rp, "manifest.json"), `${project}/RP`);

  const stage = path.join(root, ".build", project);
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  const bpName = `${project}_BP`;
  const rpName = `${project}_RP`;
  fs.cpSync(bp, path.join(stage, bpName), { recursive: true });
  fs.cpSync(rp, path.join(stage, rpName), { recursive: true });

  const output = path.join(dist, `AFCORE_${project}.mcaddon`);
  execFileSync("zip", ["-qr", output, bpName, rpName], { cwd: stage });
  console.log(`BUILT ${output}`);
  built++;
}

fs.rmSync(path.join(root, ".build"), { recursive: true, force: true });
console.log(`Build finished. Packaged addons: ${built}.`);
