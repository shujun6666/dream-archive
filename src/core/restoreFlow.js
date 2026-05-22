export const RESTORE_STEPS = {
  FRAGMENT: 1,
  DIALOGUE: 2,
  PREVIEW: 3,
};

export const STUDIO_HEADINGS = {
  [RESTORE_STEPS.FRAGMENT]: [
    "先写下还记得的碎片",
    "从一个片段开始，先记录醒来后还抓得住的画面、地点、人物或情绪。",
  ],
  [RESTORE_STEPS.DIALOGUE]: [
    "回答 AI 的追问",
    "补充梦里的空间、声音、人物和异常点。觉得足够完整后，再生成预览。",
  ],
  [RESTORE_STEPS.PREVIEW]: [
    "确认生成结果",
    "检查标题、正文、标签和发布方式。你可以继续补充，也可以保存或发布。",
  ],
};

export function clampRestoreStep(step) {
  const numeric = Number(step);
  if (Number.isNaN(numeric)) return RESTORE_STEPS.FRAGMENT;
  return Math.min(RESTORE_STEPS.PREVIEW, Math.max(RESTORE_STEPS.FRAGMENT, numeric));
}

export function getRestoreStepMeta(step) {
  const normalized = clampRestoreStep(step);
  const [heading, copy] = STUDIO_HEADINGS[normalized];
  return { step: normalized, heading, copy };
}

export function createRestoreState(initial = {}) {
  return {
    step: clampRestoreStep(initial.step ?? RESTORE_STEPS.FRAGMENT),
    rawInput: initial.rawInput ?? "",
    style: initial.style ?? "忠实还原",
    dialogues: initial.dialogues ?? [],
    preview: initial.preview ?? null,
  };
}

export function canGenerateQuestions(state) {
  return Boolean(state.rawInput?.trim());
}

export function createDefaultRawInput() {
  return "电梯、负数楼层、医院、红色灯、找不到出口";
}

export function appendDialogue(dialogues, role, content) {
  const text = String(content ?? "").trim();
  if (!text) return dialogues;
  return [...dialogues, { role, content: text }];
}

export function createPreviewFromState(state) {
  const hasHospital = state.rawInput.includes("医院") || state.dialogues.some((item) => item.content.includes("医院"));
  return {
    title: hasHospital ? "负三层没有出口" : "醒来前的陌生房间",
    summary: hasHospital
      ? "我站在医院一样洁白的地下商场里，电梯门合上时，楼层数字开始从 B1 往更深处倒退。"
      : "我在一个熟悉又陌生的空间里寻找出口，醒来前仍不知道自己为什么在那里。",
    tags: hasHospital ? ["电梯", "医院", "红灯"] : ["陌生房间", "寻找", "出口"],
  };
}
