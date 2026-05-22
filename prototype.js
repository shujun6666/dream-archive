import {
  appendDialogue,
  canGenerateQuestions,
  createDefaultRawInput,
  createPreviewFromState,
  createRestoreState,
  getRestoreStepMeta,
} from "./src/core/restoreFlow.js";
import {
  clearProfile,
  createProfile,
  loadProfile,
  saveProfile,
  validateLogin,
  validateRegister,
} from "./src/core/authSession.js";

const links = document.querySelectorAll("[data-view-link]");
const views = document.querySelectorAll(".view");
const navItems = document.querySelectorAll(".nav-item");
const mobileTabs = document.querySelectorAll(".mobile-tabs a");
const toast = document.querySelector(".toast");
const authScreen = document.querySelector(".auth-screen");
const appShell = document.querySelector(".app-shell");
const userNameTargets = document.querySelectorAll("[data-user-name]");

let toastTimer;
let restoreState = createRestoreState();

function showToast(message) {
  if (!toast || !message) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function setStudioStep(step) {
  restoreState = { ...restoreState, step: getRestoreStepMeta(step).step };
  document.querySelectorAll("[data-studio-step]").forEach((panel) => {
    const active = Number(panel.dataset.studioStep) === restoreState.step;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
  document.querySelectorAll("[data-progress-step]").forEach((item) => {
    item.classList.toggle("active", Number(item.dataset.progressStep) === restoreState.step);
  });
  const heading = document.querySelector("[data-stage-heading]");
  const copy = document.querySelector("[data-stage-copy]");
  const meta = getRestoreStepMeta(restoreState.step);
  if (heading) heading.textContent = meta.heading;
  if (copy) copy.textContent = meta.copy;
  document.querySelector(".studio-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function activateView(id, message) {
  views.forEach((view) => view.classList.toggle("active", view.id === id));
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.viewLink === id));
  mobileTabs.forEach((item) => item.classList.toggle("active", item.dataset.viewLink === id));
  if (id === "studio") setStudioStep(1);
  window.location.hash = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast(message);
}

function setUserName(name) {
  userNameTargets.forEach((target) => {
    target.textContent = "个人中心";
  });
}

function enterApp(profile, message = "欢迎回来") {
  saveProfile(localStorage, profile);
  setUserName();
  authScreen?.classList.add("is-hidden");
  appShell?.classList.remove("is-hidden");
  activateView("home", message);
}

function showAuth(message) {
  clearProfile(localStorage);
  authScreen?.classList.remove("is-hidden");
  appShell?.classList.add("is-hidden");
  window.location.hash = "";
  showToast(message);
}

function addRipple(button, event) {
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
}

document.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", (event) => addRipple(button, event));
});

document.querySelectorAll("[data-auth-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.authTab;
    document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.toggle("active", item === button));
    document.querySelectorAll("[data-auth-form]").forEach((form) => form.classList.toggle("active", form.dataset.authForm === mode));
  });
});

document.querySelector("[data-auth-form='login']")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const account = form.account.value.trim();
  const password = form.password.value;
  if (!validateLogin({ account, password })) {
    showToast("请输入账号和密码");
    return;
  }
  enterApp(createProfile({ id: "demo-user-001", nickname: "梦境记录员", account }), "登录成功");
});

document.querySelector("[data-auth-form='register']")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const nickname = form.nickname.value.trim();
  const account = form.account.value.trim();
  const password = form.password.value.trim();
  if (!validateRegister({ nickname, account, password })) {
    showToast("请填写昵称、账号和至少 6 位密码");
    return;
  }
  enterApp(createProfile({ nickname, account }), "账号已创建");
});

document.querySelector("[data-guest-enter]")?.addEventListener("click", () => {
  enterApp(createProfile({ id: "guest", nickname: "访客体验中", account: "guest" }), "已进入访客体验");
});

links.forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.dataset.viewLink;
    if (!id) return;
    event.preventDefault();
    activateView(id, link.dataset.toast);
  });
});

document.querySelectorAll("[data-open-detail]").forEach((card) => {
  card.addEventListener("click", () => activateView("detail", "已打开梦境详情"));
});

