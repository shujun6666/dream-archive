const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8787";

async function request(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json();
  if (!response.ok || payload.code !== 0) {
    throw new Error(payload.message || `请求失败：${response.status}`);
  }
  return payload.data;
}

export async function loginAccount({ account, password }) {
  const data = await request("/api/v1/auth/login", {
    method: "POST",
    body: { account, password },
  });
  return {
    ...data.user,
    accessToken: data.access_token,
  };
}

export async function registerAccount({ nickname, account, password }) {
  const data = await request("/api/v1/auth/register", {
    method: "POST",
    body: { nickname, account, password },
  });
  return {
    ...data.user,
    accessToken: data.access_token,
  };
}

export function createRestoreQuestions({ token, rawInput, style }) {
  return request("/api/v1/restore/questions", {
    method: "POST",
    token,
    body: {
      raw_input: rawInput,
      style,
    },
  });
}

export function createRestorePreview({ token, dreamId, dialogues }) {
  return request("/api/v1/restore/preview", {
    method: "POST",
    token,
    body: {
      dream_id: dreamId,
      dialogues,
    },
  });
}

export function createRestoreFollowUp({ token, dreamId, dialogues }) {
  return request("/api/v1/restore/follow-up", {
    method: "POST",
    token,
    body: {
      dream_id: dreamId,
      dialogues,
    },
  });
}
