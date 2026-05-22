import test from "node:test";
import assert from "node:assert/strict";
import { DREAMS, filterDreamsByTag, getFeaturedDreams, listDreams } from "../src/core/dreamCatalog.js";

test("returns three featured dreams by default", () => {
  assert.equal(getFeaturedDreams().length, 3);
});

test("filters dreams by tag", () => {
  const dreams = filterDreamsByTag("医院");
  assert.equal(dreams.length, 1);
  assert.equal(dreams[0].id, "dream-elevator");
});

test("sorts hot dreams by score", () => {
  const dreams = listDreams("热门");
  assert.equal(dreams[0].score, Math.max(...DREAMS.map((dream) => dream.score)));
});

test("keeps latest order stable", () => {
  const dreams = listDreams("最新");
  assert.equal(dreams[0].id, DREAMS[0].id);
});
