/*
 * ボーダレススター アクセス解析（Google アナリティクス 4 ＋ Microsoft Clarity）
 * 画面には何も表示しません（ポップアップなし）。
 * IDを変えるときは、下の2行だけを書き換えてください。
 */
var GA4_ID = 'G-WNPR8X2NER';      // Google アナリティクスの測定ID（G- で始まる）
var CLARITY_ID = 'zph3izhpym';    // Microsoft Clarity のプロジェクトID

(function () {
  /* --- 自分の端末を計測しない設定 ---
   * https://borderless-star.com/?bs_me=1 を一度開くと、その端末・ブラウザでは計測しない
   * https://borderless-star.com/?bs_me=0 を開くと元に戻る */
  var KEY = 'bs_notrack';
  var notrack = false;
  try {
    var q = new URLSearchParams(location.search).get('bs_me');
    if (q === '1') localStorage.setItem(KEY, '1');
    if (q === '0') localStorage.removeItem(KEY);
    notrack = localStorage.getItem(KEY) === '1';
    if (q === '1' || q === '0') {
      var msg = q === '1' ? 'この端末は計測しない設定になりました' : 'この端末の計測を再開しました';
      var show = function () {
        var d = document.createElement('div');
        d.textContent = msg;
        d.setAttribute('style', 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1f5f5b;color:#fff;padding:12px 18px;border-radius:999px;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.2)');
        document.body.appendChild(d);
        setTimeout(function () { d.remove(); }, 4000);
      };
      if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
      history.replaceState(null, '', location.pathname + location.hash);
    }
  } catch (e) {}
  if (notrack) return;

  var gaReady = GA4_ID && GA4_ID.indexOf('XXXX') === -1;
  var clarityReady = CLARITY_ID && CLARITY_ID.indexOf('XXXX') === -1;

  /* --- Google アナリティクス 4 --- */
  if (gaReady) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }

  /* --- Microsoft Clarity（ヒートマップ・操作の録画） --- */
  if (clarityReady) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  /* --- ボタンのクリック計測 --- */
  var PLANS = {
    '3cI4gza7MgQ8aYNg6Kbsc00': '初回セッション',
    '8x2bJ15Rw8jCgj71bQbsc01': '単発セッション',
    '4gMaEXcfUczS5Et6wabsc06': '月1回コース',
    '4gM00jdjYeI0d6V9Imbsc05': '月2回コース'
  };

  function send(name, params) {
    params = params || {};
    params.transport_type = 'beacon';
    if (window.gtag) window.gtag('event', name, params);
    if (window.clarity) window.clarity('event', name);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var text = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);

    if (href.indexOf('buy.stripe.com') !== -1) {
      // 料金欄の「〇〇に申し込む」→ Stripe の決済ページへ
      var key = href.split('/').pop();
      send('apply_click', { plan: PLANS[key] || 'その他', link_text: text });
    } else if (/#price$/.test(href)) {
      // 「相談を申し込む」など、料金欄へ移動するボタン
      send('cta_click', { link_text: text });
    } else if (href.indexOf('docs.google.com/forms') !== -1) {
      // 質問フォーム
      send('question_form_click', { link_text: text });
    } else if (/instagram\.com|threads\.(com|net)|youtube\.com/.test(href)) {
      var sns = /instagram/.test(href) ? 'Instagram' : /threads/.test(href) ? 'Threads' : 'YouTube';
      send('sns_click', { sns: sns });
    }
  }, true);
})();
