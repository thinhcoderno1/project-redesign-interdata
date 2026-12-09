import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync("src/lib/pricing-feed.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const load = new Function("exports", "require", "fetch", outputText);

export function pricingFeedFixture(fetcher) {
  const exports = {};
  load(
    exports,
    (name) => {
      if (name === "server-only") return {};
      throw new Error(`Unexpected import: ${name}`);
    },
    fetcher,
  );
  return exports;
}
