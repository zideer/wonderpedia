/*!
 * Wonderpedia · 分类页
 * category.html?c=space 展示单个分类；不带参数时展示八大分类总览。
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var articles = DATA.articles || [];
  var categories = DATA.categories || [];
  var qs = WP.qs;
  var esc = WP.escapeHTML;

  function setText(selector, text) {
    var el = qs(selector);
    if (el) el.textContent = text;
  }

  function categoryCards(list) {
    return list
      .map(function (cat) {
        var count = articles.filter(function (a) {
          return a.category === cat.id;
        }).length;
        return (
          '<a class="cat-overview__card" href="' + WP.categoryURL(cat.id) +
          '" data-cat="' + esc(cat.id) + '">' +
          '<img src="assets/svg/' + esc(cat.icon) + '.svg" alt="" width="64" height="64" loading="lazy">' +
          '<div><h2>' + esc(cat.name) + '</h2>' +
          '<p>' + esc(cat.description) + '</p>' +
          '<span>' + count + ' 篇文章 · 进入分类 →</span></div></a>'
        );
      })
      .join('');
  }

  function renderOverview() {
    var hero = qs('#cat-hero');
    if (hero) {
      hero.setAttribute('data-cat', 'space');
      hero.style.background = 'linear-gradient(120deg,#eaf4fc,#fdf6e7)';
    }
    var icon = qs('#cat-icon');
    if (icon) icon.src = 'assets/images/brand/zideer-icon.png';
    setText('#cat-en', 'Categories');
    setText('#cat-name', '八大知识分类');
    setText('#cat-tagline', '八个方向，八种好奇心');
    setText(
      '#cat-desc',
      '宇宙、自然、地球、历史、科技、艺术、生活与趣味知识——每个分类都有自己的色彩和图标。选择一个方向，顺着问题一路读下去。'
    );

    var topics = qs('#cat-topics');
    if (topics) {
      topics.innerHTML = categories
        .map(function (cat) {
          return '<li>' + esc(cat.name) + '</li>';
        })
        .join('');
    }

    setText('#cat-count-title', '从任意一个方向开始');
    setText('#cat-count-desc', '每个分类至少 3 篇原创百科，配有知识图解与互动问答。');

    var grid = qs('#cat-grid');
    if (grid) {
      grid.className = 'cat-overview';
      grid.innerHTML = categoryCards(categories);
    }

    var other = qs('#cat-other');
    if (other) other.hidden = true;

    var crumb = qs('#cat-crumb');
    if (crumb) crumb.textContent = '知识分类';
    document.title = '知识分类：八大领域总览 | Wonderpedia 奇妙知识百科';
  }

  function renderCategory(cat) {
    var hero = qs('#cat-hero');
    if (hero) hero.setAttribute('data-cat', cat.id);

    var icon = qs('#cat-icon');
    if (icon) {
      icon.src = 'assets/svg/' + cat.icon + '.svg';
      icon.alt = cat.name + '图标';
    }
    setText('#cat-en', cat.en);
    setText('#cat-name', cat.name);
    setText('#cat-tagline', cat.tagline);
    setText('#cat-desc', cat.description);

    var topics = qs('#cat-topics');
    if (topics) {
      topics.innerHTML = cat.topics
        .map(function (topic) {
          return '<li>' + esc(topic) + '</li>';
        })
        .join('');
    }

    var list = articles.filter(function (article) {
      return article.category === cat.id;
    });

    setText('#cat-count-title', '本分类共 ' + list.length + ' 篇');
    setText('#cat-count-desc', '按建议年级和阅读时间排序浏览，也可以直接进入文章。');

    var grid = qs('#cat-grid');
    if (grid) {
      grid.className = 'entry-grid';
      grid.innerHTML = list.map(WP.entryHTML).join('');
    }

    var other = qs('#cat-other');
    if (other) {
      other.hidden = false;
      var box = qs('#cat-overview');
      if (box) {
        box.innerHTML = categoryCards(
          categories.filter(function (item) {
            return item.id !== cat.id;
          })
        );
      }
    }

    var crumb = qs('#cat-crumb');
    if (crumb) crumb.textContent = cat.name;

    document.title = cat.name + '：' + cat.tagline + ' | Wonderpedia 奇妙知识百科';
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', cat.description.slice(0, 120));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', cat.name + ' | Wonderpedia 奇妙知识百科');
  }

  function boot() {
    var id = WP.param('c');
    var cat = id ? WP.categoryById(id) : null;
    if (!cat) {
      renderOverview();
      return;
    }
    renderCategory(cat);

    var count = articles.filter(function (article) {
      return article.category === cat.id;
    }).length;
    if (!count) {
      var grid = qs('#cat-grid');
      if (grid) {
        grid.innerHTML = '<p class="empty-state">这个分类的文章正在整理中，先去其他分类看看吧。</p>';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();