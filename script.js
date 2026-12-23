(function () {
  var cfg = window.CONFIG || {};
  var quotes = (window.QUOTES || []).slice();
  var photos = window.PHOTOS || [];
  var seconds = function (v, def) { return Math.max(1, Number(v) || def) * 1000; };
  var quoteInterval = seconds(cfg.quoteIntervalSeconds, 15);
  var photoInterval = seconds(cfg.photoIntervalSeconds, 60);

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

  function nextQuote() {
    if (quoteEls.length) { qi = (qi + 1) % quoteEls.length; show(quoteEls, qi); }
  }

  function nextPhoto() {
    if (photoEls.length) { pi = (pi + 1) % photoEls.length; show(photoEls, pi); }
  }

  show(quoteEls, 0);
  show(photoEls, 0);

  // Отдельные таймеры для цитат и фото
  var quoteTimer = setInterval(nextQuote, quoteInterval);
  setInterval(nextPhoto, photoInterval);

  // Окно «Все цитаты» — список строится при первом открытии, в исходном порядке
  var dialog = $('all-quotes');
  var list = $('all-quotes-list');
  $('all-quotes-open').addEventListener('click', function () {
    if (!list.children.length) {
      (window.QUOTES || []).forEach(function (q) {
        var li = document.createElement('li');
        li.textContent = q;
        list.appendChild(li);
      });
      $('all-quotes-title').textContent = 'Все цитаты (' + list.children.length + ')';
    }
    dialog.showModal();
  });
  $('all-quotes-close').addEventListener('click', function () { dialog.close(); });
  // Клик по затемнённому фону вокруг окна закрывает его
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  // Кнопка — только следующая цитата, её таймер начинается заново; фото идут своим ходом
  $('next').addEventListener('click', function () {
    clearInterval(quoteTimer);
    nextQuote();
    quoteTimer = setInterval(nextQuote, quoteInterval);
  });
})();
