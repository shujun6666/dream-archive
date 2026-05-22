import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { DREAMS } from "../../src/core/dreamCatalog.js";
import { createPreviewFromState } from "../../src/core/restoreFlow.js";
import { initDatabase } from "./schema.js";

function now() {
  return new Date().toISOString();
}

function json(value) {
  return JSON.stringify(value ?? []);
}

function parseDream(row) {
  if (!row) return null;
  return {
    ...row,
    tags: JSON.parse(row.tags || "[]"),
    emotions: JSON.parse(row.emotions || "[]"),
  };
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const actual = Buffer.from(scryptSync(password, salt, 64).toString("hex"));
  const expected = Buffer.from(hash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function openRepository(dbPath = "data/unconscious-theatre.sqlite") {
  const db = new DatabaseSync(dbPath);
  initDatabase(db);
  return createRepository(db);
}

export function createRepository(db) {
  return {
    db,

    seed() {
      const count = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
      if (count > 0) return;
      const user = this.createUser({
        account: "seed@example.com",
        password: "password123",
        nickname: "种子记录员",
      });
      const insert = db.prepare(`
        INSERT INTO dreams (
          id, user_id, title, raw_input, summary, content, generation_style,
          visibility, status, main_category, tags, emotions, like_count,
          favorite_count, comment_count, view_count, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const dream of DREAMS) {
        const time = now();
        insert.run(
          dream.id,
          user.id,
          dream.title,
          dream.tags.join("、"),
          dream.summary,
          dream.summary,
          "忠实还原",
          "public",
          "published",
          dream.category,
          json(dream.tags),
          json([]),
          dream.stats.likes,
          0,
          dream.stats.comments,
          dream.stats.views,
          time,
          time,
          time,
        );
      }
    },

    createUser({ account, password, nickname }) {
      const id = randomUUID();
      const time = now();
      db.prepare(`
        INSERT INTO users (id, account, password_hash, nickname, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, account, hashPassword(password), nickname, time, time);
      return this.getUserById(id);
    },

    getUserByAccount(account) {
      return db.prepare("SELECT * FROM users WHERE account = ?").get(account) ?? null;
    },

    getUserById(id) {
      return db.prepare("SELECT id, account, nickname, avatar_url, bio, role, status, created_at, updated_at FROM users WHERE id = ?").get(id) ?? null;
    },

    login({ account, password }) {
      const user = this.getUserByAccount(account);
      if (!user || !verifyPassword(password, user.password_hash)) return null;
      const token = randomUUID();
      const createdAt = now();
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
      db.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(token, user.id, createdAt, expiresAt);
      return { token, user: this.getUserById(user.id) };
    },

    getUserByToken(token) {
      if (!token) return null;
      const row = db.prepare(`
        SELECT u.id, u.account, u.nickname, u.avatar_url, u.bio, u.role, u.status, u.created_at, u.updated_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > ?
      `).get(token, now());
      return row ?? null;
    },

    listDreams({ tab = "recommend", limit = 20 } = {}) {
      const order = tab === "latest"
        ? "published_at DESC"
        : tab === "hot"
          ? "(like_count * 1 + comment_count * 2 + favorite_count * 3 + view_count * 0.1) DESC"
          : "published_at DESC";
      return db.prepare(`
        SELECT * FROM dreams
        WHERE status = 'published' AND visibility IN ('public', 'anonymous')
        ORDER BY ${order}
        LIMIT ?
      `).all(limit).map(parseDream);
    },

    getDream(id) {
      return parseDream(db.prepare("SELECT * FROM dreams WHERE id = ?").get(id));
    },

    createDraftDream({ userId, rawInput, style = "忠实还原" }) {
      const id = randomUUID();
      const time = now();
      db.prepare(`
        INSERT INTO dreams (id, user_id, title, raw_input, summary, content, generation_style, visibility, status, tags, emotions, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'private', 'draft', '[]', '[]', ?, ?)
      `).run(id, userId, "未命名梦境", rawInput, "", "", style, time, time);
      return this.getDream(id);
    },

    saveDialogue({ dreamId, userId, role, content, roundIndex }) {
      db.prepare(`
        INSERT INTO dream_dialogues (id, dream_id, user_id, role, content, round_index, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(randomUUID(), dreamId, userId, role, content, roundIndex, now());
    },

    updateDreamPreview({ dreamId, preview, visibility = "private", status = "draft" }) {
      const time = now();
      db.prepare(`
        UPDATE dreams
        SET title = ?, summary = ?, content = ?, tags = ?, main_category = ?, visibility = ?, status = ?, updated_at = ?
        WHERE id = ?
      `).run(
        preview.title,
        preview.summary,
        preview.content ?? preview.summary,
        json(preview.tags),
        preview.main_category ?? "追逐梦",
        visibility,
        status,
        time,
        dreamId,
      );
      return this.getDream(dreamId);
    },

    generatePreview({ dreamId, dialogues = [] }) {
      const dream = this.getDream(dreamId);
      if (!dream) return null;
      const preview = createPreviewFromState({ rawInput: dream.raw_input ?? "", dialogues });
      return this.updateDreamPreview({ dreamId, preview });
    },

    publishDream(dreamId) {
      const time = now();
      db.prepare("UPDATE dreams SET visibility = 'public', status = 'published', published_at = ?, updated_at = ? WHERE id = ?").run(time, time, dreamId);
      return this.getDream(dreamId);
    },
  };
}
