/*!
 * Wonderpedia · 文章详情页
 * 渲染正文、目录、图解、冷知识、实验、文内问答、延伸阅读与上下篇。
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var articles = DATA.articles || [];
  var qs = WP.qs;
  var qsa = WP.qsa;
  var esc = WP.escapeHTML;

  var article = null;
  var cat = null;

  /* ---------- 顶部信息 ---------- */
  function renderHead() {
    var catLink = qs('#article-cat');
    if (catLink) {
      catLink.textContent = cat.name;
      catLink.href = WP.categoryURL(cat.id);
      catLink.setAttribute('data-cat', cat.id);
    }
    qs('#article-title').textContent = article.title;
    qs('#article-subtitle').textContent = article.subtitle;

    var meta = qs('#article-meta');
    meta.innerHTML =
      '<span>' + esc(article.grade) + '</span><span class="dot">·</span>' +
      '<span>约 ' + article.readMinutes + ' 分钟</span><span class="dot">·</span>' +
      '<span>' + esc(article.difficulty) + '</span><span class="dot">·</span>' +
      '<span>' + esc(cat.name) + '</span>';

    var tags = qs('#article-tags');
    tags.innerHTML = (article.tags || [])
      .map(function (tag) {
        return '<li><span class="tag">#' + esc(tag) + '</span></li>';
      })
      .join('');

    var cover = qs('#article-cover');
    cover.src = 'assets/svg/' + article.cover + '.svg';
    cover.alt = article.title + '：文章主视觉插画';
    cover.width = 800;
    cover.height = 600;

    var crumb = qs('#article-crumb');
    if (crumb) {
      crumb.innerHTML =
        '<li><a href="index.html">首页</a></li>' +
        '<li><a href="' + WP.categoryURL(cat.id) + '">' + esc(cat.name) + '</a></li>' +
        '<li aria-current="page">' + esc(article.title) + '</li>';
    }

    document.title = article.title + ' | ' + cat.name + ' | Wonderpedia 奇妙知识百科';
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', article.summary);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', article.title + ' | Wonderpedia');
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', article.summary);
    var ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) {
      try {
        ogImage.setAttribute('content', new URL('assets/images/og/' + article.cover + '.png', location.href).href);
        var ogW = document.querySelector('meta[property="og:image:width"]');
        if (ogW) ogW.setAttribute('content', '800');
        var ogH = document.querySelector('meta[property="og:image:height"]');
        if (ogH) ogH.setAttribute('content', '600');
      } catch (err) {
        /* 忽略 file:// 下的 URL 解析错误 */
      }
    }
  }

  /* ---------- 正文 ---------- */
  function figureHTML(figure) {
    if (!figure) return '';
    return (
      '<figure class="article-figure">' +
      '<img src="assets/svg/' + esc(figure.src) + '.svg" alt="' + esc(figure.alt) +
      '" loading="lazy" width="800" height="440">' +
      '<figcaption>' + esc(figure.caption) + '</figcaption>' +
      '</figure>'
    );
  }

  function sectionHTML(section) {
    return (
      '<section id="' + esc(section.id) + '">' +
      '<h2>' + esc(section.title) + '</h2>' +
      section.html +
      '</section>'
    );
  }

  function takeawaysHTML() {
    if (!article.takeaways || !article.takeaways.length) return '';
    return (
      '<div class="takeaways"><h2>这一篇，记住这几件事</h2><ol>' +
      article.takeaways
        .map(function (item) {
          return '<li>' + esc(item) + '</li>';
        })
        .join('') +
      '</ol></div>'
    );
  }

  function factsHTML() {
    if (!article.facts || !article.facts.length) return '';
    return (
      '<div class="section-label">趣味冷知识</div><ul class="fact-list">' +
      article.facts
        .map(function (item) {
          return '<li>' + esc(item) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function experimentHTML() {
    var exp = article.experiment;
    if (!exp) return '';
    return (
      '<div class="section-label" id="experiment">动手做一做</div>' +
      '<div class="experiment">' +
      '<div class="experiment__head"><h3>' + esc(exp.title) + '</h3>' +
      '<div class="experiment__meta"><span>' + esc(exp.level) + '</span><span>约 ' +
      esc(exp.time) + '</span></div></div>' +
      '<ul class="experiment__materials">' +
      (exp.materials || [])
        .map(function (item) {
          return '<li>' + esc(item) + '</li>';
        })
        .join('') +
      '</ul><ol>' +
      (exp.steps || [])
        .map(function (step) {
          return '<li>' + esc(step) + '</li>';
        })
        .join('') +
      '</ol>' +
      (exp.safety ? '<p class="experiment__safety"><strong>安全提醒：</strong>' + esc(exp.safety) + '</p>' : '') +
      '</div>'
    );
  }

  function quizHTML() {
    var quiz = article.quiz || [];
    if (!quiz.length) return '';
    var html =
      '<div class="inline-quiz" id="article-quiz">' +
      '<div class="inline-quiz__head"><h2>知识小测：你读懂了吗？</h2>' +
      '<span class="inline-quiz__score" data-quiz-score aria-live="polite">0 / ' + quiz.length + '</span></div>';

    quiz.forEach(function (item, index) {
      html +=
        '<div class="iq-item" data-index="' + index + '">' +
        '<p class="iq-item__q">' + (index + 1) + '. ' + esc(item.q) + '</p>' +
        '<div class="iq-options" role="group" aria-label="第 ' + (index + 1) + ' 题选项">' +
        item.options
          .map(function (option, key) {
            return (
              '<button class="iq-option" type="button" data-key="' + key + '">' +
              '<span class="letter">' + 'ABCD'.charAt(key) + '</span>' +
              '<span>' + esc(option) + '</span></button>'
            );
          })
          .join('') +
        '</div>' +
        '<p class="iq-feedback" hidden></p>' +
        '</div>';
    });

    return html + '</div>';
  }

  function bindQuiz() {
    var box = qs('#article-quiz');
    if (!box) return;
    var quiz = article.quiz || [];
    var scoreEl = box.querySelector('[data-quiz-score]');
    var answered = 0;
    var correct = 0;

    box.addEventListener('click', function (event) {
      var btn = event.target.closest('.iq-option');
      if (!btn || btn.disabled) return;
      var item = btn.closest('.iq-item');
      var index = Number(item.dataset.index);
      var key = Number(btn.dataset.key);
      var data = quiz[index];

      qsa('.iq-option', item).forEach(function (option, i) {
        option.disabled = true;
        if (i === data.a) option.classList.add('is-right');
      });
      if (key !== data.a) btn.classList.add('is-wrong');

      answered += 1;
      if (key === data.a) correct += 1;
      scoreEl.textContent = correct + ' / ' + quiz.length;

      var feedback = item.querySelector('.iq-feedback');
      feedback.innerHTML =
        (key === data.a ? '<strong>答对了！</strong>' : '<strong>正确答案是 ' + 'ABCD'.charAt(data.a) + '。</strong>') +
        ' ' + esc(data.why);
      feedback.hidden = false;

      if (answered === quiz.length) {
        scoreEl.textContent = correct + ' / ' + quiz.length + (correct === quiz.length ? ' 全对！' : '');
      }
    });
  }

  function relatedHTML() {
    var list = (article.related || [])
      .map(WP.articleById)
      .filter(Boolean);
    if (!list.length) return '';
    return (
      '<div class="related"><div class="section-label">延伸阅读</div><div class="related__grid">' +
      list
        .map(function (item) {
          var c = WP.categoryById(item.category);
          return (
            '<a class="related__card" href="' + WP.articleURL(item.id) + '">' +
            '<span class="chip" data-cat="' + esc(item.category) + '">' + esc(c ? c.name : '') + '</span>' +
            '<h3>' + esc(item.title) + '</h3>' +
            '<span>' + item.readMinutes + ' 分钟 · ' + esc(item.grade) + '</span></a>'
          );
        })
        .join('') +
      '</div></div>'
    );
  }

  function prevNextHTML() {
    var index = articles.indexOf(article);
    var prev = index > 0 ? articles[index - 1] : null;
    var next = index > -1 && index < articles.length - 1 ? articles[index + 1] : null;
    if (!prev && !next) return '';
    var html = '<nav class="prev-next" aria-label="上一篇与下一篇">';
    html += prev
      ? '<a href="' + WP.articleURL(prev.id) + '"><span>← 上一篇</span><strong>' +
        esc(prev.title) + '</strong></a>'
      : '<span></span>';
    html += next
      ? '<a class="next" href="' + WP.articleURL(next.id) + '"><span>下一篇 →</span><strong>' +
        esc(next.title) + '</strong></a>'
      : '<span></span>';
    return html + '</nav>';
  }

  function renderBody() {
    var html = '';
    var figure = article.figure;
    var figurePlaced = false;

    (article.sections || []).forEach(function (section) {
      html += sectionHTML(section);
      if (!figurePlaced && figure && article.figureAfter === section.id) {
        html += figureHTML(figure);
        figurePlaced = true;
      }
    });
    if (figure && !figurePlaced) html += figureHTML(figure);

    html += takeawaysHTML();
    html += factsHTML();
    html += experimentHTML();
    html += quizHTML();
    html += relatedHTML();
    html += prevNextHTML();

    qs('#article-body').innerHTML = html;
    bindQuiz();
  }

  /* ---------- 目录与滚动 ---------- */
  function renderTOC() {
    var list = qs('#toc-list');
    var toc = qs('#toc');
    if (!list) return;
    list.innerHTML = (article.sections || [])
      .map(function (section) {
        return '<li><a href="#' + esc(section.id) + '">' + esc(section.title) + '</a></li>';
      })
      .join('');

    if (toc && window.innerWidth < 1080) toc.removeAttribute('open');
  }

  function initScrollEffects() {
    var progress = qs('[data-progress] span');
    var links = qsa('#toc-list a');
    var sections = (article.sections || [])
      .map(function (section) {
        return document.getElementById(section.id);
      })
      .filter(Boolean);

    var ticking = false;

    function update() {
      ticking = false;
      var articleEl = qs('.article');
      if (articleEl && progress) {
        var top = articleEl.offsetTop;
        var height = articleEl.offsetHeight - window.innerHeight * 0.6;
        var ratio = (window.scrollY - top + 120) / Math.max(height, 1);
        progress.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
      }

      var current = sections[0];
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= 140) current = section;
      });
      if (current) {
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + current.id);
        });
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- 结构化数据 ---------- */
  function injectJSONLD() {
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    var image = 'assets/svg/' + article.cover + '.svg';
    try {
      image = new URL(image, location.href).href;
    } catch (err) {
      /* 保持相对路径 */
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.summary,
      image: image,
      articleSection: cat.name,
      inLanguage: 'zh-CN',
      isAccessibleForFree: true,
      author: { '@type': 'Organization', name: 'Wonderpedia 奇妙知识百科' },
      publisher: { '@type': 'Organization', name: 'Wonderpedia 奇妙知识百科' }
    });
    document.head.appendChild(script);
  }

  /* ---------- 找不到文章 ---------- */
  function renderMissing() {
    var main = qs('#article-main');
    if (main) {
      main.innerHTML =
        '<div class="error-page container">' +
        '<div><p class="error-page__code">4<span>0</span>4</p>' +
        '<h1>这篇百科暂时找不到了</h1>' +
        '<p>链接里的文章编号可能写错了。回到全部百科，从分类里重新找一篇吧。</p>' +
        '<div class="error-links"><a class="btn btn--primary" href="encyclopedia.html">浏览全部百科</a>' +
        '<a class="btn btn--ghost" href="index.html">回到首页</a></div></div></div>';
    }
    document.title = '文章未找到 | Wonderpedia 奇妙知识百科';
  }

  function boot() {
    var id = WP.param('id');
    article = id ? WP.articleById(id) : null;
    if (!article) {
      renderMissing();
      return;
    }
    cat = WP.categoryById(article.category) || { name: '百科', id: 'space' };

    renderHead();
    renderBody();
    renderTOC();
    initScrollEffects();
    injectJSONLD();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();