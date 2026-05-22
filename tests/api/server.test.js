import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createRepository } from "../../server/db/repository.js";
import { initDatabase } from "../../server/db/schema.js";
import { createApiServer } from "../../server/api/http.js";

const testAiClient = {
  async generateQuestions() {
    return {
      questions: [
        "这个梦最开始发生在哪里？",
        "梦里有没有出现你认识的人？",
        "你当时最强烈的感受是什么？",
      ],
      provider: "test",
    };
  },
  async generatePreview() {
    return {
      preview: {
        title: "负三层没有出口",
        summary: "我站在医院一样洁白的地下商场里，电梯门合上时，楼层数字开始从 B1 往更深处倒退。",
        content: "我站在医院一样洁白的地下商场里，电梯门合上时，楼层数字开始从 B1 往更深处倒退。",
        tags: ["电梯", "医院", "红灯"],
        main_category: "追逐梦",
      },
      provider: "test",
    };
  },
  async generateFollowUp() {
    return {
      question: "梦里还有什么声音或文字提示吗？",
      provider: "test",
    };
  },
};

async function withServer(fn) {
  const db = new DatabaseSync(":memory:");
  initDatabase(db);
  const repository = createRepository(db);
  repository.seed();
  const server = createApiServer(repository, { aiClient: testAiClient });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn({ baseUrl });
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
}

async function api(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  return { response, body: await response.json() };
}

test("health endpoint returns ok", async () => {
  await withServer(async ({ baseUrl }) => {
    const { response, body } = await api(baseUrl, "/api/v1/health");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "ok");
  });
});

test("registers, authenticates, and returns current user", async () => {
  await withServer(async ({ baseUrl }) => {
    const { body: registerBody } = await api(baseUrl, "/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({
        account: "new@example.com",
        password: "password123",
        nickname: "新用户",
      }),
    });

    assert.equal(registerBody.code, 0);
    assert.ok(registerBody.data.access_token);

    const { body: meBody } = await api(baseUrl, "/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${registerBody.data.access_token}` },
    });
    assert.equal(meBody.data.user.nickname, "新用户");
  });
});

test("lists seeded public dreams", async () => {
  await withServer(async ({ baseUrl }) => {
    const { body } = await api(baseUrl, "/api/v1/dreams?tab=hot&limit=3");
    assert.equal(body.code, 0);
    assert.equal(body.data.items.length, 3);
    assert.ok(body.data.items[0].tags.length > 0);
  });
});

test("runs restore preview and publish flow", async () => {
  await withServer(async ({ baseUrl }) => {
    const { body: loginBody } = await api(baseUrl, "/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ account: "seed@example.com", password: "password123" }),
    });
    const token = loginBody.data.access_token;

    const { body: questionsBody } = await api(baseUrl, "/api/v1/restore/questions", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ raw_input: "电梯、医院、红灯", style: "忠实还原" }),
    });

    assert.equal(questionsBody.data.questions.length, 3);

    const { body: followUpBody } = await api(baseUrl, "/api/v1/restore/follow-up", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        dream_id: questionsBody.data.dream_id,
        dialogues: [
          { role: "assistant", content: questionsBody.data.questions[0] },
          { role: "user", content: "像医院，又像商场地下层" },
        ],
      }),
    });

    assert.equal(followUpBody.data.question, "梦里还有什么声音或文字提示吗？");

    const { body: previewBody } = await api(baseUrl, "/api/v1/restore/preview", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        dream_id: questionsBody.data.dream_id,
        dialogues: [{ role: "user", content: "像医院，又像商场地下层" }],
      }),
    });

    assert.equal(previewBody.data.dream.title, "负三层没有出口");

    const { body: publishBody } = await api(baseUrl, "/api/v1/restore/publish", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dream_id: questionsBody.data.dream_id }),
    });

    assert.equal(publishBody.data.dream.status, "published");
    assert.equal(publishBody.data.dream.visibility, "public");
  });
});
