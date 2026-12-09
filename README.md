# Wonderpedia · 奇妙知识百科

> 世界这么大，一起探索吧！

Wonderpedia 是一个为 **中国小学 1–6 年级学生（6–12 岁）** 打造的中文儿童百科全书网站，同时兼顾家长与教师的使用场景。
它不是模板站：**36 篇真正有正文深度的中文百科、8 大知识分类、81 幅原创 SVG 插画与科学图解、可交互的每日知识与趣味问答**，全部内容与页面都随项目一起交付。

- **在线演示**：<https://zideer.github.io/wonderpedia/>
- **仓库地址**：<https://github.com/zideer/wonderpedia>

---

## 页面截图

以下截图均由本项目在本地实际运行后用无头 Chrome 截取（桌面 1440px 视口 / 手机 390px 视口），未经合成。

### 首页（桌面版）

![首页桌面截图](docs/screenshots/home-hero.png)

<details>
<summary>查看完整首页长截图（1440px 宽，含全部 8 个模块）</summary>

![首页完整长截图](docs/screenshots/home-desktop.png)

</details>

### 首页（手机版 390px）

<img src="docs/screenshots/home-mobile.png" alt="首页手机版截图" width="390">

### 全部百科（搜索与筛选）

![全部百科页截图](docs/screenshots/encyclopedia.png)

### 知识分类

![知识分类页截图](docs/screenshots/category.png)

### 文章详情

![文章详情页截图](docs/screenshots/article-desktop.png)

<img src="docs/screenshots/article-mobile.png" alt="文章详情页手机版截图" width="390">

### 趣味问答

![趣味问答页截图](docs/screenshots/quiz.png)

---

## 网站定位

- **读者**：6–12 岁、正在建立世界图景的小学生；也适合亲子共读和课堂拓展。
- **语气**：有趣但不低幼，像一本认真做的儿童科学杂志，而不是卡通游戏。
- **原则**：准确优先于有趣；解释“为什么”而不只给结论；遇到尚无定论的问题，明确告诉孩子“科学家还在研究”。

## 品牌与出品

![Zideer 知鹿品牌标识](assets/images/brand/zideer-lockup.png)

Wonderpedia 由 **Zideer 知鹿** 出品。“知鹿”取“知道”的谐音：一只戴着学士帽、坐在月亮上读书的小鹿。品牌图标同时用作站点头部标识、页脚标识与 favicon；关于页设有独立的品牌介绍。

## 主要功能

| 功能 | 说明 |
| --- | --- |
| 全站导航 | 8 个页面互通，当前页高亮；手机端折叠菜单，键盘可操作 |
| 百科搜索 | 支持标题、正文、标签加权匹配；导航内提供即时搜索浮层 |
| 分类筛选 | 八大分类独立配色与介绍，全部百科页可按分类过滤 |
| 文章详情 | 面包屑、侧边目录（移动端折叠）、图解、提示框、实验、文内小测、相关推荐、上一篇/下一篇 |
| 每日知识 | 每天一个问题，先想后看答案；提供往期列表与随机冷知识 |
| 趣味问答 | 按主题出题、即时对错反馈与解析、结果统计、错题回链百科 |
| 阅读体验 | 阅读进度条、返回顶部、图片懒加载、首屏资源优先加载 |
| 无障碍 | 跳转链接、aria 标签、焦点样式、`prefers-reduced-motion` 支持 |
| SEO | 每页独立 title/description/OG、文章结构化数据、sitemap、robots、自定义 404 |

## 内容规模

- **36 篇百科文章**，每类 4–6 篇，正文合计约 **3.8 万字**。
  每篇包含：开篇问题、基础知识、深度解释、科学机制、知识图解、生活联系、冷知识、总结、3–5 道互动选择题、相关推荐、带安全提示的小实验。
- **8 大分类**：宇宙与科学、自然与生命、地球与地理、历史与文明、科技与发明、人文与艺术、生活与社会、趣味知识。
- **40 道问答题库**、**20 条每日问题**、**24 条冷知识**，均与文章内容互相引用。
- **81 个原创 SVG**：Hero 主视觉、8 个分类图标、36 张文章封面、36 张知识图解。
- **37 张 OG 分享图**（PNG），由原创 SVG 封面本地栅格化生成。

## 技术栈

