import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/App.jsx";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal("fetch", vi.fn(async (url) => {
      const path = new URL(String(url)).pathname;
      const dataByPath = {
        "/api/v1/auth/login": {
          user: {
            id: "seed-user",
            account: "seed@example.com",
            nickname: "种子记录员",
          },
          access_token: "test-token",
        },
        "/api/v1/restore/questions": {
          dream_id: "test-dream",
          questions: [
            "这个梦最开始发生在哪里？",
            "梦里有没有出现你认识的人？",
            "你当时最强烈的感受是什么？",
          ],
          provider: "test",
        },
        "/api/v1/restore/preview": {
          dream: {
            title: "负三层没有出口",
            summary: "我站在医院一样洁白的地下商场里，电梯门合上时，楼层数字开始往更深处倒退。",
            content: "我站在医院一样洁白的地下商场里，电梯门合上时，楼层数字开始往更深处倒退。",
            tags: ["电梯", "医院", "红灯"],
            main_category: "追逐梦",
          },
          provider: "test",
        },
        "/api/v1/restore/follow-up": {
          question: "梦里还有什么声音或文字提示吗？",
          provider: "test",
        },
      };
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            code: 0,
            message: "ok",
            data: dataByPath[path] ?? {},
          };
        },
      };
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts from auth screen and enters as guest", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("button", { name: "登录并进入" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "先以访客体验" }));

    expect(await screen.findByText("正在被阅读的梦")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "个人中心" })).toBeInTheDocument();
  });

  it("walks through restore steps", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "先以访客体验" }));
    await user.click(await screen.findByRole("button", { name: "开始复原" }));

    expect(screen.getByText("第一层 · 梦境碎片")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "生成追问" }));

    expect(screen.getByText("第二层 · AI 追问")).toBeInTheDocument();
    expect(screen.queryByText("第一层 · 梦境碎片")).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("继续补充梦里的细节"), "墙很白，但灯是红的");
    await user.click(screen.getByRole("button", { name: "发送" }));

    expect(await screen.findByText("梦里还有什么声音或文字提示吗？")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "不再补充，生成预览" }));

    expect(screen.getByText("第三层 · 生成预览")).toBeInTheDocument();
    expect(screen.getByText("负三层没有出口")).toBeInTheDocument();
  });

  it("logs out to auth screen", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "先以访客体验" }));
    await user.click(await screen.findByRole("button", { name: "退出" }));

    expect(screen.getByRole("button", { name: "登录并进入" })).toBeInTheDocument();
  });
});
