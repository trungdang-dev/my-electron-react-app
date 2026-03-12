import { build } from "vite";
import react from "@vitejs/plugin-react";
import fg from "fast-glob";
import path from "path";
import fs from "fs";
import tailwindcss from "@tailwindcss/vite";
var htmlName = "index.html";
var htmlRootName = "root";
var entryFileName = "src/main.tsx";
var outDir = "dist";
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
var builtName = path.basename(path.dirname(entryFileName));
var entryAbs = path.resolve(entryFileName);
var createConfig = function () { return ({
    plugins: [
        tailwindcss(),
        react(),
        {
            name: "remove-manual-chunks",
            outputOptions: function (options) {
                if ("manualChunks" in options) {
                    delete options.manualChunks;
                }
                return options;
            },
        },
    ],
    esbuild: {
        jsx: "automatic",
        jsxImportSource: "react",
        target: "es2022",
    },
    build: {
        target: "es2022",
        outDir: outDir,
        emptyOutDir: false,
        chunkSizeWarningLimit: 2000,
        minify: "esbuild",
        cssCodeSplit: false,
        rollupOptions: {
            input: entryAbs,
            output: {
                format: "es",
                entryFileNames: "".concat(builtName, ".js"),
                inlineDynamicImports: true,
                assetFileNames: function (info) {
                    var name = info.names[0];
                    var modified = (name || "").endsWith(".css")
                        ? "".concat(name)
                        : "[name]-[hash][extname]";
                    return modified;
                }
            },
            preserveEntrySignatures: "allow-extension",
            treeshake: true,
        },
    },
}); };
console.log("Building ".concat(builtName, " (react)"));
await build(createConfig());
console.log("Built ".concat(builtName));
var htmlPath = path.join(outDir, htmlName);
// css get renamed sometimes
var cssPaths = fg.sync("".concat(outDir, "/**/*.css"));
var jsPaths = fg.sync("".concat(outDir, "/**/*.js"));
var cssBlock = "";
for (var _i = 0, cssPaths_1 = cssPaths; _i < cssPaths_1.length; _i++) {
    var cssPath = cssPaths_1[_i];
    var css = fs.existsSync(cssPath)
        ? fs.readFileSync(cssPath, { encoding: "utf8" })
        : "";
    cssBlock = cssBlock + css ? "\n  <style>\n".concat(css, "\n  </style>\n") : "";
    fs.rmSync(cssPath);
}
var jsBlock = "";
for (var _a = 0, jsPaths_1 = jsPaths; _a < jsPaths_1.length; _a++) {
    var jsPath = jsPaths_1[_a];
    var js = fs.existsSync(jsPath)
        ? fs.readFileSync(jsPath, { encoding: "utf8" })
        : "";
    jsBlock = jsBlock + js ? "\n  <script type=\"module\">\n".concat(js, "\n  </script>") : "";
    fs.rmSync(jsPath);
}
var html = [
    "<!doctype html>",
    "<html>",
    "<head>",
    cssBlock,
    jsBlock,
    "</head>",
    "<body>",
    "  <div id=\"".concat(htmlRootName, "\"></div>"),
    "</body>",
    "</html>",
].join("\n");
fs.writeFileSync(htmlPath, html, { encoding: "utf8" });
console.log("".concat(htmlPath, " (generated)"));
