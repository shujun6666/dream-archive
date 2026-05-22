import test from "node:test";
import assert from "node:assert/strict";
import {
  appendDialogue,
  canGenerateQuestions,
  clampRestoreStep,
  createDefaultRawInput,
  createPreviewFromState,
  createRestoreState,
  getRestoreStepMeta,
  RESTORE_STEPS,
} from "../src/core/restoreFlow.js";

test("clamps restore step into supported range", () => {
  assert.equal(clampRestoreStep(-1), RESTORE_STEPS.FRAGMENT);
  assert.equal(clampRestoreStep(2), RESTORE_STEPS.DIALOGUE);
  assert.equal(clampRestoreStep(99), RESTORE_STEPS.PREVIEW);
  assert.equal(clampRestoreStep("bad"), RESTORE_STEPS.FRAGMENT);
});

test("returns step metadata", () => {
  const meta = getRestoreStepMeta(2);
  assert.equal(meta.step, 2);
  assert.match(meta.heading, /回答 AI/);
});

test("creates default state and validates raw input", () => {
  const emptyState = createRestoreState();
  assert.equal(emptyState.step, RESTORE_STEPS.FRAGMENT);
  assert.equal(canGenerateQuestions(emptyState), false);

  const state = createRestoreState({ rawInput: createDefaultRawInput() });
  assert.equal(canGenerateQuestions(state), true);
});

test("appends non-empty dialogue only", () => {
  const dialogues = appendDialogue([], "user", "  像医院 ");
  assert.deepEqual(dialogues, [{ role: "user", content: "像医院" }]);
  assert.equal(appendDialogue(dialogues, "user", "   "), dialogues);
});

test("creates preview from state", () => {
  const state = createRestoreState({
    rawInput: "电梯、医院、红色灯",
    dialogues: [{ role: "user", content: "像医院，又像商场地下层" }],
  });
  const preview = createPreviewFromState(state);
  assert.equal(preview.title, "负三层没有出口");
  assert.deepEqual(preview.tags, ["电梯", "医院", "红灯"]);
});
