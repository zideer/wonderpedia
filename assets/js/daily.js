/*!
 * Wonderpedia · 每日知识页
 * 每天一个“为什么”，附往期问题与随机冷知识。
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var whyFacts = DATA.whyFacts || [];
  var trivia = DATA.trivia || [];
  var articles = DATA.articles || [];
  var qs = WP.qs;
  var esc = WP.escapeHTML;

  var day = WP.dayNumber();
  var triviaOffset = 0;

  function factAt(offset) {
    if (!whyFacts.length) return null;
    var index = ((day - offset) % whyFacts.length + whyFacts.length) % whyFacts.length;
    return whyFacts[index];
  }

  function dateAt(offset) {
    var now = new Date();
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    return d;
  }

  function renderToday() {
    var fact = factAt(0);
    if (!fact) return;

    qs('#daily-date').textContent = WP.formatDate(dateAt(0));
    qs('#daily-q').textContent = fact.q;
    qs('#daily-a').textContent = fact.a;

    var article = WP.articleById(fact.article);
    var link = qs('#daily-link');
    if (link) {
      if (article) {
        link.href = WP.articleURL(article.id);
        link.textContent = '继续读《' + article.title + '》→';
      } else {
        link.hidden = true;
      }
    }

    var meta = qs('#daily-meta');
    if (meta && article) {
      meta.textContent = '这个问题来自《' + article.title + '》，适合 ' + article.grade + '。';
    }

    var count = qs('#daily-day-count');
    if (count) count.textContent = String(whyFacts.length);
  }

  function renderPast() {
    var box = qs('#daily-list');
    if (!box || whyFacts.length < 2) return;
    var html = '';
    for (var i = 1; i <= 6; i++) {
      var fact = factAt(i);
      if (!fact) break;
      var date = dateAt(i);
      var article = WP.articleById(fact.article);
      var href = article ? WP.articleURL(article.id) : 'daily.html';
      html +=
        '<a href="' + href + '">' +
        '<time datetime="' + date.toISOString().slice(0, 10) + '">' +
        (date.getMonth() + 1) + ' / ' + date.getDate() + '</time>' +
        '<h3>' + esc(fact.q) + '</h3></a>';
    }
    box.innerHTML = html;
  }

  function renderTrivia() {
    var box = qs('#daily-trivia');
    if (!box || !trivia.length) return;
    var list = WP.rotate(trivia, day * 3 + triviaOffset).slice(0, 8);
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

  function boot() {
    renderToday();
    renderPast();
    renderTrivia();

    var refresh = qs('#daily-trivia-refresh');
    if (refresh) {
      refresh.addEventListener('click', function () {
        triviaOffset += 4;
        renderTrivia();
      });
    }

    var stat = qs('#daily-article-count');
    if (stat) stat.textContent = String(articles.length);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();