/* 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文。 */

const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { loadApi } = require("./stub.cjs");

const envelope = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/route-contract.json"), "utf8"));

test("Obsidian 为英文时，路由原因显示英文", () => {
  const api = loadApi({ language: "en" });
  const contract = api.parseContract(envelope);
  assert.equal(api.previewRoute("Topics/x/a.md", {}, contract).reason, "Missing type");
  assert.equal(api.previewRoute("a.md", {}, null).reason, "Route contract missing");
});

test("Obsidian 为简体或繁体中文时，保持中文", () => {
  for (const language of ["zh", "zh-TW"]) {
    const api = loadApi({ language });
    assert.equal(api.previewRoute("a.md", {}, null).reason, "缺少路由契约");
  }
});

test("其他语言（如日语）回落到英文", () => {
  const api = loadApi({ language: "ja" });
  assert.equal(api.previewRoute("a.md", {}, null).reason, "Route contract missing");
});
