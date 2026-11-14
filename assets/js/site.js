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