document.querySelectorAll(".segmented").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    group.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    showToast(`已切换到「${button.dataset.filter || button.textContent.trim()}」`);
  });
});

document.querySelectorAll(".tool").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    restoreState = { ...restoreState, style: button.dataset.style };
    showToast(`生成风格：${button.dataset.style}`);
  });
});

document.querySelectorAll("[data-tag]").forEach((button) => {
  button.addEventListener("click", () => {
    showToast(`正在查看「${button.dataset.tag}」相关梦境`);
  });
});

document.querySelectorAll("[data-action='dream-list']").forEach((row) => {
  row.addEventListener("click", () => activateView("detail", "已打开梦单中的梦境"));
});

document.querySelector("[data-action='notify']")?.addEventListener("click", () => {
  showToast("暂无新通知");
});

document.querySelector("[data-action='logout']")?.addEventListener("click", () => {
  showAuth("已退出登录");
});

document.querySelector("[data-action='like']")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  const label = button.querySelector(".action-label");
  const active = button.classList.toggle("is-active");
  label.textContent = active ? "已点赞 25" : "点赞 24";
  showToast(active ? "已点赞" : "已取消点赞");
});

document.querySelector("[data-action='favorite']")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  const label = button.querySelector(".action-label");
  const active = button.classList.toggle("is-active");
  label.textContent = active ? "已收藏" : "收藏";
  showToast(active ? "已加入收藏" : "已取消收藏");
});

document.querySelector("[data-action='add-list']")?.addEventListener("click", (event) => {
  event.currentTarget.classList.add("is-active");
  event.currentTarget.querySelector(".action-label").textContent = "已加入梦单";
  showToast("已加入「像电影开头的梦」");
});

function appendChat(role, text) {
  const dialogue = document.querySelector(".dialogue");
  const answerBar = document.querySelector(".answer-bar");
  if (!dialogue || !answerBar) return;
  const line = document.createElement("div");
  line.className = `chat-line ${role}`;
  line.innerHTML = `<span>${role === "user" ? "你" : "AI"}</span><p>${text}</p>`;
  dialogue.insertBefore(line, answerBar);
  restoreState = {
    ...restoreState,
    dialogues: appendDialogue(restoreState.dialogues, role, text),
  };
}

document.querySelector("[data-action='send']")?.addEventListener("click", () => {
  const input = document.querySelector(".answer-bar input");
  const value = input.value.trim();
  if (!value) {
    showToast("先补充一句梦里的细节");
    return;
  }
  appendChat("user", value);
  input.value = "";
  window.setTimeout(() => {
    appendChat("assistant", "我记下了。这个细节会被放进梦境正文里，并保留它原本的跳跃感。");
  }, 260);
  showToast("已加入对话");
});

document.getElementById("generateBtn")?.addEventListener("click", () => {
  const input = document.getElementById("dreamInput");
  if (!input.value.trim()) {
    input.value = createDefaultRawInput();
  }
  restoreState = { ...restoreState, rawInput: input.value };
  if (!canGenerateQuestions(restoreState)) {
    showToast("请先输入梦境碎片");
    return;
  }
  setStudioStep(2);
  showToast("AI 已生成追问");
});

document.querySelectorAll("[data-studio-next]").forEach((button) => {
  button.addEventListener("click", () => {
    restoreState = {
      ...restoreState,
      preview: createPreviewFromState(restoreState),
    };
    setStudioStep(restoreState.step + 1);
    showToast("已生成梦境预览");
  });
});

document.querySelectorAll("[data-studio-prev]").forEach((button) => {
  button.addEventListener("click", () => {
    setStudioStep(restoreState.step - 1);
    showToast(restoreState.step === 1 ? "回到梦境碎片" : "继续补充细节");
  });
});

document.querySelector(".search input")?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const value = event.currentTarget.value.trim() || "梦境";
  showToast(`正在搜索「${value}」`);
});

const initial = window.location.hash.replace("#", "");
const storedProfile = loadProfile(localStorage);
if (storedProfile) {
  setUserName();
  authScreen?.classList.add("is-hidden");
  appShell?.classList.remove("is-hidden");
} else {
  appShell?.classList.add("is-hidden");
}

if (storedProfile && initial && document.getElementById(initial)) {
  activateView(initial);
}
