/* ==========================================================================
   LANPAW 澜屿 · 全站交互逻辑
   纯原生 JavaScript，无任何外部依赖；所有个人数据仅保存在 localStorage。
   ========================================================================== */
(function () {
  "use strict";

  const D = window.LANPAW_DATA;
  const A = window.LanpawAvatar;
  if (!D) {
    console.error("LANPAW_DATA 未加载");
    return;
  }

  /* ---------- 基础工具 ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = (value) =>
    String(value == null ? "" : value).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + "k" : String(n));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(n).padStart(2, "0");
  const page = document.body.dataset.page || "home";
  const pageUrl = (name, params) => `${name}.html${params ? `?${params}` : ""}`;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /* ---------- 本地存储 ---------- */
  const K = {
    profile: "lanpaw.profile.v1",
    favorites: "lanpaw.favorites.v1",
    galleryLikes: "lanpaw.galleryLikes.v1",
    localPosts: "lanpaw.posts.v1",
    postLikes: "lanpaw.postLikes.v1",
    bookmarks: "lanpaw.postBookmarks.v1",
    comments: "lanpaw.comments.v1",
    officialSaved: "lanpaw.officialSaved.v1",
    poll: "lanpaw.poll.v1",
    herd: "lanpaw.herd.v1",
    newsletter: "lanpaw.newsletter.v1",
  };
  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  };
  const readList = (key) => {
    const value = read(key, []);
    return Array.isArray(value) ? value : [];
  };
  const readMap = (key) => {
    const value = read(key, {});
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  };
  const getProfile = () => {
    const value = read(K.profile, null);
    return value && value.name ? value : null;
  };
  const currentAvatar = () => (getProfile() && getProfile().avatar) || "assets/img/char-01.svg";

  /* ---------- 图标 ---------- */
  const ICON_DEFS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    sparkles: '<path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/><path d="m5 14 .7 1.8L8 16.5l-2.3.8L5 19l-.7-1.7L2 16.5l2.3-.7L5 14Z"/>',
    paw: ["fill", '<path d="M12 13.4c-3.6 0-6.2 2.1-5.5 5 .5 2.1 3.2 2.2 5.5 1.6 2.3.6 5 .5 5.5-1.6.7-2.9-1.9-5-5.5-5Z"/><ellipse cx="5.1" cy="9.5" rx="2.2" ry="3.1" transform="rotate(-24 5.1 9.5)"/><ellipse cx="9.4" cy="5.7" rx="2.2" ry="3.2"/><ellipse cx="14.6" cy="5.7" rx="2.2" ry="3.2"/><ellipse cx="18.9" cy="9.5" rx="2.2" ry="3.1" transform="rotate(24 18.9 9.5)"/>'],
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.3 9.3 0 0 1-3.8-.8L3 21l1.8-4.7A8.2 8.2 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.6-.3-1-.3-1.6 0-.9.7-1.5 1.7-1.5H17a4 4 0 0 0 4-4.2A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/><circle cx="17.5" cy="11.5" r="1"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    moon: '<path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z"/>',
    cloud: '<path d="M17.5 19H7a5 5 0 0 1-.8-9.9A6 6 0 0 1 17.7 10a4.5 4.5 0 0 1-.2 9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
    wand: '<path d="m15 4 5 5M4 20 16.5 7.5M13 2v3M19 13h3M5 5l2 2M18 18l2 2"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="m6 8 10-5M7 14h4M16 12v4M16 14h.01"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L6 20"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.5.4.8 1 .8 1.8h6.4c0-.8.3-1.4.8-1.8A7 7 0 0 0 12 2Z"/>',
    ticket: '<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6Z"/><path d="M14 5v14" stroke-dasharray="2 4"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5"/>',
    home: '<path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6"/>',
  };

  function icon(name, extraClass = "") {
    const def = ICON_DEFS[name] || ICON_DEFS.sparkles;
    const isFilled = Array.isArray(def);
    const body = isFilled ? def[1] : def;
    return `<svg class="icon${isFilled ? " fill" : ""}${extraClass ? " " + extraClass : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
    });
  }

  /* ---------- Toast / 复制 ---------- */
  function toast(message, iconName = "sparkles") {
    const stack = $("#toastStack");
    if (!stack) return;
    const item = document.createElement("div");
    item.className = "toast";
    item.setAttribute("role", "status");
    item.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
    stack.appendChild(item);
    window.setTimeout(() => {
      item.classList.add("is-leaving");
      window.setTimeout(() => item.remove(), 330);
    }, 2800);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      /* 继续使用降级方案 */
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  async function copyWithToast(text, message) {
    const ok = await copyText(text);
    toast(ok ? message || "已复制到剪贴板" : "复制失败，请手动选择文字", ok ? "check" : "copy");
    return ok;
  }

  /* ---------- 弹窗通用 ---------- */
  function syncDialogLock() {
    const anyOpen = $$("dialog[open]").length > 0;
    document.body.classList.toggle("is-locked", anyOpen);
  }
  function closeOtherDialogs(except) {
    $$("dialog[open]").forEach((dialog) => {
      if (dialog !== except) dialog.close();
    });
  }
  function bindDialogInfrastructure() {
    document.addEventListener("click", (event) => {
      const closer = event.target.closest("[data-close-dialog]");
      if (closer) {
        const dialog = closer.closest("dialog");
        if (dialog) dialog.close();
      }
    });
    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
    document.addEventListener(
      "toggle",
      (event) => {
        if (event.target && event.target.tagName === "DIALOG") syncDialogLock();
      },
      true
    );
  }

  /* ---------- 注入全站弹窗（搜索 + 加入浮岛） ---------- */
  function injectGlobalDialogs() {
    const holder = document.createElement("div");
    holder.innerHTML = `
      <dialog class="dialog search-dialog" id="searchDialog" aria-label="搜索全站">
        <div class="search-box">
          <div class="search-bar">
            ${icon("search")}
            <input id="searchInput" type="search" placeholder="搜索兽设、作品、帖子、活动……" autocomplete="off" spellcheck="false" aria-label="搜索关键词">
            <kbd>ESC</kbd>
            <button class="icon-btn search-close" type="button" data-close-dialog aria-label="关闭搜索">${icon("close")}</button>
          </div>
          <div class="search-results" id="searchResults" role="listbox" aria-label="搜索结果"></div>
          <div class="search-foot">
            <span><kbd>↑</kbd> <kbd>↓</kbd> 选择</span>
            <span><kbd>Enter</kbd> 打开</span>
            <span>按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 随时唤起</span>
          </div>
        </div>
      </dialog>
      <dialog class="dialog join-dialog" id="joinDialog" aria-labelledby="joinDialogTitle">
        <div class="join-grid">
          <div class="join-visual">
            <div class="join-visual-copy">
              <span class="eyebrow light"><span class="dot-pulse"></span> JOIN THE ISLE</span>
              <h2>在浮岛，<br>留下一枚爪印。</h2>
              <p>加入后，你的名字会被茶话会记住。所有资料只保存在当前浏览器，不会上传到任何地方。</p>
            </div>
            <div class="join-visual-art"><img src="assets/img/hero-mascot.svg" alt="澜澜向你挥手"></div>
          </div>
          <div class="join-form-side">
            <button class="modal-close" type="button" data-close-dialog aria-label="关闭">${icon("close")}</button>
            <span class="eyebrow">ISLANDER PROFILE</span>
            <h2 id="joinDialogTitle">先认识一下你呀。</h2>
            <p>选一个喜欢的称呼和代表头像，之后发帖、留言都会自动用上它。</p>
            <div class="join-current" id="joinCurrent" hidden></div>
            <form id="joinForm" novalidate>
              <div class="form-stack">
                <div>
                  <label class="field-label" for="joinName">怎么称呼你？</label>
                  <input class="input" id="joinName" name="name" maxlength="12" placeholder="例如：霜岚" autocomplete="nickname" required>
                </div>
                <div>
                  <span class="field-label">选一只头像徽章</span>
                  <div class="join-avatars" id="joinAvatars" role="radiogroup" aria-label="选择头像"></div>
                </div>
                <div class="join-actions">
                  <button class="btn btn-primary" type="submit" id="joinSubmit">${icon("paw")}<span>加入浮岛</span></button>
                  <button class="btn btn-ghost btn-sm" type="button" data-close-dialog>先随便逛逛</button>
                </div>
              </div>
            </form>
            <p style="margin-top:13px;color:#8ba1c1;font-size:10.5px;line-height:1.65">头像来自澜屿原创兽设，资料仅保存在当前浏览器。</p>
          </div>
        </div>
      </dialog>
      <div class="toast-stack" id="toastStack" aria-live="polite" aria-atomic="false"></div>
    `;
    while (holder.firstElementChild) document.body.appendChild(holder.firstElementChild);
  }

  /* ---------- 个人资料 / 加入浮岛 ---------- */
  const JOIN_AVATARS = D.characters.slice(0, 6).map((c) => c.image);
  let joinAvatarChoice = JOIN_AVATARS[0];
  const profileChangeHooks = [];

  function onProfileChange(fn) {
    profileChangeHooks.push(fn);
  }

  function updateProfileUI() {
    const profile = getProfile();
    $$(".nav-actions [data-join]").forEach((btn) => {
      btn.classList.toggle("btn-profile", Boolean(profile));
      if (profile) {
        btn.innerHTML = `<img class="profile-avatar" src="${esc(profile.avatar)}" alt=""><span>${esc(profile.name)}</span>`;
        btn.setAttribute("aria-label", `个人资料：${profile.name}`);
      } else {
        btn.innerHTML = `<span class="js-join-label">加入浮岛</span>`;
        btn.setAttribute("aria-label", "加入浮岛");
      }
    });
    $$("[data-join] .js-join-label").forEach((label) => {
      label.textContent = profile ? "我的浮岛档案" : "加入浮岛";
    });
    profileChangeHooks.forEach((fn) => {
      try {
        fn(profile);
      } catch (error) {
        console.error(error);
      }
    });
  }

  function paintJoinDialog() {
    const profile = getProfile();
    const input = $("#joinName");
    const current = $("#joinCurrent");
    joinAvatarChoice = profile && JOIN_AVATARS.includes(profile.avatar) ? profile.avatar : joinAvatarChoice || JOIN_AVATARS[0];
    if (input) input.value = profile ? profile.name : "";
    if (current) {
      current.hidden = !profile;
      current.innerHTML = profile
        ? `<img src="${esc(profile.avatar)}" alt=""><div><strong>当前身份：${esc(profile.name)}</strong><span>再次保存即可更新你的资料</span></div><button class="join-leave" type="button" data-join-leave>退出当前身份</button>`
        : "";
    }
    const grid = $("#joinAvatars");
    if (grid) {
      grid.innerHTML = JOIN_AVATARS.map(
        (src, index) =>
          `<button class="join-avatar${src === joinAvatarChoice ? " is-selected" : ""}" type="button" role="radio" aria-checked="${src === joinAvatarChoice}" data-join-avatar="${src}" aria-label="选择头像 ${index + 1}"><img src="${src}" alt=""></button>`
      ).join("");
    }
    const submit = $("#joinSubmit");
    if (submit) submit.innerHTML = `${icon("paw")}<span>${profile ? "更新我的资料" : "加入浮岛"}</span>`;
  }

  function openJoinDialog() {
    const dialog = $("#joinDialog");
    if (!dialog) return;
    paintJoinDialog();
    closeOtherDialogs(dialog);
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => {
      const input = $("#joinName");
      if (input) input.focus({ preventScroll: true });
    }, 40);
  }

  function initJoin() {
    const dialog = $("#joinDialog");
    if (!dialog) return;
    paintJoinDialog();
    dialog.addEventListener("click", (event) => {
      const avatarBtn = event.target.closest("[data-join-avatar]");
      if (avatarBtn) {
        joinAvatarChoice = avatarBtn.dataset.joinAvatar;
        $$(".join-avatar", dialog).forEach((btn) => {
          const selected = btn.dataset.joinAvatar === joinAvatarChoice;
          btn.classList.toggle("is-selected", selected);
          btn.setAttribute("aria-checked", String(selected));
        });
        return;
      }
      if (event.target.closest("[data-join-leave]")) {
        try {
          localStorage.removeItem(K.profile);
        } catch (error) {
          /* ignore */
        }
        joinAvatarChoice = JOIN_AVATARS[0];
        paintJoinDialog();
        updateProfileUI();
        toast("已退出当前身份，随时欢迎再回来。", "paw");
      }
    });
    const form = $("#joinForm");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#joinName");
      const name = input.value.trim();
      if (!name) {
        toast("先告诉我该怎么称呼你吧", "paw");
        input.focus();
        return;
      }
      if (name.length > 12) {
        toast("称呼最多 12 个字，简短一点更好记", "paw");
        input.focus();
        return;
      }
      const profile = { name, avatar: joinAvatarChoice, joinedAt: Date.now() };
      write(K.profile, profile);
      updateProfileUI();
      dialog.close();
      toast(`欢迎上岛，${name}！你的爪印已经亮起来了。`, "sparkles");
    });
  }

  /* ---------- 页头 ---------- */
  function initHeader() {
    const header = $("#siteHeader");
    const toggle = $("#menuToggle");
    const mobileNav = $("#mobileNav");
    $$(".brand-mark-photo img").forEach((img) => {
      const usePawFallback = () => {
        const mark = img.closest(".brand-mark");
        if (!mark) return;
        mark.classList.remove("brand-mark-photo");
        mark.innerHTML = `<span data-icon="paw">${icon("paw")}</span>`;
      };
      if (img.complete && img.naturalWidth === 0) usePawFallback();
      else img.addEventListener("error", usePawFallback, { once: true });
    });
    if (toggle && mobileNav) {
      toggle.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
        toggle.innerHTML = icon(open ? "close" : "menu");
      });
      $$("a", mobileNav).forEach((link) =>
        link.addEventListener("click", () => {
          mobileNav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu");
        })
      );
      document.addEventListener("click", (event) => {
        if (!mobileNav.classList.contains("is-open")) return;
        if (!event.target.closest("#mobileNav") && !event.target.closest("#menuToggle")) {
          mobileNav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu");
        }
      });
      window.addEventListener("resize", () => {
        if (window.innerWidth > 1040 && mobileNav.classList.contains("is-open")) {
          mobileNav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu");
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
          mobileNav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu");
        }
      });
    }
    const syncScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    $$(".primary-nav a, .mobile-nav a").forEach((link) => {
      const nav = link.dataset.nav || (link.getAttribute("href") || "").replace(".html", "").split("?")[0];
      if (!link.hasAttribute("data-join") && link.classList.contains("nav-page") === false) {
        /* 导航高亮由 HTML 中的 data-nav 决定，可兼容 index 页面 */
      }
      if (link.dataset.nav === page) link.classList.add("is-active");
    });
    hydrateIcons();
  }

  /* ---------- 全站搜索 ---------- */
  const SEARCH_PAGES = [
    { type: "页面", title: "首页", sub: "把毛茸茸的想象，放进蓝白宇宙", url: "index.html", icon: "home", keywords: "home lanpaw 蓝白 福瑞 furry" },
    { type: "页面", title: "兽设档案馆", sub: "12 位岛民的原创角色档案", url: "archive.html", icon: "paw", keywords: "档案 角色 oc 兽设 收藏" },
    { type: "页面", title: "灵感画廊", sub: "蓝白冬日主题插画与作品集", url: "gallery.html", icon: "image", keywords: "画廊 插画 作品 大图" },
    { type: "页面", title: "浮岛茶话会", sub: "分享日常、设定、约稿与活动", url: "community.html", icon: "message", keywords: "社区 论坛 帖子 聊天 投票" },
    { type: "页面", title: "兽展日历", sub: "接入 FEC·兽展日历的兽展、兽聚与同好活动", url: "events.html", icon: "calendar", keywords: "活动 日历 兽展 兽聚 FEC furrycons 倒计时" },
    { type: "页面", title: "爪爪工坊", sub: "头像生成器、兽名占卜与人格小测", url: "studio.html", icon: "wand", keywords: "工具 生成器 头像 测试 名字" },
    { type: "工具", title: "捏兽头像生成器", sub: "选择种族、配色、配饰，实时生成并下载 SVG 头像", url: "studio.html?tool=avatar", icon: "palette", keywords: "头像 生成 svg 下载 捏兽 蓝白" },
    { type: "工具", title: "兽名占卜", sub: "摇六个属于你的蓝白名字", url: "studio.html?tool=name", icon: "sparkles", keywords: "名字 占卜 随机 起名" },
    { type: "工具", title: "兽系人格小测", sub: "5 道题，看看你的兽系人格与哪位岛民最像", url: "studio.html?tool=quiz", icon: "heart", keywords: "测试 人格 性格 小测" },
  ];

  function getSearchItems() {
    const items = SEARCH_PAGES.map((entry) => ({ ...entry, thumbIcon: entry.icon }));
    D.characters.forEach((c) => {
      items.push({
        type: "兽设", title: `${c.name} · ${c.speciesName}`, sub: `${c.code} · ${c.role} · ${c.tags.join(" / ")}`,
        url: pageUrl("archive", `char=${c.id}`), thumb: c.image,
        keywords: `${c.name} ${c.en} ${c.code} ${c.speciesName} ${c.role} ${c.tags.join(" ")} ${c.quote}`,
      });
    });
    D.gallery.forEach((art) => {
      items.push({
        type: "作品", title: `《${art.title}》`, sub: `${art.category} · ${art.author} · ${art.date}`,
        url: pageUrl("gallery", `art=${art.id}`), thumb: art.image,
        keywords: `${art.title} ${art.en} ${art.category} ${art.author} ${art.description}`,
      });
    });
    officialEvents().forEach((evt) => {
      items.push({
        type: "活动",
        title: `${evt.city} · ${evt.title}`,
        sub: `${officialDateLabel(evt)} · ${officialTypeLabel(evt.type)} · ${evt.org}`,
        url: pageUrl("events", `event=${evt.id}`),
        thumb: officialVisual(evt),
        keywords: `${evt.title} ${evt.city} ${evt.org} ${(evt.orgs || []).join(" ")} ${evt.venue} ${evt.address} ${officialTypeLabel(evt.type)} ${officialScaleLabel(evt.scale)} ${(evt.features || []).join(" ")} ${evt.detail}`,
      });
    });
    D.posts.forEach((post) => {
      items.push({
        type: "帖子", title: post.title, sub: `${post.channel} · ${post.author} · ${post.time}`,
        url: pageUrl("community", `post=${post.id}`), thumb: post.avatar,
        keywords: `${post.title} ${post.body} ${post.tags.join(" ")} ${post.author} ${post.channel}`,
      });
    });
    return items;
  }

  function initSearch() {
    const dialog = $("#searchDialog");
    const input = $("#searchInput");
    const results = $("#searchResults");
    if (!dialog || !input || !results) return;
    let current = [];
    let activeIndex = 0;

    function paint() {
      results.innerHTML = current.length
        ? current
            .map(
              (entry, index) => `
              <a class="search-result${index === activeIndex ? " is-selected" : ""}" href="${esc(entry.url)}" data-index="${index}" role="option" aria-selected="${index === activeIndex}">
                <span class="search-result-thumb">${entry.thumb ? `<img src="${esc(entry.thumb)}" alt="">` : icon(entry.thumbIcon || "sparkles")}</span>
                <span class="search-result-body"><strong>${esc(entry.title)}</strong><span>${esc(entry.sub)}</span></span>
                <span class="search-result-type">${esc(entry.type)}</span>
              </a>`
            )
            .join("")
        : `<div class="search-empty"><strong>还没有找到这枚爪印</strong>换个关键词试试，比如「雪狼」「茶话会」或「蓝白」。</div>`;
    }

    function update(query) {
      const items = getSearchItems();
      const q = query.trim().toLowerCase();
      if (!q) {
        current = items.filter((entry) => entry.type === "页面" || entry.title === "捏兽头像生成器").slice(0, 7);
      } else {
        const words = q.split(/\s+/).filter(Boolean);
        current = items
          .filter((entry) => words.every((word) => `${entry.title} ${entry.sub} ${entry.keywords || ""}`.toLowerCase().includes(word)))
          .slice(0, 12);
      }
      activeIndex = 0;
      paint();
    }

    function paintSelection() {
      $$(".search-result", results).forEach((el, index) => {
        el.classList.toggle("is-selected", index === activeIndex);
        el.setAttribute("aria-selected", String(index === activeIndex));
      });
      const selected = $$(".search-result", results)[activeIndex];
      if (selected) selected.scrollIntoView({ block: "nearest" });
    }

    function open() {
      closeOtherDialogs(dialog);
      if (!dialog.open) dialog.showModal();
      update(input.value);
      window.setTimeout(() => {
        input.focus();
        input.select();
      }, 30);
    }

    input.addEventListener("input", () => update(input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!current.length) return;
        activeIndex = (activeIndex + 1) % current.length;
        paintSelection();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!current.length) return;
        activeIndex = (activeIndex - 1 + current.length) % current.length;
        paintSelection();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const target = current[activeIndex];
        if (target) window.location.href = target.url;
      }
    });
    results.addEventListener("mouseover", (event) => {
      const row = event.target.closest(".search-result");
      if (!row) return;
      activeIndex = Number(row.dataset.index);
      paintSelection();
    });
    dialog.addEventListener("close", () => {
      input.value = "";
    });
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-search-open]")) {
        event.preventDefault();
        open();
      }
    });
  }

  /* ---------- 订阅 / 滚动动画 ---------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("input", form);
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        toast("邮箱格式好像不太对，再检查一下？", "mail");
        input.focus();
        return;
      }
      const list = readList(K.newsletter);
      if (!list.includes(email)) list.push(email);
      write(K.newsletter, list);
      form.reset();
      toast("订阅成功！第一封蓝白电台已经在路上。", "mail");
    });
  }

  function initReveal() {
    const nodes = $$(".reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
  }

  function bindGlobalJoinButtons() {
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-join], [data-open-join]")) {
        event.preventDefault();
        openJoinDialog();
      }
    });
  }

  /* ---------- FEC·兽展日历：官方活动数据与实时同步 ---------- */
  const OFFICIAL_TYPES = {
    "all-in-con": "综合性展会",
    "suit-only-con": "兽装聚会",
    "comic-market": "贩售展会",
    "fandom-meetup": "同好聚会",
    "travel-con": "旅行聚会",
    other: "主题活动",
  };
  const OFFICIAL_SCALES = {
    cosy: "小型温馨",
    small: "小型",
    medium: "中型",
    large: "大型",
    xlarge: "超大型",
    xxlarge: "超大型",
    mega: "超大型",
  };
  const OFFICIAL_STATUS = {
    scheduled: "",
    cancelled: "已取消",
    movedOnline: "改为线上",
    postponed: "已延期",
    rescheduled: "时间调整",
  };
  const OFFICIAL_SOURCE = {
    name: "FEC·兽展日历",
    homepage: "https://www.furrycons.cn/",
    api: "https://api.furrycons.cn/event/recent",
    docs: "https://docs.furrycons.cn/docs",
    attribution: "活动数据来自 FEC·兽展日历（furrycons.cn），活动解释权归各主办方所有。",
  };
  const OFFICIAL_SYNC_INTERVAL = 60 * 1000;
  const OFFICIAL_STATE = {
    events: [],
    source: { ...OFFICIAL_SOURCE },
    snapshotAt: null,
    syncedAt: null,
    lastAttemptAt: 0,
    live: false,
    syncing: false,
    error: null,
    listeners: new Set(),
  };

  function chinaDateOf(value) {
    const time = new Date(value).getTime();
    if (!Number.isFinite(time)) return "";
    return new Date(time + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
  }
  function officialToday() {
    return chinaDateOf(new Date());
  }
  function isDateString(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }
  function officialDays(startDate, endDate) {
    const start = Date.parse(`${startDate}T00:00:00Z`);
    const end = Date.parse(`${endDate}T00:00:00Z`);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return 1;
    return Math.max(1, Math.round((end - start) / 86400000) + 1);
  }
  function officialDateInfo(dateStr) {
    const [year, month, day] = dateStr.split("-").map(Number);
    const weekday = "周" + "日一二三四五六"[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
    return { year, month, day, weekday, md: `${pad2(month)}.${pad2(day)}` };
  }
  function officialDateLabel(evt) {
    const start = evt.startDate.replaceAll("-", ".");
    if (evt.startDate === evt.endDate) return start;
    return `${start} – ${evt.endDate.replaceAll("-", ".")}`;
  }
  function officialDateRangeShort(evt) {
    const start = officialDateInfo(evt.startDate).md;
    if (evt.startDate === evt.endDate) return start;
    return `${start} – ${officialDateInfo(evt.endDate).md}`;
  }
  function officialTypeLabel(type) {
    return OFFICIAL_TYPES[type] || OFFICIAL_TYPES.other;
  }
  function officialScaleLabel(scale) {
    return OFFICIAL_SCALES[scale] || "";
  }
  function officialStatusLabel(status) {
    return OFFICIAL_STATUS[status] || "";
  }
  function officialEventUrl(evt, absolute = false) {
    const relative = pageUrl("events", `event=${encodeURIComponent(evt.id)}`);
    if (!absolute) return relative;
    return new URL(relative, window.location.href).href;
  }
  function officialImageUrl(value) {
    if (!value) return "";
    const raw = String(value).trim();
    if (!raw) return "";
    if (raw.startsWith("//")) return `https:${raw}`;
    if (/^https?:\/\//i.test(raw)) return raw;
    return `https://images.furrycons.cn/${raw.replace(/^\/+/, "")}`;
  }
  function officialCoverArt(evt) {
    let pool = ["art-03.svg", "art-08.svg", "art-01.svg", "art-02.svg", "art-07.svg"];
    if (evt.type === "comic-market") pool = ["art-09.svg", "art-06.svg"];
    else if (evt.type === "suit-only-con") pool = ["art-04.svg", "art-02.svg"];
    else if (evt.type === "fandom-meetup") pool = ["art-05.svg", "art-02.svg"];
    else if (evt.type === "travel-con") pool = ["art-03.svg", "art-08.svg"];
    else if (evt.type === "other") pool = ["art-06.svg", "art-07.svg"];
    if (/跨年|夜|霓虹|星|灯会|Cheers|万圣|派对/.test(evt.title)) pool = ["art-08.svg", ...pool];
    if (/雪|冬|冰|霜/.test(evt.title)) pool = ["art-03.svg", "art-05.svg", ...pool];
    let hash = 0;
    for (const char of `${evt.city}${evt.title}${evt.org}`) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
    return `assets/img/${pool[hash % pool.length]}`;
  }
  function officialVisual(evt) {
    return officialImageUrl(evt.image) || officialCoverArt(evt);
  }
  function officialVisualNote(evt) {
    return officialImageUrl(evt.image) ? "官方海报 · 图源 FEC·兽展日历" : "装饰插画 · 非官方海报";
  }

  function normalizeOfficialEvent(raw, index) {
    if (!raw || !raw.urlKey) return null;
    const startAt = raw.startAt || raw.startDate || "";
    const endAt = raw.endAt || raw.endDate || startAt;
    const startDate = isDateString(raw.startDate) ? raw.startDate : chinaDateOf(startAt);
    if (!startDate) return null;
    const endDate = isDateString(raw.endDate) ? raw.endDate : chinaDateOf(endAt) || startDate;
    const org = String(raw.org || (Array.isArray(raw.orgs) && raw.orgs[0]) || "主办方待公布").trim();
    const orgs = Array.isArray(raw.orgs) && raw.orgs.length ? raw.orgs.map(String) : [org];
    return {
      id: raw.id || `fc-${raw.urlKey}`,
      urlKey: raw.urlKey,
      title: String(raw.title || "未命名活动").trim(),
      org,
      orgs,
      city: raw.city || "待公布",
      startAt,
      endAt,
      startDate,
      endDate,
      days: officialDays(startDate, endDate),
      venue: raw.venue || "",
      address: raw.address || "",
      detail: raw.detail || "",
      type: OFFICIAL_TYPES[raw.type] ? raw.type : "other",
      scale: OFFICIAL_SCALES[raw.scale] ? raw.scale : "small",
      locationType: raw.locationType || "",
      features: Array.isArray(raw.features) ? raw.features.filter(Boolean) : [],
      status: raw.status || "scheduled",
      url: raw.url || `https://www.furrycons.cn/event/${raw.urlKey}`,
      image: officialImageUrl(raw.image),
      _order: Number.isFinite(raw.order) ? raw.order : 2000 + index,
    };
  }
  function sortOfficialEvents(list) {
    return list
      .slice()
      .sort(
        (a, b) =>
          a.startDate.localeCompare(b.startDate) ||
          a._order - b._order ||
          a.title.localeCompare(b.title, "zh-Hans-CN")
      );
  }
  function officialSignature(evt) {
    return JSON.stringify([
      evt.title,
      evt.org,
      evt.city,
      evt.startDate,
      evt.endDate,
      evt.venue,
      evt.address,
      evt.detail,
      evt.status,
      evt.scale,
      evt.type,
      evt.url,
      evt.image,
    ]);
  }
  function initOfficialData() {
    const snapshot = window.FURRYCONS_SNAPSHOT || {};
    if (snapshot.source) Object.assign(OFFICIAL_STATE.source, snapshot.source);
    OFFICIAL_STATE.snapshotAt = snapshot.fetchedAt || null;
    OFFICIAL_STATE.events = sortOfficialEvents(
      (Array.isArray(snapshot.events) ? snapshot.events : []).map(normalizeOfficialEvent).filter(Boolean)
    );
  }
  function officialEvents() {
    return OFFICIAL_STATE.events;
  }
  function officialUpcomingEvents() {
    const today = officialToday();
    return OFFICIAL_STATE.events.filter((evt) => evt.endDate >= today);
  }
  function officialPastEvents() {
    const today = officialToday();
    return OFFICIAL_STATE.events.filter((evt) => evt.endDate < today);
  }
  function officialNextEvent() {
    return officialUpcomingEvents()[0] || null;
  }
  function officialFinder(id) {
    return OFFICIAL_STATE.events.find((evt) => evt.id === id || evt.urlKey === id) || null;
  }
  function officialOnUpdate(listener) {
    OFFICIAL_STATE.listeners.add(listener);
    return () => OFFICIAL_STATE.listeners.delete(listener);
  }
  function officialFormatSyncTime(iso, withDate = false) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        ...(withDate ? { month: "2-digit", day: "2-digit" } : {}),
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(iso));
    } catch (error) {
      return "";
    }
  }
  function notifyOfficialUpdate(extra = {}) {
    OFFICIAL_STATE.listeners.forEach((listener) => {
      try {
        listener(extra);
      } catch (error) {
        console.error(error);
      }
    });
    renderOfficialSyncBadge();
  }
  function renderOfficialSyncBadge() {
    const badge = $("[data-official-sync-badge]");
    const text = $("[data-official-sync-text]");
    const timeEl = $("#officialSyncTime");
    const button = $("#officialRefreshBtn");
    let state = "fallback";
    let label = "官网快照模式";
    if (OFFICIAL_STATE.syncing) {
      state = "loading";
      label = OFFICIAL_STATE.live ? "正在刷新官网数据…" : "正在连接官网…";
    } else if (OFFICIAL_STATE.live) {
      state = "live";
      label = "实时同步中";
    } else if (OFFICIAL_STATE.error) {
      state = "fallback";
      label = "官网快照模式";
    }
    if (badge) {
      badge.classList.remove("is-live", "is-loading", "is-fallback");
      badge.classList.add(`is-${state}`);
      badge.title =
        state === "live"
          ? "每 60 秒自动拉取一次官网近期活动；切换回本页时也会立即刷新。"
          : "当前展示随站发布的官网活动快照；连接官网成功后会自动切换为实时同步。";
    }
    if (text) text.textContent = label;
    if (timeEl) {
      if (OFFICIAL_STATE.live && OFFICIAL_STATE.syncedAt) {
        timeEl.textContent = `最近同步 ${officialFormatSyncTime(OFFICIAL_STATE.syncedAt)}`;
      } else if (OFFICIAL_STATE.syncing) {
        timeEl.textContent = "正在获取官网近期活动…";
      } else if (OFFICIAL_STATE.snapshotAt) {
        timeEl.textContent = `快照更新于 ${officialFormatSyncTime(OFFICIAL_STATE.snapshotAt, true)}`;
      } else {
        timeEl.textContent = "尚未同步官方活动";
      }
    }
    if (button) {
      button.disabled = OFFICIAL_STATE.syncing;
      button.setAttribute("aria-busy", String(OFFICIAL_STATE.syncing));
    }
  }
  function mergeOfficialLive(rows) {
    const current = new Map(OFFICIAL_STATE.events.map((evt) => [evt.urlKey, evt]));
    let changed = false;
    rows.forEach((row, index) => {
      if (!row || !row.urlKey) return;
      const existing = current.get(row.urlKey) || null;
      const startAt = row.startDate || row.startAt || (existing && existing.startAt);
      const endAt = row.endDate || row.endAt || (existing && existing.endAt) || startAt;
      const startDate = chinaDateOf(startAt) || (existing && existing.startDate);
      if (!startDate) return;
      const endDate = chinaDateOf(endAt) || (existing && existing.endDate) || startDate;
      const orgName = String(
        (row.organization && row.organization.name) ||
          row.org ||
          (existing && existing.org) ||
          "主办方待公布"
      ).trim();
      const merged = {
        ...(existing || {}),
        id: `fc-${row.urlKey}`,
        urlKey: row.urlKey,
        title: String(row.name || (existing && existing.title) || "未命名活动").trim(),
        org: orgName,
        orgs: [orgName],
        city: row.city || row.region || (existing && existing.city) || "待公布",
        startAt,
        endAt,
        startDate,
        endDate,
        days: officialDays(startDate, endDate),
        venue: (existing && existing.venue) || "",
        address: row.address || (existing && existing.address) || "",
        detail: row.detail || (existing && existing.detail) || "",
        type: (existing && existing.type) || "other",
        scale: OFFICIAL_SCALES[row.scale] ? row.scale : (existing && existing.scale) || "small",
        locationType: (existing && existing.locationType) || "",
        features: (existing && existing.features) || [],
        status: row.status || (existing && existing.status) || "scheduled",
        url:
          row.cnUrl ||
          row.globalUrl ||
          (existing && existing.url) ||
          `https://www.furrycons.cn/event/${row.urlKey}`,
        image: officialImageUrl(row.coverUrl) || (existing && existing.image) || "",
        _order: existing ? existing._order : 1000 + index,
      };
      if (!existing || officialSignature(existing) !== officialSignature(merged)) changed = true;
      current.set(row.urlKey, merged);
    });
    if (changed) OFFICIAL_STATE.events = sortOfficialEvents([...current.values()]);
    return changed;
  }
  async function syncOfficialEvents({ manual = false } = {}) {
    if (OFFICIAL_STATE.syncing) return false;
    OFFICIAL_STATE.syncing = true;
    OFFICIAL_STATE.error = null;
    OFFICIAL_STATE.lastAttemptAt = Date.now();
    renderOfficialSyncBadge();
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 12000) : null;
    try {
      const response = await fetch(OFFICIAL_STATE.source.api || OFFICIAL_SOURCE.api, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller ? controller.signal : undefined,
      });
      if (!response.ok) throw new Error(`官网接口 HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || !Array.isArray(payload.data)) throw new Error("官网接口返回格式异常");
      const changed = mergeOfficialLive(payload.data);
      OFFICIAL_STATE.live = true;
      OFFICIAL_STATE.error = null;
      OFFICIAL_STATE.syncedAt = new Date().toISOString();
      OFFICIAL_STATE.syncing = false;
      notifyOfficialUpdate({ changed, source: "live", manual });
      if (manual) {
        toast(
          changed
            ? `已同步官网最新数据，共 ${OFFICIAL_STATE.events.length} 场活动`
            : `已是最新数据，共 ${OFFICIAL_STATE.events.length} 场活动`,
          "check"
        );
      }
      return changed;
    } catch (error) {
      OFFICIAL_STATE.syncing = false;
      OFFICIAL_STATE.live = false;
      OFFICIAL_STATE.error = error;
      notifyOfficialUpdate({ changed: false, source: "snapshot", error });
      if (manual) toast("官网实时接口暂时不可用，已保留最近一次同步的活动数据", "refresh");
      return false;
    } finally {
      if (timer) window.clearTimeout(timer);
      renderOfficialSyncBadge();
    }
  }
  function initOfficialLive() {
    renderOfficialSyncBadge();
    const refreshBtn = $("#officialRefreshBtn");
    if (refreshBtn) refreshBtn.addEventListener("click", () => syncOfficialEvents({ manual: true }));
    const maybeSync = (force = false) => {
      if (navigator.onLine === false) return;
      if (force || Date.now() - OFFICIAL_STATE.lastAttemptAt > 25000) syncOfficialEvents();
    };
    maybeSync(true);
    window.setInterval(() => {
      if (!document.hidden) maybeSync();
    }, OFFICIAL_SYNC_INTERVAL);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) maybeSync(true);
    });
    window.addEventListener("online", () => maybeSync(true));
  }

  /* ---------- 首页 ---------- */
  function initHome() {
    const postsBox = $("#homePosts");
    if (postsBox) {
      const likes = readList(K.galleryLikes);
      void likes;
      postsBox.innerHTML = D.posts
        .slice(0, 3)
        .map(
          (post) => `
          <a class="mini-post" href="${pageUrl("community", `post=${post.id}`)}">
            <img src="${post.avatar}" alt="">
            <div class="mini-post-body">
              <span class="mini-post-channel"># ${esc(post.channel)}</span>
              <h4>${esc(post.title)}</h4>
              <p>${esc(post.author)} · ${esc(post.time)} · ${post.comments.length} 条评论</p>
            </div>
            <span class="mini-arrow">${icon("arrowRight")}</span>
          </a>`
        )
        .join("");
    }
    const eventsBox = $("#homeEvents");
    if (eventsBox) {
      const renderHomeEvents = () => {
        const list = officialUpcomingEvents().slice(0, 2);
        if (!list.length) {
          eventsBox.innerHTML = `<div class="mini-event-empty">${icon("calendar")} 下一季 FEC 兽展日历正在更新，<a href="https://www.furrycons.cn/" target="_blank" rel="noopener noreferrer">先去官网看看 ↗</a></div>`;
          return;
        }
        eventsBox.innerHTML = list
          .map((evt) => {
            const info = officialDateInfo(evt.startDate);
            return `
            <a class="mini-event" href="${officialEventUrl(evt)}">
              <span class="mini-event-date"><strong>${pad2(info.day)}</strong><span>${info.month} 月 · ${esc(info.weekday)}</span></span>
              <span class="mini-event-body">
                <h4>${esc(evt.city)} · ${esc(evt.title)}</h4>
                <p>${esc(evt.org)} 主办${evt.venue ? ` · ${esc(evt.venue)}` : ""}</p>
                <span class="mini-event-meta">${icon("calendar")} ${esc(officialDateRangeShort(evt))} <span>·</span> ${esc(officialTypeLabel(evt.type))}</span>
              </span>
            </a>`;
          })
          .join("");
      };
      renderHomeEvents();
      officialOnUpdate(renderHomeEvents);
    }
    const miniCal = $("#homeMiniCal");
    if (miniCal) {
      const renderMiniCal = () => {
        const next = officialNextEvent() || officialEvents()[officialEvents().length - 1];
        if (!next) {
          miniCal.innerHTML = "";
          return;
        }
        const [year, month] = next.startDate.split("-").map(Number);
        const firstDow = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
        const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
        const marked = new Map();
        officialEvents().forEach((evt) => {
          for (let day = 1; day <= totalDays; day += 1) {
            const date = `${year}-${pad2(month)}-${pad2(day)}`;
            if (evt.startDate <= date && date <= evt.endDate) marked.set(day, (marked.get(day) || 0) + 1);
          }
        });
        let html = ["一", "二", "三", "四", "五", "六", "日"].map((day) => `<span>${day}</span>`).join("");
        for (let i = 0; i < firstDow; i += 1) html += "<span></span>";
        for (let day = 1; day <= totalDays; day += 1) {
          const count = marked.get(day) || 0;
          const cls = count > 1 ? "is-mark-2" : count === 1 ? "is-mark" : "";
          html += `<span class="${cls}">${day}</span>`;
        }
        miniCal.innerHTML = html;
      };
      renderMiniCal();
      officialOnUpdate(renderMiniCal);
    }
    const quoteText = $("#dailyQuote");
    const quoteBtn = $("#newQuoteBtn");
    if (quoteText && quoteBtn) {
      let quoteIndex = Math.floor(Math.random() * D.quotes.length);
      quoteText.textContent = D.quotes[quoteIndex];
      quoteBtn.addEventListener("click", () => {
        const previous = quoteIndex;
        while (quoteIndex === previous && D.quotes.length > 1) quoteIndex = Math.floor(Math.random() * D.quotes.length);
        quoteText.style.opacity = "0";
        window.setTimeout(() => {
          quoteText.textContent = D.quotes[quoteIndex];
          quoteText.style.transition = "opacity .3s ease";
          quoteText.style.opacity = "1";
        }, 150);
      });
    }
    const mascot = $("#heroMascot");
    const bubble = $("#heroBubble");
    if (mascot && bubble) {
      const lines = [
        "今天也把想象力喂得饱饱的！",
        "要不要去爪爪工坊捏一只新朋友？",
        "雾港的灯塔亮了，晚安好梦。",
        "听说茶话会又多了三篇新帖子～",
        "澜澜向你摇了摇尾巴！",
      ];
      let bubbleTimer = null;
      mascot.addEventListener("click", () => {
        mascot.classList.remove("is-bouncing");
        void mascot.offsetWidth;
        mascot.classList.add("is-bouncing");
        bubble.textContent = pick(lines);
        bubble.classList.add("is-talking");
        window.clearTimeout(bubbleTimer);
        bubbleTimer = window.setTimeout(() => bubble.classList.remove("is-talking"), 2600);
      });
    }
  }

  /* ---------- 兽设档案馆 ---------- */
  function initArchive() {
    const grid = $("#characterGrid");
    if (!grid) return;
    const state = {
      query: "",
      filter: "全部",
      sort: "popular",
      favorites: new Set(readList(K.favorites)),
    };
    const FILTERS = ["全部", "猫科", "犬科", "兔系", "龙系"];
    const filterBox = $("#archiveFilters");
    const searchInput = $("#archiveSearch");
    const sortSelect = $("#archiveSort");
    const countEl = $("#archiveCount");
    const emptyEl = $("#archiveEmpty");
    const dialog = $("#charDialog");
    const dialogContent = $("#charDialogContent");

    const filtered = () => {
      const q = state.query.trim().toLowerCase();
      let list = D.characters.filter((c) => {
        const matchFilter = state.filter === "全部" || c.species === state.filter;
        const haystack = `${c.name} ${c.en} ${c.code} ${c.species} ${c.speciesName} ${c.role} ${c.tags.join(" ")} ${c.likes.join(" ")}`.toLowerCase();
        return matchFilter && (!q || q.split(/\s+/).every((word) => haystack.includes(word)));
      });
      if (state.sort === "popular") list = list.sort((a, b) => b.popularity - a.popularity);
      else if (state.sort === "code") list = list.sort((a, b) => a.code.localeCompare(b.code));
      else if (state.sort === "name") list = list.sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));
      return list;
    };

    const renderFilters = () => {
      filterBox.innerHTML = FILTERS.map((name) => {
        const count = name === "全部" ? D.characters.length : D.characters.filter((c) => c.species === name).length;
        return `<button class="chip${state.filter === name ? " is-active" : ""}" type="button" data-archive-filter="${esc(name)}" aria-pressed="${state.filter === name}">${esc(name)} <small>${count}</small></button>`;
      }).join("");
    };

    const paintFavButtons = (id) => {
      const active = state.favorites.has(id);
      $$(`[data-fav="${id}"]`, grid).forEach((btn) => {
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.setAttribute("aria-label", `${active ? "取消收藏" : "收藏"} ${btn.dataset.name || "这位兽设"}`);
      });
      const modalBtn = $(`[data-fav-modal="${id}"]`, dialog);
      if (modalBtn) {
        modalBtn.classList.toggle("is-liked", active);
        modalBtn.setAttribute("aria-pressed", String(active));
        modalBtn.innerHTML = `${icon("heart")}<span>${active ? "已收藏设定" : "收藏设定"}</span>`;
      }
    };

    const toggleFav = (id) => {
      const c = D.characters.find((item) => item.id === id);
      if (!c) return;
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
        toast(`已取消收藏「${c.name}」`, "heart");
      } else {
        state.favorites.add(id);
        toast(`已把「${c.name}」收进你的兽设册`, "heart");
      }
      write(K.favorites, Array.from(state.favorites));
      paintFavButtons(id);
    };

    const renderGrid = () => {
      const list = filtered();
      countEl.innerHTML = `找到 <strong>${list.length}</strong> / ${D.characters.length} 份档案`;
      emptyEl.hidden = list.length > 0;
      grid.innerHTML = list
        .map((c) => {
          const fav = state.favorites.has(c.id);
          return `
          <article class="char-card" data-char-id="${c.id}" tabindex="0" role="button" aria-label="查看 ${esc(c.name)} 的完整档案">
            <div class="char-art" style="background:${c.bg}">
              <span class="char-code">${esc(c.code)}</span>
              <button class="char-fav${fav ? " is-active" : ""}" type="button" data-fav="${c.id}" data-name="${esc(c.name)}" aria-label="${fav ? "取消收藏" : "收藏"} ${esc(c.name)}" aria-pressed="${fav}">${icon("heart")}</button>
              <img src="${c.image}" alt="${esc(c.name)}，${esc(c.speciesName)}" loading="lazy">
              <span class="char-species">${esc(c.speciesName)}</span>
            </div>
            <div class="char-info">
              <div class="char-title"><h3>${esc(c.name)}</h3><span>${esc(c.en)}</span></div>
              <p class="char-role">${esc(c.role)}</p>
              <div class="char-tags">${c.tags.map((tag) => `<span class="tag">#${esc(tag)}</span>`).join("")}</div>
              <div class="char-foot">
                <span class="char-pop">${icon("heart")} ${fmt(c.popularity)}</span>
                <button class="text-link" type="button" data-open-char="${c.id}">查看档案 ${icon("arrowRight")}</button>
              </div>
            </div>
          </article>`;
        })
        .join("");
    };

    const openChar = (id) => {
      const c = D.characters.find((item) => item.id === id);
      if (!c || !dialog || !dialogContent) return;
      const fav = state.favorites.has(id);
      dialogContent.innerHTML = `
        <div class="char-detail">
          <button class="modal-close" type="button" data-close-dialog aria-label="关闭档案">${icon("close")}</button>
          <div class="char-detail-art">
            <img src="${c.image}" alt="${esc(c.name)}，${esc(c.speciesName)}">
            <span class="char-code">${esc(c.code)}</span>
            <p class="char-detail-quote">“${esc(c.quote)}”</p>
          </div>
          <div class="char-detail-info">
            <span class="eyebrow">${esc(c.species)} · ${esc(c.speciesName)}</span>
            <div class="char-detail-title"><h2>${esc(c.name)}</h2><span>${esc(c.en)}</span></div>
            <p class="char-detail-role">${esc(c.role)} · 人气 ${fmt(c.popularity)}</p>
            <div class="char-detail-tags">${c.tags.map((tag) => `<span class="tag">#${esc(tag)}</span>`).join("")}</div>
            <p class="char-bio">${esc(c.bio)}</p>
            <dl class="char-meta">
              <div><dt>档案编号</dt><dd>${esc(c.code)}</dd></div>
              <div><dt>生日</dt><dd>${esc(c.birthday)}</dd></div>
              <div><dt>喜欢的事</dt><dd>${esc(c.likes.join(" · "))}</dd></div>
            </dl>
            <div class="char-traits">
              ${c.traits.map((trait) => `<div class="trait-row"><span>${esc(trait.label)}</span><span class="trait-track"><i class="trait-fill" style="width:${trait.value}%"></i></span><span class="trait-val">${trait.value}</span></div>`).join("")}
            </div>
            <div class="char-palette">
              <span>代表配色</span>
              ${c.palette.map((swatch) => `<span class="palette-dot" style="background:${swatch.hex}" title="${esc(swatch.name)} ${swatch.hex}"></span>`).join("")}
            </div>
            <div class="char-detail-actions">
              <button class="btn btn-primary${fav ? " is-liked" : ""}" type="button" data-fav-modal="${c.id}" aria-pressed="${fav}">${icon("heart")}<span>${fav ? "已收藏设定" : "收藏设定"}</span></button>
              <button class="btn btn-secondary" type="button" data-copy-text="${esc(c.code)}">${icon("copy")} 复制编号</button>
            </div>
          </div>
        </div>`;
      closeOtherDialogs(dialog);
      if (!dialog.open) dialog.showModal();
      dialogContent.scrollTop = 0;
    };

    filterBox.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-archive-filter]");
      if (!btn) return;
      state.filter = btn.dataset.archiveFilter;
      renderFilters();
      renderGrid();
    });
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      renderGrid();
    });
    sortSelect.addEventListener("change", () => {
      state.sort = sortSelect.value;
      renderGrid();
    });
    grid.addEventListener("click", (event) => {
      const favBtn = event.target.closest("[data-fav]");
      if (favBtn) {
        toggleFav(favBtn.dataset.fav);
        return;
      }
      const card = event.target.closest("[data-char-id]");
      if (card) openChar(card.dataset.charId);
    });
    grid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest("[data-char-id]");
      if (card && event.target === card) {
        event.preventDefault();
        openChar(card.dataset.charId);
      }
    });
    dialog.addEventListener("click", async (event) => {
      const favBtn = event.target.closest("[data-fav-modal]");
      if (favBtn) {
        toggleFav(favBtn.dataset.favModal);
        event.stopPropagation();
        return;
      }
      const copyBtn = event.target.closest("[data-copy-text]");
      if (copyBtn) {
        await copyWithToast(copyBtn.dataset.copyText, "编号已复制，去和同好交换吧");
      }
    });

    renderFilters();
    renderGrid();
    const requested = new URLSearchParams(window.location.search).get("char");
    if (requested && D.characters.some((c) => c.id === requested)) {
      window.setTimeout(() => openChar(requested), 120);
    }
  }

  /* ---------- 灵感画廊 ---------- */
  function initGallery() {
    const grid = $("#galleryGrid");
    if (!grid) return;
    const state = {
      filter: "全部",
      likes: new Set(readList(K.galleryLikes)),
      lightboxList: [],
      lightboxIndex: 0,
    };
    const FILTERS = ["全部", "场景", "角色", "图案"];
    const filterBox = $("#galleryFilters");
    const countEl = $("#galleryCount");
    const emptyEl = $("#galleryEmpty");
    const dialog = $("#lightboxDialog");
    const dialogContent = $("#lightboxContent");
    const likeCount = (art) => art.likes + (state.likes.has(art.id) ? 1 : 0);

    const filteredArts = () => D.gallery.filter((art) => state.filter === "全部" || art.category === state.filter);

    const renderFilters = () => {
      filterBox.innerHTML = FILTERS.map((name) => {
        const count = name === "全部" ? D.gallery.length : D.gallery.filter((art) => art.category === name).length;
        return `<button class="chip${state.filter === name ? " is-active" : ""}" type="button" data-gallery-filter="${esc(name)}" aria-pressed="${state.filter === name}">${esc(name)} <small>${count}</small></button>`;
      }).join("");
    };

    const renderGrid = () => {
      const list = filteredArts();
      countEl.innerHTML = `正在展示 <strong>${list.length}</strong> 件作品`;
      emptyEl.hidden = list.length > 0;
      grid.innerHTML = list
        .map((art) => {
          const liked = state.likes.has(art.id);
          return `
          <article class="art-card" data-art-id="${art.id}">
            <button class="art-open" type="button" data-open-art="${art.id}" aria-label="查看《${esc(art.title)}》大图">
              <span class="art-media aspect-${art.aspect}">
                <img src="${art.image}" alt="《${esc(art.title)}》，${esc(art.category)}作品，作者 ${esc(art.author)}" loading="lazy">
                <span class="art-cat">${esc(art.category)}</span>
                <span class="art-zoom">${icon("search")} 查看大图</span>
              </span>
            </button>
            <div class="art-info">
              <div><h3>${esc(art.title)}</h3><p>${esc(art.author)} · ${esc(art.date)}</p></div>
              <button class="art-like${liked ? " is-active" : ""}" type="button" data-art-like="${art.id}" aria-label="${liked ? "取消喜欢" : "喜欢"}《${esc(art.title)}》" aria-pressed="${liked}">${icon("heart")}<span>${likeCount(art)}</span></button>
            </div>
          </article>`;
        })
        .join("");
    };

    const renderLightbox = () => {
      const art = state.lightboxList[state.lightboxIndex];
      if (!art || !dialogContent) return;
      const liked = state.likes.has(art.id);
      dialogContent.innerHTML = `
        <div class="lightbox">
          <button class="modal-close" type="button" data-close-dialog aria-label="关闭大图">${icon("close")}</button>
          <div class="lightbox-media"><img src="${art.image}" alt="《${esc(art.title)}》"></div>
          <div class="lightbox-info">
            <span class="eyebrow">${esc(art.category)} · ${esc(art.en)}</span>
            <h2>${esc(art.title)}</h2>
            <p class="lightbox-desc">${esc(art.description)}</p>
            <div class="art-palette">
              ${art.palette.map((hex) => `<span class="art-palette-item"><i style="background:${hex}"></i>${hex}</span>`).join("")}
            </div>
            <div class="lightbox-author">
              <span class="paw-avatar">${icon("paw")}</span>
              <div><strong>${esc(art.author)}</strong><span>${esc(art.authorCode)} · 创作于 ${esc(art.date)}</span></div>
            </div>
            <div class="lightbox-actions">
              <button class="btn btn-primary${liked ? " is-liked" : ""}" type="button" data-art-like="${art.id}" aria-pressed="${liked}">${icon("heart")} <span>${liked ? "已喜欢" : "喜欢"} · ${likeCount(art)}</span></button>
              <a class="btn btn-secondary" href="${art.image}" download="${art.id}-lanpaw.svg">${icon("download")} 下载原图</a>
            </div>
            <div class="lightbox-nav">
              <div>
                <button class="icon-btn" type="button" data-lightbox-prev aria-label="上一张">${icon("chevronLeft")}</button>
                <button class="icon-btn" type="button" data-lightbox-next aria-label="下一张">${icon("chevronRight")}</button>
              </div>
              <span>${pad2(state.lightboxIndex + 1)} / ${pad2(state.lightboxList.length)}</span>
            </div>
          </div>
        </div>`;
    };

    const openLightbox = (id, useAll = false) => {
      const source = useAll ? D.gallery.slice() : filteredArts();
      const index = source.findIndex((art) => art.id === id);
      if (index < 0) return;
      state.lightboxList = source;
      state.lightboxIndex = index;
      renderLightbox();
      closeOtherDialogs(dialog);
      if (!dialog.open) dialog.showModal();
      if (dialogContent) dialogContent.scrollTop = 0;
    };

    const toggleLike = (id) => {
      const art = D.gallery.find((item) => item.id === id);
      if (!art) return;
      if (state.likes.has(id)) state.likes.delete(id);
      else state.likes.add(id);
      write(K.galleryLikes, Array.from(state.likes));
      renderGrid();
      if (dialog.open) renderLightbox();
      toast(state.likes.has(id) ? `已把喜欢送给《${art.title}》` : `已取消喜欢《${art.title}》`, "heart");
    };

    filterBox.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-gallery-filter]");
      if (!btn) return;
      state.filter = btn.dataset.galleryFilter;
      renderFilters();
      renderGrid();
    });
    grid.addEventListener("click", (event) => {
      const likeBtn = event.target.closest("[data-art-like]");
      if (likeBtn) {
        toggleLike(likeBtn.dataset.artLike);
        return;
      }
      const openBtn = event.target.closest("[data-open-art]");
      if (openBtn) openLightbox(openBtn.dataset.openArt);
    });
    dialog.addEventListener("click", (event) => {
      const likeBtn = event.target.closest("[data-art-like]");
      if (likeBtn) {
        toggleLike(likeBtn.dataset.artLike);
        return;
      }
      if (event.target.closest("[data-lightbox-prev]")) {
        state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length;
        renderLightbox();
      } else if (event.target.closest("[data-lightbox-next]")) {
        state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length;
        renderLightbox();
      }
    });
    const surprise = $("#surpriseBtn");
    if (surprise) {
      surprise.addEventListener("click", () => {
        const list = filteredArts();
        if (!list.length) return;
        let choice = pick(list);
        if (dialog.open && list.length > 1) {
          const currentId = state.lightboxList[state.lightboxIndex] && state.lightboxList[state.lightboxIndex].id;
          let guard = 0;
          while (choice.id === currentId && guard < 6) {
            choice = pick(list);
            guard += 1;
          }
        }
        openLightbox(choice.id);
      });
    }

    renderFilters();
    renderGrid();
    const requested = new URLSearchParams(window.location.search).get("art");
    if (requested && D.gallery.some((art) => art.id === requested)) {
      window.setTimeout(() => openLightbox(requested, true), 120);
    }
  }

  /* ---------- 浮岛茶话会 ---------- */
  function initCommunity() {
    const listEl = $("#postList");
    if (!listEl) return;
    const tabsEl = $("#feedTabs");
    const sortEl = $("#feedSort");
    const keywordEl = $("#keywordFilter");
    const pollCard = $("#pollCard");
    const tagCloud = $("#hotTags");
    const membersEl = $("#activeMembers");
    const postDialog = $("#postDialog");
    const postDialogContent = $("#postDialogContent");
    const newPostDialog = $("#newPostDialog");
    const newPostForm = $("#newPostForm");
    const state = { channel: "全部", sort: "latest", keyword: "", currentPostId: null };
    const CHANNELS = D.channels;
    const DEFAULT_AVATAR = "assets/img/char-01.svg";

    const readComments = (post) => {
      if (post.isLocal) return Array.isArray(post.comments) ? post.comments : [];
      const stored = readMap(K.comments);
      return [...(post.comments || []), ...((stored[post.id] && Array.isArray(stored[post.id])) ? stored[post.id] : [])];
    };

    const allPosts = () => {
      const bookmarks = readMap(K.bookmarks);
      const likes = readMap(K.postLikes);
      const local = readList(K.localPosts)
        .filter((p) => p && p.id)
        .map((p) => ({
          ...p,
          isLocal: true,
          likedByMe: Boolean(p.likedByMe),
          bookmarked: Boolean(bookmarks[p.id]),
          tags: Array.isArray(p.tags) ? p.tags : [],
          comments: Array.isArray(p.comments) ? p.comments : [],
          likes: Number(p.likes) || 0,
        }));
      const base = D.posts.map((p) => {
        const liked = Boolean(likes[p.id]);
        return {
          ...p,
          isLocal: false,
          likedByMe: liked,
          likes: p.likes + (liked ? 1 : 0),
          bookmarked: Boolean(bookmarks[p.id]),
          comments: readComments(p),
        };
      });
      return [...local, ...base];
    };

    const findPost = (id) => allPosts().find((p) => p.id === id);

    const renderTabs = () => {
      const posts = allPosts();
      tabsEl.innerHTML = CHANNELS.map((channel) => {
        const count = channel === "全部" ? posts.length : posts.filter((p) => p.channel === channel).length;
        return `<button class="chip${state.channel === channel ? " is-active" : ""}" type="button" data-feed-channel="${esc(channel)}" aria-pressed="${state.channel === channel}">${esc(channel)} <small>${count}</small></button>`;
      }).join("");
    };

    const renderKeyword = () => {
      if (!keywordEl) return;
      keywordEl.hidden = !state.keyword;
      keywordEl.innerHTML = state.keyword
        ? `<span>正在筛选包含“<strong>#${esc(state.keyword)}</strong>”的帖子</span><button type="button" id="clearKeywordBtn">${icon("close")} 清除筛选</button>`
        : "";
    };

    const renderHotTags = () => {
      if (!tagCloud) return;
      tagCloud.innerHTML = D.hotTags.map((tag) => `<button type="button" class="${state.keyword === tag ? "is-active" : ""}" data-hot-tag="${esc(tag)}">#${esc(tag)}</button>`).join("");
    };

    const renderFeed = () => {
      let posts = allPosts();
      if (state.channel !== "全部") posts = posts.filter((p) => p.channel === state.channel);
      if (state.keyword) {
        const q = state.keyword.toLowerCase();
        posts = posts.filter((p) => `${p.title} ${p.body} ${p.author} ${p.channel} ${p.tags.join(" ")}`.toLowerCase().includes(q));
      }
      if (state.sort === "hot") posts = posts.slice().sort((a, b) => b.likes - a.likes);
      if (!posts.length) {
        listEl.innerHTML = `<div class="empty-state">${icon("message")}<strong>这里暂时还没有帖子</strong>换个频道或清除筛选看看，或者由你来写下第一篇。</div>`;
        return;
      }
      listEl.innerHTML = posts
        .map(
          (post) => `
          <article class="post-card" data-post-card="${post.id}">
            <header class="post-head">
              <img class="avatar" src="${esc(post.avatar || DEFAULT_AVATAR)}" alt="" loading="lazy">
              <div class="post-author">
                <strong>${esc(post.author)}${post.pinned ? `<span class="pin-badge">${icon("pin")} 置顶</span>` : ""}</strong>
                <span>${esc(post.handle)} · ${esc(post.time)}</span>
              </div>
              <span class="channel-tag"># ${esc(post.channel)}</span>
            </header>
            <button class="post-body" type="button" data-open-post="${post.id}">
              <h3>${esc(post.title)}</h3>
              <p>${esc(post.body)}</p>
            </button>
            ${post.image ? `<button class="post-image" type="button" data-open-post="${post.id}" aria-label="查看帖子：${esc(post.title)}"><img src="${esc(post.image)}" alt="" loading="lazy"></button>` : ""}
            <div class="post-tags">${post.tags.map((tag) => `<button class="tag" type="button" data-tag-filter="${esc(tag)}">#${esc(tag)}</button>`).join("")}</div>
            <footer class="post-actions">
              <button class="post-action like-action${post.likedByMe ? " is-active" : ""}" type="button" data-like-post="${post.id}" aria-pressed="${post.likedByMe}">${icon("heart")}<span>${post.likes}</span></button>
              <button class="post-action" type="button" data-open-post="${post.id}">${icon("message")}<span>${post.comments.length}</span></button>
              <button class="post-action bookmark-action${post.bookmarked ? " is-active" : ""}" type="button" data-bookmark-post="${post.id}" aria-pressed="${post.bookmarked}">${icon("bookmark")}<span class="post-action-label">${post.bookmarked ? "已收藏" : "收藏"}</span></button>
              <button class="post-action" type="button" data-copy-post="${post.id}">${icon("send")}<span class="post-action-label">分享</span></button>
            </footer>
          </article>`
        )
        .join("");
    };

    const renderPoll = () => {
      if (!pollCard) return;
      const vote = read(K.poll, null);
      const validVote = D.poll.options.some((option) => option.id === vote);
      const counts = D.poll.options.map((option) => option.votes + (validVote && vote === option.id ? 1 : 0));
      const total = counts.reduce((sum, n) => sum + n, 0);
      pollCard.classList.toggle("has-voted", Boolean(validVote));
      pollCard.innerHTML = `
        <span class="side-kicker">WEEKLY POLL · 本周投票</span>
        <div class="side-head"><h3>${esc(D.poll.question)}</h3></div>
        <div class="poll-options">
          ${D.poll.options
            .map((option, index) => {
              const pct = Math.round((counts[index] / total) * 100);
              const selected = validVote && vote === option.id;
              return `<button class="poll-option${selected ? " is-voted" : ""}" type="button" data-poll-option="${esc(option.id)}" aria-pressed="${selected}">
                <span class="poll-fill" style="width:${pct}%"></span>
                <span class="poll-label">${esc(option.label)}<small>${esc(option.hint)}</small></span>
                <span class="poll-pct">${pct}%</span>
                <span class="poll-check">${icon("check")}</span>
              </button>`;
            })
            .join("")}
        </div>
        <p class="poll-foot">${validVote ? `已有 ${fmt(D.poll.totalVoters + 1)} 位岛民参与 · 点击选项可以改票` : `已有 ${fmt(D.poll.totalVoters)} 位岛民参与 · 点击选项投票`}</p>`;
    };

    const renderMembers = () => {
      if (!membersEl) return;
      membersEl.innerHTML = D.activeMembers
        .map(
          (member, index) => `
          <div class="member-item">
            <span class="member-rank">${pad2(index + 1)}</span>
            <img src="${member.avatar}" alt="" loading="lazy">
            <div class="member-info"><strong>${esc(member.name)} <span style="display:inline;color:#9bb0cd;font-size:9.5px;font-weight:500">${esc(member.handle)}</span></strong><span>${esc(member.tag)}</span></div>
            <span class="member-points">${fmt(member.points)}</span>
          </div>`
        )
        .join("");
    };

    const renderAll = () => {
      renderTabs();
      renderFeed();
      renderKeyword();
      renderHotTags();
    };

    const makePostLink = (id) => {
      const base = window.location.href.split("?")[0].split("#")[0];
      return `${base}?post=${encodeURIComponent(id)}#post-${encodeURIComponent(id)}`;
    };

    const toggleLike = (id) => {
      const local = readList(K.localPosts);
      const index = local.findIndex((p) => p.id === id);
      if (index >= 0) {
        local[index].likedByMe = !local[index].likedByMe;
        local[index].likes = Math.max(0, (Number(local[index].likes) || 0) + (local[index].likedByMe ? 1 : 0) - (local[index].likedByMe ? 0 : 1));
        write(K.localPosts, local);
      } else {
        const likes = readMap(K.postLikes);
        if (likes[id]) delete likes[id];
        else likes[id] = true;
        write(K.postLikes, likes);
      }
      const post = findPost(id);
      if (post) toast(post.likedByMe ? "谢谢你的喜欢，暖意已经送到。" : "已取消点赞", "heart");
      renderFeed();
      refreshPostDialog();
    };

    const toggleBookmark = (id) => {
      const bookmarks = readMap(K.bookmarks);
      if (bookmarks[id]) delete bookmarks[id];
      else bookmarks[id] = true;
      write(K.bookmarks, bookmarks);
      const post = findPost(id);
      if (post) toast(post.bookmarked ? "已把这篇帖子收进书签" : "已取消收藏这篇帖子", "bookmark");
      renderFeed();
      refreshPostDialog();
    };

    const sharePost = async (id) => {
      const post = findPost(id);
      if (!post) return;
      const ok = await copyText(makePostLink(id));
      if (ok) toast("帖子链接已复制，去分享给同好吧", "send");
      else if (navigator.share) {
        try {
          await navigator.share({ title: post.title, text: post.body.slice(0, 80), url: makePostLink(id) });
        } catch (error) {
          toast("分享没有完成，可以手动复制地址栏链接", "send");
        }
      } else {
        toast("复制失败，可以手动复制地址栏中的链接", "send");
      }
    };

    const commentListHtml = (comments) =>
      comments.length
        ? comments
            .map(
              (comment) => `
              <div class="comment-item">
                <img src="${esc(comment.avatar || DEFAULT_AVATAR)}" alt="" loading="lazy">
                <div class="comment-body"><strong>${esc(comment.author)}</strong><time>${esc(comment.time || "刚刚")}</time><p>${esc(comment.text)}</p></div>
              </div>`
            )
            .join("")
        : `<p class="guest-note" style="padding:10px 0">还没有评论，来做第一个留下爪印的人吧。</p>`;

    function refreshPostDialog() {
      if (!postDialog || !postDialog.open || !state.currentPostId) return;
      const post = findPost(state.currentPostId);
      if (!post) return;
      renderPostDialogHtml(post);
      if (postDialogContent) postDialogContent.scrollTop = 0;
    }

    function renderPostDialogHtml(post) {
      if (!postDialogContent) return;
      const profile = getProfile();
      postDialogContent.innerHTML = `
        <button class="modal-close" type="button" data-close-dialog aria-label="关闭帖子">${icon("close")}</button>
        <div class="post-modal-inner">
          <header class="post-head">
            <img class="avatar" src="${esc(post.avatar || DEFAULT_AVATAR)}" alt="">
            <div class="post-author">
              <strong>${esc(post.author)}${post.pinned ? `<span class="pin-badge">${icon("pin")} 置顶</span>` : ""}</strong>
              <span>${esc(post.handle)} · ${esc(post.time)}</span>
            </div>
            <span class="channel-tag"># ${esc(post.channel)}</span>
          </header>
          <h2>${esc(post.title)}</h2>
          <p class="post-modal-text">${esc(post.body)}</p>
          ${post.image ? `<img class="post-modal-image" src="${esc(post.image)}" alt="">` : ""}
          <div class="post-tags">${post.tags.map((tag) => `<span class="tag">#${esc(tag)}</span>`).join("")}</div>
          <div class="post-modal-actions">
            <button class="post-action like-action${post.likedByMe ? " is-active" : ""}" type="button" data-like-post="${post.id}" aria-pressed="${post.likedByMe}">${icon("heart")}<span>${post.likedByMe ? "已喜欢" : "喜欢"} · ${post.likes}</span></button>
            <button class="post-action bookmark-action${post.bookmarked ? " is-active" : ""}" type="button" data-bookmark-post="${post.id}" aria-pressed="${post.bookmarked}">${icon("bookmark")}<span>${post.bookmarked ? "已收藏" : "收藏"}</span></button>
            <button class="post-action" type="button" data-copy-post="${post.id}">${icon("send")}<span>分享这篇帖子</span></button>
          </div>
          <section class="comments-block">
            <div class="comments-head"><h3>评论区</h3><span>${post.comments.length} 条留言</span></div>
            <div class="comment-list">${commentListHtml(post.comments)}</div>
            <form class="comment-form" id="commentForm" novalidate>
              <img src="${esc(profile ? profile.avatar : DEFAULT_AVATAR)}" alt="">
              <div style="flex:1;min-width:0">
                <textarea class="textarea" id="commentInput" maxlength="300" placeholder="说点温柔的话，让帖子更长出一点绒毛……" aria-label="评论内容"></textarea>
                <div class="comment-form-foot">
                  <span>${profile ? `以「${esc(profile.name)}」的身份留言` : `以「浮游访客」身份留言 · <button type="button" data-open-join style="color:var(--blue-700);font-weight:700;text-decoration:underline;text-underline-offset:3px">加入浮岛展示头像</button>`}</span>
                  <button class="btn btn-primary" type="submit">${icon("send")} 发送</button>
                </div>
              </div>
            </form>
          </section>
        </div>`;
    }

    const openPostDialog = (id) => {
      const post = findPost(id);
      if (!post || !postDialog) return;
      state.currentPostId = id;
      renderPostDialogHtml(post);
      closeOtherDialogs(postDialog);
      if (!postDialog.open) postDialog.showModal();
      if (postDialogContent) postDialogContent.scrollTop = 0;
    };

    const submitComment = (text) => {
      const post = findPost(state.currentPostId);
      if (!post) return;
      const trimmed = text.trim();
      if (!trimmed) {
        toast("写点什么再发送吧", "message");
        const input = $("#commentInput");
        if (input) input.focus();
        return;
      }
      const profile = getProfile();
      const comment = {
        author: profile ? profile.name : "浮游访客",
        avatar: profile ? profile.avatar : DEFAULT_AVATAR,
        text: trimmed.slice(0, 300),
        time: "刚刚",
      };
      const local = readList(K.localPosts);
      const index = local.findIndex((p) => p.id === post.id);
      if (index >= 0) {
        local[index].comments = [...(Array.isArray(local[index].comments) ? local[index].comments : []), comment];
        write(K.localPosts, local);
      } else {
        const stored = readMap(K.comments);
        stored[post.id] = [...((stored[post.id] && Array.isArray(stored[post.id])) ? stored[post.id] : []), comment];
        write(K.comments, stored);
      }
      refreshPostDialog();
      renderFeed();
      renderTabs();
      toast("评论发布成功", "message");
    };

    tabsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-feed-channel]");
      if (!btn) return;
      state.channel = btn.dataset.feedChannel;
      renderTabs();
      renderFeed();
    });
    sortEl.addEventListener("change", () => {
      state.sort = sortEl.value;
      renderFeed();
    });
    if (keywordEl) {
      keywordEl.addEventListener("click", (event) => {
        if (!event.target.closest("#clearKeywordBtn")) return;
        state.keyword = "";
        renderKeyword();
        renderHotTags();
        renderFeed();
      });
    }
    if (tagCloud) {
      tagCloud.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-hot-tag]");
        if (!btn) return;
        const tag = btn.dataset.hotTag;
        state.keyword = state.keyword === tag ? "" : tag;
        renderKeyword();
        renderHotTags();
        renderFeed();
        if (state.keyword) listEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    if (pollCard) {
      pollCard.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-poll-option]");
        if (!btn) return;
        const id = btn.dataset.pollOption;
        const option = D.poll.options.find((item) => item.id === id);
        if (!option) return;
        write(K.poll, id);
        renderPoll();
        toast(`你的选择已记录：${option.label}`, "sparkles");
      });
    }
    listEl.addEventListener("click", (event) => {
      const tagBtn = event.target.closest("[data-tag-filter]");
      if (tagBtn) {
        state.keyword = tagBtn.dataset.tagFilter;
        state.channel = "全部";
        renderAll();
        window.scrollTo({ top: listEl.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
        return;
      }
      const likeBtn = event.target.closest("[data-like-post]");
      if (likeBtn) {
        toggleLike(likeBtn.dataset.likePost);
        return;
      }
      const bookmarkBtn = event.target.closest("[data-bookmark-post]");
      if (bookmarkBtn) {
        toggleBookmark(bookmarkBtn.dataset.bookmarkPost);
        return;
      }
      const copyBtn = event.target.closest("[data-copy-post]");
      if (copyBtn) {
        sharePost(copyBtn.dataset.copyPost);
        return;
      }
      const openBtn = event.target.closest("[data-open-post]");
      if (openBtn) openPostDialog(openBtn.dataset.openPost);
    });
    if (postDialog) {
      postDialog.addEventListener("click", (event) => {
        const likeBtn = event.target.closest("[data-like-post]");
        if (likeBtn) {
          toggleLike(likeBtn.dataset.likePost);
          return;
        }
        const bookmarkBtn = event.target.closest("[data-bookmark-post]");
        if (bookmarkBtn) {
          toggleBookmark(bookmarkBtn.dataset.bookmarkPost);
          return;
        }
        const copyBtn = event.target.closest("[data-copy-post]");
        if (copyBtn) sharePost(copyBtn.dataset.copyPost);
      });
      postDialog.addEventListener("submit", (event) => {
        if (!event.target.closest("#commentForm")) return;
        event.preventDefault();
        const input = $("#commentInput");
        submitComment(input ? input.value : "");
      });
    }

    const updateIdentity = (profile) => {
      const composerAvatar = $("#composerAvatar");
      if (composerAvatar) composerAvatar.src = profile ? profile.avatar : DEFAULT_AVATAR;
      const note = $("#newPostIdentity");
      if (note) {
        note.innerHTML = profile
          ? `${icon("check")} 你将以「${esc(profile.name)}」的身份发布这篇帖子。`
          : `${icon("sparkles")} 你将以「浮游访客」的身份发布，<button type="button" data-open-join style="color:var(--blue-700);font-weight:700;text-decoration:underline;text-underline-offset:3px">加入浮岛</button> 后会显示你的头像和名字。`;
      }
    };
    onProfileChange(updateIdentity);
    updateIdentity(getProfile());

    const openNewPost = () => {
      if (!newPostDialog) return;
      updateIdentity(getProfile());
      closeOtherDialogs(newPostDialog);
      if (!newPostDialog.open) newPostDialog.showModal();
      window.setTimeout(() => {
        const title = $("#newPostTitle");
        if (title) title.focus();
      }, 50);
    };
    ["#openPostBtn", "#composerTrigger"].forEach((selector) => {
      const btn = $(selector);
      if (btn) btn.addEventListener("click", openNewPost);
    });
    if (newPostForm) {
      const bodyInput = $("#newPostBody");
      const countEl = $("#newPostCount");
      const syncCount = () => {
        if (countEl && bodyInput) countEl.textContent = `${bodyInput.value.length} / 600`;
      };
      if (bodyInput) {
        bodyInput.addEventListener("input", syncCount);
        syncCount();
      }
      newPostForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const title = ($("#newPostTitle").value || "").trim();
        const body = ($("#newPostBody").value || "").trim();
        const channel = $("#newPostChannel").value || "日常";
        if (title.length < 2) {
          toast("标题再写长一点点吧（至少 2 个字）", "edit");
          $("#newPostTitle").focus();
          return;
        }
        if (body.length < 5) {
          toast("正文至少写 5 个字，让大家听懂你的故事", "edit");
          $("#newPostBody").focus();
          return;
        }
        const profile = getProfile();
        const newPost = {
          id: `local-${Date.now()}`,
          channel,
          author: profile ? profile.name : "浮游访客",
          handle: profile ? "@new_islander" : "@guest",
          avatar: profile ? profile.avatar : DEFAULT_AVATAR,
          time: "刚刚",
          title,
          body,
          tags: [channel, "岛民新帖"],
          likes: 0,
          likedByMe: false,
          image: "",
          pinned: false,
          comments: [],
        };
        const local = readList(K.localPosts);
        local.unshift(newPost);
        write(K.localPosts, local);
        state.channel = "全部";
        state.sort = "latest";
        state.keyword = "";
        if (sortEl) sortEl.value = "latest";
        newPostForm.reset();
        syncCount();
        newPostDialog.close();
        renderAll();
        window.scrollTo({ top: listEl.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" });
        toast("发布成功！你的爪印已经出现在茶话会里。", "sparkles");
      });
    }

    renderMembers();
    renderPoll();
    renderAll();
    const requested = new URLSearchParams(window.location.search).get("post");
    if (requested && findPost(requested)) {
      window.setTimeout(() => openPostDialog(requested), 140);
    }
  }

  /* ---------- 兽展日历（FEC·兽展日历） ---------- */
  function initEvents() {
    const layout = $(".events-layout");
    if (!layout) return;
    const PAGE_SIZE = 10;
    const state = {
      scope: "upcoming",
      type: "all",
      query: "",
      visible: PAGE_SIZE,
      calYear: 0,
      calMonth: 0,
      selectedDate: null,
      currentEventId: null,
      saved: new Set(readList(K.officialSaved)),
      collapsed: false,
    };
    const featuredEl = $("#featuredEvent");
    const listEl = $("#eventList");
    const scopeEl = $("#officialScope");
    const typeSelect = $("#officialType");
    const searchInput = $("#officialSearch");
    const countEl = $("#officialCount");
    const emptyEl = $("#officialEmpty");
    const moreBtn = $("#officialMoreBtn");
    const scheduleToggle = $("#scheduleToggleBtn");
    const schedulePanel = $("#schedulePanel");
    const scheduleToggleLabel = $("#scheduleToggleLabel");
    const calendarTitle = $("#calendarTitle");
    const calendarGrid = $("#calendarGrid");
    const calendarDetail = $("#calendarDetail");
    const eventDialog = $("#eventDialog");
    const eventDialogContent = $("#eventDialogContent");
    const countdownBtn = $("#countdownBtn");
    let countdownInterval = null;

    const scopeLabel = { upcoming: "即将开始", all: "全部", past: "往期" };
    const scopeSource = () => {
      if (state.scope === "past") return officialPastEvents();
      if (state.scope === "all") return officialEvents();
      return officialUpcomingEvents();
    };
    const scoped = () => {
      let list = scopeSource();
      if (state.type !== "all") list = list.filter((evt) => evt.type === state.type);
      const q = state.query.trim().toLowerCase();
      if (q) {
        const words = q.split(/\s+/).filter(Boolean);
        list = list.filter((evt) => {
          const haystack = [
            evt.title,
            evt.city,
            evt.org,
            (evt.orgs || []).join(" "),
            evt.venue,
            evt.address,
            evt.detail,
            officialTypeLabel(evt.type),
            officialScaleLabel(evt.scale),
            (evt.features || []).join(" "),
          ]
            .join(" ")
            .toLowerCase();
          return words.every((word) => haystack.includes(word));
        });
      }
      return list;
    };
    const orgShort = (evt) => {
      const orgs = evt.orgs && evt.orgs.length ? evt.orgs : [evt.org];
      return orgs.length > 1 ? `${orgs[0]} 等 ${orgs.length} 家` : orgs[0] || "主办方待公布";
    };
    const orgFull = (evt) => {
      const orgs = evt.orgs && evt.orgs.length ? evt.orgs : [evt.org];
      return orgs.join(" / ") || "主办方待公布";
    };
    const venueLine = (evt) => {
      if (evt.venue) return evt.venue;
      if (evt.address) return evt.address;
      return `${evt.city} · 场地待公布`;
    };
    const tagHtml = (evt) => {
      const tags = [officialScaleLabel(evt.scale), ...(evt.features || [])].filter(Boolean).slice(0, 5);
      return tags.map((tag) => `<span class="tag">#${esc(tag)}</span>`).join("");
    };
    const saveButton = (evt, size = "btn-sm") => {
      const saved = state.saved.has(evt.id);
      return `<button class="btn btn-secondary ${size} event-save-btn${saved ? " is-saved" : ""}" type="button" data-event-save="${evt.id}" aria-pressed="${saved}">${icon("bookmark")}<span>${saved ? "已收藏" : "收藏"}</span></button>`;
    };
    const eventsOnDate = (dateStr) =>
      officialEvents().filter((evt) => evt.startDate <= dateStr && dateStr <= evt.endDate);
    const syncSchedulePanel = () => {
      if (!scheduleToggle || !schedulePanel) return;
      const expanded = !state.collapsed;
      schedulePanel.hidden = !expanded;
      scheduleToggle.setAttribute("aria-expanded", String(expanded));
      scheduleToggle.classList.toggle("is-collapsed", !expanded);
      if (scheduleToggleLabel) scheduleToggleLabel.textContent = expanded ? "收起" : "展开";
      const iconEl = scheduleToggle.querySelector("[data-icon]");
      if (iconEl) iconEl.innerHTML = icon(expanded ? "chevronUp" : "chevronDown");
    };

    function renderFeatured() {
      if (!featuredEl) return;
      const evt = officialNextEvent();
      if (!evt) {
        featuredEl.innerHTML = "";
        return;
      }
      const info = officialDateInfo(evt.startDate);
      const today = officialToday();
      const ongoing = evt.startDate <= today && today <= evt.endDate;
      const status = officialStatusLabel(evt.status);
      featuredEl.innerHTML = `
        <article class="featured-event${evt.status === "cancelled" ? " is-cancelled" : ""}">
          <div class="featured-event-art">
            <img src="${officialVisual(evt)}" alt="${esc(officialVisualNote(evt))}">
            <span class="featured-badge">${icon("sparkles")} ${ongoing ? "正在进行 · ONGOING" : "下一场 · NEXT UP"}</span>
            <span class="official-cover-note">${esc(officialVisualNote(evt))}</span>
            ${status ? `<span class="official-status-badge">${esc(status)}</span>` : ""}
            <div class="featured-event-art-date">
              <strong>${pad2(info.day)}</strong>
              <span>${esc(officialDateLabel(evt))} · ${esc(info.weekday)} · ${evt.days} 天</span>
            </div>
          </div>
          <div class="featured-event-body">
            <div class="event-top">
              <span class="event-type">${esc(officialTypeLabel(evt.type))}</span>
              <span class="event-host"><span class="host-badge">${icon("paw")}</span>${esc(orgShort(evt))} 主办</span>
            </div>
            <span class="featured-org">${esc(evt.city)} · ${esc(evt.org)}</span>
            <h2>${esc(evt.title)}</h2>
            <p class="featured-sub">${esc(venueLine(evt))}</p>
            <div class="event-meta">
              <span>${icon("calendar")} ${esc(officialDateLabel(evt))} ${esc(info.weekday)}</span>
              <span>${icon("clock")} ${evt.days} 天</span>
              <span>${icon("pin")} ${esc(evt.city)}</span>
            </div>
            <div class="event-tags">${tagHtml(evt)}</div>
            <div class="event-footer featured-event-footer">
              <span class="official-card-source">${icon("check")} 数据来源：FEC·兽展日历</span>
              <div class="event-actions">
                ${saveButton(evt)}
                <button class="btn btn-secondary btn-sm" type="button" data-event-open="${evt.id}">查看详情</button>
                <a class="btn btn-primary btn-sm" href="${esc(evt.url)}" target="_blank" rel="noopener noreferrer">官网详情 ${icon("arrowUpRight")}</a>
              </div>
            </div>
          </div>
        </article>`;
    }

    function renderScopes() {
      if (!scopeEl) return;
      const options = [
        ["upcoming", "即将开始", officialUpcomingEvents().length],
        ["all", "全部", officialEvents().length],
        ["past", "往期", officialPastEvents().length],
      ];
      scopeEl.innerHTML = options
        .map(
          ([key, label, count]) =>
            `<button class="chip${state.scope === key ? " is-active" : ""}" type="button" data-official-scope="${key}" aria-pressed="${state.scope === key}">${label} <small>${count}</small></button>`
        )
        .join("");
    }

    function renderTypeOptions() {
      if (!typeSelect) return;
      const base = scopeSource();
      const counts = new Map();
      base.forEach((evt) => counts.set(evt.type, (counts.get(evt.type) || 0) + 1));
      const available = Object.keys(OFFICIAL_TYPES).filter((type) => counts.get(type));
      if (state.type !== "all" && !available.includes(state.type)) state.type = "all";
      typeSelect.innerHTML =
        `<option value="all">全部类型（${base.length}）</option>` +
        available
          .map((type) => `<option value="${type}">${esc(officialTypeLabel(type))}（${counts.get(type)}）</option>`)
          .join("");
      typeSelect.value = state.type;
    }

    function cardHtml(evt) {
      const info = officialDateInfo(evt.startDate);
      const status = officialStatusLabel(evt.status);
      return `
        <article class="event-card${evt.status === "cancelled" ? " is-cancelled" : ""}" data-event-card="${evt.id}" style="--event-cover:url('${esc(officialVisual(evt))}')">
          <div class="event-date">
            <strong>${pad2(info.day)}</strong><span>${info.month} 月</span><small>${esc(info.weekday)}</small>
          </div>
          <div class="event-body">
            <div class="event-top">
              <span class="event-type">${esc(officialTypeLabel(evt.type))}</span>
              <span class="event-host"><span class="host-badge">${icon("paw")}</span>${esc(orgShort(evt))} 主办</span>
              ${status ? `<span class="official-status-badge">${esc(status)}</span>` : ""}
            </div>
            <h3>${esc(evt.title)}</h3>
            <div class="event-series">${esc(evt.city)} · ${esc(orgShort(evt))}</div>
            <p>${esc(venueLine(evt))}</p>
            <div class="event-meta">
              <span>${icon("calendar")} ${esc(officialDateLabel(evt))} ${esc(info.weekday)}</span>
              <span>${icon("clock")} ${evt.days} 天</span>
            </div>
            <div class="event-tags">${tagHtml(evt)}</div>
            <div class="event-footer">
              <span class="official-card-source">来源：FEC·兽展日历</span>
              <div class="event-actions">
                ${saveButton(evt)}
                <button class="btn btn-secondary btn-sm" type="button" data-event-open="${evt.id}">查看详情</button>
                <a class="btn btn-primary btn-sm" href="${esc(evt.url)}" target="_blank" rel="noopener noreferrer">官网详情 ${icon("arrowUpRight")}</a>
              </div>
            </div>
          </div>
        </article>`;
    }

    function renderList() {
      if (!listEl) return;
      const list = scoped();
      if (state.visible > list.length) state.visible = Math.max(PAGE_SIZE, Math.ceil(list.length / PAGE_SIZE) * PAGE_SIZE);
      const shown = list.slice(0, state.visible);
      if (countEl) {
        countEl.innerHTML =
          list.length === 0
            ? `${scopeLabel[state.scope]} · <strong>0</strong> 场`
            : `共 <strong>${list.length}</strong> 场 · 已显示 ${Math.min(state.visible, list.length)} 场`;
      }
      if (emptyEl) emptyEl.hidden = list.length !== 0;
      if (!list.length) {
        listEl.innerHTML = "";
      } else {
        listEl.innerHTML = shown.map(cardHtml).join("");
      }
      if (moreBtn) {
        const remaining = Math.max(0, list.length - shown.length);
        moreBtn.hidden = remaining === 0;
        moreBtn.innerHTML = `加载更多活动（还有 ${remaining} 场）${icon("chevronDown")}`;
      }
    }

    function renderCountdown() {
      const next = officialNextEvent();
      const titleEl = $("#countdownTitle");
      const metaEl = $("#countdownMeta");
      const timerEl = $("#countdownTimer");
      if (!titleEl || !metaEl || !timerEl) return;
      if (!next) {
        titleEl.textContent = "下一季兽展正在路上";
        metaEl.textContent = "关注 FEC·兽展日历，获取最新活动信息。";
        if (countdownBtn) countdownBtn.hidden = true;
        Array.from(timerEl.querySelectorAll("[data-unit] strong")).forEach((el) => {
          el.textContent = "–";
        });
        return;
      }
      titleEl.textContent = `${next.city} · ${next.title}`;
      metaEl.textContent = `${next.org} 主办 · ${officialDateLabel(next)}`;
      if (countdownBtn) {
        countdownBtn.hidden = false;
        countdownBtn.dataset.countdownEvent = next.id;
      }
    }
    function tickCountdown() {
      const next = officialNextEvent();
      if (!next) return;
      const timerEl = $("#countdownTimer");
      const metaEl = $("#countdownMeta");
      if (!timerEl) return;
      const today = officialToday();
      const now = Date.now();
      let diff = 0;
      let ongoing = false;
      if (next.startDate <= today && today <= next.endDate) {
        ongoing = true;
      } else {
        const startMidnight = Date.parse(`${next.startDate}T00:00:00+08:00`);
        diff = Math.max(0, startMidnight - now);
      }
      const days = ongoing ? 0 : Math.floor(diff / 86400000);
      const hours = ongoing ? 0 : Math.floor((diff % 86400000) / 3600000);
      const mins = ongoing ? 0 : Math.floor((diff % 3600000) / 60000);
      const secs = ongoing ? 0 : Math.floor((diff % 60000) / 1000);
      const values = { days, hours, mins, secs };
      Object.keys(values).forEach((key) => {
        const strong = timerEl.querySelector(`[data-unit="${key}"] strong`);
        if (strong) strong.textContent = pad2(values[key]);
      });
      if (metaEl) {
        metaEl.textContent = ongoing
          ? "活动正在进行中，具体安排请以官网及主办方公告为准。"
          : `${next.org} 主办 · ${officialDateLabel(next)}`;
      }
    }

    function renderCalendarDetail() {
      if (!calendarDetail) return;
      if (!state.selectedDate) {
        calendarDetail.innerHTML = "点击带圆点的日期，查看当天的兽展与兽聚。";
        return;
      }
      const info = officialDateInfo(state.selectedDate);
      const list = eventsOnDate(state.selectedDate);
      if (!list.length) {
        calendarDetail.innerHTML = `<strong>${info.year}年${info.month}月${info.day}日</strong>这一天暂时没有已收录的官方活动。`;
        return;
      }
      calendarDetail.innerHTML =
        `<strong>${info.year}年${info.month}月${info.day}日 · 共 ${list.length} 场</strong>` +
        list
          .map(
            (evt) =>
              `<div class="calendar-event-line"><span>${esc(evt.city)} · ${esc(evt.org)}《${esc(evt.title)}》</span><button type="button" data-event-open="${evt.id}">查看 →</button></div>`
          )
          .join("");
    }

    function renderCalendar() {
      if (!calendarGrid) return;
      const year = state.calYear;
      const month = state.calMonth;
      if (calendarTitle) calendarTitle.textContent = `${year}年${month + 1}月`;
      const first = new Date(Date.UTC(year, month, 1));
      const startOffset = (first.getUTCDay() + 6) % 7;
      const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const today = officialToday();
      const cells = [];
      for (let i = 0; i < startOffset; i += 1) cells.push(`<span class="cal-day is-empty" aria-hidden="true"></span>`);
      for (let day = 1; day <= daysInMonth; day += 1) {
        const dateStr = `${year}-${pad2(month + 1)}-${pad2(day)}`;
        const classes = ["cal-day"];
        const count = eventsOnDate(dateStr).length;
        if (count) classes.push("has-event");
        if (count > 1) classes.push("has-many");
        if (today === dateStr) classes.push("is-today");
        if (state.selectedDate === dateStr) classes.push("is-selected");
        cells.push(
          `<button class="${classes.join(" ")}" type="button" data-cal-day="${dateStr}" aria-label="${year}年${month + 1}月${day}日${count ? `，${count} 场活动` : ""}" aria-pressed="${state.selectedDate === dateStr}">${day}</button>`
        );
      }
      calendarGrid.innerHTML = cells.join("");
      renderCalendarDetail();
    }

    function renderAll() {
      renderFeatured();
      renderScopes();
      renderTypeOptions();
      renderList();
      renderCalendar();
      renderCountdown();
      tickCountdown();
    }

    function toggleSave(id) {
      const evt = officialFinder(id);
      if (!evt) return;
      if (state.saved.has(evt.id)) {
        state.saved.delete(evt.id);
        toast(`已取消收藏「${evt.city} · ${evt.title}」`, "bookmark");
      } else {
        state.saved.add(evt.id);
        toast(`已收藏「${evt.city} · ${evt.title}」，下次打开日历还能找到它`, "bookmark");
      }
      write(K.officialSaved, Array.from(state.saved));
      renderFeatured();
      renderList();
      refreshEventDialog();
    }

    function icsDateOnly(dateStr) {
      return dateStr.replaceAll("-", "");
    }
    function icsAddDay(dateStr) {
      const date = new Date(`${dateStr}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + 1);
      return date.toISOString().slice(0, 10);
    }
    function icsEscape(value) {
      return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
    }
    function downloadOfficialIcs(id) {
      const evt = officialFinder(id);
      if (!evt) return;
      const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//LANPAW//FEC Official Events//ZH-CN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${evt.id}@furrycons.cn`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${icsDateOnly(evt.startDate)}`,
        `DTEND;VALUE=DATE:${icsDateOnly(icsAddDay(evt.endDate))}`,
        `SUMMARY:${icsEscape(`${evt.city} · ${evt.org}「${evt.title}」`)}`,
        `LOCATION:${icsEscape([evt.venue, evt.address, evt.city].filter(Boolean).join(" "))}`,
        `DESCRIPTION:${icsEscape(`来源：FEC·兽展日历 ${evt.url}。具体日期、场地与安排请以官网及主办方公告为准。`)}`,
        `URL:${evt.url}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ];
      const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `furrycons-${evt.urlKey}.ics`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("日历文件已生成（全天日程），导入后记得设置提醒", "download");
    }

    function renderEventDialog(evt) {
      if (!eventDialogContent) return;
      const info = officialDateInfo(evt.startDate);
      const status = officialStatusLabel(evt.status);
      eventDialogContent.innerHTML = `
        <button class="modal-close" type="button" data-close-dialog aria-label="关闭活动详情">${icon("close")}</button>
        <div class="event-hero">
          <img src="${officialVisual(evt)}" alt="${esc(officialVisualNote(evt))}">
          <span class="official-cover-note modal-cover-note">${esc(officialVisualNote(evt))}</span>
          ${status ? `<span class="official-status-badge modal-status-badge">${esc(status)}</span>` : ""}
          <div class="event-hero-copy">
            <div class="event-hero-top">
              <span class="event-type">${esc(officialTypeLabel(evt.type))}</span>
              <span class="event-host"><span class="host-badge">${icon("paw")}</span>${esc(orgShort(evt))} 主办</span>
            </div>
            <h2>${esc(evt.city)} · ${esc(evt.title)}</h2>
            <p>${esc(officialDateLabel(evt))} ${esc(info.weekday)} · ${evt.days} 天</p>
          </div>
        </div>
        <div class="event-detail-body">
          <p class="event-detail-desc">${esc(evt.city)} · ${esc(orgFull(evt))} 主办。以下信息汇总自 FEC·兽展日历，具体日期、场地、票务与活动安排请以官网及主办方最新公告为准。</p>
          <div class="event-info-grid">
            <div>${icon("calendar")}<div><small>活动日期</small><strong>${esc(officialDateLabel(evt))} ${esc(info.weekday)}<br>${evt.days} 天</strong></div></div>
            <div>${icon("pin")}<div><small>活动地点</small><strong>${esc(evt.city)} · ${esc(venueLine(evt))}${evt.address && evt.address !== evt.venue ? `<br>${esc(evt.address)}` : ""}</strong></div></div>
            <div>${icon("users")}<div><small>主办方</small><strong>${esc(orgFull(evt))}</strong></div></div>
          </div>
          ${
            evt.detail
              ? `<div class="official-detail"><div class="official-detail-head"><h3>官网活动介绍</h3><span>原文同步</span></div><div class="official-detail-text">${esc(evt.detail)}</div></div>`
              : `<div class="event-notes"><h3>更多信息</h3><ul><li>官网快照暂未附带文字介绍，可点击下方“查看官网详情”查看主办方发布的最新内容。</li><li>如果你想了解票务、嘉宾、日程或群号，请以官网页面与主办方公告为准。</li></ul></div>`
          }
          <div class="event-notes">
            <h3>收录说明</h3>
            <ul>
              <li>本页是第三方活动信息聚合，不提供官方报名或售票入口。</li>
              <li>活动可能改期、取消或调整场地，请以官网及主办方最新公告为准。</li>
              <li>活动海报与最终解释权归各主办方所有；本页海报图源为 FEC·兽展日历，若海报缺失则使用澜屿站内装饰插画。</li>
              <li>当前信息${evt.detail || evt.address ? "已由官网近期活动接口补充详情" : "来自官网首页活动快照"}。</li>
            </ul>
          </div>
          <div class="event-detail-foot">
            <span class="official-card-source">${icon("check")} 数据来源：FEC·兽展日历 · <a href="${esc(evt.url)}" target="_blank" rel="noopener noreferrer">查看官网原页 ↗</a></span>
            <div class="event-actions">
              ${saveButton(evt)}
              <button class="btn btn-secondary" type="button" data-event-ics="${evt.id}">${icon("download")} 加入日历</button>
              <a class="btn btn-primary" href="${esc(evt.url)}" target="_blank" rel="noopener noreferrer">官网详情 ${icon("arrowUpRight")}</a>
            </div>
          </div>
        </div>`;
    }

    function openEvent(id) {
      const evt = officialFinder(id);
      if (!evt || !eventDialog) return;
      state.currentEventId = evt.id;
      renderEventDialog(evt);
      closeOtherDialogs(eventDialog);
      if (!eventDialog.open) eventDialog.showModal();
      if (eventDialogContent) eventDialogContent.scrollTop = 0;
    }
    function refreshEventDialog() {
      if (!eventDialog || !eventDialog.open || !state.currentEventId) return;
      const evt = officialFinder(state.currentEventId);
      if (!evt) return;
      const scroll = eventDialogContent ? eventDialogContent.scrollTop : 0;
      renderEventDialog(evt);
      if (eventDialogContent) eventDialogContent.scrollTop = scroll;
    }
    function setCalendarMonth(year, month) {
      const date = new Date(Date.UTC(year, month, 1));
      state.calYear = date.getUTCFullYear();
      state.calMonth = date.getUTCMonth();
      state.selectedDate = null;
      renderCalendar();
    }

    const initial = officialNextEvent() || officialEvents()[officialEvents().length - 1];
    if (initial) {
      const [year, month] = initial.startDate.split("-").map(Number);
      state.calYear = year;
      state.calMonth = month - 1;
    } else {
      const [year, month] = officialToday().split("-").map(Number);
      state.calYear = year;
      state.calMonth = month - 1;
    }
    if (!officialUpcomingEvents().length) state.scope = "all";

    if (scopeEl) {
      scopeEl.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-official-scope]");
        if (!btn) return;
        state.scope = btn.dataset.officialScope;
        state.visible = PAGE_SIZE;
        renderScopes();
        renderTypeOptions();
        renderList();
      });
    }
    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        state.type = typeSelect.value;
        state.visible = PAGE_SIZE;
        renderList();
      });
    }
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        state.visible = PAGE_SIZE;
        renderList();
      });
    }
    if (moreBtn) {
      moreBtn.addEventListener("click", () => {
        state.visible += PAGE_SIZE;
        renderList();
      });
    }
    if (scheduleToggle) {
      scheduleToggle.addEventListener("click", () => {
        state.collapsed = !state.collapsed;
        syncSchedulePanel();
      });
    }
    if (emptyEl) {
      emptyEl.addEventListener("click", (event) => {
        if (!event.target.closest("#officialResetFilters")) return;
        state.scope = officialUpcomingEvents().length ? "upcoming" : "all";
        state.type = "all";
        state.query = "";
        state.visible = PAGE_SIZE;
        if (searchInput) searchInput.value = "";
        renderScopes();
        renderTypeOptions();
        renderList();
      });
    }
    layout.addEventListener("click", (event) => {
      const saveBtn = event.target.closest("[data-event-save]");
      if (saveBtn) {
        toggleSave(saveBtn.dataset.eventSave);
        return;
      }
      const openBtn = event.target.closest("[data-event-open]");
      if (openBtn) {
        openEvent(openBtn.dataset.eventOpen);
        return;
      }
      const icsBtn = event.target.closest("[data-event-ics]");
      if (icsBtn) {
        downloadOfficialIcs(icsBtn.dataset.eventIcs);
        return;
      }
      const dayBtn = event.target.closest("[data-cal-day]");
      if (dayBtn) {
        state.selectedDate = dayBtn.dataset.calDay;
        renderCalendar();
        return;
      }
      if (event.target.closest("[data-cal-prev]")) {
        setCalendarMonth(state.calYear, state.calMonth - 1);
        return;
      }
      if (event.target.closest("[data-cal-next]")) {
        setCalendarMonth(state.calYear, state.calMonth + 1);
      }
    });
    if (eventDialog) {
      eventDialog.addEventListener("click", (event) => {
        const saveBtn = event.target.closest("[data-event-save]");
        if (saveBtn) {
          toggleSave(saveBtn.dataset.eventSave);
          return;
        }
        const icsBtn = event.target.closest("[data-event-ics]");
        if (icsBtn) downloadOfficialIcs(icsBtn.dataset.eventIcs);
      });
    }
    if (countdownBtn) {
      countdownBtn.addEventListener("click", () => {
        const id = countdownBtn.dataset.countdownEvent || (officialNextEvent() && officialNextEvent().id);
        if (id) openEvent(id);
      });
    }

    officialOnUpdate((info) => {
      renderAll();
      refreshEventDialog();
      if (info && info.changed && !info.manual && !info.error) {
        toast("官网活动信息有更新，日历已自动刷新", "refresh");
      }
    });

    syncSchedulePanel();
    renderAll();
    countdownInterval = window.setInterval(tickCountdown, 1000);
    void countdownInterval;
    const requested = new URLSearchParams(window.location.search).get("event");
    if (requested) {
      const target = officialFinder(requested);
      if (target) window.setTimeout(() => openEvent(target.id), 120);
    }
  }

  /* ---------- 爪爪工坊 ---------- */
  const NAME_LINES = {
    cool: [
      "像月光落在雪面，安静，却让人记了很久。",
      "冷色调的温柔，藏在每一次回头里。",
      "把星光揉进名字，夜里就会发亮。",
      "风经过山脊时，会轻轻念出这个名字。",
      "看起来很难靠近，其实心软得要命。",
      "适合一个爱看海、也爱看雪的灵魂。",
      "清冷是外壳，浪漫是底色。",
      "像凌晨的雾，慢慢来，却让人安心。",
    ],
    soft: [
      "像刚出炉的舒芙蕾，把声音都变得软绵绵。",
      "甜甜的，但不腻，是让人安心的那种。",
      "适合一只喜欢赖床、也喜欢抱抱的小兽。",
      "听起来就想给它多塞一颗糖。",
      "把日子过成棉花糖的形状，轻轻一碰就开心。",
      "软乎乎的名字，藏着很坚定的温柔。",
      "像牛奶泡进云朵里，连烦恼都化开了。",
      "念一遍会忍不住笑，再念一遍心就化了。",
    ],
    bright: [
      "像是把晴天装进口袋，走到哪里都亮亮的。",
      "一听就很有精神，像风一样跑在前面。",
      "适合一只永远对新鲜事说“好呀”的小兽。",
      "把快乐写在名字里，分给遇到的每一个人。",
      "像汽水里的气泡，咕嘟咕嘟冒着好心情。",
      "阳光路过的时候，会特意在这个名字上多停一会儿。",
      "带着一点不服输的亮，和很多很多的好奇。",
      "听到这个名字，心情会先一步跑起来。",
    ],
    mystic: [
      "像凌晨三点的电台，只对同频的人开放。",
      "神秘感是假的，想被理解是真的。",
      "适合一个藏着很多故事、却很少主动开口的灵魂。",
      "夜色是它的披风，好奇心是它的指南针。",
      "听起来像一条没有标在地图上的秘密航线。",
      "越了解，越会发现名字背后的宇宙。",
      "像雾里远远亮着的一盏灯，安静却笃定。",
      "适合把奇思妙想悄悄收集起来的小兽。",
    ],
  };
  const NAME_LUCKS = {
    cool: "幸运色：月光银 · 幸运物：一杯热可可 · 今日宜：慢慢来",
    soft: "幸运色：奶霜白 · 幸运物：刚出炉的甜点 · 今日宜：早点睡",
    bright: "幸运色：晴空蓝 · 幸运物：汽水与明信片 · 今日宜：主动打招呼",
    mystic: "幸运色：深海靛 · 幸运物：一副旧耳机 · 今日宜：把灵感记下来",
  };
  const QUIZ_CHAR = { wolf: "char-02", cat: "char-03", dragon: "char-05", bunny: "char-04" };

  function initStudio() {
    const tabBox = $("#studioTabs");
    if (!tabBox) return;
    const tabs = $$(".studio-tab", tabBox);
    const panels = $$(".tool-panel");

    const switchTool = (name, shouldScroll = false) => {
      const target = tabs.find((tab) => tab.dataset.tool === name);
      if (!target) return;
      tabs.forEach((tab) => {
        const active = tab === target;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.panel === name));
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("tool", name);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (error) {
        /* file:// 环境下部分浏览器可能限制历史记录 API，不影响使用 */
      }
      if (shouldScroll) {
        tabBox.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    tabBox.addEventListener("click", (event) => {
      const tab = event.target.closest(".studio-tab");
      if (!tab) return;
      switchTool(tab.dataset.tool);
    });
    tabBox.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const current = tabs.findIndex((tab) => tab.classList.contains("is-active"));
      const next = (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      tabs[next].focus();
      switchTool(tabs[next].dataset.tool);
    });

    /* ----- 工具一：捏兽头像 ----- */
    const initAvatarTool = () => {
      const stage = $("#avatarStage");
      if (!stage || !A) return;
      const speciesBox = $("#speciesOptions");
      const paletteBox = $("#paletteOptions");
      const eyeBox = $("#eyeOptions");
      const accessoryBox = $("#accessoryOptions");
      const bgBox = $("#bgOptions");
      const labelEl = $("#avatarConfigLabel");
      const herdGrid = $("#herdGrid");
      const herdCount = $("#herdCount");
      const speciesThumb = {
        fox: "assets/img/char-01.svg",
        wolf: "assets/img/char-02.svg",
        cat: "assets/img/char-03.svg",
        bunny: "assets/img/char-04.svg",
        dragon: "assets/img/char-05.svg",
      };
      let cfg = { species: "fox", palette: "glacier", accessory: "scarf", eye: "ice", bg: "auto" };
      let herd = readList(K.herd).filter((item) => item && item.cfg && A.SPECIES[item.cfg.species] && A.PALETTES[item.cfg.palette]);

      const configLabel = () => `${A.SPECIES[cfg.species].label} · ${A.PALETTES[cfg.palette].label} · ${A.ACCESSORIES[cfg.accessory]}`;
      const configCaption = () => `${A.BACKGROUNDS[cfg.bg] || "柔光"}背景 · ${A.EYE_COLORS[cfg.eye] ? A.EYE_COLORS[cfg.eye].label : "冰川"}眼睛`;

      function renderControls() {
        speciesBox.innerHTML = Object.entries(A.SPECIES)
          .map(
            ([key, item]) =>
              `<button class="species-option${cfg.species === key ? " is-active" : ""}" type="button" data-species="${key}" aria-pressed="${cfg.species === key}"><img src="${speciesThumb[key]}" alt=""><span>${esc(item.mark)}</span></button>`
          )
          .join("");
        paletteBox.innerHTML = Object.entries(A.PALETTES)
          .map(
            ([key, p]) =>
              `<button class="swatch-item${cfg.palette === key ? " is-active" : ""}" type="button" data-palette="${key}" aria-label="${esc(p.label)}" aria-pressed="${cfg.palette === key}"><span class="swatch" style="background:linear-gradient(135deg,${p.light},${p.primary} 55%,${p.dark})"></span><span>${esc(p.label)}</span></button>`
          )
          .join("");
        eyeBox.innerHTML = Object.entries(A.EYE_COLORS)
          .map(
            ([key, eye]) =>
              `<button class="swatch-item${cfg.eye === key ? " is-active" : ""}" type="button" data-eye="${key}" aria-label="${esc(eye.label)}眼睛" aria-pressed="${cfg.eye === key}"><span class="swatch" style="background:radial-gradient(circle at 36% 32%,#fff 0 13%,transparent 14%),${eye.value}"></span><span>${esc(eye.label)}</span></button>`
          )
          .join("");
        accessoryBox.innerHTML = Object.entries(A.ACCESSORIES)
          .map(
            ([key, label]) =>
              `<button class="chip-option${cfg.accessory === key ? " is-active" : ""}" type="button" data-accessory="${key}" aria-pressed="${cfg.accessory === key}">${esc(label)}</button>`
          )
          .join("");
        bgBox.innerHTML = Object.entries(A.BACKGROUNDS)
          .map(
            ([key, label]) =>
              `<button class="chip-option${cfg.bg === key ? " is-active" : ""}" type="button" data-bg="${key}" aria-pressed="${cfg.bg === key}">${esc(label)}</button>`
          )
          .join("");
      }

      function syncActive() {
        $$("[data-species]", speciesBox).forEach((btn) => {
          const active = btn.dataset.species === cfg.species;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        $$("[data-palette]", paletteBox).forEach((btn) => {
          const active = btn.dataset.palette === cfg.palette;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        $$("[data-eye]", eyeBox).forEach((btn) => {
          const active = btn.dataset.eye === cfg.eye;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        $$("[data-accessory]", accessoryBox).forEach((btn) => {
          const active = btn.dataset.accessory === cfg.accessory;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        $$("[data-bg]", bgBox).forEach((btn) => {
          const active = btn.dataset.bg === cfg.bg;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
      }

      function renderAvatar(animate = false) {
        stage.innerHTML = A.createSVG(cfg);
        if (labelEl) labelEl.textContent = configLabel();
        const subLabel = $("#avatarSubLabel");
        if (subLabel) subLabel.textContent = configCaption();
        syncActive();
        if (animate && typeof stage.animate === "function") {
          stage.animate(
            [{ transform: "scale(.975)", opacity: 0.72 }, { transform: "scale(1)", opacity: 1 }],
            { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" }
          );
        }
      }

      function svgDataUri(svg) {
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      }

      function renderHerd() {
        if (!herdGrid) return;
        if (herdCount) herdCount.textContent = `${herd.length} 只`;
        if (!herd.length) {
          herdGrid.innerHTML = `<div class="herd-empty">${icon("paw")} 你的兽栏还空着。捏一只喜欢的小家伙，再点击「保存到我的兽栏」吧。</div>`;
          return;
        }
        herdGrid.innerHTML = herd
          .map((entry) => {
            const svg = A.createSVG(entry.cfg);
            const label = `${A.SPECIES[entry.cfg.species] ? A.SPECIES[entry.cfg.species].label : "兽兽"} · ${A.PALETTES[entry.cfg.palette] ? A.PALETTES[entry.cfg.palette].label : "蓝白"}`;
            return `
              <div class="herd-item" data-herd-item="${esc(entry.id)}">
                <button class="herd-open" type="button" data-herd-load="${esc(entry.id)}" aria-label="重新编辑：${esc(label)}">
                  <img src="${svgDataUri(svg)}" alt="${esc(label)}头像" loading="lazy">
                  <span class="herd-label">${esc(label)}</span>
                </button>
                <button class="herd-delete" type="button" data-herd-delete="${esc(entry.id)}" aria-label="从兽栏移除 ${esc(label)}">${icon("trash")}</button>
              </div>`;
          })
          .join("");
      }

      speciesBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-species]");
        if (!btn) return;
        cfg.species = btn.dataset.species;
        renderAvatar(true);
      });
      paletteBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-palette]");
        if (!btn) return;
        cfg.palette = btn.dataset.palette;
        renderAvatar(true);
      });
      eyeBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-eye]");
        if (!btn) return;
        cfg.eye = btn.dataset.eye;
        renderAvatar(true);
      });
      accessoryBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-accessory]");
        if (!btn) return;
        cfg.accessory = btn.dataset.accessory;
        renderAvatar(true);
      });
      bgBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-bg]");
        if (!btn) return;
        cfg.bg = btn.dataset.bg;
        renderAvatar(true);
      });

      const randomBtn = $("#avatarRandom");
      if (randomBtn) {
        randomBtn.addEventListener("click", () => {
          const next = A.randomConfig();
          cfg = {
            species: A.SPECIES[next.species] ? next.species : "fox",
            palette: A.PALETTES[next.palette] ? next.palette : "glacier",
            accessory: A.ACCESSORIES[next.accessory] ? next.accessory : "scarf",
            eye: A.EYE_COLORS[next.eye] ? next.eye : "ice",
            bg: A.BACKGROUNDS[next.bg] ? next.bg : "auto",
          };
          renderAvatar(true);
          toast("随机生成了一只新朋友，喜欢的话就留下来吧", "shuffle");
        });
      }
      const downloadBtn = $("#avatarDownload");
      if (downloadBtn) {
        downloadBtn.addEventListener("click", () => {
          const svg = A.createSVG(cfg);
          const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `lanpaw-${cfg.species}-${cfg.palette}.svg`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          toast("SVG 已开始下载，拿去当头像或设定卡吧", "download");
        });
      }
      const saveBtn = $("#avatarSave");
      if (saveBtn) {
        saveBtn.addEventListener("click", () => {
          const key = JSON.stringify(cfg);
          if (herd.some((entry) => JSON.stringify(entry.cfg) === key)) {
            toast("这只已经在兽栏里啦，换个搭配试试", "paw");
            return;
          }
          if (herd.length >= 8) {
            toast("兽栏住满 8 只小可爱啦，先移除一只再保存吧", "paw");
            return;
          }
          herd = [{ id: `herd-${Date.now()}`, cfg: { ...cfg }, createdAt: Date.now() }, ...herd];
          const ok = write(K.herd, herd);
          renderHerd();
          toast(ok ? "已保存到「我的兽栏」" : "浏览器存储不可用，暂时无法保存", ok ? "bookmark" : "paw");
        });
      }
      if (herdGrid) {
        herdGrid.addEventListener("click", (event) => {
          const deleteBtn = event.target.closest("[data-herd-delete]");
          if (deleteBtn) {
            herd = herd.filter((entry) => entry.id !== deleteBtn.dataset.herdDelete);
            write(K.herd, herd);
            renderHerd();
            toast("已从兽栏移除", "trash");
            return;
          }
          const loadBtn = event.target.closest("[data-herd-load]");
          if (!loadBtn) return;
          const entry = herd.find((item) => item.id === loadBtn.dataset.herdLoad);
          if (!entry) return;
          cfg = { ...entry.cfg };
          renderAvatar(true);
          stage.scrollIntoView({ behavior: "smooth", block: "center" });
          toast("已经把这只小可爱放回工坊啦", "paw");
        });
      }

      renderControls();
      renderAvatar();
      renderHerd();
    };

    /* ----- 工具二：兽名占卜 ----- */
    const initNameTool = () => {
      const results = $("#nameResults");
      const vibeBox = $("#vibeOptions");
      if (!results || !vibeBox) return;
      let vibe = "cool";
      let currentNames = [];

      function renderVibes() {
        vibeBox.innerHTML = Object.entries(D.nameParts)
          .map(
            ([key, item]) =>
              `<button class="vibe-option${vibe === key ? " is-active" : ""}" type="button" data-vibe="${key}" aria-pressed="${vibe === key}"><span class="vibe-icon">${icon(item.icon)}</span><span><strong>${esc(item.label)}</strong><small>${esc(item.desc)}</small></span></button>`
          )
          .join("");
      }

      function generateNames() {
        const data = D.nameParts[vibe];
        const chars = shuffle(data.chars);
        const tails = shuffle(data.tails);
        const ens = shuffle(data.en);
        const lines = shuffle(NAME_LINES[vibe]);
        const used = new Set();
        currentNames = [];
        let cursor = 0;
        while (currentNames.length < 6) {
          const char = chars[currentNames.length % chars.length];
          let tail = tails[(currentNames.length + cursor) % tails.length];
          let cn = `${char}${tail}`;
          let guard = 0;
          while (used.has(cn) && guard < 12) {
            cursor += 1;
            tail = tails[(currentNames.length + cursor) % tails.length];
            cn = `${char}${tail}`;
            guard += 1;
          }
          used.add(cn);
          const en = `${ens[currentNames.length % ens.length]} ${ens[(currentNames.length + 3) % ens.length]}`;
          currentNames.push({ cn, en, line: lines[currentNames.length % lines.length] });
        }
        results.innerHTML = currentNames
          .map(
            (item, index) => `
            <article class="name-card" style="animation-delay:${index * 0.04}s">
              <div class="name-card-top">
                <span class="name-index">NO. ${pad2(index + 1)}</span>
                <button class="name-copy" type="button" data-copy-name="${esc(`${item.cn} · ${item.en}`)}" aria-label="复制 ${esc(item.cn)}">${icon("copy")}</button>
              </div>
              <h3>${esc(item.cn)}</h3>
              <p class="name-en">${esc(item.en)}</p>
              <p class="name-meaning">${esc(item.line)}</p>
              <div class="name-card-foot">
                <span>${esc(data.label)}</span>
                <button type="button" data-name-to-avatar>用这个名字去捏兽 →</button>
              </div>
            </article>`
          )
          .join("");
        const luck = $("#nameLuck");
        if (luck) luck.textContent = NAME_LUCKS[vibe];
        const vibeLabel = $("#nameVibeLabel");
        if (vibeLabel) vibeLabel.textContent = data.label;
      }

      vibeBox.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-vibe]");
        if (!btn) return;
        vibe = btn.dataset.vibe;
        renderVibes();
        generateNames();
      });
      const shuffleBtn = $("#nameShuffle");
      if (shuffleBtn) {
        shuffleBtn.addEventListener("click", () => {
          generateNames();
          toast("新名字已经从月光里捞上来啦", "sparkles");
        });
      }
      results.addEventListener("click", async (event) => {
        const copyBtn = event.target.closest("[data-copy-name]");
        if (copyBtn) {
          await copyWithToast(copyBtn.dataset.copyName, "名字已复制，去告诉朋友你叫什么吧");
          return;
        }
        if (event.target.closest("[data-name-to-avatar]")) {
          switchTool("avatar", true);
          toast("把名字里的画面，捏成一只专属兽兽吧", "palette");
        }
      });
      renderVibes();
      generateNames();
    };

    /* ----- 工具三：兽系人格小测 ----- */
    const initQuizTool = () => {
      const wrap = $("#quizWrap");
      const startEl = $("#quizStart");
      const playEl = $("#quizPlay");
      const resultEl = $("#quizResult");
      if (!wrap || !startEl || !playEl || !resultEl) return;
      const questions = D.quiz.questions;
      let qIndex = 0;
      let answers = [];
      let locked = false;

      function showStart() {
        startEl.hidden = false;
        playEl.hidden = true;
        resultEl.hidden = true;
        qIndex = 0;
        answers = [];
        locked = false;
      }

      function renderQuestion() {
        const q = questions[qIndex];
        playEl.innerHTML = `
          <div class="quiz-progress">
            <span>第 ${pad2(qIndex + 1)} / ${pad2(questions.length)} 题</span>
            <div class="quiz-progress-track"><i style="width:${((qIndex) / questions.length) * 100 + 10}%"></i></div>
          </div>
          <h2 class="quiz-question">${esc(q.q)}</h2>
          <div class="quiz-options">
            ${q.options
              .map(
                (option, index) =>
                  `<button class="quiz-option" type="button" data-quiz-choice="${option.key}"><span class="quiz-option-letter">${String.fromCharCode(65 + index)}</span><span>${esc(option.text)}</span></button>`
              )
              .join("")}
          </div>`;
      }

      function startQuiz() {
        qIndex = 0;
        answers = [];
        locked = false;
        startEl.hidden = true;
        resultEl.hidden = true;
        playEl.hidden = false;
        renderQuestion();
      }

      function finishQuiz() {
        const tally = { wolf: 0, cat: 0, dragon: 0, bunny: 0 };
        answers.forEach((answer) => {
          if (tally[answer] != null) tally[answer] += 1;
        });
        const order = ["wolf", "cat", "dragon", "bunny"];
        const winner = order.reduce((best, key) => (tally[key] > tally[best] ? key : best), "wolf");
        const result = D.quiz.results[winner];
        const charId = QUIZ_CHAR[winner];
        playEl.hidden = true;
        resultEl.hidden = false;
        resultEl.innerHTML = `
          <div class="quiz-result-card">
            <div class="quiz-result-art">
              <span class="eyebrow light">YOUR FURRY PERSONA</span>
              <img src="${result.avatar}" alt="${esc(result.title)}代表兽设">
              <h2>${esc(result.title)}</h2>
              <p class="quiz-result-en">${esc(result.en)}</p>
              <span class="quiz-match">${icon("sparkles")} 最像你的岛民：${esc(result.match)} · ${esc(result.matchCode)}</span>
            </div>
            <div class="quiz-result-body">
              <span class="quiz-result-role">${esc(result.role)}</span>
              <h3>${esc(result.tagline)}</h3>
              <p class="quiz-result-desc">${esc(result.desc)}</p>
              <div class="quiz-result-traits">
                ${result.traits.map((trait) => `<div class="trait-row"><span>${esc(trait.label)}</span><span class="trait-track"><i class="trait-fill" style="width:${trait.value}%"></i></span><span class="trait-val">${trait.value}</span></div>`).join("")}
              </div>
              <div class="quiz-result-actions">
                <button class="btn btn-primary" type="button" data-quiz-restart>${icon("refresh")} 再测一次</button>
                <a class="btn btn-secondary" href="${pageUrl("archive", `char=${charId}`)}">认识 ${esc(result.match)} ${icon("arrowRight")}</a>
              </div>
            </div>
          </div>`;
        resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      wrap.addEventListener("click", (event) => {
        if (event.target.closest("[data-quiz-start]") || event.target.closest("[data-quiz-restart]")) {
          startQuiz();
          return;
        }
        const option = event.target.closest("[data-quiz-choice]");
        if (!option || locked) return;
        locked = true;
        $$("[data-quiz-choice]", playEl).forEach((btn) => btn.classList.remove("is-picked"));
        option.classList.add("is-picked");
        answers[qIndex] = option.dataset.quizChoice;
        const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 240;
        window.setTimeout(() => {
          qIndex += 1;
          if (qIndex >= questions.length) {
            finishQuiz();
          } else {
            locked = false;
            renderQuestion();
          }
        }, delay);
      });

      showStart();
    };

    initAvatarTool();
    initNameTool();
    initQuizTool();

    const requestedTool = new URLSearchParams(window.location.search).get("tool");
    const initialTool = tabs.some((tab) => tab.dataset.tool === requestedTool) ? requestedTool : "avatar";
    switchTool(initialTool);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    injectGlobalDialogs();
    hydrateIcons();
    initOfficialData();
    initHeader();
    bindDialogInfrastructure();
    initJoin();
    initSearch();
    bindGlobalJoinButtons();
    initNewsletter();
    updateProfileUI();

    const pages = {
      home: initHome,
      archive: initArchive,
      gallery: initGallery,
      community: initCommunity,
      events: initEvents,
      studio: initStudio,
    };
    if (pages[page]) pages[page]();
    initOfficialLive();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
