/*
 * Wonderpedia · OG 分享图生成器
 *
 * 把 assets/svg/{cover}.svg 渲染成 800×600 的 PNG，输出到 assets/images/og/。
 * 依赖本机 Google Chrome（headless），可用环境变量 CHROME_PATH 指定路径。
 *
 * 用法：
 *   node tools/build-og.js                # 只补缺失的图
 *   node tools/build-og.js --force        # 全部重新生成
 *   node tools/build-og.js black-hole ants # 只生成指定文章
 */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');
var os = require('os');
var spawnSync = require('child_process').spawnSync;

var root = path.join(__dirname, '..');
var svgDir = path.join(root, 'assets', 'svg');
var outDir = path.join(root, 'assets', 'images', 'og');
var chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].filter(Boolean);
var chrome = chromeCandidates.filter(function (p) { return fs.existsSync(p); })[0];

function loadArticles() {
  var sandbox = {};
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  var dataDir = path.join(root, 'data');
  fs.readdirSync(dataDir).filter(function (f) {
    return /^articles-.*\.js$/.test(f);
  }).sort().forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(dataDir, f), 'utf8'), sandbox, { filename: f });
  });
  return sandbox.WP_DATA.articles || [];
}

function toFileUrl(p) {
  return 'file:///' + p.replace(/\\/g, '/').replace(/^\//, '');
}

function waitForFile(file, startedAt) {
  for (var i = 0; i < 50; i++) {
    try {
      var st = fs.statSync(file);
      if (st.size > 0 && st.mtimeMs >= startedAt - 1000) return st;
    } catch (err) { /* 还没写出来 */ }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  }
  return null;
}

function main() {
  if (!chrome) {
    console.error('未找到 Chrome。请设置环境变量 CHROME_PATH 指向 chrome 可执行文件。');
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });

  var args = process.argv.slice(2);
  var force = args.indexOf('--force') !== -1;
  var only = args.filter(function (a) { return a.charAt(0) !== '-'; });
  var articles = loadArticles();
  if (only.length) {
    articles = articles.filter(function (a) { return only.indexOf(a.id) !== -1; });
  }

  var profileDir = path.join(os.tmpdir(), 'wonderpedia-og-profile');
  var built = 0, skipped = 0, failed = 0;

  articles.forEach(function (article) {
    var svg = path.join(svgDir, article.cover + '.svg');
    var out = path.join(outDir, article.cover + '.png');
    if (!fs.existsSync(svg)) {
      console.error('缺少封面 SVG：' + article.cover + '.svg');
      failed++;
      return;
    }
    if (!force && fs.existsSync(out)) {
      skipped++;
      return;
    }
    try { fs.unlinkSync(out); } catch (err) { /* 不存在也无妨 */ }
    var startedAt = Date.now();
    var res = spawnSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--user-data-dir=' + profileDir,
      '--force-device-scale-factor=1',
      '--window-size=800,600',
      '--screenshot=' + out.replace(/\\/g, '/'),
      toFileUrl(svg)
    ], { stdio: 'ignore', timeout: 30000 });
    if (waitForFile(out, startedAt)) {
      built++;
      console.log('ok   ' + article.cover + '.png');
    } else {
      failed++;
      console.error('fail ' + article.cover + '.png' + (res.error ? ' ' + res.error.message : ''));
    }
  });

  console.log('\n完成：生成 ' + built + ' 张，跳过 ' + skipped + ' 张，失败 ' + failed + ' 张。');
  if (failed) process.exit(1);
}

main();