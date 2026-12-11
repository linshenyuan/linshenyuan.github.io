/* ============================================================
   app.js —— 把 data.js 的内容填进页面，外加两个动效：
   1. 明暗切换（记在 localStorage）
   2. 顶部点阵渐变（Bayer 抖动，纯 canvas）
   ============================================================ */

/* ---------- 一、明暗模式 ---------- */

const THEME_KEY = "aland-theme";

/** 读取初始主题：先看本地存过没有，没有就跟随系统 */
function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") {
    return saved;
  }

  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (systemPrefersDark) {
    return "dark";
  }
  return "light";
}

/** 把主题应用到 <html data-theme="...">，并更新按钮上的符号 */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const icon = document.getElementById("theme-icon");
  if (icon) {
    if (theme === "dark") {
      icon.textContent = "◑";
    } else {
      icon.textContent = "◐";
    }
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    if (theme === "dark") {
      meta.setAttribute("content", "#000000");
    } else {
      meta.setAttribute("content", "#ffffff");
    }
  }
}

/** 绑定按钮：点一下就在明暗之间切换，并记住选择 */
function setupThemeToggle() {
  applyTheme(getInitialTheme());

  const button = document.getElementById("theme-toggle");
  if (!button) {
    return;
  }

  button.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    let next = "light";
    if (current === "light") {
      next = "dark";
    }

    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });
}

/* ---------- 二、渲染内容 ---------- */

/** 渲染首屏：名字、一句话、外链 */
function renderHero() {
  document.getElementById("site-name").textContent = SITE.name;
  document.getElementById("site-lede").textContent = SITE.lede;

  const list = document.getElementById("site-links");
  list.textContent = "";

  for (const link of SITE.links) {
    const item = document.createElement("li");
    const anchor = document.createElement("a");
    anchor.href = link.href;
    anchor.textContent = link.label;
    anchor.target = "_blank";
    anchor.rel = "noreferrer";

    item.appendChild(anchor);
    list.appendChild(item);
  }
}

/** 渲染"现在"区块 */
function renderNow() {
  document.getElementById("now-updated").textContent = NOW.updated;

  const list = document.getElementById("now-list");
  list.textContent = "";

  for (const row of NOW.items) {
    const item = document.createElement("li");

    const key = document.createElement("span");
    key.className = "now-key";
    key.textContent = row.key;

    const text = document.createElement("span");
    text.textContent = row.text;

    item.appendChild(key);
    item.appendChild(text);
    list.appendChild(item);
  }
}

/** 渲染项目卡片 */
function renderProjects() {
  const grid = document.getElementById("project-grid");
  grid.textContent = "";

  for (const project of PROJECTS) {
    const card = document.createElement("a");
    card.className = "card";
    card.href = project.href;
    card.target = "_blank";
    card.rel = "noreferrer";

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = project.title;

    const desc = document.createElement("div");
    desc.className = "card-desc";
    desc.textContent = project.desc;

    const meta = document.createElement("div");
    meta.className = "card-meta";

    if (project.lang) {
      const lang = document.createElement("span");
      lang.textContent = project.lang;
      meta.appendChild(lang);
    }

    if (project.stars > 0) {
      const stars = document.createElement("span");
      stars.textContent = "★ " + project.stars;
      meta.appendChild(stars);
    }

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(meta);
    grid.appendChild(card);
  }
}

/** 渲染时间线 */
function renderTimeline() {
  const list = document.getElementById("timeline-list");
  list.textContent = "";

  for (const row of TIMELINE) {
    const item = document.createElement("li");

    const year = document.createElement("span");
    year.className = "year";
    year.textContent = row.year;

    const entry = document.createElement("span");
    entry.className = "entry";
    entry.textContent = row.text;

    item.appendChild(year);
    item.appendChild(entry);
    list.appendChild(item);
  }
}

/** 渲染页脚文字（页脚可能被删掉，没有就跳过） */
function renderFooter() {
  const node = document.getElementById("foot-note");
  if (!node) {
    return;
  }
  node.textContent = SITE.footNote;
}

/* ---------- 三、顶部点阵渐变 ---------- */

/* 4x4 的 Bayer 矩阵，是"用有限黑白点表现灰度"的经典做法：
   矩阵里的数字当成阈值，和目标亮度比较，决定这个格子涂黑还是留白 */
const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const CELL_SIZE = 4; // 每个"点"在屏幕上的边长（像素）

/**
 * 画出渐变带：上黑下白，中间靠抖动过渡。
 * phase 让点阵缓慢横向流动，看起来像微风。
 */