- **HTML5 + CSS3 + 原生 JavaScript（ES5 风格）**，零框架、零构建、零 npm 运行依赖。
- **数据与页面分离**：内容存放在 `data/*.js`（挂载到 `window.WP_DATA`），页面只负责渲染。
  选择 JS 数据文件而非 `fetch` JSON，是为了让站点双击 `index.html`（file://）也能完整运行。
- **CSS**：Grid + Flex 布局、CSS 自定义属性管理设计令牌、`clamp()` 流体排版；三大样式文件分工：
  `main.css`（设计系统与共享组件）、`home.css`（首页专属模块）、`pages.css`（七个内页）。
- **SVG**：全部手写，无外部图片；文章封面 800×600，知识图解 800×440。
- **部署**：GitHub Actions → GitHub Pages，纯静态多页面，兼容 `/wonderpedia/` 子路径。

设计要求：桌面 1440+、笔记本 1024–1439、平板 768–1023、手机 375–767 四档适配，全站无横向滚动条。

## 目录结构

```
wonderpedia/
├── index.html                  # 首页（独立设计：Hero + 8 个模块）
├── encyclopedia.html           # 全部百科（搜索 + 分类筛选）
├── category.html               # 知识分类（?c=分类id）
├── article.html                # 文章详情（?id=文章id）
├── daily.html                  # 每日知识
├── quiz.html                   # 趣味问答
├── about.html                  # 关于我们
├── 404.html                    # 自定义 404（任意子路径可用）
├── assets/
│   ├── css/
│   │   ├── main.css            # 设计令牌、基础样式、共享组件
│   │   ├── home.css            # 首页专属样式
│   │   └── pages.css           # 内页样式
│   ├── js/
│   │   ├── core.js             # 工具函数、搜索、导航、进度条、返回顶部
│   │   ├── home.js             # 首页渲染
│   │   ├── encyclopedia.js     # 搜索与筛选
│   │   ├── category.js         # 分类页
│   │   ├── article.js          # 文章渲染与小测
│   │   ├── daily.js            # 每日知识
│   │   └── quiz.js             # 趣味问答
│   ├── images/
│   │   ├── brand/              # Zideer 知鹿品牌图标与横幅（PNG）
│   │   └── og/                 # 37 张 OG 分享图（PNG）
│   └── svg/                    # 81 个原创 SVG（Hero/图标/封面/图解）
├── data/
│   ├── categories.js           # 8 大分类
│   ├── articles-space.js       # 宇宙与科学（5 篇）
│   ├── articles-nature.js      # 自然与生命（6 篇）
│   ├── articles-earth.js       # 地球与地理（5 篇）
│   ├── articles-history.js     # 历史与文明（4 篇）
│   ├── articles-tech.js        # 科技与发明（4 篇）
│   ├── articles-art.js         # 人文与艺术（4 篇）
│   ├── articles-life.js        # 生活与社会（4 篇）
│   ├── articles-fun.js         # 趣味知识（4 篇）
│   ├── facts.js                # 每日问题与冷知识
│   └── quizzes.js              # 问答题库
├── docs/
│   └── screenshots/            # README 真实截图
├── tools/
│   ├── validate-data.js        # 数据完整性校验（Node）
│   ├── check-pages.js          # 页面静态检查（Node）
│   └── build-og.js             # 由 SVG 封面生成 OG 分享图（Node + Chrome）
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自动部署
├── .nojekyll                   # 跳过 Jekyll 处理
├── sitemap.xml                 # 8 个页面 + 36 篇文章
├── robots.txt
├── README.md
└── ASSET_SOURCES.md            # 资源来源与授权说明
```

## 本地运行

项目无需安装任何依赖，任选一种方式：

```bash
# 方式一：Python 自带静态服务器（推荐）
cd wonderpedia
python -m http.server 5173
# 打开 http://127.0.0.1:5173/

# 方式二：Node 的 serve
npx serve -l 5173 .

# 方式三：直接双击 index.html（file:// 也能完整运行）
```

> 说明：文章页、分类页使用查询参数路由（`article.html?id=solar-system`），刷新不会 404，也不需要任何服务端重写规则。

### 数据与页面自检

修改内容后建议跑一遍校验（仅开发时需要 Node 18+，不是网站运行依赖）：

