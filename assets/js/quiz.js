/*!
 * Wonderpedia · 趣味问答页
 * 每轮 6 题，支持按分类挑战、即时反馈、结果统计与错题回顾。
 */
(function () {
  'use strict';

  var WP = window.WP;
  var DATA = window.WP_DATA || {};
  var bank = DATA.quizBank || [];
  var categories = DATA.categories || [];
  var qs = WP.qs;
  var esc = WP.escapeHTML;

  var ROUND = 6;
  var state = {
    topic: 'all',
    questions: [],
    index: 0,
    score: 0,
    answers: [],
    answered: false
  };

  var setupEl, panelEl, resultEl, topicsEl, startBtn;

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pool() {
    if (state.topic === 'all') return bank.slice();
    return bank.filter(function (item) {
      return item.category === state.topic;
    });
  }

  function renderTopics() {
    if (!topicsEl) return;
    var html =
      '<button class="filter-chip' + (state.topic === 'all' ? ' is-active' : '') +
      '" type="button" data-topic="all">全部主题<span class="n">' + bank.length + '</span></button>';
    html += categories
      .map(function (cat) {
        var count = bank.filter(function (item) {
          return item.category === cat.id;
        }).length;
        if (!count) return '';
        return (
          '<button class="filter-chip' + (state.topic === cat.id ? ' is-active' : '') +
          '" type="button" data-topic="' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '">' +
          esc(cat.name) + '<span class="n">' + count + '</span></button>'
        );
      })
      .join('');
    topicsEl.innerHTML = html;
  }

  function show(element) {
    [setupEl, panelEl, resultEl].forEach(function (el) {
      if (el) el.hidden = el !== element;
    });
  }

  function startRound() {
    var list = pool();
    if (!list.length) return;
    state.questions = shuffle(list).slice(0, Math.min(ROUND, list.length));
    state.index = 0;
    state.score = 0;
    state.answers = [];
    state.answered = false;
    show(panelEl);
    renderQuestion();
    panelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderQuestion() {
    var item = state.questions[state.index];
    if (!item) return;
    var cat = WP.categoryById(item.category);
    var total = state.questions.length;
    var article = WP.articleById(item.article);

    panelEl.innerHTML =
      '<div class="quiz-panel__top">' +
      '<span>第 ' + (state.index + 1) + ' / ' + total + ' 题</span>' +
      '<div class="quiz-bar"><span style="width:' + (state.index / total) * 100 + '%"></span></div>' +
      '<span class="quiz-panel__score">' + state.score + ' 分</span>' +
      '</div>' +
      '<h2 class="quiz-q">' +
      '<span class="quiz-q__cat" data-cat="' + esc(item.category) + '">' +
      esc(cat ? cat.name : '综合') + '</span><br>' +
      esc(item.q) + '</h2>' +
      '<div class="quiz-options" role="group" aria-label="请选择答案">' +
      item.options
        .map(function (option, key) {
          return (
            '<button class="quiz-option" type="button" data-key="' + key + '">' +
            '<span class="letter">' + 'ABCD'.charAt(key) + '</span>' +
            '<span>' + esc(option) + '</span></button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="quiz-feedback" hidden aria-live="polite"></div>' +
      '<div class="quiz-panel__actions">' +
      '<button class="btn btn--primary" type="button" data-next disabled>' +
      (state.index === total - 1 ? '查看结果' : '下一题') + '</button>' +
      '<span class="quiz-panel__hint">' +
      (article ? '相关百科：' + esc(article.title) : '答完可以看到解析') +
      '</span></div>';
  }

  function choose(key) {
    if (state.answered) return;
    var item = state.questions[state.index];
    var options = WP.qsa('.quiz-option', panelEl);
    state.answered = true;

    options.forEach(function (btn, i) {
      btn.disabled = true;
      if (i === item.a) btn.classList.add('is-right');
      if (i === key && key !== item.a) btn.classList.add('is-wrong');
    });

    if (key === item.a) state.score += 1;
    state.answers.push({ item: item, chosen: key });

    var article = WP.articleById(item.article);
    var feedback = qs('.quiz-feedback', panelEl);
    feedback.innerHTML =
      (key === item.a
        ? '<strong>答对了！</strong>'
        : '<strong>正确答案是 ' + 'ABCD'.charAt(item.a) + '。</strong>') +
      ' ' + esc(item.why) +
      (article
        ? ' <a href="' + WP.articleURL(article.id) + '">读《' + esc(article.title) + '》→</a>'
        : '');
    feedback.hidden = false;

    qs('.quiz-panel__score', panelEl).textContent = state.score + ' 分';
    var next = qs('[data-next]', panelEl);
    next.disabled = false;
    next.focus();
  }

  function next() {
    if (!state.answered) return;
    if (state.index < state.questions.length - 1) {
      state.index += 1;
      state.answered = false;
      renderQuestion();
    } else {
      showResult();
    }
  }

  function showResult() {
    var total = state.questions.length;
    var score = state.score;
    var ratio = score / total;
    var title =
      ratio === 1
        ? '全对！你是今天的好奇心冠军'
        : ratio >= 0.7
        ? '很不错，大部分都答对了'
        : ratio >= 0.4
        ? '答对了一半左右，再读一读就更好'
        : '别灰心，错题正好是新的起点';

    var review = state.answers
      .map(function (entry, index) {
        var item = entry.item;
        var right = entry.chosen === item.a;
        var article = WP.articleById(item.article);
        return (
          '<div class="quiz-review__item">' +
          '<strong>' + (index + 1) + '. ' + esc(item.q) + '</strong><br>' +
          '你的答案：' + 'ABCD'.charAt(entry.chosen) + ' ' + esc(item.options[entry.chosen]) +
          '　<span class="' + (right ? 'good' : 'bad') + '">' +
          (right ? '正确' : '错误，正确答案：' + 'ABCD'.charAt(item.a) + ' ' + esc(item.options[item.a])) +
          '</span><br>' +
          '<span>' + esc(item.why) + '</span>' +
          (article
            ? ' <a href="' + WP.articleURL(article.id) + '">读相关百科 →</a>'
            : '') +
          '</div>'
        );
      })
      .join('');

    resultEl.innerHTML =
      '<p class="quiz-result__score">' + score + '<small> / ' + total + '</small></p>' +
      '<h2>' + title + '</h2>' +
      '<p>' + (ratio === 1 ? '这一轮全部答对，换一个主题继续挑战吧。' : '错题下面的解析，比分数更值得看。') + '</p>' +
      '<div class="quiz-result__actions">' +
      '<button class="btn btn--primary" type="button" data-again>再来一轮</button>' +
      '<button class="btn btn--ghost" type="button" data-back>换个主题</button>' +
      '</div>' +
      '<div class="quiz-review">' + review + '</div>';

    show(resultEl);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function boot() {
    setupEl = qs('#quiz-setup');
    panelEl = qs('#quiz-panel');
    resultEl = qs('#quiz-result');
    topicsEl = qs('#quiz-topics');
    startBtn = qs('#quiz-start');
    if (!setupEl || !panelEl || !resultEl || !topicsEl || !startBtn) return;

    if (!bank.length) {
      setupEl.innerHTML = '<h2>题库正在整理中</h2><p class="quiz-setup__desc">稍后再来挑战吧。</p>';
      return;
    }

    renderTopics();

    topicsEl.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-topic]');
      if (!chip) return;
      state.topic = chip.dataset.topic;
      renderTopics();
    });

    startBtn.addEventListener('click', startRound);

    panelEl.addEventListener('click', function (event) {
      var option = event.target.closest('.quiz-option');
      if (option && !option.disabled) {
        choose(Number(option.dataset.key));
        return;
      }
      if (event.target.closest('[data-next]')) next();
    });

    resultEl.addEventListener('click', function (event) {
      if (event.target.closest('[data-again]')) {
        startRound();
        return;
      }
      if (event.target.closest('[data-back]')) {
        show(setupEl);
        setupEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();