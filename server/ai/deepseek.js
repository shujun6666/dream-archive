import { createPreviewFromState } from "../../src/core/restoreFlow.js";

const DEFAULT_BASE_URL = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-v4-flash";
const DEFAULT_TIMEOUT_MS = 30000;

const FALLBACK_QUESTIONS = [
  "这个梦最开始发生在哪里？",
  "梦里有没有出现你认识的人？",
  "你当时最强烈的感受是什么？",
];

const FALLBACK_FOLLOW_UPS = [
  "这个画面里最不合理、最像梦的细节是什么？",
  "当时你更想逃走、寻找某个人，还是弄清楚发生了什么？",
  "梦快结束前，有没有一个突然变化的场景或声音？",
  "如果再补一个细节，你最先想到的是颜色、人物、地点还是一句话？",
];

function normalizeBaseUrl(baseUrl = DEFAULT_BASE_URL) {
  return String(baseUrl).replace(/\/+$/, "");
}

function getJsonText(content) {
  const text = String(content ?? "").trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced ? fenced[1].trim() : text;
}

export function parseJsonObject(content) {
  return JSON.parse(getJsonText(content));
}

function sanitizeQuestions(value) {
  const questions = Array.isArray(value?.questions) ? value.questions : [];
  return questions
    .map((item) => String(item ?? "").trim())
    .filter(Boolean)
    .slice(0, 3);
}

function sanitizeQuestion(value, fallbackIndex = 0) {
  const question = String(value?.question ?? "").trim();
  if (question) return question;
  return FALLBACK_FOLLOW_UPS[fallbackIndex % FALLBACK_FOLLOW_UPS.length];
}

function sanitizePreview(value, fallback) {
  const title = String(value?.title ?? fallback.title).trim() || fallback.title;
  const summary = String(value?.summary ?? fallback.summary).trim() || fallback.summary;
  const content = String(value?.content ?? summary).trim() || summary;
  const tags = Array.isArray(value?.tags)
    ? value.tags.map((item) => String(item ?? "").trim()).filter(Boolean).slice(0, 5)
    : fallback.tags;
  const mainCategory = String(value?.main_category ?? value?.mainCategory ?? "梦境记录").trim() || "梦境记录";

  return {
    title,
    summary,
    content,
    tags: tags.length ? tags : fallback.tags,
    main_category: mainCategory,
  };
}

function createFallbackPreview({ rawInput, dialogues }) {
  const preview = createPreviewFromState({ rawInput: rawInput ?? "", dialogues: dialogues ?? [] });
  return {
    ...preview,
    content: preview.content ?? preview.summary,
    main_category: preview.main_category ?? "追逐梦",
  };
}

async function postChatCompletion({ apiKey, baseUrl, model, messages, fetchImpl, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${normalizeBaseUrl(baseUrl)}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: "json_object" },
        thinking: { type: "disabled" },
        temperature: 0.7,
        stream: false,
      }),
      signal: controller.signal,
    });

    const raw = await response.text();
    let payload;
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch {
      payload = { message: raw };
    }

    if (!response.ok) {
      const message = payload?.error?.message ?? payload?.message ?? raw;
      throw new Error(`DeepSeek API ${response.status}: ${message}`);
    }

    const content = payload?.choices?.[0]?.message?.content;
    if (!content) throw new Error("DeepSeek API response did not include message content");
    return parseJsonObject(content);
  } finally {
    clearTimeout(timer);
  }
}

