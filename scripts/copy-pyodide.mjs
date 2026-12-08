// Copies the Pyodide runtime from node_modules into dist/pyodide so the site serves Python itself.
import { cpSync, mkdirSync } from "node:fs";

const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];
mkdirSync("dist/pyodide", { recursive: true });
for (const f of files) cpSync(`node_modules/pyodide/${f}`, `dist/pyodide/${f}`);
console.log(`Copied ${files.length} Pyodide files to dist/pyodide`);
