import { useEffect, useMemo, useState } from "react";
import {
  appendDialogue,
  canGenerateQuestions,
  createDefaultRawInput,
  createPreviewFromState,
  createRestoreState,
  getRestoreStepMeta,
} from "./core/restoreFlow.js";
import {
  clearProfile,
  createProfile,
  loadProfile,
  saveProfile,
  validateLogin,
  validateRegister,
} from "./core/authSession.js";
import {
  createRestoreFollowUp,
  createRestorePreview,
  createRestoreQuestions,
  loginAccount,
  registerAccount,
} from "./core/apiClient.js";
import { DREAMS, listDreams } from "./core/dreamCatalog.js";

const STORAGE = window.localStorage;

function Toast({ message }) {
  return <div className={`toast ${message ? "show" : ""}`} role="status" aria-live="polite">{message}</div>;
}

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark"><img src="/logo.png" alt="" /></span>
      <span>
        <strong>无意识剧场</strong>
        <small>AI 梦境复原社区</small>
      </span>
    </span>
  );
}

function AuthScreen({ onEnter, toast }) {
  const [mode, setMode] = useState("login");
  const [login, setLogin] = useState({ account: "", password: "" });
  const [register, setRegister] = useState({ nickname: "", account: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  async function submitLogin(event) {
    event.preventDefault();
    if (!validateLogin(login)) {
      toast("请输入账号和密码");
      return;
    }
    setSubmitting(true);
    try {
      const profile = await loginAccount(login);
      onEnter(createProfile(profile), "登录成功");
    } catch (error) {
      toast(error.message || "登录失败");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRegister(event) {
    event.preventDefault();
    if (!validateRegister(register)) {
      toast("请填写昵称、账号和至少 6 位密码");
      return;
    }
    setSubmitting(true);
    try {
      const profile = await registerAccount(register);
      onEnter(createProfile(profile), "账号已创建");
    } catch (error) {
      toast(error.message || "注册失败");
    } finally {
      setSubmitting(false);
    }
  }

  async function enterGuest() {
    setSubmitting(true);
    try {
      const profile = await loginAccount({ account: "seed@example.com", password: "password123" });
      onEnter(createProfile({ ...profile, nickname: "访客体验中" }), "已进入访客体验");
    } catch {
      onEnter(createProfile({ id: "guest", nickname: "访客体验中", account: "guest" }), "已进入离线访客体验");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-screen" id="auth" aria-labelledby="auth-title">
      <div className="auth-bg" aria-hidden="true">
        <span className="dream-light dl1" />
        <span className="dream-light dl2" />
        <span className="butterfly bf1"><i /></span>
        <span className="butterfly bf2"><i /></span>
        <span className="butterfly bf3"><i /></span>
        <span className="bubble auth-bubble ab1" />
        <span className="bubble auth-bubble ab2" />
        <span className="bubble auth-bubble ab3" />
      </div>

      <div className="auth-brand"><Brand /></div>

      <div className="auth-layout">
        <section className="auth-copy">
          <p className="eyebrow">欢迎进入梦境馆</p>
          <h1 id="auth-title">今晚醒来之前，先给梦一个入口。</h1>
          <p className="lead">登录后，你的私密梦境、已发布内容、收藏、梦单和 AI 对话记录都会归属于当前账号。每个账号拥有独立的梦境档案。</p>
        </section>

        <section className="auth-card">
          <div className="auth-tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>登录</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>注册</button>
          </div>

          <form className={`auth-form ${mode === "login" ? "active" : ""}`} onSubmit={submitLogin} autoComplete="off">
            <label>
              <span>邮箱 / 手机号</span>
              <input value={login.account} onChange={(e) => setLogin({ ...login, account: e.target.value })} placeholder="请输入邮箱或手机号" autoComplete="off" autoCorrect="off" spellCheck="false" />
            </label>
            <label>
              <span>密码</span>
              <input value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} type="password" placeholder="输入密码" autoComplete="new-password" />
            </label>
            <button className="primary-button wide" type="submit" disabled={submitting}>{submitting ? "登录中" : "登录并进入"}</button>
            <button className="secondary-button wide" type="button" disabled={submitting} onClick={enterGuest}>先以访客体验</button>
          </form>

          <form className={`auth-form ${mode === "register" ? "active" : ""}`} onSubmit={submitRegister} autoComplete="off">
            <label>
              <span>昵称</span>
              <input value={register.nickname} onChange={(e) => setRegister({ ...register, nickname: e.target.value })} placeholder="设置昵称" autoComplete="off" />
            </label>
            <label>
              <span>邮箱 / 手机号</span>
              <input value={register.account} onChange={(e) => setRegister({ ...register, account: e.target.value })} placeholder="用于登录和找回账号" autoComplete="off" autoCorrect="off" spellCheck="false" />
            </label>
            <label>
              <span>密码</span>
              <input value={register.password} onChange={(e) => setRegister({ ...register, password: e.target.value })} type="password" placeholder="至少 6 位" />
            </label>
            <button className="primary-button wide" type="submit" disabled={submitting}>{submitting ? "创建中" : "创建账号"}</button>
          </form>
        </section>
      </div>
    </section>
  );
}

function AppShell({ user, activeView, setActiveView, onLogout, toast }) {
  return (
    <div className="shell app-shell">
      <aside className="rail">
        <button className="brand brand-button" onClick={() => setActiveView("home")} aria-label="无意识剧场首页"><Brand /></button>
        <nav className="nav" aria-label="主导航">
          {[
            ["home", "梦境馆", "home"],
            ["studio", "复原梦", "pen"],
            ["detail", "梦境详情", "book"],
            ["archive", "我的档案", "grid"],
          ].map(([id, label, icon]) => (
            <button key={id} className={`nav-item ${activeView === id ? "active" : ""}`} onClick={() => setActiveView(id)}>
              <span className={`ico ${icon}`} />{label}
            </button>
          ))}
        </nav>
        <div className="rail-card">
          <p className="eyebrow">今晚的入口</p>
          <p>用几个碎片开始，AI 会慢慢追问，把梦整理成可以阅读的文本。</p>
          <button className="ghost-button" onClick={() => setActiveView("studio")}>记录一个梦</button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="search">
            <span className="ico search-ico" />
            <input type="search" placeholder="搜索梦境、标签、梦单" onKeyDown={(event) => event.key === "Enter" && toast(`正在搜索「${event.currentTarget.value || "梦境"}」`)} />
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="通知" title="通知" onClick={() => toast("暂无新通知")}><span className="ico bell" /></button>
            <button className="user-chip" title="进入个人中心" onClick={() => setActiveView("archive")}>
              <span className="avatar-dot" />
              <span>个人中心</span>
            </button>
            <button className="ghost-button compact" onClick={onLogout}>退出</button>
          </div>
        </header>

        {activeView === "home" && <HomeView setActiveView={setActiveView} toast={toast} />}
        {activeView === "studio" && <RestoreView user={user} setActiveView={setActiveView} toast={toast} />}
        {activeView === "detail" && <DetailView setActiveView={setActiveView} toast={toast} />}
        {activeView === "archive" && <ArchiveView setActiveView={setActiveView} />}
      </main>

      <nav className="mobile-tabs" aria-label="移动端导航">
        {[
          ["home", "梦境馆"],
          ["studio", "复原"],
          ["detail", "详情"],
          ["archive", "我的"],
        ].map(([id, label]) => (
          <button key={id} className={activeView === id ? "active" : ""} onClick={() => setActiveView(id)}>{label}</button>
        ))}
      </nav>
    </div>
  );
}

function HomeView({ setActiveView, toast }) {
  const [tab, setTab] = useState("推荐");
  const dreams = useMemo(() => listDreams(tab), [tab]);
  return (
    <section className="view active" id="home" aria-labelledby="home-title">
      <div className="hero">
        <div className="hero-copy">
          <p className="eyebrow">AI 梦境复原社区</p>
          <h1 id="home-title">把快要消失的梦，复原成故事。</h1>
          <p className="lead">输入几个醒来后还抓得住的画面、地点或情绪，让 AI 像采访者一样帮你找回细节，整理成可以收藏、发布和讨论的梦境文本。</p>
          <p className="hero-note">首页精选展示 3 个梦境，更多内容通过横向滚动继续浏览。</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setActiveView("studio")}>开始复原</button>
            <button className="secondary-button" onClick={() => setActiveView("detail")}>阅读示例</button>
          </div>
        </div>
        <div className="bubble-scene" aria-hidden="true">
          {Array.from({ length: 9 }, (_, index) => <span key={index} className={`bubble b${index + 1}`} />)}
        </div>
      </div>

      <div className="section-head">
        <div>
          <p className="eyebrow">梦境馆</p>
          <h2>正在被阅读的梦</h2>
        </div>
        <div className="segmented">
          {["推荐", "最新", "热门"].map((item) => (
            <button key={item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); toast(`已切换到「${item}」`); }}>{item}</button>
          ))}
        </div>
      </div>

      <div className="dream-grid" aria-label="精选梦境横向列表">
        {dreams.map((dream, index) => <DreamCard key={dream.id} dream={dream} featured={index === 0} onOpen={() => setActiveView("detail")} />)}
      </div>

      <div className="two-column">
        <section className="panel">
          <div className="section-head compact"><h2>热门标签</h2></div>
          <div className="tag-cloud">
            {["电梯", "考试", "迷路", "旧家", "陌生人", "坠落", "雨夜", "商场"].map((tag) => (
              <button key={tag} onClick={() => toast(`正在查看「${tag}」相关梦境`)}>{tag}</button>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="section-head compact"><h2>精选梦单</h2></div>
          {["像电影开头的梦", "关于学校和考试"].map((title, index) => (
            <div className="list-row" key={title} onClick={() => setActiveView("detail")}>
              <strong>{title}</strong>
              <span>{index === 0 ? 32 : 48} 个梦境</span>
            </div>
          ))}
        </section>
      </div>
    </section>
  );
}

function DreamCard({ dream, featured, onOpen }) {
  return (
    <article className={`dream-card ${featured ? "featured" : ""}`} onClick={onOpen}>
      <div className="card-meta"><span>{dream.category}</span><span>{dream.timeLabel}</span></div>
      <h3>{dream.title}</h3>
      <p>{dream.summary}</p>
      <div className="tags">{dream.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="stats"><span>{dream.stats.views} 阅读</span><span>{dream.stats.likes} 赞</span><span>{dream.stats.comments} 评论</span></div>
    </article>
  );
}

function RestoreView({ user, setActiveView, toast }) {
  const [state, setState] = useState(createRestoreState());
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const meta = getRestoreStepMeta(state.step);

  function questionsToDialogues(questions = []) {
    return questions.map((question) => ({ role: "assistant", content: question }));
  }

  function setStep(step) {
    setState((current) => ({ ...current, step: getRestoreStepMeta(step).step }));
  }

  async function generateQuestions() {
    const rawInput = input.trim() || createDefaultRawInput();
    const nextState = { ...state, rawInput };
    setInput(rawInput);
    if (!canGenerateQuestions(nextState)) {
      toast("请先输入梦境碎片");
      return;
    }
    if (!user.accessToken) {
      setState({
        ...nextState,
        step: 2,
        dialogues: questionsToDialogues([
          "这个梦最开始发生在哪里？它像现实中的某个地方，还是更像混合出来的空间？",
        ]),
      });
      toast("已生成本地追问");
      return;
    }
    setLoading(true);
    try {
      const result = await createRestoreQuestions({
        token: user.accessToken,
        rawInput,
        style: state.style,
      });
      setState({
        ...nextState,
        dreamId: result.dream_id,
        dialogues: questionsToDialogues(result.questions.slice(0, 1)),
        provider: result.provider,
        step: 2,
      });
      toast(result.provider === "deepseek" ? "DeepSeek 已生成追问" : "已生成本地追问");
    } catch (error) {
      setState({
        ...nextState,
        step: 2,
        dialogues: questionsToDialogues([
          "这个梦最开始发生在哪里？它像现实中的某个地方，还是更像混合出来的空间？",
        ]),
      });
      toast(error.message || "已切换到本地追问");
    } finally {
      setLoading(false);
    }
  }

  async function sendAnswer() {
    const content = answer.trim();
    if (!content) {
      toast("先补充一句梦里的细节");
      return;
    }
    const nextDialogues = appendDialogue(state.dialogues, "user", content);
    setAnswer("");
    setState((current) => ({
      ...current,
      dialogues: nextDialogues,
    }));

    if (!user.accessToken || !state.dreamId) {
      const fallbackQuestion = "如果继续补充，你还记得梦里有什么声音、颜色或出口吗？";
      setState((current) => ({
        ...current,
        dialogues: appendDialogue(current.dialogues, "assistant", fallbackQuestion),
      }));
      toast("AI 已继续追问");
      return;
    }

    setLoading(true);
    try {
      const result = await createRestoreFollowUp({
        token: user.accessToken,
        dreamId: state.dreamId,
        dialogues: nextDialogues,
      });
      setState((current) => ({
        ...current,
        dialogues: appendDialogue(current.dialogues, "assistant", result.question),
        provider: result.provider,
      }));
      toast(result.provider === "deepseek" ? "DeepSeek 已继续追问" : "AI 已继续追问");
    } catch (error) {
      setState((current) => ({
        ...current,
        dialogues: appendDialogue(current.dialogues, "assistant", "还可以再补充一个你醒来后最清楚的画面吗？"),
      }));
      toast(error.message || "已切换到本地追问");
    } finally {
      setLoading(false);
    }
  }

  async function generatePreview() {
    if (!user.accessToken || !state.dreamId) {
      setState((current) => ({
        ...current,
        step: 3,
        preview: createPreviewFromState(current),
      }));
      toast("已生成本地梦境预览");
      return;
    }
    setLoading(true);
    try {
      const result = await createRestorePreview({
        token: user.accessToken,
        dreamId: state.dreamId,
        dialogues: state.dialogues,
      });
      setState((current) => ({
        ...current,
        step: 3,
        preview: {
          title: result.dream.title,
          summary: result.dream.summary,
          content: result.dream.content,
          tags: result.dream.tags,
          main_category: result.dream.main_category,
        },
        provider: result.provider,
      }));
      toast(result.provider === "deepseek" ? "DeepSeek 已生成梦境预览" : "已生成本地梦境预览");
    } catch (error) {
      setState((current) => ({
        ...current,
        step: 3,
        preview: createPreviewFromState(current),
      }));
      toast(error.message || "已切换到本地预览");
    } finally {
      setLoading(false);
    }
  }

  const preview = state.preview ?? createPreviewFromState(state);

  return (
    <section className="view active" id="studio" aria-labelledby="studio-title">
      <div className="studio-layout">
        <section className="studio-stage">
          <button className="back-button" onClick={() => setActiveView("home")}><span aria-hidden="true">←</span> 返回梦境馆</button>
          <div className="studio-progress" aria-label="复原流程进度">
            {[1, 2, 3].map((step) => <span key={step} className={state.step === step ? "active" : ""}>{step} {["梦境碎片", "AI 追问", "生成预览"][step - 1]}</span>)}
          </div>
          <div className="stage-title">
            <p className="eyebrow">AI 梦境复原</p>
            <h1 id="studio-title">{meta.heading}</h1>
            <p>{meta.copy}</p>
          </div>

          {state.step === 1 && (
            <section className="composer studio-step active">
              <div className="layer-label">第一层 · 梦境碎片</div>
              <textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="比如：电梯、负数楼层、医院、红色灯、找不到出口" />
              <div className="input-tools">
                {["忠实还原", "文学增强", "意识流", "恐怖短篇"].map((style) => (
                  <button key={style} className={`tool ${state.style === style ? "active" : ""}`} onClick={() => setState({ ...state, style })}>{style}</button>
                ))}
              </div>
              <button className="primary-button wide" onClick={generateQuestions} disabled={loading}>{loading ? "生成中" : "生成追问"}</button>
            </section>
          )}

          {state.step === 2 && (
            <section className="dialogue studio-step active">
              <div className="layer-label">第二层 · AI 追问</div>
              {state.dialogues.map((dialogue, index) => (
                <div className={`chat-line ${dialogue.role}`} key={`${dialogue.role}-${index}`}><span>{dialogue.role === "user" ? "你" : "AI"}</span><p>{dialogue.content}</p></div>
              ))}
              <div className="answer-bar">
                <input value={answer} onChange={(event) => setAnswer(event.target.value)} onKeyDown={(event) => event.key === "Enter" && !loading && sendAnswer()} placeholder="继续补充梦里的细节" disabled={loading} />
                <button className="icon-button" aria-label="发送" onClick={sendAnswer} disabled={loading}><span className="ico send" /></button>
              </div>
              <div className="step-actions">
                <button className="secondary-button" onClick={() => setStep(1)}>上一步</button>
                <button className="primary-button" onClick={generatePreview} disabled={loading}>{loading ? "生成中" : "不再补充，生成预览"}</button>
              </div>
            </section>
          )}

          {state.step === 3 && (
            <aside className="result-preview studio-step active">
              <div className="preview-card">
                <div className="layer-label">第三层 · 生成预览</div>
                <h2>{preview.title}</h2>
                <p>{preview.summary}</p>
                <div className="tags">{preview.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <div className="preview-actions">
                  <button className="secondary-button" onClick={() => setStep(2)}>继续补充</button>
                  <button className="secondary-button" onClick={() => { setActiveView("archive"); toast("已保存到私密档案"); }}>保存私密</button>
                  <button className="primary-button" onClick={() => { setActiveView("home"); toast("已发布到梦境馆"); }}>发布到梦境馆</button>
                </div>
              </div>
            </aside>
          )}
        </section>
      </div>
    </section>
  );
}

function DetailView({ setActiveView, toast }) {
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const dream = DREAMS[0];
  return (
    <section className="view active" id="detail" aria-labelledby="detail-title">
      <article className="reader">
        <div className="reader-main">
          <p className="eyebrow">梦境详情</p>
          <h1 id="detail-title">{dream.title}</h1>
          <div className="byline">匿名发布 · {dream.category} · 今天 06:42</div>
          <div className="reader-actions">
            <button className={`icon-text ${liked ? "is-active" : ""}`} onClick={() => { setLiked(!liked); toast(!liked ? "已点赞" : "已取消点赞"); }}><span className="ico heart" /><span className="action-label">{liked ? "已点赞 25" : "点赞 24"}</span></button>
            <button className={`icon-text ${favorited ? "is-active" : ""}`} onClick={() => { setFavorited(!favorited); toast(!favorited ? "已加入收藏" : "已取消收藏"); }}><span className="ico bookmark" /><span className="action-label">{favorited ? "已收藏" : "收藏"}</span></button>
            <button className="icon-text" onClick={() => toast("已加入「像电影开头的梦」")}><span className="ico list" /><span className="action-label">加入梦单</span></button>
          </div>
          <div className="prose">
            <p>我梦见自己站在一部很窄的电梯里，墙面像医院走廊一样白，白得让人分不清方向。楼层按钮没有数字，只有一排红色的小灯。</p>
            <p>电梯一直往下。我记得屏幕上先是 B1，然后是 B0，接着变成 -1、-2、-3。到负三层的时候，广播里突然有人叫我的小学名字。</p>
            <p>门打开后，外面像商场，又像地下停车场。所有店铺都关着，卷帘门后面传来拖椅子的声音。我想回到电梯里，却发现电梯门已经变成了一面镜子。</p>
          </div>
          <section className="comments">
            <h2>评论</h2>
            <div className="comment-box">这个梦有一种“熟悉的地方突然失效”的感觉。</div>
            <div className="comment-box">负数楼层这个细节太像梦里才会出现的逻辑了。</div>
          </section>
        </div>
        <aside className="reader-side">
          <section className="panel"><p className="eyebrow">AI 整理说明</p><p>根据用户提供的地点、灯光、楼层变化和被呼唤的记忆线索整理，保留了梦境跳跃感。</p></section>
          <section className="panel"><p className="eyebrow">标签</p><div className="tags large">{dream.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></section>
          <section className="panel"><p className="eyebrow">相似梦境</p><div className="list-row" onClick={() => setActiveView("detail")}><strong>商场地下层没有尽头</strong><span>相似度 86%</span></div></section>
        </aside>
      </article>
    </section>
  );
}

function ArchiveView({ setActiveView }) {
  return (
    <section className="view active" id="archive" aria-labelledby="archive-title">
      <div className="section-head">
        <div><p className="eyebrow">我的梦境档案</p><h1 id="archive-title">醒来后留下来的东西</h1></div>
        <button className="primary-button" onClick={() => setActiveView("studio")}>记录一个梦</button>
      </div>
      <div className="archive-grid">
        <section className="panel stat-panel"><span>本月记录</span><strong>12</strong></section>
        <section className="panel stat-panel"><span>已发布</span><strong>5</strong></section>
        <section className="panel stat-panel"><span>私密保存</span><strong>23</strong></section>
      </div>
      <section className="panel table-panel">
        <div className="section-head compact"><h2>最近梦境</h2><div className="segmented"><button className="active">全部</button><button>私密</button><button>已发布</button></div></div>
        <div className="dream-table">
          <div className="table-row head"><span>标题</span><span>状态</span><span>分类</span><span>互动</span></div>
          {DREAMS.slice(0, 3).map((dream, index) => <div className="table-row" key={dream.id} onClick={() => setActiveView("detail")}><span>{dream.title}</span><span>{index === 0 ? "已发布" : "私密"}</span><span>{dream.category}</span><span>{dream.stats.likes} 赞 / {dream.stats.comments} 评论</span></div>)}
        </div>
      </section>
    </section>
  );
}

export function App() {
  const [user, setUser] = useState(() => loadProfile(STORAGE));
  const [activeView, setActiveView] = useState("home");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (!user || user.accessToken) return;

    if (user.account === "guest" || user.nickname === "访客体验中") {
      loginAccount({ account: "seed@example.com", password: "password123" })
        .then((profile) => {
          const guestProfile = createProfile({ ...profile, nickname: "访客体验中" });
          saveProfile(STORAGE, guestProfile);
          setUser(guestProfile);
        })
        .catch(() => {
          clearProfile(STORAGE);
          setUser(null);
        });
      return;
    }

    clearProfile(STORAGE);
    setUser(null);
  }, [user]);

  function toast(message) {
    setToastMessage(message);
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => setToastMessage(""), 1800);
  }

  function enter(profile, message) {
    saveProfile(STORAGE, profile);
    setUser(profile);
    setActiveView("home");
    toast(message);
  }

  function logout() {
    clearProfile(STORAGE);
    setUser(null);
    toast("已退出登录");
  }

  return (
    <>
      {!user ? (
        <AuthScreen onEnter={enter} toast={toast} />
      ) : (
        <AppShell user={user} activeView={activeView} setActiveView={setActiveView} onLogout={logout} toast={toast} />
      )}
      <Toast message={toastMessage} />
    </>
  );
}
