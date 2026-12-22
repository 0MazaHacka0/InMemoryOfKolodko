(function () {
  var cfg = window.CONFIG || {};
  var quotes = (window.QUOTES || []).slice();
  var photos = window.PHOTOS || [];
  var interval = Math.max(1, Number(cfg.intervalSeconds) || 15) * 1000;

  var $ = function (id) { return document.getElementById(id); };

  if (cfg.shuffleQuotes) {
    for (var i = quotes.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = quotes[i]; quotes[i] = quotes[j]; quotes[j] = t;
    }
  }

  // Размер шрифта по длине цитаты, чтобы длинные не раздували блок
  function sizeClass(q) {
    var n = q.length;
    if (n <= 22) return 'q-xl';
    if (n <= 45) return 'q-l';
    if (n <= 75) return 'q-m';
    return 'q-s';
  }

  // Все элементы создаются сразу и складываются в одну ячейку grid.
  // Контейнер получает высоту самого высокого элемента — при смене ничего не прыгает.
  function build(container, items, make) {
    return items.map(function (item) {
      var el = make(item);
      el.classList.add('slide');
      container.appendChild(el);
      return el;
    });
  }

  var quoteEls = build($('quotes'), quotes, function (q) {
    var span = document.createElement('span');
    span.className = sizeClass(q);
    span.textContent = q;
    return span;
  });

  var photoEls = build($('photos'), photos, function (src) {
    var img = document.createElement('img');
    img.src = src;
    img.alt = 'Фотография учителя';
    img.decoding = 'async';
    return img;
  });

  $('text').innerHTML = cfg.text || '';
  $('dates').textContent = cfg.dates || '';

  var gh = $('github');
  if (cfg.githubUrl) gh.href = cfg.githubUrl; else gh.style.visibility = 'hidden';

  var copy = $('copyright');
  var author = cfg.author || '';
  if (cfg.authorUrl) {
    var a = document.createElement('a');
    a.href = cfg.authorUrl;
    a.rel = 'noopener noreferrer';
    a.textContent = author;
    copy.append('© ', a, ', ' + (cfg.year || new Date().getFullYear()));
  } else {
    copy.textContent = '© ' + author + ', ' + (cfg.year || new Date().getFullYear());
  }

  var qi = 0, pi = 0;
  function show(els, idx) {
    els.forEach(function (el, k) { el.classList.toggle('active', k === idx); });
  }

  function step() {
    if (quoteEls.length) { qi = (qi + 1) % quoteEls.length; show(quoteEls, qi); }
    if (photoEls.length) { pi = (pi + 1) % photoEls.length; show(photoEls, pi); }
  }

  show(quoteEls, 0);
  show(photoEls, 0);

  var timer = setInterval(step, interval);

  // Кнопка — следующая цитата и фото сразу, таймер начинается заново
  $('next').addEventListener('click', function () {
    clearInterval(timer);
    step();
    timer = setInterval(step, interval);
  });
})();
