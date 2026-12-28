// place.mjs — the instance these tests are run on: INSTANCE_ROOT, else the folder they are run in
import path from "node:path";
export const ROOT = path.resolve(process.env.INSTANCE_ROOT ?? process.cwd());
