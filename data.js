/* ============================================================
   data.js —— 站点上所有"内容"都集中在这里
   改文案只改这个文件，不用碰 index.html / app.js
   ============================================================ */

/* 基本信息、首屏文案、外链 */
const SITE = {
  name: "Aland",
  handle: "临深渊",

  // 首屏那一句话，控制在两行以内最好看
  lede: "一个学生,欢迎来到我的主页",

  // 首屏下方的外链，想加就照着写
  links: [
    { label: "GitHub", href: "https://github.com/linshenyuan" },
    { label: "邮箱", href: "linshenyuan520@gmail.com" }
  ],

  // 页脚文案
  footNote: "studying..."
};

/* "现在"区块：左边是标签，右边是内容 */
const NOW = {
  // 每次更新这里记得改日期
  updated: "2026.12",

  items: [
    { key: "正在学", text: "《数据结构和算法分析》《操作系统》" },
    
  ]
};

/* 项目卡片：这些是从你的 GitHub 上挑的真实仓库 */
const PROJECTS = [
  {
    title: "auto-study",
    desc: "学习通网课刷课工作流。",
    lang: "JavaScript",
    stars: 0,
    href: "https://github.com/linshenyuan/auto-study"
  },
  {
    title: "dsh-delete",
    desc: "给会话记录加一个删除功能。",
    lang: "JavaScript",
    stars: 1,
    href: "https://github.com/linshenyuan/dsh-delete"
  }
];

/* 时间线：从上往下 = 从近到远，年份相同也没关系 */
const TIMELINE = [
  { year: "2026", text: "系统学习计算机知识ing" }, // TODO 换成你自己的事件
  { year: "2025", text: "python基础知识getting" },
  { year: "2024", text: "开始正式学习计算机" } // TODO
];