```bash
node tools/validate-data.js   # 检查 36 篇文章结构、字数、题库引用、SVG 是否存在
node tools/check-pages.js     # 检查 8 个页面的 id、本地资源、SEO 标签与必备文件
```

新增或替换文章封面后，可以重新生成对应的社交分享图（需要本机安装 Chrome）：

```bash
node tools/build-og.js        # 只补缺失的 PNG
node tools/build-og.js --force  # 全部重新生成
```

## 本地构建

**不需要构建。** 仓库里的文件就是最终产物，GitHub Actions 直接上传整个目录。若需手动预览部署结果，用上面的静态服务器即可。

## GitHub Pages 部署

### 自动部署（推荐，已配置）

仓库已包含 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，推送 `main` 分支即自动发布：

1. 打开仓库 **Settings → Pages**；
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**；
3. 把代码推送到 `main` 分支，等待 **Actions** 页签中的 `Deploy Wonderpedia to GitHub Pages` 工作流变绿；
4. 访问 <https://zideer.github.io/wonderpedia/>。

工作流使用官方推荐动作：`actions/checkout@v4` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3` → `actions/deploy-pages@v4`，并声明了 `pages: write`、`id-token: write` 权限与 `pages` 并发组。

### 手动部署（备选）

如果暂时不想用 Actions：**Settings → Pages → Source** 选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)` 即可。
项目已包含 `.nojekyll`，下划线开头的文件不会被 Jekyll 过滤。

### 子路径处理说明

站点部署在 `https://zideer.github.io/wonderpedia/` 子路径下，为此做了以下处理：

- 页面之间的跳转、CSS/JS/SVG 引用**全部使用相对路径**，不含任何根路径 `/` 绝对引用；
- 文章与分类通过查询参数传递，**不存在需要服务端回退的 SPA 路由**，刷新任一文章页都不会 404；
- `404.html` 被访问时会根据 URL 中的 `/wonderpedia/` 自动补齐资源基址，因此在任意层级路径出错时页面样式依然完整；
- `sitemap.xml`、`robots.txt` 与 OG 分享图使用线上绝对地址。

## 从本地代码到上线

```bash
# 1. 进入项目目录
cd wonderpedia

# 2. 初始化仓库（本仓库已完成，仅第一次需要）
git init
git branch -M main
git remote add origin https://github.com/zideer/wonderpedia.git

# 3. 提交
git add .
git commit -m "feat: Wonderpedia 奇妙知识百科 v1.0"

# 4. 推送（触发 Actions 自动部署）
git push -u origin main
```

推送后按上文「自动部署」开启 Pages，几分钟后即可访问 <https://zideer.github.io/wonderpedia/>。

## 内容与图片说明

- **全部视觉资源为原创**：81 个 SVG（含 Hero、分类图标、36 张封面、36 张知识图解）均为手写绘制；37 张 OG PNG 由封面 SVG 本地栅格化生成；品牌图标与横幅由项目方提供并在本地适配。
- **没有远程图片**：站内所有图片都在 `assets/` 内，断网也能完整浏览。
- **授权**：代码与插画随项目开源；文字内容原创撰写，事实参考公开科学共识，对仍有争议的问题在正文中明确标注。详见 [ASSET_SOURCES.md](ASSET_SOURCES.md)。
- **新增文章**：在 `data/articles-<分类>.js` 中追加对象（结构照抄现有文章），在 `assets/svg/` 添加同名封面与 `plate-` 图解，然后运行 `node tools/validate-data.js` 校验即可，无需改动页面代码。

## 浏览器支持

Chrome / Edge / Firefox / Safari 最近两个大版本，以及 iOS Safari、Android Chrome。使用 CSS Grid、自定义属性与 `clamp()`，不支持 IE。

## 后续开发计划

- 文章扩充到 60 篇以上，补齐每个分类的进阶阅读路径；
- 按年级的个性化推荐与本地阅读记录（localStorage）；
- 文章朗读（Web Speech API）与打印友好的排版样式；
- 小实验增加步骤示意图，并提供可下载的实验卡；
- 引入 PWA 离线缓存，支持课堂弱网环境；
- 持续补充无障碍细节（目录快捷键、屏幕阅读器回归测试）。

## 许可

本项目代码与原创插画可自由用于学习、教学与非商业展示，保留出处链接即可。转载文章内容请注明来自 Wonderpedia 奇妙知识百科。