import { createServer } from "node:http";
import { createDeepSeekClient } from "../ai/deepseek.js";

function send(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  });
  res.end(JSON.stringify(payload));
}

function ok(res, data = {}) {
  send(res, 200, { code: 0, message: "ok", data });
}

function fail(res, status, code, message) {
  send(res, status, { code, message, data: null });
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function getToken(req) {
  const header = req.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function requireUser(req, res, repository) {
  const user = repository.getUserByToken(getToken(req));
  if (!user) {
    fail(res, 401, 40101, "未登录");
    return null;
  }
  return user;
}

export function createApiServer(repository, options = {}) {
  const aiClient = options.aiClient ?? createDeepSeekClient();

  return createServer(async (req, res) => {
    try {
      if (req.method === "OPTIONS") {
        send(res, 204, {});
        return;
      }

      const url = new URL(req.url, "http://localhost");
      const path = url.pathname;

      if (req.method === "GET" && path === "/api/v1/health") {
        ok(res, { status: "ok" });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/auth/register") {
        const body = await readJson(req);
        if (!body.account || !body.password || !body.nickname) {
          fail(res, 400, 40001, "参数错误");
          return;
        }
        const user = repository.createUser(body);
        const session = repository.login({ account: body.account, password: body.password });
        ok(res, { user, access_token: session.token });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/auth/login") {
        const body = await readJson(req);
        const session = repository.login(body);
        if (!session) {
          fail(res, 401, 40101, "账号或密码错误");
          return;
        }
        ok(res, { user: session.user, access_token: session.token });
        return;
      }

      if (req.method === "GET" && path === "/api/v1/auth/me") {
        const user = requireUser(req, res, repository);
        if (user) ok(res, { user });
        return;
      }

      if (req.method === "GET" && path === "/api/v1/dreams") {
        ok(res, {
          items: repository.listDreams({
            tab: url.searchParams.get("tab") ?? "recommend",
            limit: Number(url.searchParams.get("limit") ?? 20),
          }),
          next_cursor: null,
          has_more: false,
        });
        return;
      }

      const dreamMatch = path.match(/^\/api\/v1\/dreams\/([^/]+)$/);
      if (req.method === "GET" && dreamMatch) {
        const dream = repository.getDream(dreamMatch[1]);
        if (!dream) {
          fail(res, 404, 40401, "梦境不存在");
          return;
        }
        ok(res, { dream });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/restore/questions") {
        const user = requireUser(req, res, repository);
        if (!user) return;
        const body = await readJson(req);
        if (!String(body.raw_input ?? "").trim()) {
          fail(res, 400, 40001, "请先输入梦境碎片");
          return;
        }
        const dream = repository.createDraftDream({ userId: user.id, rawInput: body.raw_input, style: body.style });
        const generated = await aiClient.generateQuestions({ rawInput: body.raw_input, style: body.style });
        ok(res, {
          dream_id: dream.id,
          questions: generated.questions,
          provider: generated.provider,
        });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/restore/preview") {
        const user = requireUser(req, res, repository);
        if (!user) return;
        const body = await readJson(req);
        const draft = repository.getDream(body.dream_id);
        if (!draft) {
          fail(res, 404, 40401, "梦境不存在");
          return;
        }
        const generated = await aiClient.generatePreview({
          rawInput: draft.raw_input ?? "",
          style: draft.generation_style,
          dialogues: body.dialogues ?? [],
        });
        const dream = repository.updateDreamPreview({ dreamId: body.dream_id, preview: generated.preview });
        ok(res, { dream, provider: generated.provider });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/restore/follow-up") {
        const user = requireUser(req, res, repository);
        if (!user) return;
        const body = await readJson(req);
        const draft = repository.getDream(body.dream_id);
        if (!draft) {
          fail(res, 404, 40401, "梦境不存在");
          return;
        }
        const dialogues = body.dialogues ?? [];
        const generated = await aiClient.generateFollowUp({
          rawInput: draft.raw_input ?? "",
          style: draft.generation_style,
          dialogues,
        });
        const latest = dialogues[dialogues.length - 1];
        if (latest?.content) {
          repository.saveDialogue({
            dreamId: body.dream_id,
            userId: user.id,
            role: latest.role,
            content: latest.content,
            roundIndex: dialogues.length,
          });
        }
        repository.saveDialogue({
          dreamId: body.dream_id,
          userId: user.id,
          role: "assistant",
          content: generated.question,
          roundIndex: dialogues.length + 1,
        });
        ok(res, { question: generated.question, provider: generated.provider });
        return;
      }

      if (req.method === "POST" && path === "/api/v1/restore/publish") {
        const user = requireUser(req, res, repository);
        if (!user) return;
        const body = await readJson(req);
        const dream = repository.publishDream(body.dream_id);
        ok(res, { dream });
        return;
      }

      fail(res, 404, 40401, "接口不存在");
    } catch (error) {
      fail(res, 500, 50001, error.message);
    }
  });
}
