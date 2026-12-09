/*!
 * Wonderpedia · 全站核心脚本
 * 负责：工具函数、导航、全站搜索浮层、返回顶部、每日轮换
 * 依赖：data/*.js 先行加载，写入 window.WP_DATA
 */
(function () {
  'use strict';

  var WP = (window.WP = window.WP || {});
  var DATA = window.WP_DATA || {};

  /* ---------------- 基础工具 ---------------- */

  WP.qs = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  WP.qsa = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  WP.escapeHTML = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ESCAPE_MAP[ch];
    });
  };

  WP.stripHTML = function (html) {
    var box = document.createElement('div');
    box.innerHTML = String(html || '');
    return box.textContent || '';
  };

  WP.debounce = function (fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait);
    };
  };

  WP.param = function (name) {
    var search = window.location.search.replace(/^\?/, '');
    if (!search) return '';
    var pairs = search.split('&');
    for (var i = 0; i < pairs.length; i++) {
      var kv = pairs[i].split('=');
      if (decodeURIComponent(kv[0]) === name) {
        return decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
      }
    }
    return '';
  };

  WP.articleURL = function (id) {
    return 'article.html?id=' + encodeURIComponent(id);
  };

  WP.categoryURL = function (id) {
    return 'category.html?c=' + encodeURIComponent(id);
  };

  WP.articleById = function (id) {
    var list = DATA.articles || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  };

  WP.categoryById = function (id) {
    return (DATA.categoryMap || {})[id] || null;
  };

  /* ---------------- 每日轮换 ---------------- */

  /** 以本地日期换算的天数，用于“每天换一篇”的确定性轮换 */
  WP.dayNumber = function () {
    var now = new Date();
    var utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor(utc / 86400000);
  };

  WP.rotate = function (list, offset) {
    var arr = (list || []).slice();
    if (!arr.length) return arr;
    var start = ((offset % arr.length) + arr.length) % arr.length;
    return arr.slice(start).concat(arr.slice(0, start));
  };

  WP.formatDate = function (date) {
    var weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return (
      date.getFullYear() +
      ' 年 ' +
      (date.getMonth() + 1) +
      ' 月 ' +
      date.getDate() +
      ' 日 · ' +
      weeks[date.getDay()]
    );
  };

  /* ---------------- 搜索 ---------------- */

  var searchIndex = null;

  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = (DATA.articles || []).map(function (article) {
      var body = (article.sections || [])
        .map(function (section) {
          return section.title + ' ' + WP.stripHTML(section.html);
        })
        .join(' ');
      var cat = WP.categoryById(article.category);
      return {
        article: article,
        title: article.title,
        subtitle: article.subtitle,
        summary: article.summary,
        tags: (article.tags || []).join(' '),
        body: body,
        categoryName: cat ? cat.name : ''
      };
    });
    return searchIndex;
  }

  /**
   * 全站搜索：标题权重最高，其次标签、摘要、正文
   * @returns {Array<{article: Object, score: number}>}
   */
  WP.search = function (keyword) {
    var q = String(keyword || '').trim().toLowerCase();
    if (!q) return [];
    var results = [];
    buildSearchIndex().forEach(function (item) {
      var score = 0;
      var title = item.title.toLowerCase();
      var tags = item.tags.toLowerCase();
      var summary = (item.summary + ' ' + item.subtitle).toLowerCase();
      var body = item.body.toLowerCase();

      if (title.indexOf(q) !== -1) score += title === q ? 24 : 12;
      if (tags.indexOf(q) !== -1) score += 7;
      if (summary.indexOf(q) !== -1) score += 4;
      if (body.indexOf(q) !== -1) score += 2;
      if (item.categoryName.toLowerCase().indexOf(q) !== -1) score += 3;

      if (score > 0) results.push({ article: item.article, score: score });
    });
    results.sort(function (a, b) {
      return b.score - a.score || a.article.readMinutes - b.article.readMinutes;
    });
    return results;
  };

  /** 在已转义的文本中高亮关键词（避免破坏 HTML 结构） */
  WP.highlight = function (text, keyword) {
    var safe = WP.escapeHTML(text);
    var q = String(keyword || '').trim();
    if (!q) return safe;
    var safeQ = WP.escapeHTML(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp('(' + safeQ + ')', 'gi'), '<mark>$1</mark>');
    } catch (err) {
      return safe;
    }
  };

  /* ---------------- 文章卡片 ---------------- */

  WP.entryHTML = function (article) {
    var cat = WP.categoryById(article.category);
    var href = WP.articleURL(article.id);
    return (
      '<article class="entry" data-cat="' + WP.escapeHTML(article.category) + '">' +
      '<a class="entry__media" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      '<img src="assets/svg/' + WP.escapeHTML(article.cover) + '.svg" alt="" loading="lazy" width="800" height="600">' +
      '</a>' +
      '<div class="entry__body">' +
      '<span class="chip">' + WP.escapeHTML(cat ? cat.name : '百科') + '</span>' +
      '<h3 class="entry__title"><a href="' + href + '">' + WP.escapeHTML(article.title) + '</a></h3>' +
      '<p class="entry__summary">' + WP.escapeHTML(article.summary) + '</p>' +
      '<p class="entry__meta"><span>' + WP.escapeHTML(article.grade) + '</span>' +
      '<span class="dot">' + article.readMinutes + ' 分钟</span>' +
      '<span class="dot">' + WP.escapeHTML(article.difficulty) + '</span></p>' +
      '</div>' +
      '</article>'
    );
  };

  /* ---------------- 顶栏与移动菜单 ---------------- */

  function initHeader() {
    var header = WP.qs('.site-header');
    var toggle = WP.qs('[data-nav-toggle]');
    var nav = WP.qs('#site-nav');

    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (!toggle || !nav) return;

    var closeNav = function () {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '打开菜单');
    };

    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) {
        closeNav();
      } else {
        nav.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', '关闭菜单');
      }
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ---------------- 全站搜索浮层 ---------------- */

  var overlay = null;
  var lastFocused = null;

  function buildOverlay() {
    var wrap = document.createElement('div');
    wrap.className = 'search-overlay';
    wrap.setAttribute('data-search-overlay', '');
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">' +
      '<div class="search-panel__bar">' +
      '<h2 id="search-title" class="visually-hidden">搜索百科</h2>' +
      '<input type="search" data-search-input autocomplete="off" placeholder="搜标题、正文或标签，例如“火山”" aria-label="输入搜索关键词">' +
      '<button class="search-panel__close" type="button" data-search-close aria-label="关闭搜索">✕</button>' +
      '</div>' +
      '<div class="search-panel__body" data-search-results>' +
      '<p class="search-hint">可以搜索文章标题、正文关键词和标签。按 Esc 关闭，按回车查看全部结果。</p>' +
      '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    return wrap;
  }

  function renderSearchResults(keyword) {
    var box = overlay.querySelector('[data-search-results]');
    var q = String(keyword || '').trim();
    if (!q) {
      box.innerHTML =
        '<p class="search-hint">可以搜索文章标题、正文关键词和标签。按 Esc 关闭，按回车查看全部结果。</p>';
      return;
    }
    var results = WP.search(q).slice(0, 8);
    if (!results.length) {
      box.innerHTML =
        '<p class="search-empty">没有找到和“' +
        WP.escapeHTML(q) +
        '”相关的内容。换一个词试试，比如“月亮”“火山”“蜂蜜”。</p>' +
        '<p class="search-hint"><a href="encyclopedia.html">浏览全部百科 →</a></p>';
      return;
    }
    var html = '<div class="search-list">';
    results.forEach(function (item) {
      var a = item.article;
      var cat = WP.categoryById(a.category);
      html +=
        '<a href="' + WP.articleURL(a.id) + '">' +
        '<div class="search-list__title">' + WP.highlight(a.title, q) + '</div>' +
        '<div class="search-list__meta">' +
        WP.escapeHTML(cat ? cat.name : '') +
        ' · ' + a.readMinutes + ' 分钟 · ' + WP.escapeHTML(a.grade) +
        '</div></a>';
    });
    html += '</div>';
    box.innerHTML = html;
  }

  function openSearch() {
    if (!overlay) return;
    lastFocused = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('is-locked');
    var input = overlay.querySelector('[data-search-input]');
    input.value = '';
    renderSearchResults('');
    window.setTimeout(function () {
      input.focus();
    }, 20);
  }

  function closeSearch() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function initSearch() {
    overlay = buildOverlay();

    WP.qsa('[data-search-open]').forEach(function (btn) {
      btn.addEventListener('click', openSearch);
    });

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeSearch();
      if (event.target.closest('[data-search-close]')) closeSearch();
    });

    var input = overlay.querySelector('[data-search-input]');
    input.addEventListener(
      'input',
      WP.debounce(function () {
        renderSearchResults(input.value);
      }, 120)
    );

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        var q = input.value.trim();
        window.location.href = q ? 'encyclopedia.html?q=' + encodeURIComponent(q) : 'encyclopedia.html';
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeSearch();
      /* 快捷键：/ 或 Ctrl/Cmd + K 打开搜索 */
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (!typing && (event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
        event.preventDefault();
        openSearch();
      }
    });
  }

  /* ---------------- 返回顶部 ---------------- */

  function initToTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', '返回页面顶部');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(btn);

    var update = function () {
      btn.classList.toggle('is-visible', window.scrollY > 520);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- 启动 ---------------- */

  function boot() {
    initHeader();
    initSearch();
    initToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();