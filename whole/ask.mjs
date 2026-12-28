// ask.mjs — the instance's own door (the log's) and the words its reply is put in, both as the instance has them: read off what its start wrote under run/
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url"; import { ROOT } from "./place.mjs";
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "run", f), "utf8"));
process.env.INSTANCE_ROOT = ROOT;
export const { openDoor: openElinor } = await import(pathToFileURL(path.join(read("env.json").PHAROS_HOME, "instance/door.mjs")).href);
export const { words } = await import(pathToFileURL(read("offers.json").words).href);
