const esbuild = require("esbuild");
const watch = process.argv.includes("--watch");

esbuild
  .build({
    entryPoints: ["src/extension.ts"],
    outfile: "dist/extension.js",
    bundle: true,
    platform: "node",
    target: "node18",
    format: "cjs",
    external: ["vscode"],
    sourcemap: true,
    minify: true,
    logLevel: "info",
  })
  .then(() => {
    if (!watch) {
      console.log("Bundle listo");
    }
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
