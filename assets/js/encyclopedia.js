/*!
 * Wonderpedia · 全部百科页
 * 组合筛选：分类 chips + 关键词（标题 / 正文 / 标签）
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var articles = DATA.articles || [];
  var categories = DATA.categories || [];
  var qs = WP.qs;
  var esc = WP.escapeHTML;

  var state = {
    category: WP.param('c') || 'all',
    query: WP.param('q') || ''
  };

  var grid, statusEl, emptyEl, chipsBox, input;

  function categoryName(id) {
    var cat = WP.categoryById(id);
    return cat ? cat.name : '';
  }

  function counts() {
    var map = { all: articles.length };
    categories.forEach(function (cat) {
      map[cat.id] = 0;
    });
    articles.forEach(function (article) {
      if (map[article.category] != null) map[article.category] += 1;
    });
    return map;
  }

  function renderChips() {
    var map = counts();
    var html =
      '<button class="filter-chip' + (state.category === 'all' ? ' is-active' : '') +
      '" type="button" data-category="all">全部<span class="n">' + map.all + '</span></button>';
    html += categories
      .map(function (cat) {
        return (
          '<button class="filter-chip' + (state.category === cat.id ? ' is-active' : '') +
          '" type="button" data-category="' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '">' +
          esc(cat.name) + '<span class="n">' + map[cat.id] + '</span></button>'
        );
      })
      .join('');
    chipsBox.innerHTML = html;
  }

  function currentList() {
    var list = articles.slice();
    if (state.category !== 'all') {
      list = list.filter(function (article) {
        return article.category === state.category;
      });
    }
    if (state.query.trim()) {
      list = WP.search(state.query)
        .map(function (item) {
          return item.article;
        })
        .filter(function (article) {
          return state.category === 'all' || article.category === state.category;
        });
    }
    return list;
  }

  function render() {
    var list = currentList();
    var q = state.query.trim();

    if (list.length) {
      grid.innerHTML = list.map(WP.entryHTML).join('');
      grid.hidden = false;
      emptyEl.hidden = true;
    } else {
      grid.innerHTML = '';
      grid.hidden = true;
      emptyEl.hidden = false;
      emptyEl.innerHTML =
        '<h2>没有找到相关内容</h2>' +
        '<p>换一个关键词，或者清除筛选后重新浏览。</p>' +
        '<p style="margin-top:16px"><button class="btn btn--ghost btn--sm" type="button" data-reset>清除筛选</button></p>';
    }

    var parts = ['共 ' + articles.length + ' 篇原创百科'];
    if (state.category !== 'all') parts.push('分类：' + categoryName(state.category));
    if (q) parts.push('关键词「' + esc(q) + '」');
    parts.push('当前显示 <strong>' + list.length + '</strong> 篇');
    statusEl.innerHTML = parts.join(' · ');
  }

  function syncURL() {
    var params = [];
    if (state.category !== 'all') params.push('c=' + encodeURIComponent(state.category));
    if (state.query.trim()) params.push('q=' + encodeURIComponent(state.query.trim()));
    var next = 'encyclopedia.html' + (params.length ? '?' + params.join('&') : '');
    try {
      window.history.replaceState(null, '', next);
    } catch (err) {
      /* file:// 下可能被浏览器限制，忽略即可 */
    }
  }

  function apply() {
    renderChips();
    render();
    syncURL();
  }

  function boot() {
    grid = qs('#article-grid');
    statusEl = qs('#filter-status');
    emptyEl = qs('#empty-state');
    chipsBox = qs('#filter-chips');
    input = qs('#list-search');
    if (!grid || !statusEl || !emptyEl || !chipsBox || !input) return;

    if (state.category !== 'all' && !WP.categoryById(state.category)) {
      state.category = 'all';
    }
    input.value = state.query;
    apply();

    chipsBox.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-category]');
      if (!chip) return;
      state.category = chip.dataset.category;
      apply();
    });

    input.addEventListener(
      'input',
      WP.debounce(function () {
        state.query = input.value;
        apply();
      }, 140)
    );

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        state.query = input.value;
        apply();
      }
    });

    emptyEl.addEventListener('click', function (event) {
      if (!event.target.closest('[data-reset]')) return;
      state.category = 'all';
      state.query = '';
      input.value = '';
      apply();
      input.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();