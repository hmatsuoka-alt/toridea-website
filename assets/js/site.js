(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var CFG = window.TORIDEA_CONFIG || { APPLY_URLS: {}, PRICES: {} };

  /* ---- 計測：ボタンのクリックとフォーム送信（要件書 11章）----
   * 解析ツール（GA4 など）を入れたら、gtag があれば自動で送られる。
   * なくても dataLayer に積むだけなので、エラーにはならない。 */
  function track(name, params) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: name }, params || {}));
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) {}
  }
  window.torideaTrack = track;

  document.addEventListener('DOMContentLoaded', function () {
    /* ---- 申し込みリンクの差し替え ---- */
    document.querySelectorAll('[data-apply]').forEach(function (a) {
      var url = CFG.APPLY_URLS[a.getAttribute('data-apply')];
      if (url) a.setAttribute('href', url);
    });

    /* ---- 料金：設定があるときだけ表示 ---- */
    document.querySelectorAll('[data-price]').forEach(function (el) {
      var p = CFG.PRICES[el.getAttribute('data-price')];
      if (p && p.amount) {
        el.innerHTML = '';
        el.appendChild(document.createTextNode(p.amount));
        if (p.note) {
          var s = document.createElement('small');
          s.textContent = p.note;
          el.appendChild(s);
        }
        el.hidden = false;
      }
    });

    /* ---- クリック計測 ---- */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a.btn, a.tlink, a.nav__cta, [data-track]');
      if (!a) return;
      track('cta_click', {
        label: (a.getAttribute('data-track') || a.textContent || '').trim().slice(0, 60),
        href: a.getAttribute('href') || '',
        page: location.pathname
      });
    });

    /* ---- モバイルメニュー ---- */
    var mb = document.getElementById('mb'), mn = document.getElementById('mn');
    if (mb && mn) {
      var setOpen = function (open) {
        mn.hidden = !open;
        mb.setAttribute('aria-expanded', String(open));
        mb.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
        document.body.style.overflow = open ? 'hidden' : '';
      };
      mb.addEventListener('click', function () { setOpen(mn.hidden); });
      mn.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mn.hidden) setOpen(false); });
    }

    /* ---- 表示アニメーション ---- */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
      document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    }

    /* ---- ラインナップ：スクロールで 01→02→03 と重なって出てくる ---- */
    var stack = document.getElementById('stack');
    if (stack) {
      var cards = Array.prototype.slice.call(stack.querySelectorAll('.sv'));
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // 進み具合のバー
      var nav = document.createElement('div');
      nav.className = 'stack-nav';
      nav.setAttribute('aria-hidden', 'true');
      cards.forEach(function () { nav.appendChild(document.createElement('i')); });
      stack.parentNode.insertBefore(nav, stack);
      var bars = nav.querySelectorAll('i');

      if ('IntersectionObserver' in window) {
        var io3 = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io3.unobserve(e.target); } });
        }, { threshold: 0.25 });
        cards.forEach(function (c) { io3.observe(c); });
      } else {
        cards.forEach(function (c) { c.classList.add('in'); });
      }

      var ticking = false;
      var update = function () {
        ticking = false;
        var vh = window.innerHeight;
        var current = 0;
        cards.forEach(function (c, i) {
          var r = c.getBoundingClientRect();
          if (r.top < vh * 0.6) current = i;
          if (r.top < vh * 0.82) c.classList.add('in');
          var next = cards[i + 1];
          if (!next || reduce) { c.style.transform = ''; c.firstElementChild.style.filter = ''; return; }
          // 次のカードが下から重なってくる割合（0→1）
          var nr = next.getBoundingClientRect();
          var p = Math.min(Math.max((vh - nr.top) / (vh - r.top || 1), 0), 1);
          c.style.transform = 'scale(' + (1 - p * 0.06).toFixed(4) + ')';
          c.firstElementChild.style.filter = 'brightness(' + (1 - p * 0.1).toFixed(3) + ')';
        });
        bars.forEach(function (b, i) { b.classList.toggle('on', i === current); });
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }

    /* ---- お問い合わせ：種別を選んだ状態で開く ---- */
    var form = document.getElementById('contact-form');
    if (form) {
      var type = new URLSearchParams(location.search).get('type');
      var sel = form.querySelector('select[name="type"]');
      if (type && sel) {
        var opt = sel.querySelector('option[data-key="' + type.replace(/[^a-z]/g, '') + '"]');
        if (opt) sel.value = opt.value;
      }
      form.addEventListener('submit', function () {
        track('form_submit', { form: 'contact', type: sel ? sel.value : '' });
      });
    }
  });
})();
