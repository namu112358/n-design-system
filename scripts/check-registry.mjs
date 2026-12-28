// テンプレートが参照する自パッケージの版が、package.json の版と一致するかを確かめる
import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const pkg = read("../package.json");
const registry = read("../registry.json");
const expected = `${pkg.name}@${pkg.version}`;

const errors = registry.items.flatMap((item) =>
  (item.dependencies ?? [])
    .filter((dep) => dep.startsWith(`${pkg.name}@`) || dep === pkg.name)
    .filter((dep) => dep !== expected)
    .map((dep) => `${item.name}: ${dep} (期待値 ${expected})`),
);

// 検証用アプリの複製が、テンプレートの原本とずれていないこと
const text = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
for (const { path } of registry.items.flatMap((item) => item.files)) {
  const name = path.split("/").at(-1);
  if (text(`../${path}`) !== text(`../examples/vite-app/src/components/${name}`)) {
    errors.push(`${name}: examples/vite-app の複製が原本と異なります`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`registry.json の参照は ${expected} と一致しています`);
