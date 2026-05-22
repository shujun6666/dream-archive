import test from "node:test";
import assert from "node:assert/strict";
import {
  AUTH_STORAGE_KEY,
  clearProfile,
  createProfile,
  loadProfile,
  saveProfile,
  validateLogin,
  validateRegister,
} from "../src/core/authSession.js";
import { createMemoryStorage } from "../src/core/memoryStorage.js";

test("validates login form", () => {
  assert.equal(validateLogin({ account: "dreamer@example.com", password: "secret" }), true);
  assert.equal(validateLogin({ account: "", password: "secret" }), false);
  assert.equal(validateLogin({ account: "dreamer@example.com", password: "" }), false);
});

test("validates register form", () => {
  assert.equal(validateRegister({ nickname: "半醒", account: "dreamer@example.com", password: "123456" }), true);
  assert.equal(validateRegister({ nickname: "半醒", account: "dreamer@example.com", password: "123" }), false);
  assert.equal(validateRegister({ nickname: "", account: "dreamer@example.com", password: "123456" }), false);
});

test("saves, loads, and clears profile", () => {
  const storage = createMemoryStorage();
  const profile = createProfile({ id: "usr_1", nickname: "梦境记录员", account: "dreamer@example.com" });

  saveProfile(storage, profile);
  assert.deepEqual(loadProfile(storage), profile);

  clearProfile(storage);
  assert.equal(storage.getItem(AUTH_STORAGE_KEY), null);
  assert.equal(loadProfile(storage), null);
});

test("clears invalid stored profile json", () => {
  const storage = createMemoryStorage({ [AUTH_STORAGE_KEY]: "not-json" });
  assert.equal(loadProfile(storage), null);
  assert.equal(storage.getItem(AUTH_STORAGE_KEY), null);
});