export function createDeepSeekClient(options = {}) {
  const apiKey = options.apiKey ?? process.env.DEEPSEEK_API_KEY ?? "";
  const baseUrl = options.baseUrl ?? process.env.DEEPSEEK_BASE_URL ?? DEFAULT_BASE_URL;
  const model = options.model ?? process.env.DEEPSEEK_MODEL ?? DEFAULT_MODEL;
  const timeoutMs = Number(options.timeoutMs ?? process.env.DEEPSEEK_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  async function completeJson(messages) {
    if (!apiKey || !fetchImpl) return null;
    return postChatCompletion({
      apiKey,
      baseUrl,
      model,
      messages,
      fetchImpl,
      timeoutMs,
    });
  }

  return {
    async generateQuestions({ rawInput, style }) {
      try {
        const result = await completeJson([
          {
            role: "system",
            content: [
              "你是《无意识剧场》的梦境采访助手。",
              "你的任务不是解梦，而是通过温和、具体的问题帮助用户回忆梦境细节。",
              "只输出 JSON，格式为 {\"questions\":[\"问题1\",\"问题2\",\"问题3\"]}。",
            ].join("\n"),
          },
          {
            role: "user",
            content: `梦境碎片：${rawInput}\n生成风格：${style || "忠实还原"}\n请生成 3 个追问。问题要短、具体、有画面感，不要做心理诊断。`,
          },
        ]);
        const questions = sanitizeQuestions(result);
        return {
          questions: questions.length ? questions : FALLBACK_QUESTIONS,
          provider: result ? "deepseek" : "fallback",
        };
      } catch (error) {
        return {
          questions: FALLBACK_QUESTIONS,
          provider: "fallback",
          error: error.message,
        };
      }
    },

    async generateFollowUp({ rawInput, style, dialogues }) {
      const fallbackIndex = Math.floor((dialogues ?? []).length / 2);
      try {
        const dialogueText = (dialogues ?? [])
          .map((item) => `${item.role === "assistant" ? "AI" : "用户"}：${item.content}`)
          .join("\n");
        const result = await completeJson([
          {
            role: "system",
            content: [
              "你是《无意识剧场》的梦境采访助手。",
              "你正在进行多轮梦境追问。每次只问 1 个问题，帮助用户继续回忆具体细节。",
              "不要总结，不要解梦，不要心理诊断，不要一次问多个问题。",
              "只输出 JSON，格式为 {\"question\":\"下一轮问题\"}。",
            ].join("\n"),
          },
          {
            role: "user",
            content: [
              `生成风格：${style || "忠实还原"}`,
              `梦境碎片：${rawInput}`,
              `已发生的追问对话：\n${dialogueText || "无"}`,
              "请基于用户最新回答继续追问 1 个具体问题。避免重复已经问过的问题。",
            ].join("\n"),
          },
        ]);
        return {
          question: result ? sanitizeQuestion(result, fallbackIndex) : sanitizeQuestion(null, fallbackIndex),
          provider: result ? "deepseek" : "fallback",
        };
      } catch (error) {
        return {
          question: sanitizeQuestion(null, fallbackIndex),
          provider: "fallback",
          error: error.message,
        };
      }
    },

    async generatePreview({ rawInput, style, dialogues }) {
      const fallback = createFallbackPreview({ rawInput, dialogues });
      try {
        const dialogueText = (dialogues ?? [])
          .map((item) => `${item.role === "assistant" ? "AI" : "用户"}：${item.content}`)
          .join("\n");
        const result = await completeJson([
          {
            role: "system",
            content: [
              "你是《无意识剧场》的梦境文本整理助手。",
              "请把用户的梦境碎片和补充对话复原成可阅读的梦境文本。",
              "不要解梦，不要给医学或心理诊断；保留梦境的跳跃感和不确定性。",
              "只输出 JSON，格式为 {\"title\":\"\",\"summary\":\"\",\"content\":\"\",\"tags\":[\"\"],\"main_category\":\"\"}。",
            ].join("\n"),
          },
          {
            role: "user",
            content: [
              `生成风格：${style || "忠实还原"}`,
              `梦境碎片：${rawInput}`,
              `补充对话：\n${dialogueText || "无"}`,
              "请生成标题、80 字以内摘要、300-600 字正文、3-5 个标签和一个梦境分类。",
            ].join("\n"),
          },
        ]);
        return {
          preview: result ? sanitizePreview(result, fallback) : fallback,
          provider: result ? "deepseek" : "fallback",
        };
      } catch (error) {
        return {
          preview: fallback,
          provider: "fallback",
          error: error.message,
        };
      }
    },
  };
}
