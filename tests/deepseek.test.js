import test from "node:test";
import assert from "node:assert/strict";
import { createDeepSeekClient, parseJsonObject } from "../server/ai/deepseek.js";

test("parses json content wrapped in markdown fence", () => {
  assert.deepEqual(parseJsonObject("```json\n{\"questions\":[\"梦在哪里开始？\"]}\n```"), {
    questions: ["梦在哪里开始？"],
  });
});

test("falls back when DeepSeek API key is not configured", async () => {
  const client = createDeepSeekClient({ apiKey: "", fetchImpl: null });
  const result = await client.generateQuestions({ rawInput: "电梯、医院、红灯", style: "忠实还原" });

  assert.equal(result.provider, "fallback");
  assert.equal(result.questions.length, 3);
});

test("sends OpenAI-compatible DeepSeek chat completion request", async () => {
  const calls = [];
  const client = createDeepSeekClient({
    apiKey: "test-key",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-v4-flash",
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        status: 200,
        async text() {
          return JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    questions: ["第一问", "第二问", "第三问"],
                  }),
                },
              },
            ],
          });
        },
      };
    },
  });

  const result = await client.generateQuestions({ rawInput: "云上的车站", style: "文学增强" });
  const body = JSON.parse(calls[0].options.body);

  assert.equal(calls[0].url, "https://api.deepseek.com/chat/completions");
  assert.equal(calls[0].options.headers.Authorization, "Bearer test-key");
  assert.equal(body.model, "deepseek-v4-flash");
  assert.equal(body.response_format.type, "json_object");
  assert.equal(body.stream, false);
  assert.equal(result.provider, "deepseek");
  assert.deepEqual(result.questions, ["第一问", "第二问", "第三问"]);
});

