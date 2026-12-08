// `tsc --outFile` names the bundled declarations after the entry file: `declare module "cannon-es"`. The package is
// published as @threepipe/cannon-es, so an import of that name found the file but no module in it (TS2306). Declare
// the published name too, re-exporting "cannon-es" (kept for code that aliases cannon-es to this fork).
const fs = require('fs')
const path = require('path')

const file = path.join(__dirname, '..', 'dist', 'cannon-es.d.ts')
const name = require('../package.json').name
const alias = `declare module "${name}" {\n    export * from "cannon-es";\n}\n`
const dts = fs.readFileSync(file, 'utf8')
if (!dts.includes(`declare module "${name}"`)) fs.writeFileSync(file, dts.replace(/\n*$/, '\n') + alias)
