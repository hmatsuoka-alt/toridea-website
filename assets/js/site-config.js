/*
 * サイト全体の設定。ここを書き換えるだけで、全ページに反映される。
 *
 * APPLY_URLS : 「申し込む」ボタンのリンク先（要件書 6-4）
 *   - 今はお問い合わせフォームに種別を選んだ状態で送る。
 *   - 申し込みフォーム／会員サイトができたら、ここのURLを差し替える。
 *
 * PRICES : 料金の表示（要件書 12章）
 *   - null の間は料金欄ごと表示しない（空の枠を公開しない）。
 *   - 表示するときは例のように文字列を入れる。例: { amount: '120,000円', note: '年会費・税込' }
 */
window.TORIDEA_CONFIG = {
  APPLY_URLS: {
    partner: '/contact/?type=partner',
    member:  '/contact/?type=member',
    trial:   '/contact/?type=trial',
    tour:    '/contact/?type=tour',
    camp:    '/contact/?type=camp',
    organization: '/contact/?type=organization'
  },
  PRICES: {
    partner: null,
    member:  null
  }
};
