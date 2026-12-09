# 资源来源与授权说明

Wonderpedia（奇妙知识百科）全站不使用任何远程图片 URL，所有视觉资源均随项目一起分发。
本文件说明每类资源的来源、生成方式与授权情况。

## 总原则

- **没有任何第三方图片素材**：站内所有插画、图标、知识图解均为本项目原创绘制（手写 SVG 代码），不存在从图库下载或直接复制的图片。
- **没有远程图片引用**：所有 `<img>` 的 `src` 都指向 `assets/` 内的本地文件，断网或离线打开也能完整显示。
- **字体**：使用系统字体栈（苹方 / 微软雅黑 / 思源黑体回退等），不打包、不分发任何字体文件，避免字体授权问题。
- **第三方库**：0 个。项目为纯 HTML + CSS + 原生 JavaScript，无 npm 运行依赖。

## 原创 SVG（`assets/svg/`，共 81 个文件）

| 类别 | 文件 | 数量 | 说明 |
| --- | --- | --- | --- |
| 首页主视觉 | `hero-wonderpedia.svg` | 1 | 首页 Hero 插画：望远镜、火箭、地球、山峦与书本 |
| 分类图标 | `icon-science.svg`、`icon-nature.svg`、`icon-geography.svg`、`icon-history.svg`、`icon-technology.svg`、`icon-art.svg`、`icon-life.svg`、`icon-fun.svg` | 8 | 八大知识分类各一枚，线条风格统一、配色随分类 |
| 文章封面 | 36 个与文章 id 同名的 SVG（如 `solar-system.svg`） | 36 | 每篇文章独享的主视觉，800×600 |
| 知识图解 | 36 个 `plate-*.svg` | 36 | 科学原理示意图（轨道、剖面、循环、流程），800×440，配色与正文一致 |

文章封面与文章的对应关系：

| 封面文件 | 文章标题 | 分类 |
| --- | --- | --- |
| `solar-system.svg` | 太阳系大家庭：从太阳到海王星 | 宇宙与科学 |
| `moon-phases.svg` | 月亮为什么会“变脸” | 宇宙与科学 |
| `rainbow-prism.svg` | 彩虹是太阳的调色盘 | 宇宙与科学 |
| `ai-thinking.svg` | 人工智能真的会“思考”吗 | 宇宙与科学 |
| `black-hole.svg` | 黑洞不是洞：宇宙里最会“藏东西”的天体 | 宇宙与科学 |
| `butterfly-life-cycle.svg` | 蝴蝶的一生：从啃叶子到飞起来 | 自然与生命 |
| `human-heart.svg` | 心脏为什么一刻不停 | 自然与生命 |
| `food-chain.svg` | 草原上的食物链：谁养活谁 | 自然与生命 |
| `deep-sea-glow.svg` | 深海里的“灯笼” | 自然与生命 |
| `dinosaur.svg` | 恐龙去哪儿了 | 自然与生命 |
| `ants.svg` | 蚂蚁为什么排队走路 | 自然与生命 |
| `earth-layers.svg` | 地球里面藏着什么 | 地球与地理 |
| `volcano.svg` | 火山为什么会喷发 | 地球与地理 |
| `water-cycle.svg` | 一滴水的旅行 | 地球与地理 |
| `typhoon.svg` | 台风是怎样诞生的 | 地球与地理 |
| `fossil.svg` | 化石是时间的“压缩包” | 地球与地理 |
| `great-wall.svg` | 长城是怎样“长”出来的 | 历史与文明 |
| `silk-road.svg` | 丝绸之路：驼铃响了两千年 | 历史与文明 |
| `pyramids.svg` | 金字塔里的数学秘密 | 历史与文明 |
| `oracle-bone.svg` | 甲骨文：汉字的小时候 | 历史与文明 |
| `compass.svg` | 一根针如何改变航海 | 科技与发明 |
| `rocket.svg` | 火箭为什么要分级 | 科技与发明 |
| `robot-vision.svg` | 机器人怎样“看见”世界 | 科技与发明 |
| `electricity.svg` | 电从哪里来，又去了哪里 | 科技与发明 |
| `sound-music.svg` | 声音是怎样变成音乐的 | 人文与艺术 |
| `color-light.svg` | 颜料和光的颜色，为什么不一样 | 人文与艺术 |
| `mortise-tenon.svg` | 不用钉子也能盖房子 | 人文与艺术 |
| `dunhuang.svg` | 敦煌壁画为什么能“活”一千年 | 人文与艺术 |
| `breakfast-fuel.svg` | 早餐是身体的“第一桶油” | 生活与社会 |
| `sleep-brain.svg` | 睡着以后，大脑在忙什么 | 生活与社会 |
| `hand-microbes.svg` | 手上住着多少“小客人” | 生活与社会 |
| `food-spoil.svg` | 食物为什么会“坏” | 生活与社会 |
| `illusions.svg` | 眼睛为什么会骗你 | 趣味知识 |
| `honey.svg` | 蜂蜜为什么几千年不坏 | 趣味知识 |
| `world-records.svg` | 世界之最：极限在哪里 | 趣味知识 |
| `snowflake.svg` | 雪花为什么没有两片完全一样 | 趣味知识 |

