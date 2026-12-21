import * as cloud from "./cloud.js";
window.__myday_cloud = cloud;
const parts = ["./app.part0.txt", "./app.part1.txt", "./app.part2.txt", "./app.part3.txt"];
let code = "";
for (const p of parts) {
  const r = await fetch(new URL(p, import.meta.url));
  if (!r.ok) throw new Error("Failed to load " + p);
  code += await r.text() + "\n";
}
code = "const cloud = window.__myday_cloud;\n" + code;
const blob = new Blob([code], { type: "text/javascript" });
await import(URL.createObjectURL(blob));