function drawSky(phase) {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (width === 0 || height === 0) {
    return;
  }

  // 按设备像素比放大画布，否则高分屏上字和点会糊
  const bufferWidth = Math.round(width * dpr);
  const bufferHeight = Math.round(height * dpr);
  if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
    canvas.width = bufferWidth;
    canvas.height = bufferHeight;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
  const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);

  const columns = Math.ceil(width / CELL_SIZE);
  const rows = Math.ceil(height / CELL_SIZE);

  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      // brightness: 1 = 完全黑，0 = 完全白；越往下越白
      // 取 1.8 次方让顶部更实、过渡更快，视觉上像一片压下来的暗云
      const vertical = Math.pow(1 - row / rows, 1.8);

      // 横向加一条缓慢流动的正弦波，让带宽看起来不平
      const wave = Math.sin((column / columns) * Math.PI * 2 + phase) * 0.12;
      const brightness = vertical + wave;

      const threshold = BAYER_4[row % 4][column % 4] / 16;
      if (brightness > threshold) {
        ctx.fillStyle = ink;
        ctx.fillRect(column * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }
}

/** 启动点阵动画；如果系统要求减少动态效果，就只画一帧 */
function setupSky() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 先画一帧，避免首屏出现空白画布
  drawSky(0);

  if (!reduceMotion) {
    let phase = 0;
    window.setInterval(() => {
      phase = phase + 0.06;
      drawSky(phase);
    }, 180);
  }

  // 窗口尺寸变化时重画，否则画布会被拉变形
  window.addEventListener("resize", () => {
    if (reduceMotion) {
      drawSky(0);
    }
  });

  // 切换明暗后颜色变了，需要按新颜色重画
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.addEventListener("click", () => {
      drawSky(0);
    });
  }
}

/* ---------- 四、像素波纹（备用，页面里没有 #portrait-canvas 时自动跳过） ---------- */

/* 想要这块效果，把任意位置写成 <canvas id="portrait-canvas"></canvas> 即可。
   和顶部天空同一套思路：拿 Bayer 矩阵把"亮度"切成黑格或留白，
   只是这里改成以中心为圆心的同心波，一格 5px，越靠外越淡 */
const PORTRAIT_CELL = 5;

function drawPortrait(phase) {
  const canvas = document.getElementById("portrait-canvas");
  if (!canvas) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) {
    return;
  }

  const bufferWidth = Math.round(width * dpr);
  const bufferHeight = Math.round(height * dpr);
  if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
    canvas.width = bufferWidth;
    canvas.height = bufferHeight;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
  const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);

  const columns = Math.ceil(width / PORTRAIT_CELL);
  const rows = Math.ceil(height / PORTRAIT_CELL);
  const centerX = (columns - 1) / 2;
  const centerY = (rows - 1) / 2;
  const maxRadius = Math.hypot(centerX, centerY);

  ctx.fillStyle = ink;

  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const distance = Math.hypot(column - centerX, row - centerY);

      // 同心波：由内向外推
      const wave = Math.sin(distance * 0.85 - phase) * 0.5 + 0.5;

      // 越靠外越淡，避免四角糊成一片
      const falloff = Math.max(0, 1 - distance / maxRadius);
      const brightness = wave * (0.2 + 0.8 * falloff);

      const threshold = BAYER_4[row % 4][column % 4] / 16;
      if (brightness > threshold) {
        ctx.fillRect(column * PORTRAIT_CELL, row * PORTRAIT_CELL, PORTRAIT_CELL, PORTRAIT_CELL);
      }
    }
  }
}

function setupPortraitArt() {
  const canvas = document.getElementById("portrait-canvas");
  if (!canvas) {
    return;                         // 页面没放这块画布就什么都不做
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 先画一帧，避免首屏空白
  drawPortrait(0);

  if (!reduceMotion) {
    let phase = 0;
    window.setInterval(() => {
      phase = phase + 0.12;
      drawPortrait(phase);
    }, 140);
  }

  window.addEventListener("resize", () => {
    if (reduceMotion) {
      drawPortrait(0);
    }
  });

  // 明暗切换后颜色变了，按新颜色重画一帧
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.addEventListener("click", () => {
      drawPortrait(0);
    });
  }
}

/* ---------- 五、入口 ---------- */

function init() {
  setupThemeToggle();
  renderHero();
  renderNow();
  renderProjects();
  renderTimeline();
  renderFooter();
  setupSky();
  setupPortraitArt();
}

init();