封面与图解的授权：随本项目一同发布，可自由用于学习、教学与非商业展示，保留出处链接即可。

## 品牌形象（`assets/images/brand/`，共 5 个 PNG）

| 文件 | 尺寸 | 用途 |
| --- | --- | --- |
| `zideer-icon.png` | 512×512 | 站点头部与页脚的品牌图标（Zideer 知鹿） |
| `favicon.png` | 64×64 | 浏览器标签页图标 |
| `apple-touch-icon.png` | 180×180 | iOS 添加到主屏幕图标 |
| `zideer-mark-light.png` | 210×220 | 关于页品牌卡片的浅色小鹿线稿 |
| `zideer-lockup.png` | 1200×800 | 关于页品牌横幅（小鹿 + Zideer 知鹿字样） |

- 品牌形象图由项目方提供，均为本地文件；图标由品牌图裁切并加圆角遮罩，浅色线稿由图形转换生成，未引用任何第三方素材。

## 社交分享图（`assets/images/og/`，共 37 个 PNG）

- `site-cover.png`（1200×630）：站点默认 Open Graph 分享图，由首页视觉元素组合而成。
- 36 个与文章 id 同名的 PNG（800×600）：由对应的原创 SVG 封面在本地用无头浏览器栅格化生成，作为文章页的 `og:image`。
- 生成方式：`tools/build-og.js` 调用本地 Chrome headless 截图，不涉及任何第三方图像素材。

## 网页截图（`docs/screenshots/`）

- 全部截图由项目本地运行（`python -m http.server`）后用无头 Chrome 实际截取，未做合成或伪造。
- 桌面图为 1440px 视口渲染；手机图为 390px 固定视口渲染（通过本地固定宽度的 iframe 承载，以规避桌面 Chrome 最小窗口宽度限制）。
- 截图仅用于 README 展示，不是网站运行所需的资源。

## 文字内容

- 36 篇百科文章、问答题目、每日问题与冷知识均为本项目原创撰写。
- 撰写时参考了公开的科学共识（如太阳系结构、板块构造、水循环、人体生理等基础常识），未复制任何受版权保护的原文。
- 涉及仍在研究中的问题（如恐龙灭绝的细节、人工智能是否“理解”语言），正文中已用“科学家目前认为 / 还有争议”等措辞标注不确定性。
- 历史类内容（长城、丝绸之路、金字塔）以通行史学观点为准，避免采用猎奇或未经证实的说法。

## 联系方式

如发现资源授权或内容事实问题，欢迎在 [GitHub Issues](https://github.com/zideer/wonderpedia/issues) 提出。