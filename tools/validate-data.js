/*
 * Wonderpedia · 数据完整性校验
 * 用法：node tools/validate-data.js
 * 检查分类、文章、题库、每日问题与冷知识的结构、字数、引用和配套 SVG 是否存在。
 * 新增或修改 data/ 下的内容后建议跑一遍，避免上线后出现空图或断链。
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const sandbox = {};
sandbox.window = sandbox;
sandbox.console = console;
vm.createContext(sandbox);

const files = ['categories.js']
  .concat(['space', 'nature', 'earth', 'history', 'tech', 'art', 'life', 'fun'].map(c => `articles-${c}.js`))
  .concat(['facts.js', 'quizzes.js']);

for (const file of files) {
  const code = fs.readFileSync(path.join(root, 'data', file), 'utf8');
  vm.runInContext(code, sandbox, { filename: file });
}

const D = sandbox.WP_DATA;
const problems = [];
const warn = (msg) => problems.push(msg);

const cats = D.categories || [];
const articles = D.articles || [];
const bank = D.quizBank || [];
const whyFacts = D.whyFacts || [];
const trivia = D.trivia || [];

console.log(`分类: ${cats.length} / 文章: ${articles.length} / 题库: ${bank.length} / 每日问题: ${whyFacts.length} / 冷知识: ${trivia.length}`);

if (cats.length !== 8) warn(`分类数量不是 8：${cats.length}`);
if (articles.length < 24) warn(`文章数量不足 24：${articles.length}`);
if (bank.length < 24) warn(`题库偏少：${bank.length}`);
if (whyFacts.length < 7) warn(`每日问题不足 7 天：${whyFacts.length}`);
if (trivia.length < 8) warn(`冷知识不足 8 条：${trivia.length}`);

const svgExists = (name) => fs.existsSync(path.join(root, 'assets', 'svg', name + '.svg'));
const ids = new Set();
const perCat = {};

for (const cat of cats) {
  if (!svgExists(cat.icon)) warn(`分类图标缺失：${cat.icon}.svg`);
  for (const key of ['id', 'name', 'en', 'tagline', 'description']) {
    if (!cat[key]) warn(`分类 ${cat.id} 缺少字段 ${key}`);
  }
}

for (const a of articles) {
  const tag = `文章 ${a.id || '(无 id)'}`;
  if (!a.id) warn(`${tag} 没有 id`);
  if (ids.has(a.id)) warn(`${tag} id 重复`);
  ids.add(a.id);
  if (!cats.some(c => c.id === a.category)) warn(`${tag} 分类无效：${a.category}`);
  perCat[a.category] = (perCat[a.category] || 0) + 1;

  for (const key of ['title', 'subtitle', 'grade', 'cover', 'summary', 'hook']) {
    if (!a[key]) warn(`${tag} 缺少字段 ${key}`);
  }
  if (!a.readMinutes || a.readMinutes < 3) warn(`${tag} 阅读时间异常：${a.readMinutes}`);
  if (!Array.isArray(a.tags) || a.tags.length < 2) warn(`${tag} 标签不足`);
  if (!Array.isArray(a.sections) || a.sections.length < 4) warn(`${tag} 章节不足 4 段`);
  if (!svgExists(a.cover)) warn(`${tag} 封面缺失：${a.cover}.svg`);

  const secIds = new Set();
  let words = 0;
  for (const s of a.sections || []) {
    if (!s.id || !s.title || !s.html) warn(`${tag} 章节结构不完整：${s.id || s.title || '?'}`);
    if (secIds.has(s.id)) warn(`${tag} 章节 id 重复：${s.id}`);
    secIds.add(s.id);
    words += String(s.html).replace(/<[^>]+>/g, '').length;
  }
  if (words < 700) warn(`${tag} 正文偏短：约 ${words} 字`);

  if (!a.figure || !a.figure.src || !a.figure.alt || !a.figure.caption) warn(`${tag} 图解字段不完整`);
  else if (!svgExists(a.figure.src)) warn(`${tag} 图解缺失：${a.figure.src}.svg`);

  if (!Array.isArray(a.takeaways) || a.takeaways.length < 3) warn(`${tag} 总结不足 3 条`);
  if (!Array.isArray(a.facts) || a.facts.length < 2) warn(`${tag} 冷知识不足 2 条`);
  if (!a.experiment || !a.experiment.safety) warn(`${tag} 实验或安全提示缺失`);
  if (!Array.isArray(a.quiz) || a.quiz.length < 3 || a.quiz.length > 5) warn(`${tag} 题目数量异常：${(a.quiz || []).length}`);
  for (const q of a.quiz || []) {
    if (!q.q || !Array.isArray(q.options) || q.options.length !== 4) warn(`${tag} 题目结构异常：${q.q}`);
    if (typeof q.a !== 'number' || q.a < 0 || q.a > 3) warn(`${tag} 正确答案索引异常：${q.q}`);
    if (!q.why) warn(`${tag} 缺少解析：${q.q}`);
  }
  if (!Array.isArray(a.related) || a.related.length < 2) warn(`${tag} 相关推荐不足 2 条`);
}

for (const [cat, n] of Object.entries(perCat)) {
  if (n < 3) warn(`分类 ${cat} 只有 ${n} 篇`);
}

for (const a of articles) {
  for (const rid of a.related || []) {
    if (!ids.has(rid)) warn(`文章 ${a.id} 的相关推荐指向不存在的 id：${rid}`);
  }
}

for (const q of bank) {
  if (!ids.has(q.article)) warn(`题库题目指向不存在的文章：${q.article} / ${q.q}`);
  if (!q.category || !cats.some(c => c.id === q.category)) warn(`题库分类无效：${q.category} / ${q.q}`);
  if (typeof q.a !== 'number' || q.a < 0 || q.a > 3) warn(`题库答案索引异常：${q.q}`);
  if (!q.why) warn(`题库缺少解析：${q.q}`);
}

for (const f of whyFacts) {
  if (!ids.has(f.article)) warn(`每日问题指向不存在的文章：${f.article} / ${f.q}`);
}

const hero = path.join(root, 'assets', 'svg', 'hero-wonderpedia.svg');
if (!fs.existsSync(hero)) warn('Hero 插画缺失');
for (const file of ['zideer-icon.png', 'favicon.png', 'apple-touch-icon.png', 'zideer-lockup.png', 'zideer-mark-light.png']) {
  if (!fs.existsSync(path.join(root, 'assets', 'images', 'brand', file))) warn(`品牌资源缺失：${file}`);
}

if (problems.length) {
  console.log(`\n发现 ${problems.length} 个问题：`);
  problems.forEach(p => console.log(' - ' + p));
  process.exitCode = 1;
} else {
  console.log('\n全部检查通过。');
}

console.log('\n每类文章数：', perCat);
console.log('正文总字数（约）：', articles.reduce((sum, a) => sum + (a.sections || []).reduce((s2, s) => s2 + String(s.html).replace(/<[^>]+>/g, '').length, 0), 0));