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

test("Obsidian 为简体中文时显示简体", () => {
  for (const language of ["zh", "zh-CN"]) {
    const api = loadApi({ language });
    assert.equal(api.previewRoute("a.md", {}, null).reason, "缺少路由契约");
  }
});

test("Obsidian 为繁体中文（zh-TW / zh-HK / zh-Hant-TW）时显示繁体", () => {
  for (const language of ["zh-TW", "zh-HK", "zh-Hant-TW"]) {
    const api = loadApi({ language });
    assert.equal(api.previewRoute("a.md", {}, null).reason, "缺少路由契約");
  }
});

test("读不到语言时显示简体；繁体转换表和源码一致且幂等", () => {
  assert.equal(loadApi({}).previewRoute("a.md", {}, null).reason, "缺少路由契约");
  const gen = require("../scripts/gen-hant.cjs");
  assert.equal(gen.readTable().fp, gen.fingerprint(gen.readSources()));
  const api = loadApi({ language: "zh-TW" });
  for (const text of ["缺少路由契约", "加入任务", "文件夹"]) assert.equal(api.toHant(api.toHant(text)), api.toHant(text));
  assert.equal(api.toHant("Crisp Lens"), "Crisp Lens");
});

test("其他语言（如日语）回落到英文", () => {
  const api = loadApi({ language: "ja" });
  assert.equal(api.previewRoute("a.md", {}, null).reason, "Route contract missing");
});
