/*!
 * Wonderpedia · 首页脚本
 * 首页各模块由数据驱动，每天自动轮换内容，避免“长期不更新”。
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var articles = DATA.articles || [];
  var categories = DATA.categories || [];
  var whyFacts = DATA.whyFacts || [];
  var trivia = DATA.trivia || [];
  var quizBank = DATA.quizBank || [];
  var day = WP.dayNumber();
  var qs = WP.qs;
  var esc = WP.escapeHTML;

  function pick(list, count, offset) {
    return WP.rotate(list, offset).slice(0, count);
  }

  function chip(article) {
    var cat = WP.categoryById(article.category);
    return (
      '<span class="chip" data-cat="' + esc(article.category) + '">' +
      esc(cat ? cat.name : '百科') +
      '</span>'
    );
  }

  /* ---------- 今日探索 ---------- */
  function renderPicks() {
    var box = qs('#home-picks');
    if (!box || !articles.length) return;
    var picks = pick(articles, 3, day);
    var lead = picks[0];
    var html =
      '<a class="pick-lead" href="' + WP.articleURL(lead.id) + '">' +
      '<div class="pick-lead__media"><img src="assets/svg/' + esc(lead.cover) +
      '.svg" alt="" width="800" height="600"></div>' +
      '<div class="pick-lead__body">' + chip(lead) +
      '<h3 class="pick-lead__title">' + esc(lead.title) + '</h3>' +
      '<p class="pick-lead__summary">' + esc(lead.summary) + '</p>' +
      '<p class="pick-lead__meta"><span>' + esc(lead.grade) + '</span><span>' +
      lead.readMinutes + ' 分钟阅读</span><span>' + esc(lead.difficulty) + '</span></p>' +
      '</div></a>' +
      '<div class="pick-stack">';

    picks.slice(1).forEach(function (article) {
      html +=
        '<a class="pick-mini" href="' + WP.articleURL(article.id) + '">' +
        '<div class="pick-mini__media"><img src="assets/svg/' + esc(article.cover) +
        '.svg" alt="" width="800" height="600" loading="lazy"></div>' +
        '<div class="pick-mini__body">' + chip(article) +
        '<h3 class="pick-mini__title">' + esc(article.title) + '</h3>' +
        '<p class="pick-mini__meta">' + esc(article.grade) + ' · ' +
        article.readMinutes + ' 分钟</p></div></a>';
    });

    box.innerHTML = html + '</div>';
  }

  /* ---------- 八大分类 ---------- */
  function renderCategories() {
    var box = qs('#home-cats');
    if (!box) return;
    box.innerHTML = categories
      .map(function (cat) {
        var count = articles.filter(function (a) {
          return a.category === cat.id;
        }).length;
        return (
          '<a class="cat-tile" href="' + WP.categoryURL(cat.id) + '" data-cat="' + esc(cat.id) + '">' +
          '<span class="cat-tile__icon"><img src="assets/svg/' + esc(cat.icon) +
          '.svg" alt="" width="64" height="64" loading="lazy"></span>' +
          '<h3>' + esc(cat.name) + '</h3>' +
          '<p>' + esc(cat.tagline) + '</p>' +
          '<span class="cat-tile__foot"><span>进入分类</span>' +
          '<span class="cat-tile__count">' + count + ' 篇</span></span></a>'
        );
      })
      .join('');
  }

  /* ---------- 每日一个为什么 ---------- */
  function renderWhy() {
    var qEl = qs('#home-why-q');
    var aEl = qs('#home-why-a');
    var metaEl = qs('#home-why-meta');
    var linkEl = qs('#home-why-link');
    if (!qEl || !whyFacts.length) return;

    var fact = whyFacts[day % whyFacts.length];
    var article = WP.articleById(fact.article);
    qEl.textContent = fact.q;
    aEl.textContent = fact.a;
    if (metaEl) {
      metaEl.textContent = article
        ? '今日问题 · 适合 ' + article.grade + ' · 约 ' + article.readMinutes + ' 分钟'
        : '今日问题 · 每天更新';
    }
    if (linkEl) {
      if (article) {
        linkEl.href = WP.articleURL(article.id);
        linkEl.textContent = '读《' + article.title + '》→';
      } else {
        linkEl.hidden = true;
      }
    }
  }

  /* ---------- 精选百科 ---------- */
  function renderFeatured() {
    var box = qs('#home-featured');
    if (!box || articles.length < 5) return;
    var list = pick(articles, 5, day * 3 + 2);
    var lead = list[0];
    var html =
      '<a class="featured__lead" href="' + WP.articleURL(lead.id) + '">' +
      '<img src="assets/svg/' + esc(lead.cover) + '.svg" alt="" width="800" height="600" loading="lazy">' +
      '<div class="featured__lead-body">' + chip(lead) +
      '<h3>' + esc(lead.title) + '</h3>' +
      '<p>' + esc(lead.subtitle) + '</p>' +
      '<p class="entry__meta"><span>' + esc(lead.grade) + '</span>' +
      '<span class="dot">' + lead.readMinutes + ' 分钟</span></p>' +
      '</div></a><div class="featured__list">';

    list.slice(1).forEach(function (article, index) {
      html +=
        '<a class="featured__item" href="' + WP.articleURL(article.id) + '">' +
        '<span class="featured__no">0' + (index + 1) + '</span>' +
        '<div><h3>' + esc(article.title) + '</h3>' +
        '<p>' + esc(article.summary) + '</p></div>' +
        '<span class="featured__arrow" aria-hidden="true">→</span></a>';
    });

    box.innerHTML = html + '</div>';
  }

  /* ---------- 趣味冷知识 ---------- */
  var triviaOffset = 0;

  function renderTrivia() {
    var box = qs('#home-trivia');
    if (!box || !trivia.length) return;
    var list = WP.rotate(trivia, day * 2 + triviaOffset).slice(0, 6);
    box.innerHTML = list
      .map(function (item, index) {
        return (
          '<div class="trivia__item">' +
          '<span class="trivia__no">' + String(index + 1).padStart(2, '0') + '</span>' +
          '<p class="trivia__text">' + esc(item.text) +
          '<span class="trivia__tag">#' + esc(item.tag) + '</span></p></div>'
        );
      })
      .join('');
  }

  /* ---------- 科学小实验 ---------- */
  function renderLabs() {
    var box = qs('#home-labs');
    if (!box) return;
    var withExp = articles.filter(function (article) {
      return article.experiment && article.experiment.title;
    });
    if (!withExp.length) return;
    var list = pick(withExp, 3, day * 2);

    box.innerHTML = list
      .map(function (article, index) {
        var exp = article.experiment;
        return (
          '<article class="lab">' +
          '<div class="lab__top"><span class="lab__no">LAB 0' + (index + 1) + '</span>' +
          '<span class="lab__safe">' + esc(exp.level) + '</span></div>' +
          '<h3>' + esc(exp.title) + '</h3>' +
          '<p>' + esc(article.title) + ' 里的动手环节，用身边材料验证一个科学原理。</p>' +
          '<div class="lab__foot"><span>约 ' + esc(exp.time) + '</span>' +
          '<span>' + exp.steps.length + ' 个步骤</span></div>' +
          '<a class="btn btn--ghost btn--sm" href="' + WP.articleURL(article.id) +
          '#experiment">查看实验</a>' +
          '</article>'
        );
      })
      .join('');
  }

  /* ---------- 知识挑战 ---------- */
  function initMiniQuiz() {
    var box = qs('#home-quiz');
    if (!box || !quizBank.length) return;
    var index = day % quizBank.length;

    function render(i) {
      var item = quizBank[i];
      var cat = WP.categoryById(item.category);
      box.innerHTML =
        '<p class="quiz-mini__label">今日挑战 · ' + esc(cat ? cat.name : '综合') + '</p>' +
        '<p class="quiz-mini__q">' + esc(item.q) + '</p>' +
        '<div class="quiz-mini__options" role="group" aria-label="选项">' +
        item.options
          .map(function (option, key) {
            return (
              '<button class="quiz-mini__option" type="button" data-index="' + key + '">' +
              '<span class="letter">' + 'ABCD'.charAt(key) + '</span>' +
              '<span>' + esc(option) + '</span></button>'
            );
          })
          .join('') +
        '</div>' +
        '<p class="quiz-mini__feedback" aria-live="polite"></p>' +
        '<button class="quiz-mini__next" type="button" data-next hidden>换一题 →</button>';
      box.dataset.answer = String(item.a);
      box.dataset.why = item.why;
      box.dataset.article = item.article || '';
    }

    box.addEventListener('click', function (event) {
      var next = event.target.closest('[data-next]');
      if (next) {
        index = (index + 1) % quizBank.length;
        render(index);
        return;
      }
      var option = event.target.closest('.quiz-mini__option');
      if (!option || box.querySelector('.quiz-mini__option:disabled')) return;

      var correct = Number(box.dataset.answer);
      var chosen = Number(option.dataset.index);
      WP.qsa('.quiz-mini__option', box).forEach(function (btn, i) {
        btn.disabled = true;
        if (i === correct) btn.classList.add('is-right');
      });
      if (chosen !== correct) option.classList.add('is-wrong');

      var feedback = box.querySelector('.quiz-mini__feedback');
      var article = WP.articleById(box.dataset.article);
      feedback.innerHTML =
        (chosen === correct ? '<strong>答对了！</strong>' : '<strong>再想想：</strong>') +
        esc(box.dataset.why) +
        (article ? ' <a href="' + WP.articleURL(article.id) + '">读相关百科 →</a>' : '');
      box.querySelector('[data-next]').hidden = false;
    });

    render(index);
  }

  function boot() {
    renderPicks();
    renderCategories();
    renderWhy();
    renderFeatured();
    renderTrivia();
    renderLabs();
    initMiniQuiz();

    var refresh = qs('#trivia-refresh');
    if (refresh) {
      refresh.addEventListener('click', function () {
        triviaOffset += 3;
        renderTrivia();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();