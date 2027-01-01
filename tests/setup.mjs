/* Lets node --test load the site's own .ts and .tsx files: the "@/" paths,
   JSX, and stand-ins for styles, pictures and Google fonts. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const SRC = new URL("../src/", import.meta.url);
const ENDINGS = ["", ".ts", ".tsx", ".js", "/index.ts", "/index.tsx"];
const STUBS = {
  // Every class is its own name: styles.card is "card".
  css: "export default new Proxy({}, { get: (_, name) => String(name) });",
  picture: "export default { src: '/picture', width: 1, height: 1 };",
  font: "const font = () => ({ variable: '', className: '' }); export const Caveat = font;",
  empty: "export {};",
};

const stub = (name) => ({ url: `stub:${name}`, shortCircuit: true });
const isFile = (url) => existsSync(url) && statSync(url).isFile();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith(".css")) return stub("css");
    if (/\.(webp|png|svg|jpg)$/.test(specifier)) return stub("picture");
    if (specifier === "next/font/google") return stub("font");
    if (specifier === "server-only") return stub("empty");
    const base = specifier.startsWith("@/") ? new URL(specifier.slice(2), SRC)
      : /^\.\.?\//.test(specifier) && context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/")
        ? new URL(specifier, context.parentURL) : null;
    if (base) {
      const found = ENDINGS.map((ending) => new URL(base.href + ending)).find(isFile);
      if (found) return { url: found.href, shortCircuit: true };
    }
    // These are CommonJS with a "default" inside.
    if (/^next\/(link|image|dynamic|script)$/.test(specifier)) {
      return stub(`default:${nextResolve(`${specifier}.js`, context).url}`);
    }
    // Next's own entry points have no "exports" map.
    if (/^next\/[\w-]+$/.test(specifier)) return nextResolve(`${specifier}.js`, context);
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("stub:default:")) {
      const source = `import all from ${JSON.stringify(url.slice(13))}; export default all.default ?? all;`;
      return { format: "module", source, shortCircuit: true };
    }
    if (url.startsWith("stub:")) return { format: "module", source: STUBS[url.slice(5)], shortCircuit: true };
    if (url.startsWith("file:") && /\.tsx?$/.test(url)) {
      const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        fileName: fileURLToPath(url),
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    if (url.startsWith(pathToFileURL("/").href) && url.endsWith(".json")) {
      return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")}`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
