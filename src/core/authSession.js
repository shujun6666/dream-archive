export const AUTH_STORAGE_KEY = "ut_profile";

export function createProfile({ id, nickname, account, accessToken }) {
  return {
    id: id || `demo-user-${Date.now()}`,
    nickname: nickname || "梦境记录员",
    account: account || "guest",
    accessToken: accessToken || "",
  };
}

export function validateLogin({ account, password }) {
  return Boolean(String(account ?? "").trim() && String(password ?? "").trim());
}

export function validateRegister({ nickname, account, password }) {
  return Boolean(
    String(nickname ?? "").trim() &&
    String(account ?? "").trim() &&
    String(password ?? "").trim().length >= 6,
  );
}

export function saveProfile(storage, profile) {
  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
  return profile;
}

export function loadProfile(storage) {
  const raw = storage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    storage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function clearProfile(storage) {
  storage.removeItem(AUTH_STORAGE_KEY);
}
