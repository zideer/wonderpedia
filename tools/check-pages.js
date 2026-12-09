/*
 * Wonderpedia · 页面静态检查
 * 用法：node tools/check-pages.js
 * 检查 8 个页面是否存在、id 是否重复、本地资源是否缺失、SEO 标签与必备文件是否齐全。
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pages = ['index.html', 'encyclopedia.html', 'category.html', 'article.html', 'daily.html', 'quiz.html', 'about.html', '404.html'];
const problems = [];
const exists = (p) => fs.existsSync(path.join(root, p.split('?')[0].split('#')[0]));

for (const page of pages) {
  if (!fs.existsSync(path.join(root, page))) {
    problems.push(`缺少页面：${page}`);
    continue;
  }
  const html = fs.readFileSync(path.join(root, page), 'utf8');

  const idMatches = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = idMatches.filter((id, i) => idMatches.indexOf(id) !== i);
  if (dup.length) problems.push(`${page} 重复 id：${[...new Set(dup)].join(', ')}`);

  const refs = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
    // 内联脚本里拼出来的路径（含引号或加号）不是真实的静态引用，跳过
    if (/['"+]/.test(ref)) continue;
    if (!exists(ref)) problems.push(`${page} 引用不存在：${ref}`);
  }

  if (!/<h1[\s>]/.test(html)) problems.push(`${page} 没有 h1`);
  if (!/<meta name="description"/.test(html)) problems.push(`${page} 缺少 description`);
  if (!/og:title/.test(html)) problems.push(`${page} 缺少 og:title`);
  if (!/og:image/.test(html)) problems.push(`${page} 缺少 og:image`);
  if (!/lang="zh-CN"/.test(html)) problems.push(`${page} 缺少 lang`);
}

// 每个页面都应该引用 core.js 与对应页面脚本
const scriptMap = {
  'index.html': ['home.js', 'home.css'],
  'encyclopedia.html': ['encyclopedia.js'],
  'category.html': ['category.js'],
  'article.html': ['article.js'],
  'daily.html': ['daily.js'],
  'quiz.html': ['quiz.js'],
  'about.html': [], // about 页为纯静态内容，无独立脚本
  '404.html': []
};
for (const [page, needs] of Object.entries(scriptMap)) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  if (!html.includes('core.js')) problems.push(`${page} 未引用 core.js`);
  for (const need of needs) {
    if (!html.includes(need)) problems.push(`${page} 未引用 ${need}`);
  }
}

// 数据文件齐备
const dataFiles = ['categories.js', 'articles-space.js', 'articles-nature.js', 'articles-earth.js', 'articles-history.js', 'articles-tech.js', 'articles-art.js', 'articles-life.js', 'articles-fun.js', 'facts.js', 'quizzes.js'];
for (const file of dataFiles) {
  if (!fs.existsSync(path.join(root, 'data', file))) problems.push(`缺少数据文件：data/${file}`);
}

const required = [
  'sitemap.xml', 'robots.txt', '.nojekyll', 'README.md', 'ASSET_SOURCES.md',
  '.github/workflows/deploy.yml', 'docs/screenshots/home-desktop.png',
  'docs/screenshots/home-mobile.png', 'docs/screenshots/category.png',
  'docs/screenshots/article-desktop.png', 'docs/screenshots/quiz.png',
  'docs/screenshots/og-cover.png',
  'assets/images/brand/zideer-icon.png', 'assets/images/brand/favicon.png',
  'assets/images/brand/apple-touch-icon.png', 'assets/images/brand/zideer-lockup.png',
  'assets/images/brand/zideer-mark-light.png'
];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) problems.push(`缺少交付文件：${file}`);
}

if (problems.length) {
  console.log(`发现 ${problems.length} 个问题：`);
  problems.forEach(p => console.log(' - ' + p));
  process.exitCode = 1;
} else {
  console.log('页面链接、资源路径与必备文件全部检查通过。');
}