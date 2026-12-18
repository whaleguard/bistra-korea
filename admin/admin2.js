/* BISTRA KOREA admin v2 — dashboard, search registration, pSEO, merchants, products, orders, settlements, mall settings */
(function () {
  'use strict';
  window.BA = window.BA || {};
  var C, sb, tr, esc, $, $$, fmt, msg;
  var won = function (n) { return '₩' + Number(n || 0).toLocaleString('ko-KR'); };
  var num = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
  var today = function (d) { var x = d ? new Date(d) : new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
  var role = function () { return C.state().role; };
  var canEdit = function () { return role() === 'owner' || role() === 'manager'; };
  function csv(name, cols, rows) {
    var out = cols.join(',') + '\n' + rows.map(function (r) {
      return cols.map(function (c) { var v = r[c]; if (v && typeof v === 'object') v = JSON.stringify(v); v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + out], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '-' + today() + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function err(e) { alert(tr('err') + (e && e.message ? e.message : e)); }

  var I2 = {
    ko: { g_overview: '현황', g_sales: '영업·입점', g_mall: '몰·정산', g_site: '사이트', t_dash: '대시보드', t_seo: '검색 등록', t_pseo: 'pSEO 페이지', t_merchants: '입점사', t_products: '품목', t_orders: '주문', t_settle: '정산', t_mallset: '틱톡샵 설정', open_site: '사이트 열기 ↗',
      d_views: '페이지뷰', d_sessions: '방문(세션)', d_inq: '문의', d_orders: '주문', d_amount: '주문 금액', d_days: '기간', d_daily: '일별 방문', d_pages: '인기 페이지', d_refs: '유입 사이트', d_search: '검색엔진 유입', d_utm: '캠페인(UTM)', d_langs: '언어', d_devices: '기기', d_pseo: 'pSEO 유입', d_none: '아직 데이터가 없습니다.',
      s_head: '검색사이트 등록', s_lead: '각 검색엔진 콘솔에서 사이트를 등록하고, 인증 코드(HTML 태그)는 「사이트 설정」에 넣으면 모든 페이지에 자동으로 반영됩니다. 사이트맵 제출과 등록 날짜를 여기에 기록합니다.', s_status: '인증 코드', s_set: '사이트에 반영됨', s_unset: '미반영', s_open: '콘솔 열기', s_reg: '등록일', s_sm: '사이트맵 제출일', s_note: '메모', s_save: '저장', s_sitemap: '사이트맵', s_robots: 'robots.txt', s_urls: '사이트맵 URL 수', s_domain: '도메인 연결 후 등록 권장: 네이버는 하위 폴더 주소(github.io/…/bistra) 등록이 제한될 수 있습니다.',
      p_head: 'pSEO 페이지', p_lead: '배포된 검색 최적화 페이지와 키워드, 조회수입니다. 새 키워드는 아래 아이디어에 등록하면 다음 배포 때 페이지로 만듭니다.', p_kw: '키워드', p_intent: '유형', p_views: '조회', p_open: '열기', p_built: '최근 배포', p_ideas: '키워드 아이디어', p_add: '추가', p_note: '메모',
      m_head: '입점사', m_new: '입점사 등록', m_stage: '단계', m_name: '회사명', m_brand: '브랜드', m_bizno: '사업자번호', m_contact: '담당자', m_markets: '판매 시장', m_cats: '카테고리', m_center: '센터 진열', m_rate: '수수료율(%)', m_cycle: '정산 주기', m_bank: '정산 은행', m_account: '계좌번호', m_holder: '예금주', m_cstart: '계약 시작', m_cend: '계약 종료', m_ref: '연결 문의번호', m_memo: '메모', m_products: '품목 수', m_sample: '샘플',
      st_lead: '문의', st_consult: '상담', st_contract: '계약', st_prepare: '입점 준비', st_live: '운영 중', st_paused: '중지', st_ended: '종료',
      pr_head: '품목', pr_new: '품목 등록', pr_merchant: '입점사', pr_sku: 'SKU', pr_name: '상품명', pr_name_ja: '상품명(일본어)', pr_name_en: '상품명(영어)', pr_cat: '카테고리', pr_price: '판매가', pr_list: '정가', pr_cost: '원가', pr_stock: '재고', pr_opts: '옵션 (예: 사이즈: S, M, L)', pr_status: '상태', pr_feat: '추천', pr_sort: '정렬', pr_img: '이미지', pr_upload: '이미지 업로드', pr_sum: '한 줄 소개', pr_sum_ja: '한 줄 소개(일본어)', pr_detail: '상세 설명', pr_detail_ja: '상세 설명(일본어)', ps_draft: '작성중', ps_review: '심사중', ps_live: '판매중', ps_paused: '중지',
      o_head: '주문', o_no: '주문번호', o_buyer: '주문자', o_items: '상품', o_total: '결제금액', o_status: '상태', o_courier: '택배사', o_tracking: '송장번호', o_admin_memo: '관리 메모', o_addr: '배송지', o_depositor: '입금자', os_pending: '입금 대기', os_paid: '입금 확인', os_preparing: '상품 준비', os_shipped: '배송중', os_delivered: '배송 완료', os_cancelled: '취소', os_refunded: '환불',
      se_head: '정산', se_period: '정산 기간', se_gen: '주문으로 정산 생성', se_gen_done: '건 생성·갱신', se_gross: '판매액', se_refund: '환불', se_comm: '수수료', se_ad: '광고비', se_ship: '배송비', se_adjust: '조정', se_payout: '지급액', se_orders: '주문 수', se_status: '상태', ss_draft: '작성중', ss_confirmed: '확정', ss_paid: '지급 완료', se_print: '명세서 출력', se_confirm: '확정', se_pay: '지급 완료 처리', se_lines: '주문 내역', se_note: '판매액은 입금 확인 이후 상태의 주문 기준입니다. 확정·지급 완료된 정산은 다시 생성해도 바뀌지 않습니다.',
      ms_head: '틱톡샵 설정', ms_open: '주문 받기', ms_open_d: '켜면 틱톡샵에서 무통장입금 주문을 받습니다. 계좌 정보를 먼저 입력하세요.', ms_bank: '은행', ms_account: '계좌번호', ms_holder: '예금주', ms_fee: '기본 배송비', ms_free: '무료배송 기준 금액', ms_notice: '공지(선택)', ms_need_bank: '주문을 받으려면 은행·계좌번호·예금주를 입력하세요.' },
    ja: { g_overview: '現況', g_sales: '営業・出店', g_mall: 'モール・精算', g_site: 'サイト', t_dash: 'ダッシュボード', t_seo: '検索エンジン登録', t_pseo: 'pSEOページ', t_merchants: '出店者', t_products: '商品', t_orders: '注文', t_settle: '精算', t_mallset: 'TikTok Shop設定', open_site: 'サイトを開く ↗',
      d_views: 'ページビュー', d_sessions: '訪問（セッション）', d_inq: 'お問い合わせ', d_orders: '注文', d_amount: '注文金額', d_days: '期間', d_daily: '日別訪問', d_pages: '人気ページ', d_refs: '参照元', d_search: '検索エンジン流入', d_utm: 'キャンペーン（UTM）', d_langs: '言語', d_devices: '端末', d_pseo: 'pSEO流入', d_none: 'まだデータがありません。',
      s_head: '検索エンジン登録', s_lead: '各検索エンジンのコンソールでサイトを登録し、認証コード（HTMLタグ）は「サイト設定」に入れると全ページに自動反映されます。サイトマップ送信と登録日をここに記録します。', s_status: '認証コード', s_set: 'サイトに反映済み', s_unset: '未反映', s_open: 'コンソールを開く', s_reg: '登録日', s_sm: 'サイトマップ送信日', s_note: 'メモ', s_save: '保存', s_sitemap: 'サイトマップ', s_robots: 'robots.txt', s_urls: 'サイトマップURL数', s_domain: 'ドメイン接続後の登録を推奨：NAVERはサブフォルダURLの登録が制限される場合があります。',
      p_head: 'pSEOページ', p_lead: '公開済みの検索最適化ページ、キーワード、閲覧数です。新しいキーワードは下のアイデアに登録すると次回公開時にページ化します。', p_kw: 'キーワード', p_intent: '種別', p_views: '閲覧', p_open: '開く', p_built: '最終公開', p_ideas: 'キーワードアイデア', p_add: '追加', p_note: 'メモ',
      m_head: '出店者', m_new: '出店者登録', m_stage: '段階', m_name: '会社名', m_brand: 'ブランド', m_bizno: '事業者番号', m_contact: '担当者', m_markets: '販売市場', m_cats: 'カテゴリー', m_center: 'センター陳列', m_rate: '手数料率(%)', m_cycle: '精算周期', m_bank: '精算銀行', m_account: '口座番号', m_holder: '口座名義', m_cstart: '契約開始', m_cend: '契約終了', m_ref: '関連問い合わせ番号', m_memo: 'メモ', m_products: '商品数', m_sample: 'サンプル',
      st_lead: '問い合わせ', st_consult: '相談', st_contract: '契約', st_prepare: '出店準備', st_live: '運営中', st_paused: '停止', st_ended: '終了',
      pr_head: '商品', pr_new: '商品登録', pr_merchant: '出店者', pr_sku: 'SKU', pr_name: '商品名', pr_name_ja: '商品名（日本語）', pr_name_en: '商品名（英語）', pr_cat: 'カテゴリー', pr_price: '販売価格', pr_list: '定価', pr_cost: '原価', pr_stock: '在庫', pr_opts: 'オプション（例：サイズ: S, M, L）', pr_status: '状態', pr_feat: 'おすすめ', pr_sort: '並び順', pr_img: '画像', pr_upload: '画像アップロード', pr_sum: '一言紹介', pr_sum_ja: '一言紹介（日本語）', pr_detail: '詳細説明', pr_detail_ja: '詳細説明（日本語）', ps_draft: '作成中', ps_review: '審査中', ps_live: '販売中', ps_paused: '停止',
      o_head: '注文', o_no: '注文番号', o_buyer: '注文者', o_items: '商品', o_total: '決済金額', o_status: '状態', o_courier: '配送業者', o_tracking: '伝票番号', o_admin_memo: '管理メモ', o_addr: '配送先', o_depositor: '振込名義', os_pending: '入金待ち', os_paid: '入金確認', os_preparing: '発送準備', os_shipped: '配送中', os_delivered: '配達完了', os_cancelled: 'キャンセル', os_refunded: '返金',
      se_head: '精算', se_period: '精算期間', se_gen: '注文から精算を作成', se_gen_done: '件作成・更新', se_gross: '販売額', se_refund: '返金', se_comm: '手数料', se_ad: '広告費', se_ship: '配送費', se_adjust: '調整', se_payout: '支払額', se_orders: '注文数', se_status: '状態', ss_draft: '作成中', ss_confirmed: '確定', ss_paid: '支払済み', se_print: '明細書出力', se_confirm: '確定', se_pay: '支払済みにする', se_lines: '注文明細', se_note: '販売額は入金確認以降の注文が基準です。確定・支払済みの精算は再作成しても変わりません。',
      ms_head: 'TikTok Shop設定', ms_open: '注文受付', ms_open_d: 'オンにするとモールで銀行振込の注文を受け付けます。先に口座情報を入力してください。', ms_bank: '銀行', ms_account: '口座番号', ms_holder: '口座名義', ms_fee: '基本送料', ms_free: '送料無料の基準額', ms_notice: 'お知らせ（任意）', ms_need_bank: '注文を受け付けるには銀行・口座番号・名義を入力してください。' },
    en: { g_overview: 'Overview', g_sales: 'Sales & merchants', g_mall: 'Mall & settlement', g_site: 'Site', t_dash: 'Dashboard', t_seo: 'Search engines', t_pseo: 'pSEO pages', t_merchants: 'Merchants', t_products: 'Products', t_orders: 'Orders', t_settle: 'Settlements', t_mallset: 'TikTok Shop settings', open_site: 'Open site ↗',
      d_views: 'Page views', d_sessions: 'Sessions', d_inq: 'Inquiries', d_orders: 'Orders', d_amount: 'Order value', d_days: 'Period', d_daily: 'Daily visits', d_pages: 'Top pages', d_refs: 'Referrers', d_search: 'Search engines', d_utm: 'Campaigns (UTM)', d_langs: 'Languages', d_devices: 'Devices', d_pseo: 'pSEO traffic', d_none: 'No data yet.',
      s_head: 'Search engine registration', s_lead: 'Register the site in each console, then paste the verification code (HTML tag) into Site settings; it is added to every page automatically. Record sitemap submission and dates here.', s_status: 'Verification code', s_set: 'Live on site', s_unset: 'Not set', s_open: 'Open console', s_reg: 'Registered', s_sm: 'Sitemap submitted', s_note: 'Note', s_save: 'Save', s_sitemap: 'Sitemap', s_robots: 'robots.txt', s_urls: 'URLs in sitemap', s_domain: 'Register after the custom domain is live — Naver may not accept sub-folder URLs.',
      p_head: 'pSEO pages', p_lead: 'Deployed search-optimized pages, keywords and views. Add new keywords below and they will be built in the next deploy.', p_kw: 'Keyword', p_intent: 'Type', p_views: 'Views', p_open: 'Open', p_built: 'Last build', p_ideas: 'Keyword ideas', p_add: 'Add', p_note: 'Note',
      m_head: 'Merchants', m_new: 'New merchant', m_stage: 'Stage', m_name: 'Company', m_brand: 'Brand', m_bizno: 'Business no.', m_contact: 'Contact', m_markets: 'Markets', m_cats: 'Categories', m_center: 'Center display', m_rate: 'Commission (%)', m_cycle: 'Settlement cycle', m_bank: 'Bank', m_account: 'Account', m_holder: 'Holder', m_cstart: 'Contract start', m_cend: 'Contract end', m_ref: 'Inquiry ref', m_memo: 'Memo', m_products: 'Products', m_sample: 'Sample',
      st_lead: 'Lead', st_consult: 'Consulting', st_contract: 'Contract', st_prepare: 'Preparing', st_live: 'Live', st_paused: 'Paused', st_ended: 'Ended',
      pr_head: 'Products', pr_new: 'New product', pr_merchant: 'Merchant', pr_sku: 'SKU', pr_name: 'Name', pr_name_ja: 'Name (Japanese)', pr_name_en: 'Name (English)', pr_cat: 'Category', pr_price: 'Price', pr_list: 'List price', pr_cost: 'Cost', pr_stock: 'Stock', pr_opts: 'Options (e.g. Size: S, M, L)', pr_status: 'Status', pr_feat: 'Featured', pr_sort: 'Sort', pr_img: 'Image', pr_upload: 'Upload image', pr_sum: 'Summary', pr_sum_ja: 'Summary (Japanese)', pr_detail: 'Description', pr_detail_ja: 'Description (Japanese)', ps_draft: 'Draft', ps_review: 'In review', ps_live: 'Live', ps_paused: 'Paused',
      o_head: 'Orders', o_no: 'Order no.', o_buyer: 'Buyer', o_items: 'Items', o_total: 'Total', o_status: 'Status', o_courier: 'Courier', o_tracking: 'Tracking no.', o_admin_memo: 'Admin memo', o_addr: 'Address', o_depositor: 'Depositor', os_pending: 'Awaiting payment', os_paid: 'Paid', os_preparing: 'Preparing', os_shipped: 'Shipped', os_delivered: 'Delivered', os_cancelled: 'Cancelled', os_refunded: 'Refunded',
      se_head: 'Settlements', se_period: 'Period', se_gen: 'Generate from orders', se_gen_done: ' created/updated', se_gross: 'Sales', se_refund: 'Refunds', se_comm: 'Commission', se_ad: 'Ad spend', se_ship: 'Shipping', se_adjust: 'Adjustment', se_payout: 'Payout', se_orders: 'Orders', se_status: 'Status', ss_draft: 'Draft', ss_confirmed: 'Confirmed', ss_paid: 'Paid', se_print: 'Print statement', se_confirm: 'Confirm', se_pay: 'Mark paid', se_lines: 'Order lines', se_note: 'Sales count orders from “paid” onward. Confirmed or paid settlements are not changed by regenerating.',
      ms_head: 'TikTok Shop settings', ms_open: 'Accept orders', ms_open_d: 'When on, the mall accepts bank-transfer orders. Enter account details first.', ms_bank: 'Bank', ms_account: 'Account no.', ms_holder: 'Account holder', ms_fee: 'Shipping fee', ms_free: 'Free shipping over', ms_notice: 'Notice (optional)', ms_need_bank: 'Enter bank, account number and holder before accepting orders.' }
  };
  I2.zh = I2.en;

  var ENGINES = [
    { k: 'google', n: 'Google Search Console', u: 'https://search.google.com/search-console' },
    { k: 'naver', n: 'Naver Search Advisor', u: 'https://searchadvisor.naver.com/' },
    { k: 'bing', n: 'Bing Webmaster Tools', u: 'https://www.bing.com/webmasters' },
    { k: 'daum', n: 'Daum 웹마스터도구', u: 'https://webmaster.daum.net/' },
    { k: 'yahoo_jp', n: 'Yahoo! JAPAN (Google 연동)', u: 'https://search.google.com/search-console' }
  ];
  var STAGES = ['lead', 'consult', 'contract', 'prepare', 'live', 'paused', 'ended'];
  var PSTAT = ['draft', 'review', 'live', 'paused'];
  var OSTAT = ['pending', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded'];
  var CATS = ['beauty', 'living', 'food', 'fashion', 'tech', 'hobby', 'etc'];
  var SITE_ROOT = '../';

  /* ---------- dashboard ---------- */
  var statsCache = null;
  async function loadDash() {
    var v = $('#v-dash'), days = +(v.dataset.days || 30);
    v.innerHTML = '<div class="toolbar"><b>' + tr('d_days') + '</b>' + [7, 30, 90].map(function (d) { return '<button class="a-btn ' + (d === days ? '' : 'ghost') + '" data-days="' + d + '">' + d + 'd</button>'; }).join('') + '<button class="a-btn ghost" id="d-reload">' + tr('reload') + '</button></div><p class="muted">…</p>';
    $$('[data-days]', v).forEach(function (b) { b.addEventListener('click', function () { v.dataset.days = b.dataset.days; loadDash(); }); });
    $('#d-reload').addEventListener('click', loadDash);
    var r = await sb.rpc('bistra_stats', { p_days: days });
    if (r.error) { v.lastChild.textContent = tr('err') + r.error.message; return; }
    var s = statsCache = r.data || {};
    var t = s.totals || {}, o = s.orders || {};
    var se = /google|naver|daum|bing|yahoo|duckduckgo|ecosia|baidu|yandex/i;
    var search = (s.refs || []).filter(function (x) { return se.test(x.ref); });
    var pseo = (s.pages || []).filter(function (x) { return x.kind === 'pseo'; });
    var daily = s.daily || [];
    var max = Math.max.apply(null, [1].concat(daily.map(function (d) { return d.views; })));
    var bw = daily.length ? 100 / daily.length : 100;
    var svg = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="' + tr('d_daily') + '">' + daily.map(function (d, i) {
      var h = d.views / max * 36; return '<rect x="' + (i * bw + bw * .15) + '" y="' + (38 - h) + '" width="' + (bw * .7) + '" height="' + h + '" fill="#FE2C55"><title>' + d.day + ' · ' + d.views + ' / ' + d.sessions + '</title></rect>';
    }).join('') + '</svg>';
    var mini = function (title, rows, a, b) { return '<div class="a-card"><h2>' + title + '</h2>' + (rows.length ? '<table class="mini-tbl">' + rows.map(function (x) { return '<tr><td>' + esc(x[a]) + '</td><td>' + num(x[b]) + '</td></tr>'; }).join('') + '</table>' : '<p class="muted">' + tr('d_none') + '</p>') + '</div>'; };
    v.lastChild.outerHTML = '<div class="kpis"><div class="kpi"><span>' + tr('d_views') + '</span><b>' + num(t.views) + '</b></div><div class="kpi"><span>' + tr('d_sessions') + '</span><b>' + num(t.sessions) + '</b></div>' +
      '<div class="kpi"><span>' + tr('d_inq') + '</span><b>' + num(s.inquiries) + '</b></div><div class="kpi"><span>' + tr('d_orders') + '</span><b>' + num(o.count) + '</b></div><div class="kpi"><span>' + tr('d_amount') + '</span><b>' + won(o.amount) + '</b></div></div>' +
      '<div class="chart"><h2 style="font-size:15px;margin:0 0 8px">' + tr('d_daily') + '</h2>' + (daily.length ? svg + '<p class="muted small">' + esc(daily[0].day) + ' → ' + esc(daily[daily.length - 1].day) + '</p>' : '<p class="muted">' + tr('d_none') + '</p>') + '</div>' +
      '<div class="cols3">' + mini(tr('d_pages'), (s.pages || []).slice(0, 15), 'path', 'views') + mini(tr('d_search'), search, 'ref', 'views') + mini(tr('d_refs'), (s.refs || []).slice(0, 15), 'ref', 'views') + '</div><div class="cols3" style="margin-top:16px">' +
      mini(tr('d_pseo'), pseo.slice(0, 15), 'path', 'views') + mini(tr('d_utm'), (s.utm || []).map(function (x) { return { k: x.src + ' / ' + x.med + ' / ' + x.camp, v: x.views }; }), 'k', 'v') +
      mini(tr('d_langs') + ' · ' + tr('d_devices'), (s.langs || []).map(function (x) { return { k: x.lang || '-', v: x.views }; }).concat((s.devices || []).map(function (x) { return { k: x.device || '-', v: x.views }; })), 'k', 'v') + '</div>';
  }

  /* ---------- search engine registration ---------- */
  async function loadSeo() {
    var v = $('#v-seo');
    var info = {}; try { info = await (await fetch('data/seo.json?_=' + Date.now())).json(); } catch (e) {}
    var r = await sb.from('bistra_settings').select('value').eq('key', 'seo').maybeSingle();
    var rec = (r.data && r.data.value) || {};
    v.innerHTML = '<div class="a-card" style="margin-bottom:16px"><h2>' + tr('s_head') + '</h2><p class="muted">' + tr('s_lead') + '</p>' +
      '<div class="row2" style="margin-top:12px"><label>' + tr('s_sitemap') + '<div class="copy"><input readonly value="' + esc(info.sitemap || '') + '"><a class="a-btn ghost" target="_blank" rel="noopener" href="' + esc(info.sitemap || '#') + '">↗</a></div></label>' +
      '<label>' + tr('s_robots') + '<div class="copy"><input readonly value="' + esc(info.robots || '') + '"><a class="a-btn ghost" target="_blank" rel="noopener" href="' + esc(info.robots || '#') + '">↗</a></div></label></div>' +
      '<p class="muted small" style="margin-top:8px">' + tr('s_urls') + ': <b>' + num(info.urls) + '</b> · ' + tr('p_built') + ': ' + esc(info.built || '-') + '</p><p class="hint">' + tr('s_domain') + '</p></div>' +
      '<form id="seo-form" class="eng">' + ENGINES.map(function (g) {
        var x = rec[g.k] || {}, live = info.verify && info.verify[g.k === 'daum' || g.k === 'yahoo_jp' ? 'none' : g.k];
        return '<div class="a-card"><h2>' + esc(g.n) + '</h2>' + (g.k === 'daum' || g.k === 'yahoo_jp' ? '' : '<p class="small"><span class="ok-dot' + (live ? ' on' : '') + '"></span>' + tr('s_status') + ': ' + (live ? tr('s_set') : tr('s_unset')) + '</p>') +
          '<a class="a-btn ghost" href="' + g.u + '" target="_blank" rel="noopener">' + tr('s_open') + ' ↗</a>' +
          '<label>' + tr('s_reg') + '<input type="date" name="' + g.k + '.registered" value="' + esc(x.registered || '') + '"></label>' +
          '<label>' + tr('s_sm') + '<input type="date" name="' + g.k + '.sitemap" value="' + esc(x.sitemap || '') + '"></label>' +
          '<label>' + tr('s_note') + '<input name="' + g.k + '.note" value="' + esc(x.note || '') + '" maxlength="200"></label></div>';
      }).join('') + '<div><button class="a-btn" type="submit"' + (canEdit() ? '' : ' disabled') + '>' + tr('s_save') + '</button><p class="msg" id="seo-msg"></p></div></form>';
    $('#seo-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var val = {}; $$('input[name]', this).forEach(function (i) { var p = i.name.split('.'); (val[p[0]] = val[p[0]] || {})[p[1]] = i.value; });
      var w = await sb.from('bistra_settings').upsert({ key: 'seo', value: val, is_public: false, updated_at: new Date().toISOString() });
      msg($('#seo-msg'), w.error ? tr('err') + w.error.message : tr('saved'), !w.error);
    });
  }

  /* ---------- pSEO ---------- */
  async function loadPseo() {
    var v = $('#v-pseo');
    var man = { pages: [] }; try { man = await (await fetch('data/pseo.json?_=' + Date.now())).json(); } catch (e) {}
    if (!statsCache) { var r = await sb.rpc('bistra_stats', { p_days: 90 }); statsCache = r.data || {}; }
    var views = {}; (statsCache.pages || []).forEach(function (p) { views[p.path] = (views[p.path] || 0) + p.views; });
    var langs = ['', 'ko', 'ja', 'en', 'zh'], intents = ['', 'onboarding', 'guide', 'ads', 'live', 'invest'];
    v.innerHTML = '<div class="a-card" style="margin-bottom:16px"><h2>' + tr('p_head') + ' · ' + num(man.count) + '</h2><p class="muted">' + tr('p_lead') + '</p><p class="small muted">' + tr('p_built') + ': ' + esc(man.built || '-') + ' · <a href="' + SITE_ROOT + 'sitemap.xml" target="_blank">sitemap.xml</a></p></div>' +
      '<div class="toolbar"><select id="pq-lang">' + langs.map(function (l) { return '<option value="' + l + '">' + (l || tr('all_lang')) + '</option>'; }).join('') + '</select><select id="pq-int">' + intents.map(function (l) { return '<option value="' + l + '">' + (l || tr('p_intent')) + '</option>'; }).join('') + '</select><input id="pq-q" placeholder="' + tr('p_kw') + '"><button class="a-btn ghost" id="pq-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('c_lang') + '</th><th>' + tr('p_kw') + '</th><th>' + tr('p_intent') + '</th><th class="right">' + tr('p_views') + '</th><th></th></tr></thead><tbody id="pq-body"></tbody></table></div><aside class="detail a-card" id="pq-detail" hidden></aside></div>' +
      '<div class="a-card" style="margin-top:16px"><h2>' + tr('p_ideas') + '</h2><form id="idea-form" class="row" style="margin-bottom:12px"><input name="keyword" required maxlength="120" placeholder="' + tr('p_kw') + '" style="flex:2;min-width:200px"><select name="lang" style="width:auto"><option>ko</option><option>ja</option><option>en</option><option>zh</option></select><select name="intent" style="width:auto">' + intents.slice(1).concat(['promo']).map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select><input name="note" placeholder="' + tr('p_note') + '" style="flex:1;min-width:140px"><button class="a-btn" type="submit">' + tr('p_add') + '</button></form><table class="tbl"><tbody id="idea-body"></tbody></table></div>';
    function render() {
      var l = $('#pq-lang').value, it = $('#pq-int').value, q = $('#pq-q').value.toLowerCase();
      var rows = man.pages.filter(function (p) { return (!l || p.lang === l) && (!it || p.intent === it) && (!q || (p.kw + p.title).toLowerCase().indexOf(q) >= 0); });
      $('#pq-body').innerHTML = rows.map(function (p, i) {
        var key = (p.lang + '/guide/' + p.slug); return '<tr data-i="' + man.pages.indexOf(p) + '"><td>' + p.lang + '</td><td><b>' + esc(p.kw) + '</b><br><span class="muted small">' + esc(p.title) + '</span></td><td>' + esc(p.intent) + '</td><td class="right num">' + num(views[key] || 0) + '</td><td><a href="' + SITE_ROOT + esc(p.path) + '" target="_blank" rel="noopener">' + tr('p_open') + '</a></td></tr>';
      }).join('');
    }
    ['pq-lang', 'pq-int'].forEach(function (id) { $('#' + id).addEventListener('change', render); });
    $('#pq-q').addEventListener('input', render);
    $('#pq-body').addEventListener('click', function (e) {
      var row = e.target.closest('tr'); if (!row || e.target.tagName === 'A') return;
      var p = man.pages[+row.dataset.i], d = $('#pq-detail'); d.hidden = false;
      d.innerHTML = '<h2>' + esc(p.title) + '</h2><p class="small muted">' + esc(p.lang) + ' · ' + esc(p.intent) + ' · form=' + esc(p.form) + '</p><p><b>' + tr('p_kw') + ':</b> ' + esc(p.kw) + '</p><pre>' + esc(p.lead) + '</pre><p style="margin-top:12px"><a class="a-btn ghost" href="' + SITE_ROOT + esc(p.path) + '" target="_blank" rel="noopener">' + tr('p_open') + ' ↗</a></p>';
    });
    $('#pq-csv').addEventListener('click', function () { csv('bistra-pseo', ['lang', 'slug', 'kw', 'title', 'intent', 'path'], man.pages); });
    render();
    async function ideas() {
      var r = await sb.from('bistra_pseo_ideas').select('*').order('created_at', { ascending: false });
      $('#idea-body').innerHTML = (r.data || []).map(function (x) { return '<tr><td>' + esc(x.lang) + '</td><td><b>' + esc(x.keyword) + '</b></td><td>' + esc(x.intent) + '</td><td><select data-id="' + x.id + '">' + ['new', 'planned', 'built', 'rejected'].map(function (s) { return '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td class="small muted">' + esc(x.note) + '</td></tr>'; }).join('');
      $$('#idea-body select').forEach(function (s) { s.addEventListener('change', async function () { var w = await sb.from('bistra_pseo_ideas').update({ status: s.value }).eq('id', s.dataset.id); if (w.error) err(w.error); }); });
    }
    $('#idea-form').addEventListener('submit', async function (e) {
      e.preventDefault(); var f = this;
      var w = await sb.from('bistra_pseo_ideas').insert({ keyword: f.keyword.value.trim(), lang: f.lang.value, intent: f.intent.value, note: f.note.value.trim() });
      if (w.error) return err(w.error); f.reset(); ideas();
    });
    ideas();
  }

  /* ---------- generic list + form helper ---------- */
  function fieldHtml(f, val) {
    if (f.type === 'list') { val = (val || []).join(', '); f = Object.assign({}, f, { type: 'text' }); }
    if (f.type === 'datetime') { val = val ? new Date(new Date(val).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''; f = Object.assign({}, f, { type: 'datetime-local' }); }
    var v = val == null ? '' : val, req = f.req ? ' required' : '', ro = canEdit() ? '' : ' disabled';
    if (f.type === 'select') return '<label' + (f.full ? ' class="full"' : '') + '>' + tr(f.l) + '<select name="' + f.n + '"' + ro + '>' + f.opts.map(function (o) { var ov = o.v != null ? o.v : o, ol = o.t != null ? o.t : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(v) ? ' selected' : '') + '>' + esc(ol) + '</option>'; }).join('') + '</select></label>';
    if (f.type === 'textarea') return '<label class="full">' + tr(f.l) + '<textarea name="' + f.n + '" rows="' + (f.rows || 3) + '"' + ro + '>' + esc(v) + '</textarea></label>';
    if (f.type === 'check') return '<label class="switch"><input type="checkbox" name="' + f.n + '"' + (v ? ' checked' : '') + ro + '> ' + tr(f.l) + '</label>';
    if (f.type === 'multi') return '<label' + (f.full ? ' class="full"' : '') + '>' + tr(f.l) + '<div class="row">' + f.opts.map(function (o) { return '<label class="switch" style="font-weight:600"><input type="checkbox" name="' + f.n + '" value="' + o + '"' + ((v || []).indexOf(o) >= 0 ? ' checked' : '') + ro + '> ' + o + '</label>'; }).join('') + '</div></label>';
    return '<label' + (f.full ? ' class="full"' : '') + '>' + tr(f.l) + '<input name="' + f.n + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '"' + req + ro + (f.type === 'number' ? ' step="any"' : '') + '></label>';
  }
  function readForm(form, fields) {
    var o = {};
    fields.forEach(function (f) {
      if (f.type === 'check') o[f.n] = form.elements[f.n].checked;
      else if (f.type === 'multi') o[f.n] = $$('input[name="' + f.n + '"]:checked', form).map(function (i) { return i.value; });
      else if (f.type === 'number') o[f.n] = form.elements[f.n].value === '' ? 0 : Number(form.elements[f.n].value);
      else if (f.type === 'date') o[f.n] = form.elements[f.n].value || null;
      else if (f.type === 'datetime') o[f.n] = form.elements[f.n].value ? new Date(form.elements[f.n].value).toISOString() : null;
      else if (f.type === 'list') o[f.n] = form.elements[f.n].value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      else o[f.n] = form.elements[f.n].value.trim();
    });
    return o;
  }

  /* ---------- merchants ---------- */
  var MERCHANTS = [];
  var MF = [
    { n: 'name', l: 'm_name', req: 1 }, { n: 'brand', l: 'm_brand' }, { n: 'stage', l: 'm_stage', type: 'select', opts: [] },
    { n: 'commission_rate', l: 'm_rate', type: 'number' }, { n: 'biz_no', l: 'm_bizno' }, { n: 'contact_name', l: 'm_contact' }, { n: 'phone', l: 'phone' }, { n: 'email', l: 'email' },
    { n: 'markets', l: 'm_markets', type: 'multi', opts: ['KR', 'JP', 'US', 'SEA'], full: 1 }, { n: 'categories', l: 'm_cats' },
    { n: 'center', l: 'm_center', type: 'select', opts: [{ v: '', t: '-' }, { v: 'seongsu', t: 'Seongsu' }, { v: 'shibuya', t: 'Shibuya' }, { v: 'both', t: 'Seongsu + Shibuya' }] },
    { n: 'settle_cycle', l: 'm_cycle', type: 'select', opts: ['monthly', 'biweekly', 'weekly'] }, { n: 'bank', l: 'm_bank' }, { n: 'account', l: 'm_account' }, { n: 'holder', l: 'm_holder' },
    { n: 'contract_start', l: 'm_cstart', type: 'date' }, { n: 'contract_end', l: 'm_cend', type: 'date' }, { n: 'inquiry_ref', l: 'm_ref' }, { n: 'memo', l: 'm_memo', type: 'textarea' }
  ];
  async function fetchMerchants() { var r = await sb.from('bistra_merchants').select('*').order('created_at', { ascending: false }); MERCHANTS = r.data || []; return MERCHANTS; }
  async function loadMerchants() {
    var v = $('#v-merchants');
    MF[2].opts = STAGES.map(function (s) { return { v: s, t: tr('st_' + s) }; });
    await fetchMerchants();
    var pc = {}; var pr = await sb.from('bistra_products').select('merchant_id'); (pr.data || []).forEach(function (p) { pc[p.merchant_id] = (pc[p.merchant_id] || 0) + 1; });
    var counts = {}; MERCHANTS.forEach(function (m) { counts[m.stage] = (counts[m.stage] || 0) + 1; });
    v.innerHTML = '<div class="toolbar">' + (canEdit() ? '<button class="a-btn" id="m-new">' + tr('m_new') + '</button>' : '') + '<select id="m-stage"><option value="">' + tr('all_status') + '</option>' + STAGES.map(function (s) { return '<option value="' + s + '">' + tr('st_' + s) + ' (' + (counts[s] || 0) + ')</option>'; }).join('') + '</select><input id="m-q" placeholder="' + tr('search') + '"><button class="a-btn ghost" id="m-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('m_name') + '</th><th>' + tr('m_stage') + '</th><th>' + tr('m_markets') + '</th><th class="right">' + tr('m_rate') + '</th><th class="right">' + tr('m_products') + '</th><th>' + tr('c_updated') + '</th></tr></thead><tbody id="m-body"></tbody></table></div><form class="detail a-card stack" id="m-form" hidden></form></div>';
    function render() {
      var st = $('#m-stage').value, q = $('#m-q').value.toLowerCase();
      $('#m-body').innerHTML = MERCHANTS.filter(function (m) { return (!st || m.stage === st) && (!q || [m.name, m.brand, m.contact_name, m.email, m.phone].join(' ').toLowerCase().indexOf(q) >= 0); }).map(function (m) {
        return '<tr data-id="' + m.id + '"><td><b>' + esc(m.name) + '</b>' + (m.is_sample ? ' <span class="pill">' + tr('m_sample') + '</span>' : '') + '<br><span class="muted small">' + esc(m.brand) + '</span></td><td><span class="pill">' + tr('st_' + m.stage) + '</span></td><td>' + esc((m.markets || []).join(', ')) + '</td><td class="right num">' + m.commission_rate + '</td><td class="right num">' + (pc[m.id] || 0) + '</td><td class="small">' + esc(fmt(m.updated_at)) + '</td></tr>';
      }).join('');
    }
    function open(m) {
      var f = $('#m-form'); f.hidden = false; m = m || { stage: 'lead', markets: ['KR'], commission_rate: 0, settle_cycle: 'monthly' };
      f.innerHTML = '<h2>' + esc(m.name || tr('m_new')) + '</h2><div class="row2">' + MF.map(function (x) { return fieldHtml(x, m[x.n]); }).join('') + '</div>' +
        (canEdit() ? '<div class="row"><button class="a-btn" type="submit">' + tr('save') + '</button>' + (m.id && role() === 'owner' ? '<button class="a-btn ghost danger" type="button" id="m-del">' + tr('delete') + '</button>' : '') + (m.id ? '<button class="a-btn ghost" type="button" id="m-prod">' + tr('t_products') + ' →</button>' : '') + '</div>' : '') + '<p class="msg" id="m-msg"></p>';
      f.onsubmit = async function (e) {
        e.preventDefault(); var row = readForm(f, MF); row.updated_at = new Date().toISOString();
        var w = m.id ? await sb.from('bistra_merchants').update(row).eq('id', m.id).select().single() : await sb.from('bistra_merchants').insert(row).select().single();
        if (w.error) return msg($('#m-msg'), tr('err') + w.error.message);
        await fetchMerchants(); render(); open(w.data); msg($('#m-msg'), tr('saved'), true);
      };
      var d = $('#m-del'); if (d) d.onclick = async function () { if (!confirm(tr('confirm_del'))) return; var w = await sb.from('bistra_merchants').delete().eq('id', m.id); if (w.error) return err(w.error); f.hidden = true; await fetchMerchants(); render(); };
      var pb = $('#m-prod'); if (pb) pb.onclick = function () { $('#v-products').dataset.mid = m.id; C.openTab('products'); };
    }
    $('#m-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(MERCHANTS.filter(function (m) { return m.id === r.dataset.id; })[0]); });
    var nb = $('#m-new'); if (nb) nb.onclick = function () { open(null); };
    $('#m-stage').onchange = render; $('#m-q').oninput = render;
    $('#m-csv').onclick = function () { csv('bistra-merchants', ['name', 'brand', 'stage', 'commission_rate', 'markets', 'categories', 'center', 'contact_name', 'phone', 'email', 'biz_no', 'contract_start', 'contract_end', 'bank', 'account', 'holder', 'memo'], MERCHANTS); };
    render();
    if (v.dataset.open) { var mo = MERCHANTS.filter(function (m) { return m.id === v.dataset.open; })[0]; delete v.dataset.open; if (mo) open(mo); }
  }

  /* ---------- products ---------- */
  var PRODUCTS = [];
  function imgUrl(p) { return !p ? '' : /^https?:/.test(p) ? p : SITE_ROOT + 'assets/img/products/' + p; }
  async function loadProducts() {
    var v = $('#v-products');
    if (!MERCHANTS.length) await fetchMerchants();
    var r = await sb.from('bistra_products').select('*').order('sort').order('created_at', { ascending: false }); PRODUCTS = r.data || [];
    var mname = {}; MERCHANTS.forEach(function (m) { mname[m.id] = m.brand || m.name; });
    var PF = [
      { n: 'merchant_id', l: 'pr_merchant', type: 'select', opts: [{ v: '', t: '-' }].concat(MERCHANTS.map(function (m) { return { v: m.id, t: m.name + (m.brand ? ' · ' + m.brand : '') }; })) },
      { n: 'status', l: 'pr_status', type: 'select', opts: PSTAT.map(function (s) { return { v: s, t: tr('ps_' + s) }; }) },
      { n: 'name', l: 'pr_name', req: 1, full: 1 }, { n: 'name_ja', l: 'pr_name_ja' }, { n: 'name_en', l: 'pr_name_en' },
      { n: 'sku', l: 'pr_sku' }, { n: 'brand', l: 'm_brand' }, { n: 'category', l: 'pr_cat', type: 'select', opts: CATS },
      { n: 'price', l: 'pr_price', type: 'number' }, { n: 'list_price', l: 'pr_list', type: 'number' }, { n: 'cost', l: 'pr_cost', type: 'number' }, { n: 'stock', l: 'pr_stock', type: 'number' },
      { n: 'sort', l: 'pr_sort', type: 'number' }, { n: 'featured', l: 'pr_feat', type: 'check' }, { n: 'markets', l: 'm_markets', type: 'multi', opts: ['KR', 'JP', 'US', 'SEA'], full: 1 },
      { n: 'options', l: 'pr_opts', full: 1 }, { n: 'image', l: 'pr_img', full: 1 }, { n: 'images', l: 'pr_images', type: 'list', full: 1 }, { n: 'video', l: 'pr_video', full: 1 },
      { n: 'summary', l: 'pr_sum', full: 1 }, { n: 'summary_ja', l: 'pr_sum_ja', full: 1 }, { n: 'detail', l: 'pr_detail', type: 'textarea', rows: 4 }, { n: 'detail_ja', l: 'pr_detail_ja', type: 'textarea', rows: 4 }
    ];
    var mid = v.dataset.mid || '';
    v.innerHTML = '<div class="toolbar">' + (canEdit() ? '<button class="a-btn" id="p-new2">' + tr('pr_new') + '</button>' : '') + '<select id="pf-m"><option value="">' + tr('pr_merchant') + '</option>' + MERCHANTS.map(function (m) { return '<option value="' + m.id + '"' + (m.id === mid ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select><select id="pf-s"><option value="">' + tr('all_status') + '</option>' + PSTAT.map(function (s) { return '<option value="' + s + '">' + tr('ps_' + s) + '</option>'; }).join('') + '</select><input id="pf-q" placeholder="' + tr('search') + '"><button class="a-btn ghost" id="pf-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>' + tr('pr_name') + '</th><th>' + tr('pr_merchant') + '</th><th class="right">' + tr('pr_price') + '</th><th class="right">' + tr('pr_stock') + '</th><th>' + tr('pr_status') + '</th></tr></thead><tbody id="pf-body"></tbody></table></div><form class="detail a-card stack" id="pf-form" hidden></form></div>';
    function render() {
      var m = $('#pf-m').value, s = $('#pf-s').value, q = $('#pf-q').value.toLowerCase();
      $('#pf-body').innerHTML = PRODUCTS.filter(function (p) { return (!m || p.merchant_id === m) && (!s || p.status === s) && (!q || [p.name, p.sku, p.brand].join(' ').toLowerCase().indexOf(q) >= 0); }).map(function (p) {
        return '<tr data-id="' + p.id + '"><td><img class="thumb" src="' + esc(imgUrl(p.image)) + '" alt=""></td><td><b>' + esc(p.name) + '</b>' + (p.is_sample ? ' <span class="pill">' + tr('m_sample') + '</span>' : '') + '<br><span class="muted small">' + esc(p.sku) + '</span></td><td>' + esc(mname[p.merchant_id] || '-') + '</td><td class="right num">' + won(p.price) + '</td><td class="right num"' + (p.stock <= 5 ? ' style="color:#b42318"' : '') + '>' + num(p.stock) + '</td><td><span class="pill ' + (p.status === 'live' ? 'replied' : p.status === 'paused' ? 'closed' : 'review') + '">' + tr('ps_' + p.status) + '</span></td></tr>';
      }).join('');
    }
    function open(p) {
      var f = $('#pf-form'); f.hidden = false; p = p || { status: 'draft', category: 'beauty', markets: ['KR'], sort: 100, merchant_id: $('#pf-m').value };
      f.innerHTML = '<h2>' + esc(p.name || tr('pr_new')) + '</h2>' + (p.image ? '<img src="' + esc(imgUrl(p.image)) + '" alt="" style="width:120px;height:120px;object-fit:cover;border-radius:12px">' : '') +
        '<div class="row2">' + PF.map(function (x) { return fieldHtml(x, p[x.n]); }).join('') + '</div>' +
        (canEdit() ? '<label>' + tr('pr_upload') + '<input type="file" id="pf-file" accept="image/jpeg,image/png,image/webp"></label><div class="row"><button class="a-btn" type="submit">' + tr('save') + '</button>' + (p.id && role() === 'owner' ? '<button class="a-btn ghost danger" type="button" id="pf-del">' + tr('delete') + '</button>' : '') + '</div>' : '') + '<p class="msg" id="pf-msg"></p>';
      var file = $('#pf-file');
      if (file) file.onchange = async function () {
        var fl = file.files[0]; if (!fl) return; if (fl.size > 5 * 1024 * 1024) return msg($('#pf-msg'), '5MB');
        var path = 'p/' + Date.now() + '-' + fl.name.replace(/[^\w.\-]+/g, '_').slice(-60);
        var up = await sb.storage.from('bistra-products').upload(path, fl, { contentType: fl.type, upsert: false });
        if (up.error) return msg($('#pf-msg'), tr('err') + up.error.message);
        f.elements.image.value = sb.storage.from('bistra-products').getPublicUrl(path).data.publicUrl; msg($('#pf-msg'), '✓', true);
      };
      f.onsubmit = async function (e) {
        e.preventDefault(); var row = readForm(f, PF); if (!row.merchant_id) row.merchant_id = null; row.updated_at = new Date().toISOString();
        var w = p.id ? await sb.from('bistra_products').update(row).eq('id', p.id).select().single() : await sb.from('bistra_products').insert(row).select().single();
        if (w.error) return msg($('#pf-msg'), tr('err') + w.error.message);
        var rr = await sb.from('bistra_products').select('*').order('sort'); PRODUCTS = rr.data || []; render(); open(w.data); msg($('#pf-msg'), tr('saved'), true);
      };
      var d = $('#pf-del'); if (d) d.onclick = async function () { if (!confirm(tr('confirm_del'))) return; var w = await sb.from('bistra_products').delete().eq('id', p.id); if (w.error) return err(w.error); f.hidden = true; PRODUCTS = PRODUCTS.filter(function (x) { return x.id !== p.id; }); render(); };
    }
    $('#pf-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(PRODUCTS.filter(function (p) { return p.id === r.dataset.id; })[0]); });
    var nb = $('#p-new2'); if (nb) nb.onclick = function () { open(null); };
    $('#pf-m').onchange = render; $('#pf-s').onchange = render; $('#pf-q').oninput = render;
    $('#pf-csv').onclick = function () { csv('bistra-products', ['sku', 'name', 'brand', 'category', 'price', 'list_price', 'cost', 'stock', 'status', 'markets', 'merchant_id'], PRODUCTS); };
    render(); delete v.dataset.mid;
  }

  /* ---------- orders ---------- */
  var ORDERS = [];
  async function loadOrders() {
    var v = $('#v-orders');
    var r = await sb.from('bistra_orders').select('*').order('created_at', { ascending: false }).limit(1000); ORDERS = r.data || [];
    var cnt = {}; ORDERS.forEach(function (o) { cnt[o.status] = (cnt[o.status] || 0) + 1; });
    v.innerHTML = '<div class="toolbar"><select id="o-s"><option value="">' + tr('all_status') + '</option>' + OSTAT.map(function (s) { return '<option value="' + s + '">' + tr('os_' + s) + ' (' + (cnt[s] || 0) + ')</option>'; }).join('') + '</select><input id="o-q" placeholder="' + tr('search') + '"><button class="a-btn ghost" id="o-reload">' + tr('reload') + '</button><button class="a-btn ghost" id="o-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('c_date') + '</th><th>' + tr('o_no') + '</th><th>' + tr('o_buyer') + '</th><th>' + tr('o_items') + '</th><th class="right">' + tr('o_total') + '</th><th>' + tr('o_status') + '</th></tr></thead><tbody id="o-body"></tbody></table></div><aside class="detail a-card" id="o-detail" hidden></aside></div>';
    var pillc = { pending: 'new', paid: 'review', preparing: 'review', shipped: 'replied', delivered: 'replied', cancelled: 'closed', refunded: 'closed' };
    function render() {
      var s = $('#o-s').value, q = $('#o-q').value.toLowerCase();
      $('#o-body').innerHTML = ORDERS.filter(function (o) { return (!s || o.status === s) && (!q || [o.order_no, o.buyer_name, o.buyer_phone, o.depositor].join(' ').toLowerCase().indexOf(q) >= 0); }).map(function (o) {
        return '<tr data-id="' + o.id + '"><td class="small">' + esc(fmt(o.created_at)) + '</td><td class="mono small">' + esc(o.order_no) + '</td><td>' + esc(o.buyer_name) + '<br><span class="muted small">' + esc(o.buyer_phone) + '</span></td><td class="small">' + esc((o.items || []).map(function (i) { return i.name + '×' + i.qty; }).join(', ')) + '</td><td class="right num">' + won(o.total) + '</td><td><span class="pill ' + (pillc[o.status] || '') + '">' + tr('os_' + o.status) + '</span></td></tr>';
      }).join('');
    }
    function open(o) {
      var d = $('#o-detail'); d.hidden = false; var ro = canEdit() ? '' : ' disabled';
      d.innerHTML = '<h2>' + esc(o.order_no) + '</h2><p class="small muted">' + esc(fmt(o.created_at)) + ' · ' + esc(o.lang) + '</p>' +
        '<dl><dt>' + tr('o_buyer') + '</dt><dd>' + esc(o.buyer_name) + ' · ' + esc(o.buyer_phone) + (o.buyer_email ? '<br>' + esc(o.buyer_email) : '') + '</dd><dt>' + tr('o_addr') + '</dt><dd>' + esc(o.zip) + ' ' + esc(o.address) + ' ' + esc(o.address2) + '</dd><dt>' + tr('o_depositor') + '</dt><dd>' + esc(o.depositor) + '</dd><dt>' + tr('memo') + '</dt><dd>' + esc(o.memo) + '</dd></dl>' +
        '<table class="mini-tbl">' + (o.items || []).map(function (i) { return '<tr><td>' + esc(i.name) + (i.option ? ' · ' + esc(i.option) : '') + ' × ' + i.qty + '</td><td>' + won(i.amount) + '</td></tr>'; }).join('') + '<tr><td>' + tr('se_ship') + '</td><td>' + won(o.ship_fee) + '</td></tr><tr><td><b>' + tr('o_total') + '</b></td><td>' + won(o.total) + '</td></tr></table>' +
        '<form class="stack" id="o-form" style="margin-top:14px"><div class="row2"><label>' + tr('o_status') + '<select name="status"' + ro + '>' + OSTAT.map(function (s) { return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + tr('os_' + s) + '</option>'; }).join('') + '</select></label><label>' + tr('o_courier') + '<input name="courier" value="' + esc(o.courier) + '"' + ro + '></label></div>' +
        '<label>' + tr('o_tracking') + '<input name="tracking" value="' + esc(o.tracking) + '"' + ro + '></label><label>' + tr('o_admin_memo') + '<textarea name="admin_memo" rows="3"' + ro + '>' + esc(o.admin_memo) + '</textarea></label>' +
        (canEdit() ? '<button class="a-btn" type="submit">' + tr('save') + '</button>' : '') + '<p class="msg" id="o-msg"></p></form>';
      $('#o-form').onsubmit = async function (e) {
        e.preventDefault(); var f = this;
        if ((f.status.value === 'cancelled' || f.status.value === 'refunded') && o.status !== f.status.value && !confirm(tr('os_' + f.status.value) + '?')) return;
        var w = await sb.from('bistra_orders').update({ status: f.status.value, courier: f.courier.value.trim(), tracking: f.tracking.value.trim(), admin_memo: f.admin_memo.value }).eq('id', o.id).select().single();
        if (w.error) return msg($('#o-msg'), tr('err') + w.error.message);
        ORDERS = ORDERS.map(function (x) { return x.id === o.id ? w.data : x; }); render(); open(w.data); msg($('#o-msg'), tr('saved'), true);
      };
    }
    $('#o-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(ORDERS.filter(function (o) { return o.id === r.dataset.id; })[0]); });
    $('#o-s').onchange = render; $('#o-q').oninput = render; $('#o-reload').onclick = loadOrders;
    $('#o-csv').onclick = function () { csv('bistra-orders', ['created_at', 'order_no', 'status', 'buyer_name', 'buyer_phone', 'buyer_email', 'zip', 'address', 'address2', 'depositor', 'items', 'subtotal', 'ship_fee', 'total', 'courier', 'tracking', 'admin_memo'], ORDERS); };
    render();
  }

  /* ---------- settlements ---------- */
  async function loadSettle() {
    var v = $('#v-settle');
    if (!MERCHANTS.length) await fetchMerchants();
    var mname = {}, mrow = {}; MERCHANTS.forEach(function (m) { mname[m.id] = m.name; mrow[m.id] = m; });
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth() - 1, 1), last = new Date(now.getFullYear(), now.getMonth(), 0);
    var ps = v.dataset.ps || today(first), pe = v.dataset.pe || today(last);
    var r = await sb.from('bistra_settlements').select('*').order('period_end', { ascending: false }).order('created_at', { ascending: false }).limit(500);
    var rows = r.data || [];
    v.innerHTML = '<div class="toolbar"><b>' + tr('se_period') + '</b><input type="date" id="se-s" value="' + ps + '"><span>~</span><input type="date" id="se-e" value="' + pe + '">' + (canEdit() ? '<button class="a-btn" id="se-gen">' + tr('se_gen') + '</button>' : '') + '<button class="a-btn ghost" id="se-csv">' + tr('csv') + '</button><span class="msg" id="se-msg"></span></div><p class="hint" style="margin-bottom:12px">' + tr('se_note') + '</p>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('se_period') + '</th><th>' + tr('pr_merchant') + '</th><th class="right">' + tr('se_gross') + '</th><th class="right">' + tr('se_comm') + '</th><th class="right">' + tr('se_payout') + '</th><th>' + tr('se_status') + '</th></tr></thead><tbody id="se-body"></tbody></table></div><aside class="detail a-card" id="se-detail" hidden></aside></div>';
    $('#se-body').innerHTML = rows.map(function (s) { return '<tr data-id="' + s.id + '"><td class="small">' + s.period_start + ' ~ ' + s.period_end + '</td><td>' + esc(mname[s.merchant_id] || '-') + '</td><td class="right num">' + won(s.gross) + '</td><td class="right num">' + won(s.commission) + '</td><td class="right num"><b>' + won(s.payout) + '</b></td><td><span class="pill ' + (s.status === 'paid' ? 'replied' : s.status === 'confirmed' ? 'review' : 'new') + '">' + tr('ss_' + s.status) + '</span></td></tr>'; }).join('');
    var g = $('#se-gen'); if (g) g.onclick = async function () {
      v.dataset.ps = $('#se-s').value; v.dataset.pe = $('#se-e').value;
      var w = await sb.rpc('bistra_settle_generate', { p_start: v.dataset.ps, p_end: v.dataset.pe });
      if (w.error) return err(w.error); loadSettle().then(function () { msg($('#se-msg'), w.data + tr('se_gen_done'), true); });
    };
    $('#se-csv').onclick = function () { csv('bistra-settlements', ['period_start', 'period_end', 'merchant', 'orders_count', 'gross', 'refunds', 'commission_rate', 'commission', 'ad_spend', 'ship_cost', 'adjust', 'payout', 'status', 'paid_at', 'memo'], rows.map(function (s) { return Object.assign({ merchant: mname[s.merchant_id] }, s); })); };
    $('#se-body').addEventListener('click', function (e) {
      var tr_ = e.target.closest('tr'); if (!tr_) return; var s = rows.filter(function (x) { return x.id === tr_.dataset.id; })[0]; var m = mrow[s.merchant_id] || {};
      var d = $('#se-detail'); d.hidden = false; var lock = s.status !== 'draft' || !canEdit();
      d.innerHTML = '<div class="print-only"><h1>BISTRA KOREA — ' + tr('se_head') + '</h1></div><h2>' + esc(m.name || '-') + '</h2><p class="small muted">' + s.period_start + ' ~ ' + s.period_end + ' · ' + tr('se_orders') + ' ' + s.orders_count + ' · ' + tr('ss_' + s.status) + '</p>' +
        '<form id="se-form" class="stack"><table class="mini-tbl"><tr><td>' + tr('se_gross') + '</td><td>' + won(s.gross) + '</td></tr><tr><td>' + tr('se_refund') + ' (' + tr('m_memo') + ')</td><td>' + won(s.refunds) + '</td></tr><tr><td>' + tr('se_comm') + ' ' + s.commission_rate + '%</td><td>− ' + won(s.commission) + '</td></tr></table>' +
        '<div class="row2"><label>' + tr('se_ad') + '<input type="number" name="ad_spend" value="' + s.ad_spend + '"' + (lock ? ' disabled' : '') + '></label><label>' + tr('se_ship') + '<input type="number" name="ship_cost" value="' + s.ship_cost + '"' + (lock ? ' disabled' : '') + '></label><label>' + tr('se_adjust') + '<input type="number" name="adjust" value="' + s.adjust + '"' + (lock ? ' disabled' : '') + '></label><label>' + tr('se_payout') + '<input readonly name="payout" value="' + won(s.payout) + '"></label></div>' +
        '<label>' + tr('m_memo') + '<textarea name="memo" rows="2"' + (lock ? ' disabled' : '') + '>' + esc(s.memo) + '</textarea></label>' +
        '<p class="small">' + tr('m_bank') + ': ' + esc(m.bank) + ' ' + esc(m.account) + ' (' + esc(m.holder) + ')</p>' +
        '<div class="row no-print">' + (!lock ? '<button class="a-btn" type="submit">' + tr('save') + '</button><button class="a-btn ghost" type="button" id="se-cf">' + tr('se_confirm') + '</button>' : '') + (s.status === 'confirmed' && canEdit() ? '<button class="a-btn" type="button" id="se-pd">' + tr('se_pay') + '</button>' : '') + '<button class="a-btn ghost" type="button" onclick="window.print()">' + tr('se_print') + '</button></div><p class="msg" id="se-m"></p></form>' +
        '<h3 class="small muted" style="margin-top:14px">' + tr('se_lines') + '</h3><table class="mini-tbl">' + (s.lines || []).map(function (l) { return '<tr><td>' + esc(l.order_no) + ' · ' + esc(l.name) + ' × ' + l.qty + (l.status === 'refunded' ? ' (' + tr('os_refunded') + ')' : '') + '</td><td>' + won(l.amount) + '</td></tr>'; }).join('') + '</table>';
      var f = $('#se-form');
      var calc = function () { return s.gross - s.commission - (+f.ad_spend.value || 0) - (+f.ship_cost.value || 0) + (+f.adjust.value || 0); };
      if (!lock) { ['ad_spend', 'ship_cost', 'adjust'].forEach(function (n) { f[n].oninput = function () { f.payout.value = won(calc()); }; }); }
      var save = async function (extra) {
        var row = Object.assign({ ad_spend: +f.ad_spend.value || 0, ship_cost: +f.ship_cost.value || 0, adjust: +f.adjust.value || 0, payout: calc(), memo: f.memo.value, updated_at: new Date().toISOString() }, extra || {});
        var w = await sb.from('bistra_settlements').update(row).eq('id', s.id); if (w.error) return err(w.error); loadSettle();
      };
      f.onsubmit = function (e) { e.preventDefault(); save(); };
      var cf = $('#se-cf'); if (cf) cf.onclick = function () { if (confirm(tr('se_confirm') + '?')) save({ status: 'confirmed' }); };
      var pd = $('#se-pd'); if (pd) pd.onclick = async function () { if (!confirm(tr('se_pay') + '?')) return; var w = await sb.from('bistra_settlements').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', s.id); if (w.error) return err(w.error); loadSettle(); };
    });
  }

  /* ---------- mall settings ---------- */
  async function loadMallset() {
    var v = $('#v-mallset');
    var r = await sb.from('bistra_settings').select('value').eq('key', 'mall').maybeSingle();
    var m = (r.data && r.data.value) || {}; var ro = canEdit() ? '' : ' disabled';
    v.innerHTML = '<form class="a-card stack narrow" id="ms-form" style="max-width:640px"><h2>' + tr('ms_head') + '</h2><label class="switch"><input type="checkbox" name="open"' + (m.open ? ' checked' : '') + ro + '> ' + tr('ms_open') + '</label><p class="hint">' + tr('ms_open_d') + '</p>' +
      '<div class="row2"><label>' + tr('ms_bank') + '<input name="bank" value="' + esc(m.bank) + '"' + ro + '></label><label>' + tr('ms_holder') + '<input name="holder" value="' + esc(m.holder) + '"' + ro + '></label></div><label>' + tr('ms_account') + '<input name="account" value="' + esc(m.account) + '"' + ro + '></label>' +
      '<div class="row2"><label>' + tr('ms_fee') + '<input type="number" name="ship_fee" value="' + (m.ship_fee || 0) + '"' + ro + '></label><label>' + tr('ms_free') + '<input type="number" name="free_over" value="' + (m.free_over || 0) + '"' + ro + '></label></div>' +
      '<label>' + tr('ms_notice') + '<textarea name="notice" rows="2"' + ro + '>' + esc(m.notice) + '</textarea></label>' + (canEdit() ? '<button class="a-btn" type="submit">' + tr('save') + '</button>' : '') + '<p class="msg" id="ms-msg"></p>' +
      '<p class="small"><a href="' + SITE_ROOT + 'ko/mall.html" target="_blank" rel="noopener">' + tr('t_mallset') + ' → ' + tr('open_site') + '</a></p></form>';
    $('#ms-form').onsubmit = async function (e) {
      e.preventDefault(); var f = this;
      var val = { open: f.open.checked, bank: f.bank.value.trim(), account: f.account.value.trim(), holder: f.holder.value.trim(), ship_fee: +f.ship_fee.value || 0, free_over: +f.free_over.value || 0, notice: f.notice.value.trim() };
      if (val.open && (!val.bank || !val.account || !val.holder)) return msg($('#ms-msg'), tr('ms_need_bank'));
      var w = await sb.from('bistra_settings').upsert({ key: 'mall', value: val, is_public: true, updated_at: new Date().toISOString() });
      msg($('#ms-msg'), w.error ? tr('err') + w.error.message : tr('saved'), !w.error);
    };
  }

  window.BA.h = { fieldHtml: fieldHtml, readForm: readForm, csv: csv, err: err, won: won, num: num, today: today, canEdit: canEdit, role: role, imgUrl: imgUrl, SITE_ROOT: SITE_ROOT, fetchMerchants: fetchMerchants, merchants: function () { return MERCHANTS; } };
  window.BA.tabs = { dash: loadDash, seo: loadSeo, pseo: loadPseo, merchants: loadMerchants, products: loadProducts, orders: loadOrders, settle: loadSettle, mallset: loadMallset };
  window.BA.init = function (core) {
    C = core; sb = C.sb; tr = C.tr; esc = C.esc; $ = C.$; $$ = C.$$; fmt = C.fmt; msg = C.msg;
    ['ko', 'ja', 'en', 'zh'].forEach(function (l) { var src = I2[l] || I2.en; C.I[l] = C.I[l] || {}; Object.keys(src).forEach(function (k) { if (!(k in C.I[l])) C.I[l][k] = src[k]; }); });
    $$('#tabs button').forEach(function (b) { if (!b._bound) { b._bound = true; } });
  };
})();
