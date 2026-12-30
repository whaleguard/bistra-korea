/* BISTRA KOREA admin v4 — three admin sections (영업·홈페이지 / 라이브 방송 / 몰) and the pages that were missing:
   section overviews, merchant onboarding board, merchant restrictions, live applications, live-show orders and shipping,
   mall shipping board, products by merchant. Every number shown comes from the database; nothing is made up.
   Loads after admin3.js, before admin.js. */
(function () {
  'use strict';
  window.BA = window.BA || {};
  var C, H, sb, tr, esc, $, $$, fmt, msg;
  var DAY = 864e5;
  var STAGES = ['lead', 'consult', 'contract', 'prepare', 'live', 'paused', 'ended'];
  var PAID = ['paid', 'preparing', 'shipped', 'delivered', 'confirmed'];
  var COURIERS = [['cj', 'CJ대한통운'], ['hanjin', '한진택배'], ['lotte', '롯데택배'], ['epost', '우체국택배'], ['logen', '로젠택배'], ['kdexp', '경동택배'], ['cu', 'CU편의점택배'], ['gs', 'GS Postbox']];
  var LIVE_KINDS = ['center', 'creator'];

  var I4 = {
    ko: {
      sec_sales: '영업·홈페이지', sec_live: '라이브 방송', sec_mall: '틱톡샵',
      g_s_overview: '현황', g_l_overview: '현황', g_m_overview: '현황', g_conf: '설정', g_l_show: '방송', g_l_order: '주문·배송', g_m_goods: '상품', g_m_order: '주문·배송', g_m_money: '마케팅·정산', g_site: '홈페이지', g_sales: '영업·입점',
      t_salesdash: '영업 현황', t_onboard: '입점 심사', t_restrict: '입점 제한·중지', t_dash: '접속 통계', t_livedash: '라이브 현황', t_lives: '방송 편성', t_liveapply: '방송 신청', t_liveorders: '방송 주문', t_liveship: '방송 주문 배송',
      t_malldash: '틱톡샵 현황', t_products: '상품 등록·관리', t_bymerchant: '입점사별 상품', t_shipping: '배송 관리',
      // site settings
      t_siteset: '사이트 설정', ss_verify: '검색엔진 인증 태그', ss_verify_p: '각 검색엔진 웹마스터 도구에서 「HTML 태그(메타 태그)」 방식을 고르고 받은 코드를 붙여 넣으세요. 메타 태그 전체를 붙여 넣어도 코드만 저장됩니다. 저장하면 보통 15~30분 안에 모든 페이지 &lt;head&gt;에 자동으로 들어갑니다.',
      ss_console: '콘솔 열기', ss_live: '사이트 반영됨', ss_pending: '반영 대기', ss_empty: '미입력', ss_bad: '형식 확인', ss_ok: '형식 정상',
      ss_an: '분석·광고 태그', ss_an_p: '아이디만 넣으면 홈페이지와 틱톡샵 모든 페이지에 태그가 붙습니다. 저장 즉시(방문자 기준 최대 5분) 적용됩니다.', ss_ga4: 'Google 애널리틱스 4 측정 ID (G-로 시작)', ss_naver_wa: '네이버 애널리틱스 사이트 ID', ss_tiktok: 'TikTok 픽셀 ID', ss_meta: 'Meta(페이스북) 픽셀 ID',
      ss_fab: '떠 있는 상담 버튼', ss_fab_p: '화면 아래 구석에 따라다니는 버튼입니다. 저장 즉시(방문자 기준 최대 5분) 적용됩니다.', ss_on: '사용', ss_off: '사용 안 함', ss_kakao: '카카오톡 채널', ss_kakao_url: '채널 주소 (예: https://pf.kakao.com/_xxxxx/chat)', ss_call: '전화 버튼', ss_tel: '전화번호 (예: 02-1234-5678)',
      ss_side: '버튼 위치', ss_right: '오른쪽', ss_left: '왼쪽', ss_where: '표시할 곳', ss_all: '홈페이지 + 틱톡샵', ss_site: '홈페이지만', ss_mall: '틱톡샵만', ss_mobile: '모바일에서만 보이기', ss_preview: '미리보기',
      ss_save: '저장', ss_saved: '저장했습니다. 분석 태그와 버튼은 곧 적용되고, 검색엔진 인증 태그는 15~30분 안에 반영됩니다.', ss_bad_kakao: '카카오톡 채널 주소는 https://pf.kakao.com/ 또는 https://open.kakao.com/ 으로 시작해야 합니다.', ss_bad_tel: '전화번호를 확인해 주세요.', ss_bad_field: '형식이 맞지 않는 항목이 있습니다: ',
      // sales overview
      sd_new: '새 문의', sd_review: '답장 대기 문의', sd_week: '최근 7일 문의', sd_pipeline: '입점 진행 중', sd_livem: '운영 중 입점사', sd_restricted: '중지·종료', sd_expiring: '계약 만료 30일 이내', sd_views7: '최근 7일 페이지뷰',
      sd_recent: '처리할 문의', sd_bykind: '문의 유형 (전체)', sd_funnel: '입점 단계', sd_go_inq: '문의 전체 보기', sd_go_board: '입점 심사 보드', sd_none: '없습니다.',
      // onboarding
      ob_inbox: '입점 문의 (미등록)', ob_lead_hint: '입점·해외진출 문의 중 아직 입점사로 등록되지 않은 건입니다.', ob_make: '입점사로 등록', ob_made: '입점사로 등록했습니다.', ob_prev: '◀', ob_next: '▶', ob_detail: '상세', ob_more: '건 더 있음', ob_move_fail: '단계를 바꾸지 못했습니다: ',
      // restrictions
      rs_lead: '판매를 멈춰야 하는 입점사를 관리합니다. 「판매 중지」를 누르면 입점사 단계가 중지로 바뀌고, 그 입점사의 판매중 상품이 모두 중지되어 틱톡샵에서 내려갑니다.',
      rs_expiring: '계약 만료 임박·경과 (운영 중)', rs_stopped: '중지·종료된 입점사', rs_live_products: '판매중 상품', rs_paused_products: '중지된 상품', rs_cend: '계약 종료', rs_days: '일 남음', rs_over: '일 지남',
      rs_pause: '판매 중지', rs_resume: '운영 재개', rs_relist: '중지 상품 다시 판매', rs_end: '종료 처리', rs_reason: '사유를 적어 주세요 (입점사 메모에 기록됩니다)', rs_done_pause: '판매 중지: 상품 {n}개를 내렸습니다.', rs_done_relist: '상품 {n}개를 다시 판매중으로 바꿨습니다.', rs_done: '처리했습니다.',
      rs_relist_q: '이 입점사의 중지된 상품을 모두 판매중으로 바꿉니다. 다른 이유로 중지한 상품도 함께 바뀝니다. 계속할까요?', rs_none: '해당 입점사가 없습니다.',
      // live overview
      ld_now: '지금 방송 중', ld_next: '다가오는 방송', ld_sched: '예정 방송', ld_apps: '새 방송 신청', ld_orders7: '최근 7일 방송 주문', ld_amount7: '최근 7일 방송 매출', ld_week: '앞으로 14일 편성', ld_recent: '최근 방송 성과', ld_none_now: '지금 진행 중인 방송이 없습니다.',
      ld_note: '방송 주문은 방송 시간(시작~종료, 종료가 없으면 시작 후 3시간) 안에 들어온 주문 중 그 방송에 연결된 상품이 들어 있는 주문입니다. 주문 시각으로 추정한 값입니다.',
      ld_go: '편성 보기', ld_orders: '주문', ld_amount: '결제 금액', ld_qty: '수량',
      // live applications
      la_lead: '홈페이지에서 들어온 라이브센터 방문·방송 신청과 크리에이터 신청입니다. 상태·담당자·메모는 문의 메뉴와 같은 기록을 씁니다.', la_to_live: '방송 편성으로 등록', la_kinds: '신청 유형', la_all: '전체',
      // live orders
      lo_pick: '방송 선택', lo_window: '집계 시간', lo_by_product: '상품별', lo_open: '주문 열기', lo_none: '이 방송 시간에 들어온 방송 상품 주문이 없습니다.', lo_no_lives: '등록된 방송이 없습니다. 방송 편성에서 먼저 등록하세요.', lo_all30: '최근 30일 전체 방송',
      // shipping
      sh_lead: '결제가 끝나 출고를 기다리는 주문입니다. 택배사와 송장번호를 넣고 「출고」를 누르면 남은 상품 전체가 한 번에 출고 처리됩니다. 입점사별로 나눠 보내려면 주문을 열어 처리하세요.',
      sh_to_ship: '출고 대기', sh_in_transit: '배송중', sh_waiting: '대기', sh_days: '일', sh_merchants: '입점사', sh_ship: '출고', sh_prepare: '준비중', sh_bulk: '송장 일괄 등록', sh_packing: '출고 목록 CSV', sh_done: '출고 처리했습니다.', sh_none: '출고할 주문이 없습니다.', sh_none2: '배송 중인 주문이 없습니다.', sh_track: '배송 조회',
      // mall overview
      md_today: '오늘 주문', md_7: '최근 7일 매출', md_30: '최근 30일 매출', md_aov: '30일 객단가', md_daily: '최근 30일 일별 결제 금액', md_low: '재고 부족 (5개 이하 · 판매중)', md_recent: '최근 주문', md_pstat: '상품 상태', md_note: '매출은 결제 완료 이후 상태(입금 확인·준비·배송·완료·구매확정)인 주문 금액 합계입니다.',
      // by merchant
      bm_lead: '입점사별로 등록된 상품과 판매 현황입니다. 행을 누르면 그 입점사의 상품 목록으로 이동합니다.', bm_total: '전체', bm_live: '판매중', bm_review: '심사중', bm_draft: '작성중', bm_paused: '중지', bm_stock: '총 재고', bm_low: '재고 부족', bm_sales30: '30일 판매액', bm_none_m: '(입점사 미지정)', bm_info: '입점사 정보'
    },
    en: {
      sec_sales: 'Sales & website', sec_live: 'Live shows', sec_mall: 'TikTok Shop',
      g_s_overview: 'Overview', g_l_overview: 'Overview', g_m_overview: 'Overview', g_conf: 'Settings', g_l_show: 'Shows', g_l_order: 'Orders & shipping', g_m_goods: 'Products', g_m_order: 'Orders & shipping', g_m_money: 'Marketing & payouts', g_site: 'Website', g_sales: 'Sales & merchants',
      t_salesdash: 'Sales overview', t_onboard: 'Onboarding', t_restrict: 'Restrictions', t_dash: 'Traffic', t_livedash: 'Live overview', t_lives: 'Schedule', t_liveapply: 'Show requests', t_liveorders: 'Show orders', t_liveship: 'Show shipping',
      t_malldash: 'TikTok Shop overview', t_products: 'Products', t_bymerchant: 'By merchant', t_shipping: 'Shipping',
      t_siteset: 'Site settings', ss_verify: 'Search engine verification', ss_verify_p: 'In each webmaster console choose the “HTML tag” method and paste the code (a whole meta tag is fine). Saved codes are added to every page head automatically, usually within 15–30 minutes.',
      ss_console: 'Open console', ss_live: 'Live on site', ss_pending: 'Waiting to publish', ss_empty: 'Not set', ss_bad: 'Check format', ss_ok: 'Valid',
      ss_an: 'Analytics & ad tags', ss_an_p: 'Enter IDs only; tags are added to every homepage and TikTok Shop page within about 5 minutes.', ss_ga4: 'Google Analytics 4 measurement ID (G-…)', ss_naver_wa: 'Naver Analytics site ID', ss_tiktok: 'TikTok Pixel ID', ss_meta: 'Meta Pixel ID',
      ss_fab: 'Floating contact buttons', ss_fab_p: 'Buttons that stay in the bottom corner. Applied within about 5 minutes.', ss_on: 'On', ss_off: 'Off', ss_kakao: 'KakaoTalk channel', ss_kakao_url: 'Channel URL (e.g. https://pf.kakao.com/_xxxxx/chat)', ss_call: 'Call button', ss_tel: 'Phone number',
      ss_side: 'Position', ss_right: 'Right', ss_left: 'Left', ss_where: 'Show on', ss_all: 'Homepage + TikTok Shop', ss_site: 'Homepage only', ss_mall: 'TikTok Shop only', ss_mobile: 'Mobile only', ss_preview: 'Preview',
      ss_save: 'Save', ss_saved: 'Saved. Tags and buttons apply shortly; verification tags publish within 15–30 minutes.', ss_bad_kakao: 'The KakaoTalk URL must start with https://pf.kakao.com/ or https://open.kakao.com/.', ss_bad_tel: 'Check the phone number.', ss_bad_field: 'Invalid format: ',
      sd_new: 'New inquiries', sd_review: 'Awaiting reply', sd_week: 'Inquiries (7 days)', sd_pipeline: 'Onboarding', sd_livem: 'Active merchants', sd_restricted: 'Paused / ended', sd_expiring: 'Contracts ending ≤30 days', sd_views7: 'Page views (7 days)',
      sd_recent: 'Inquiries to handle', sd_bykind: 'Inquiry types (all)', sd_funnel: 'Merchant stages', sd_go_inq: 'All inquiries', sd_go_board: 'Onboarding board', sd_none: 'None.',
      ob_inbox: 'Merchant inquiries (not registered)', ob_lead_hint: 'Expansion inquiries not yet registered as merchants.', ob_make: 'Register merchant', ob_made: 'Merchant registered.', ob_prev: '◀', ob_next: '▶', ob_detail: 'Details', ob_more: ' more', ob_move_fail: 'Could not change stage: ',
      rs_lead: 'Manage merchants whose sales must stop. “Pause sales” sets the merchant to paused and pauses all of its live products, removing them from the mall.',
      rs_expiring: 'Contracts ending soon or ended (active)', rs_stopped: 'Paused or ended merchants', rs_live_products: 'Live products', rs_paused_products: 'Paused products', rs_cend: 'Contract end', rs_days: ' days left', rs_over: ' days ago',
      rs_pause: 'Pause sales', rs_resume: 'Resume', rs_relist: 'Relist paused products', rs_end: 'End', rs_reason: 'Reason (saved to the merchant memo)', rs_done_pause: 'Paused: {n} products removed.', rs_done_relist: '{n} products set live again.', rs_done: 'Done.',
      rs_relist_q: 'All paused products of this merchant will go live, including ones paused for other reasons. Continue?', rs_none: 'No merchants.',
      ld_now: 'On air now', ld_next: 'Next show', ld_sched: 'Scheduled', ld_apps: 'New show requests', ld_orders7: 'Show orders (7 days)', ld_amount7: 'Show sales (7 days)', ld_week: 'Next 14 days', ld_recent: 'Recent shows', ld_none_now: 'No show is on air.',
      ld_note: 'Show orders are orders placed during the show (start to end, or 3 hours after start) that contain a product linked to the show. Estimated from order time.',
      ld_go: 'Open schedule', ld_orders: 'Orders', ld_amount: 'Paid amount', ld_qty: 'Qty',
      la_lead: 'Studio visit / broadcast requests and creator applications from the website. Status, assignee and memo are shared with Inquiries.', la_to_live: 'Add to schedule', la_kinds: 'Type', la_all: 'All',
      lo_pick: 'Show', lo_window: 'Window', lo_by_product: 'By product', lo_open: 'Open order', lo_none: 'No show-product orders during this show.', lo_no_lives: 'No shows yet. Add one in Schedule first.', lo_all30: 'All shows, last 30 days',
      sh_lead: 'Paid orders waiting to ship. Enter courier and tracking number, then “Ship” ships all remaining items. To split by merchant, open the order.',
      sh_to_ship: 'To ship', sh_in_transit: 'In transit', sh_waiting: 'Waiting', sh_days: 'd', sh_merchants: 'Merchants', sh_ship: 'Ship', sh_prepare: 'Preparing', sh_bulk: 'Bulk tracking upload', sh_packing: 'Packing list CSV', sh_done: 'Shipped.', sh_none: 'Nothing to ship.', sh_none2: 'Nothing in transit.', sh_track: 'Track',
      md_today: 'Orders today', md_7: 'Sales (7 days)', md_30: 'Sales (30 days)', md_aov: 'Avg. order (30 days)', md_daily: 'Daily paid amount, last 30 days', md_low: 'Low stock (≤5, live)', md_recent: 'Recent orders', md_pstat: 'Product status', md_note: 'Sales = total of orders that are paid or later (paid, preparing, shipped, delivered, confirmed).',
      bm_lead: 'Products and sales per merchant. Click a row to see that merchant’s products.', bm_total: 'Total', bm_live: 'Live', bm_review: 'Review', bm_draft: 'Draft', bm_paused: 'Paused', bm_stock: 'Stock', bm_low: 'Low stock', bm_sales30: 'Sales (30 days)', bm_none_m: '(no merchant)', bm_info: 'Merchant'
    }
  };
  I4.ja = Object.assign({}, I4.en, {
    sec_sales: '営業・ホームページ', sec_live: 'ライブ配信', sec_mall: 'TikTok Shop',
    g_s_overview: '現況', g_l_overview: '現況', g_m_overview: '現況', g_conf: '設定', g_l_show: '配信', g_l_order: '注文・配送', g_m_goods: '商品', g_m_order: '注文・配送', g_m_money: 'マーケティング・精算', g_site: 'ホームページ', g_sales: '営業・出店',
    t_salesdash: '営業現況', t_onboard: '出店審査', t_restrict: '出店制限・停止', t_dash: 'アクセス統計', t_livedash: 'ライブ現況', t_lives: '配信編成', t_liveapply: '配信申込', t_liveorders: '配信注文', t_liveship: '配信注文の配送',
    t_malldash: 'TikTok Shop現況', t_siteset: 'サイト設定', t_products: '商品登録・管理', t_bymerchant: '出店者別商品', t_shipping: '配送管理'
  });
  I4.zh = Object.assign({}, I4.en, {
    sec_sales: '销售·官网', sec_live: '直播', sec_mall: 'TikTok Shop',
    g_s_overview: '概况', g_l_overview: '概况', g_m_overview: '概况', g_conf: '设置', g_l_show: '直播', g_l_order: '订单·配送', g_m_goods: '商品', g_m_order: '订单·配送', g_m_money: '营销·结算', g_site: '官网', g_sales: '销售·入驻',
    t_salesdash: '销售概况', t_onboard: '入驻审核', t_restrict: '入驻限制·暂停', t_dash: '访问统计', t_livedash: '直播概况', t_lives: '直播排期', t_liveapply: '直播申请', t_liveorders: '直播订单', t_liveship: '直播订单配送',
    t_malldash: 'TikTok Shop概况', t_siteset: '网站设置', t_products: '商品管理', t_bymerchant: '按商家商品', t_shipping: '配送管理'
  });

  /* ---------- helpers ---------- */
  function won(n) { return H.won(n); }
  function num(n) { return H.num(n); }
  function t4(k, vars) { var s = tr(k); Object.keys(vars || {}).forEach(function (x) { s = s.replace('{' + x + '}', vars[x]); }); return s; }
  function kpi(label, value, go, warn) { return '<' + (go ? 'button type="button" data-go="' + go + '"' : 'div') + ' class="kpi' + (warn ? ' warn' : '') + '"><span>' + esc(label) + '</span><b class="num">' + value + '</b></' + (go ? 'button' : 'div') + '>'; }
  function bindGo(root) { $$('[data-go]', root).forEach(function (b) { b.onclick = function () { C.openTab(b.dataset.go); }; }); }
  function card(title, body, extra) { return '<div class="a-card"><div class="card-h"><h2>' + esc(title) + '</h2>' + (extra || '') + '</div>' + body + '</div>'; }
  function none() { return '<p class="muted">' + esc(tr('sd_none')) + '</p>'; }
  function loading(v) { v.innerHTML = '<p class="muted">…</p>'; }
  function fail(v, e) { v.innerHTML = '<p class="msg">' + esc(tr('err') + (e && e.message ? e.message : e)) + '</p>'; }
  async function q(p) { var r = await p; if (r.error) throw r.error; return r.data || []; }
  function day(d) { var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function kindName(k) { var K = { brand: '입점·해외진출', ads: '광고대행', center: '라이브센터 방문', creator: '크리에이터', partner: '파트너', invest: '투자·제휴', logistics: '물류', general: '일반' }; return K[k] || k; }
  function stageName(s) { return tr('st_' + s); }
  function openOrder(id) { $('#v-orders').dataset.open = id; C.openTab('orders'); }
  function openMerchant(id) { $('#v-merchants').dataset.open = id; C.openTab('merchants'); }
  function courierSel(name) { return '<select name="' + name + '" aria-label="' + esc(tr('o_courier')) + '">' + COURIERS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '</select>'; }
  function trackUrl(c, t) {
    var u = { cj: 'https://trace.cjlogistics.com/next/tracking.html?wblNo=', hanjin: 'https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2=', lotte: 'https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo=', epost: 'https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1=', logen: 'https://www.ilogen.com/web/personal/trace/', kdexp: 'https://kdexp.com/service/delivery/etc/delivery.do?barcode=' }[c];
    return u && t ? u + encodeURIComponent(t) : '';
  }
  function barSvg(rows, key, label) {
    var max = Math.max.apply(null, [1].concat(rows.map(function (r) { return r[key]; }))), bw = 100 / Math.max(rows.length, 1);
    return '<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="' + esc(label) + '">' + rows.map(function (d, i) {
      var h = d[key] / max * 36; return '<rect x="' + (i * bw + bw * .15) + '" y="' + (38 - h) + '" width="' + (bw * .7) + '" height="' + Math.max(h, d[key] ? .6 : 0) + '" fill="#FE2C55"><title>' + d.day + ' · ' + won(d[key]) + ' · ' + d.n + '</title></rect>';
    }).join('') + '</svg>';
  }
  async function inChunks(table, col, ids, select) {
    var out = [];
    for (var i = 0; i < ids.length; i += 150) out = out.concat(await q(sb.from(table).select(select || '*').in(col, ids.slice(i, i + 150))));
    return out;
  }

  /* ---------- live-show order attribution (derived from order time + products linked to the show) ---------- */
  function liveEnd(l) { return l.ends_at ? new Date(l.ends_at).getTime() : new Date(l.starts_at).getTime() + 3 * 3600e3; }
  async function liveOrders(lives) {
    lives = lives.filter(function (l) { return l.starts_at && (l.product_ids || []).length; });
    if (!lives.length) return { byLive: {}, orders: {}, items: {} };
    var from = Math.min.apply(null, lives.map(function (l) { return new Date(l.starts_at).getTime(); }));
    var to = Math.max.apply(null, lives.map(liveEnd));
    var orders = await q(sb.from('bistra_orders').select('*').gte('created_at', new Date(from).toISOString()).lte('created_at', new Date(to).toISOString()).order('created_at', { ascending: false }).limit(3000));
    if (!orders.length) return { byLive: {}, orders: {}, items: {} };
    var items = await inChunks('bistra_order_items', 'order_id', orders.map(function (o) { return o.id; }));
    var prods = await q(sb.from('bistra_products').select('id,sku,name'));
    var skuOf = {}; prods.forEach(function (p) { skuOf[p.id] = p.sku; });
    var byOrder = {}; items.forEach(function (i) { (byOrder[i.order_id] = byOrder[i.order_id] || []).push(i); });
    var byLive = {}, omap = {};
    orders.forEach(function (o) { omap[o.id] = o; });
    lives.forEach(function (l) {
      var s = new Date(l.starts_at).getTime(), e = liveEnd(l), pids = l.product_ids || [];
      var skus = pids.map(function (id) { return skuOf[id]; }).filter(Boolean);
      var res = [];
      orders.forEach(function (o) {
        var t = new Date(o.created_at).getTime(); if (t < s || t > e) return;
        var hit = (byOrder[o.id] || []).filter(function (i) { return (i.product_id && pids.indexOf(i.product_id) >= 0) || (i.sku && skus.indexOf(i.sku) >= 0); });
        if (hit.length) res.push({ order: o, items: hit, amount: hit.reduce(function (a, i) { return a + (+i.amount || 0); }, 0), qty: hit.reduce(function (a, i) { return a + (+i.qty || 0); }, 0) });
      });
      byLive[l.id] = res;
    });
    return { byLive: byLive, orders: omap, items: byOrder };
  }
  function sumLive(rows) {
    var paid = rows.filter(function (r) { return PAID.indexOf(r.order.status) >= 0; });
    return { n: rows.length, paidN: paid.length, amount: paid.reduce(function (a, r) { return a + r.amount; }, 0), qty: paid.reduce(function (a, r) { return a + r.qty; }, 0) };
  }

  /* ======================= 1. 영업·홈페이지 ======================= */
  async function loadSalesDash() {
    var v = $('#v-salesdash'); loading(v);
    try {
      var inq = await q(sb.from('bistra_inquiries').select('id,ref,kind,status,name,company,created_at,lang').order('created_at', { ascending: false }).limit(3000));
      var ms = await q(sb.from('bistra_merchants').select('id,name,brand,stage,contract_end,updated_at'));
      var stats = null; try { var r = await sb.rpc('bistra_stats', { p_days: 7 }); if (!r.error) stats = r.data; } catch (e) { }
      var now = Date.now();
      var cnt = function (f) { return inq.filter(f).length; };
      var st = {}; ms.forEach(function (m) { st[m.stage] = (st[m.stage] || 0) + 1; });
      var exp = ms.filter(function (m) { return m.stage === 'live' && m.contract_end && new Date(m.contract_end).getTime() - now < 30 * DAY; });
      var byKind = {}; inq.forEach(function (x) { byKind[x.kind] = (byKind[x.kind] || 0) + 1; });
      var todo = inq.filter(function (x) { return x.status === 'new' || x.status === 'review'; }).slice(0, 8);
      var maxS = Math.max.apply(null, [1].concat(STAGES.map(function (s) { return st[s] || 0; })));
      v.innerHTML = '<div class="kpis kpis4">' +
        kpi(tr('sd_new'), num(cnt(function (x) { return x.status === 'new'; })), 'inq', true) + kpi(tr('sd_review'), num(cnt(function (x) { return x.status === 'review'; })), 'inq') +
        kpi(tr('sd_week'), num(cnt(function (x) { return now - new Date(x.created_at).getTime() < 7 * DAY; })), 'inq') +
        kpi(tr('sd_pipeline'), num(['lead', 'consult', 'contract', 'prepare'].reduce(function (a, s) { return a + (st[s] || 0); }, 0)), 'onboard') +
        kpi(tr('sd_livem'), num(st.live || 0), 'merchants') + kpi(tr('sd_restricted'), num((st.paused || 0) + (st.ended || 0)), 'restrict') +
        kpi(tr('sd_expiring'), num(exp.length), 'restrict', exp.length > 0) + (stats ? kpi(tr('sd_views7'), num((stats.totals || {}).views), 'dash') : '') + '</div>' +
        '<div class="cols2">' +
        card(tr('sd_recent'), todo.length ? '<table class="mini-tbl click">' + todo.map(function (x) { return '<tr data-ref="' + esc(x.ref) + '"><td><span class="pill ' + x.status + '">' + esc(C.stLabel(x.status)) + '</span> <b>' + esc(x.name) + '</b> <span class="muted small">' + esc(x.company) + '</span><br><span class="small muted">' + esc(kindName(x.kind)) + ' · ' + esc(fmt(x.created_at)) + '</span></td><td class="mono small">' + esc(x.ref) + '</td></tr>'; }).join('') + '</table>' : none(), '<button class="a-btn ghost sm" data-go="inq">' + esc(tr('sd_go_inq')) + '</button>') +
        card(tr('sd_funnel'), '<div class="hbars">' + STAGES.map(function (s) { var n = st[s] || 0; return '<div class="hbar"><span>' + esc(stageName(s)) + '</span><i style="width:' + (n / maxS * 100) + '%"></i><b class="num">' + num(n) + '</b></div>'; }).join('') + '</div>', '<button class="a-btn ghost sm" data-go="onboard">' + esc(tr('sd_go_board')) + '</button>') +
        '</div><div class="cols2" style="margin-top:16px">' +
        card(tr('sd_bykind'), Object.keys(byKind).length ? '<table class="mini-tbl">' + Object.keys(byKind).sort(function (a, b) { return byKind[b] - byKind[a]; }).map(function (k) { return '<tr><td>' + esc(kindName(k)) + '</td><td>' + num(byKind[k]) + '</td></tr>'; }).join('') + '</table>' : none()) +
        card(tr('sd_expiring'), exp.length ? '<table class="mini-tbl click">' + exp.map(function (m) { var d = Math.round((new Date(m.contract_end).getTime() - now) / DAY); return '<tr data-mid="' + m.id + '"><td><b>' + esc(m.name) + '</b> <span class="muted small">' + esc(m.brand) + '</span></td><td' + (d < 0 ? ' class="bad"' : '') + '>' + esc(m.contract_end) + ' · ' + (d < 0 ? -d + tr('rs_over') : d + tr('rs_days')) + '</td></tr>'; }).join('') + '</table>' : none()) +
        '</div>';
      bindGo(v);
      $$('tr[data-ref]', v).forEach(function (r) { r.onclick = function () { C.openTab('inq/' + r.dataset.ref); }; });
      $$('tr[data-mid]', v).forEach(function (r) { r.onclick = function () { openMerchant(r.dataset.mid); }; });
    } catch (e) { fail(v, e); }
  }

  async function loadOnboard() {
    var v = $('#v-onboard'); loading(v);
    try {
      var ms = await q(sb.from('bistra_merchants').select('*').order('updated_at', { ascending: false }));
      var inq = await q(sb.from('bistra_inquiries').select('id,ref,kind,status,name,company,email,phone,country,created_at,message').eq('kind', 'brand').in('status', ['new', 'review']).order('created_at', { ascending: false }).limit(300));
      var linked = {}; ms.forEach(function (m) { if (m.inquiry_ref) linked[String(m.inquiry_ref).trim()] = 1; });
      inq = inq.filter(function (x) { return !linked[x.ref]; });
      var ed = H.canEdit(), cols = ['lead', 'consult', 'contract', 'prepare', 'live'];
      var by = {}; ms.forEach(function (m) { (by[m.stage] = by[m.stage] || []).push(m); });
      var mcard = function (m) {
        var i = cols.indexOf(m.stage);
        return '<div class="b-card"><b>' + esc(m.name) + '</b>' + (m.is_sample ? ' <span class="pill">' + esc(tr('m_sample')) + '</span>' : '') + '<span class="small muted">' + esc([m.brand, (m.markets || []).join('·'), m.contact_name].filter(Boolean).join(' · ')) + '</span><span class="small muted">' + esc(fmt(m.updated_at)) + '</span>' +
          '<div class="row">' + (ed && i > 0 ? '<button class="a-btn ghost sm" data-mv="' + m.id + '" data-to="' + cols[i - 1] + '" aria-label="' + esc(stageName(cols[i - 1])) + '">' + tr('ob_prev') + '</button>' : '') + '<button class="a-btn ghost sm" data-open="' + m.id + '">' + esc(tr('ob_detail')) + '</button>' + (ed && i < cols.length - 1 ? '<button class="a-btn ghost sm" data-mv="' + m.id + '" data-to="' + cols[i + 1] + '" aria-label="' + esc(stageName(cols[i + 1])) + '">' + tr('ob_next') + '</button>' : '') + '</div></div>';
      };
      var col = function (title, n, body, hint) { return '<section class="b-col"><h3>' + esc(title) + ' <span class="pill">' + num(n) + '</span></h3>' + (hint ? '<p class="hint">' + esc(hint) + '</p>' : '') + body + '</section>'; };
      v.innerHTML = '<div class="toolbar">' + (ed ? '<button class="a-btn" id="ob-new">' + esc(tr('m_new')) + '</button>' : '') + '<button class="a-btn ghost" id="ob-reload">' + esc(tr('reload')) + '</button><p class="msg" id="ob-msg"></p></div><div class="board">' +
        col(tr('ob_inbox'), inq.length, inq.slice(0, 30).map(function (x) { return '<div class="b-card inbox"><b>' + esc(x.company || x.name) + '</b><span class="small muted">' + esc([x.name, x.country].filter(Boolean).join(' · ')) + '</span><span class="small muted mono">' + esc(x.ref) + ' · ' + esc(fmt(x.created_at)) + '</span>' + (x.message ? '<span class="small clamp">' + esc(x.message) + '</span>' : '') + (ed ? '<div class="row"><button class="a-btn sm" data-mk="' + x.id + '">' + esc(tr('ob_make')) + '</button></div>' : '') + '</div>'; }).join('') + (inq.length > 30 ? '<p class="hint">+' + (inq.length - 30) + tr('ob_more') + '</p>' : ''), tr('ob_lead_hint')) +
        cols.map(function (s) { var list = by[s] || []; var lim = s === 'live' ? 12 : 40; return col(stageName(s), list.length, list.slice(0, lim).map(mcard).join('') + (list.length > lim ? '<p class="hint">+' + (list.length - lim) + tr('ob_more') + '</p>' : '')); }).join('') + '</div>';
      $('#ob-reload').onclick = loadOnboard;
      var nb = $('#ob-new'); if (nb) nb.onclick = function () { C.openTab('merchants'); var b = $('#m-new'); if (b) b.click(); };
      $$('[data-open]', v).forEach(function (b) { b.onclick = function () { openMerchant(b.dataset.open); }; });
      $$('[data-mv]', v).forEach(function (b) {
        b.onclick = async function () {
          b.disabled = true;
          var w = await sb.from('bistra_merchants').update({ stage: b.dataset.to, updated_at: new Date().toISOString() }).eq('id', b.dataset.mv);
          if (w.error) { b.disabled = false; return msg($('#ob-msg'), tr('ob_move_fail') + w.error.message); }
          loadOnboard();
        };
      });
      $$('[data-mk]', v).forEach(function (b) {
        b.onclick = async function () {
          var x = inq.filter(function (z) { return z.id === b.dataset.mk; })[0]; if (!x) return;
          b.disabled = true;
          var w = await sb.from('bistra_merchants').insert({ name: x.company || x.name, contact_name: x.name, email: x.email || '', phone: x.phone || '', stage: 'lead', inquiry_ref: x.ref, markets: ['KR'], commission_rate: 0, settle_cycle: 'monthly', updated_at: new Date().toISOString() }).select().single();
          if (w.error) { b.disabled = false; return msg($('#ob-msg'), tr('err') + w.error.message); }
          if (x.status === 'new') await sb.from('bistra_inquiries').update({ status: 'review' }).eq('id', x.id);
          await loadOnboard(); msg($('#ob-msg'), tr('ob_made'), true);
        };
      });
    } catch (e) { fail(v, e); }
  }

  async function loadRestrict() {
    var v = $('#v-restrict'); loading(v);
    try {
      var ms = await q(sb.from('bistra_merchants').select('*').order('updated_at', { ascending: false }));
      var pr = await q(sb.from('bistra_products').select('id,merchant_id,status'));
      var pc = {}; pr.forEach(function (p) { var k = p.merchant_id; pc[k] = pc[k] || { live: 0, paused: 0 }; if (p.status === 'live') pc[k].live++; if (p.status === 'paused') pc[k].paused++; });
      var now = Date.now(), ed = H.canEdit();
      var exp = ms.filter(function (m) { return m.stage === 'live' && m.contract_end && new Date(m.contract_end).getTime() - now < 30 * DAY; });
      var stopped = ms.filter(function (m) { return m.stage === 'paused' || m.stage === 'ended'; });
      var row = function (m, mode) {
        var c = pc[m.id] || { live: 0, paused: 0 }, d = m.contract_end ? Math.round((new Date(m.contract_end).getTime() - now) / DAY) : null;
        var acts = !ed ? '' : mode === 'exp' ? '<button class="a-btn ghost sm danger" data-act="pause" data-id="' + m.id + '">' + esc(tr('rs_pause')) + '</button>' :
          (m.stage === 'paused' ? '<button class="a-btn ghost sm" data-act="resume" data-id="' + m.id + '">' + esc(tr('rs_resume')) + '</button><button class="a-btn ghost sm danger" data-act="end" data-id="' + m.id + '">' + esc(tr('rs_end')) + '</button>' : '') +
          (c.paused && m.stage !== 'ended' ? '<button class="a-btn ghost sm" data-act="relist" data-id="' + m.id + '">' + esc(tr('rs_relist')) + '</button>' : '') + (c.live ? '<button class="a-btn ghost sm danger" data-act="pause" data-id="' + m.id + '">' + esc(tr('rs_pause')) + '</button>' : '');
        return '<tr><td><a href="#" data-open="' + m.id + '"><b>' + esc(m.name) + '</b></a><br><span class="small muted">' + esc(m.brand) + '</span></td><td><span class="pill">' + esc(stageName(m.stage)) + '</span></td><td class="small' + (d != null && d < 0 ? ' bad' : '') + '">' + esc(m.contract_end || '-') + (d != null ? '<br>' + (d < 0 ? -d + tr('rs_over') : d + tr('rs_days')) : '') + '</td><td class="right num">' + num(c.live) + '</td><td class="right num">' + num(c.paused) + '</td><td class="small clamp">' + esc(m.memo) + '</td><td><div class="row">' + acts + '</div></td></tr>';
      };
      var tbl = function (rows, mode) { return rows.length ? '<div class="tbl-wrap"><table class="tbl static"><thead><tr><th>' + esc(tr('m_name')) + '</th><th>' + esc(tr('m_stage')) + '</th><th>' + esc(tr('rs_cend')) + '</th><th class="right">' + esc(tr('rs_live_products')) + '</th><th class="right">' + esc(tr('rs_paused_products')) + '</th><th>' + esc(tr('m_memo')) + '</th><th></th></tr></thead><tbody>' + rows.map(function (m) { return row(m, mode); }).join('') + '</tbody></table></div>' : '<p class="muted">' + esc(tr('rs_none')) + '</p>'; };
      v.innerHTML = '<p class="hint lead">' + esc(tr('rs_lead')) + '</p><p class="msg" id="rs-msg"></p><h2 class="sec-h">' + esc(tr('rs_expiring')) + '</h2>' + tbl(exp, 'exp') + '<h2 class="sec-h">' + esc(tr('rs_stopped')) + '</h2>' + tbl(stopped, 'stop');
      $$('[data-open]', v).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); openMerchant(a.dataset.open); }; });
      $$('[data-act]', v).forEach(function (b) {
        b.onclick = async function () {
          var m = ms.filter(function (x) { return x.id === b.dataset.id; })[0], act = b.dataset.act, M = $('#rs-msg'), stamp = '[' + day(Date.now()) + ' ' + tr('rs_' + act) + ']';
          try {
            if (act === 'relist') {
              if (!confirm(tr('rs_relist_q'))) return;
              var r1 = await q(sb.from('bistra_products').update({ status: 'live' }).eq('merchant_id', m.id).eq('status', 'paused').select('id'));
              await loadRestrict(); return msg($('#rs-msg'), t4('rs_done_relist', { n: r1.length }), true);
            }
            var reason = prompt(tr('rs_reason'), ''); if (reason === null) return;
            var memo = (stamp + ' ' + reason.trim() + '\n' + (m.memo || '')).slice(0, 4000);
            var stage = act === 'resume' ? 'live' : act === 'end' ? 'ended' : 'paused';
            await q(sb.from('bistra_merchants').update({ stage: stage, memo: memo, updated_at: new Date().toISOString() }).eq('id', m.id).select('id'));
            var n = 0;
            if (act === 'pause' || act === 'end') n = (await q(sb.from('bistra_products').update({ status: 'paused' }).eq('merchant_id', m.id).eq('status', 'live').select('id'))).length;
            await loadRestrict(); msg($('#rs-msg'), act === 'pause' ? t4('rs_done_pause', { n: n }) : tr('rs_done'), true);
          } catch (e) { msg(M, tr('err') + (e.message || e)); }
        };
      });
    } catch (e) { fail(v, e); }
  }

  /* ======================= 2. 라이브 방송 ======================= */
  async function loadLiveDash() {
    var v = $('#v-livedash'); loading(v);
    try {
      var LV = await q(sb.from('bistra_lives').select('*').order('starts_at', { ascending: true }));
      var apps = await q(sb.from('bistra_inquiries').select('id,status').in('kind', LIVE_KINDS).eq('status', 'new'));
      var now = Date.now();
      var onAir = LV.filter(function (l) { return l.status === 'live'; });
      var upcoming = LV.filter(function (l) { return l.status === 'scheduled' && new Date(l.starts_at).getTime() >= now - 3600e3; });
      var past = LV.filter(function (l) { return l.status !== 'hidden' && new Date(l.starts_at).getTime() <= now; }).slice(-8).reverse();
      var week = LV.filter(function (l) { return l.status !== 'hidden' && new Date(l.starts_at).getTime() >= now - 3600e3 && new Date(l.starts_at).getTime() < now + 14 * DAY; });
      var recent7 = LV.filter(function (l) { var s = new Date(l.starts_at).getTime(); return s <= now && s > now - 7 * DAY; });
      var att = await liveOrders(past.concat(recent7).concat(onAir));
      var s7 = sumLive([].concat.apply([], recent7.map(function (l) { return att.byLive[l.id] || []; })));
      var nx = upcoming[0];
      var groups = {}; week.forEach(function (l) { var d = day(l.starts_at); (groups[d] = groups[d] || []).push(l); });
      var lrow = function (l) { return '<a href="#" class="lv-row" data-lv="' + l.id + '"><span class="mono small">' + esc(fmt(l.starts_at).slice(11)) + '</span><b>' + esc(l.title) + '</b>' + (l.is_sample ? ' <span class="pill">' + esc(tr('m_sample')) + '</span>' : '') + '<span class="small muted">' + esc([l.host, l.platform].filter(Boolean).join(' · ')) + ' · ' + (l.product_ids || []).length + ' ' + esc(tr('lv_products')) + '</span><span class="pill ' + (l.status === 'live' ? 'new' : 'review') + '">' + esc(tr('lvs_' + l.status)) + '</span></a>'; };
      v.innerHTML = '<div class="kpis kpis4">' + kpi(tr('ld_now'), num(onAir.length), 'lives', onAir.length > 0) + kpi(tr('ld_sched'), num(upcoming.length), 'lives') + kpi(tr('ld_apps'), num(apps.length), 'liveapply', apps.length > 0) +
        kpi(tr('ld_orders7'), num(s7.n), 'liveorders') + kpi(tr('ld_amount7'), won(s7.amount), 'liveorders') + '</div>' +
        (onAir.length ? '<div class="onair">' + onAir.map(function (l) { var r = sumLive(att.byLive[l.id] || []); return '<div class="onair-c"><span class="dot-live">● LIVE</span><b>' + esc(l.title) + '</b><span class="small">' + esc(l.host) + ' · ' + esc(fmt(l.starts_at)) + '</span><span class="small">' + esc(tr('ld_orders')) + ' ' + num(r.n) + ' · ' + esc(tr('ld_amount')) + ' ' + won(r.amount) + '</span><button class="a-btn sm" data-lo="' + l.id + '">' + esc(tr('t_liveorders')) + '</button></div>'; }).join('') + '</div>' : '') +
        '<div class="cols2">' +
        card(tr('ld_week'), Object.keys(groups).length ? Object.keys(groups).map(function (d) { return '<div class="lv-day"><h3>' + esc(d) + '</h3>' + groups[d].map(lrow).join('') + '</div>'; }).join('') : (nx ? lrow(nx) : none()), '<button class="a-btn ghost sm" data-go="lives">' + esc(tr('ld_go')) + '</button>') +
        card(tr('ld_recent'), past.length ? '<table class="mini-tbl click"><tr class="th"><td>' + esc(tr('lv_title')) + '</td><td>' + esc(tr('ld_orders')) + ' · ' + esc(tr('ld_amount')) + '</td></tr>' + past.map(function (l) { var r = sumLive(att.byLive[l.id] || []); return '<tr data-lo="' + l.id + '"><td><b>' + esc(l.title) + '</b><br><span class="small muted">' + esc(fmt(l.starts_at)) + ' · ' + esc(tr('lvs_' + l.status)) + '</span></td><td>' + num(r.n) + ' · ' + won(r.amount) + '</td></tr>'; }).join('') + '</table>' : none()) +
        '</div><p class="hint" style="margin-top:12px">' + esc(tr('ld_note')) + '</p>';
      bindGo(v);
      $$('[data-lo]', v).forEach(function (b) { b.onclick = function () { $('#v-liveorders').dataset.live = b.dataset.lo; C.openTab('liveorders'); }; });
      $$('[data-lv]', v).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); $('#v-lives').dataset.open = a.dataset.lv; C.openTab('lives'); }; });
    } catch (e) { fail(v, e); }
  }

  async function loadLiveApply() {
    var v = $('#v-liveapply'); loading(v);
    try {
      var rows = await q(sb.from('bistra_inquiries').select('*').in('kind', LIVE_KINDS).order('created_at', { ascending: false }).limit(1000));
      var cnt = {}; rows.forEach(function (x) { cnt[x.status] = (cnt[x.status] || 0) + 1; });
      v.innerHTML = '<p class="hint lead">' + esc(tr('la_lead')) + '</p><div class="toolbar"><select id="la-s"><option value="">' + esc(tr('all_status')) + '</option>' + ['new', 'review', 'replied', 'closed'].map(function (s) { return '<option value="' + s + '">' + esc(C.stLabel(s)) + ' (' + (cnt[s] || 0) + ')</option>'; }).join('') + '</select>' +
        '<select id="la-k"><option value="">' + esc(tr('la_kinds')) + ': ' + esc(tr('la_all')) + '</option>' + LIVE_KINDS.map(function (k) { return '<option value="' + k + '">' + esc(kindName(k)) + '</option>'; }).join('') + '</select><input id="la-q" placeholder="' + esc(tr('search')) + '"><button class="a-btn ghost" id="la-reload">' + esc(tr('reload')) + '</button></div>' +
        '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + esc(tr('c_date')) + '</th><th>' + esc(tr('c_kind')) + '</th><th>' + esc(tr('c_name')) + '</th><th>' + esc(tr('c_status')) + '</th><th>' + esc(tr('c_assignee')) + '</th></tr></thead><tbody id="la-body"></tbody></table><p class="muted pad" id="la-empty" hidden>' + esc(tr('empty')) + '</p></div><aside class="detail a-card" id="la-detail" hidden></aside></div>';
      function render() {
        var s = $('#la-s').value, k = $('#la-k').value, t = $('#la-q').value.toLowerCase();
        var list = rows.filter(function (x) { return (!s || x.status === s) && (!k || x.kind === k) && (!t || [x.name, x.company, x.email, x.phone, x.ref].join(' ').toLowerCase().indexOf(t) >= 0); });
        $('#la-empty').hidden = list.length > 0;
        $('#la-body').innerHTML = list.map(function (x) { return '<tr data-id="' + x.id + '"><td class="small">' + esc(fmt(x.created_at)) + '</td><td class="small">' + esc(kindName(x.kind)) + '</td><td><b>' + esc(x.name) + '</b><br><span class="muted small">' + esc(x.company) + '</span></td><td><span class="pill ' + x.status + '">' + esc(C.stLabel(x.status)) + '</span></td><td class="small">' + esc(x.assignee) + '</td></tr>'; }).join('');
      }
      function open(id) {
        var x = rows.filter(function (r) { return r.id === id; })[0]; if (!x) return;
        var d = $('#la-detail'), ed = H.canEdit(); d.hidden = false;
        var fields = Object.keys(x.fields || {}).map(function (k) { var val = x.fields[k]; return '<dt>' + esc(k) + '</dt><dd>' + esc(Array.isArray(val) ? val.join(', ') : val) + '</dd>'; }).join('');
        d.innerHTML = '<h2>' + esc(x.name) + ' <span class="pill ' + x.status + '" id="la-pill">' + esc(C.stLabel(x.status)) + '</span></h2><p class="mono small muted">' + esc(x.ref) + ' · ' + esc(fmt(x.created_at)) + '</p>' +
          '<dl><dt>' + esc(tr('c_kind')) + '</dt><dd>' + esc(kindName(x.kind)) + '</dd><dt>' + esc(tr('contact')) + '</dt><dd>' + esc(x.email) + (x.email && x.phone ? '<br>' : '') + esc(x.phone) + '</dd><dt>company</dt><dd>' + esc(x.company) + '</dd><dt>' + esc(tr('country')) + '</dt><dd>' + esc(x.country) + '</dd>' + fields + '</dl>' +
          '<pre>' + esc(x.message) + '</pre><form class="stack" id="la-form" style="margin-top:14px"><div class="row2"><label>' + esc(tr('c_status')) + '<select name="status"' + (ed ? '' : ' disabled') + '>' + C.statusOpts(x.status) + '</select></label><label>' + esc(tr('assignee')) + '<input name="assignee" maxlength="80" value="' + esc(x.assignee) + '"' + (ed ? '' : ' disabled') + '></label></div>' +
          '<label>' + esc(tr('memo')) + '<textarea name="memo" rows="3" maxlength="4000"' + (ed ? '' : ' disabled') + '>' + esc(x.memo) + '</textarea></label>' + (ed ? '<div class="row"><button class="a-btn" type="submit">' + esc(tr('save')) + '</button><button class="a-btn ghost" type="button" id="la-live">' + esc(tr('la_to_live')) + '</button></div>' : '') + '<p class="msg" id="la-msg"></p></form>';
        var f = $('#la-form');
        f.onsubmit = async function (e) {
          e.preventDefault();
          var w = await sb.from('bistra_inquiries').update({ status: f.status.value, assignee: f.assignee.value.trim(), memo: f.memo.value }).eq('id', id).select().single();
          if (w.error) return msg($('#la-msg'), tr('err') + w.error.message);
          rows = rows.map(function (z) { return z.id === id ? w.data : z; }); render(); open(id); msg($('#la-msg'), tr('saved'), true);
        };
        C.markRead(x).then(function (seen) {
          if (!seen) return;
          rows = rows.map(function (z) { return z.id === id && z.status === 'new' ? seen : z; });
          if ($('#la-body')) render();
          if (f.isConnected) { var p = $('#la-pill'); p.className = 'pill review'; p.textContent = C.stLabel('review'); if (f.status.value === 'new') f.status.value = 'review'; }
        });
        var lb = $('#la-live'); if (lb) lb.onclick = function () {
          $('#v-lives').dataset.prefill = JSON.stringify({ title: (x.company || x.name) + ' 라이브', host: x.name, summary: '[' + x.ref + '] ' + String(x.message || '').slice(0, 300), status: 'scheduled' });
          C.openTab('lives');
        };
      }
      $('#la-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(r.dataset.id); });
      $('#la-s').onchange = render; $('#la-k').onchange = render; $('#la-q').oninput = render; $('#la-reload').onclick = loadLiveApply;
      render();
    } catch (e) { fail(v, e); }
  }

  async function loadLiveOrders() {
    var v = $('#v-liveorders'); loading(v);
    try {
      var LV = await q(sb.from('bistra_lives').select('*').neq('status', 'hidden').order('starts_at', { ascending: false }));
      var started = LV.filter(function (l) { return new Date(l.starts_at).getTime() <= Date.now(); });
      if (!LV.length) { v.innerHTML = '<p class="muted">' + esc(tr('lo_no_lives')) + '</p><button class="a-btn" data-go="lives">' + esc(tr('ld_go')) + '</button>'; bindGo(v); return; }
      var sel = v.dataset.live || (started[0] || LV[0]).id;
      var l = LV.filter(function (x) { return x.id === sel; })[0] || LV[0];
      var att = await liveOrders([l]);
      var rows = att.byLive[l.id] || [], s = sumLive(rows);
      var byP = {}; rows.forEach(function (r) { if (PAID.indexOf(r.order.status) < 0) return; r.items.forEach(function (i) { var k = i.name + (i.option ? ' · ' + i.option : ''); byP[k] = byP[k] || { qty: 0, amount: 0 }; byP[k].qty += +i.qty || 0; byP[k].amount += +i.amount || 0; }); });
      v.innerHTML = '<div class="toolbar"><label class="inline">' + esc(tr('lo_pick')) + ' <select id="lo-sel">' + LV.map(function (x) { return '<option value="' + x.id + '"' + (x.id === l.id ? ' selected' : '') + '>' + esc(fmt(x.starts_at)) + ' · ' + esc(x.title) + ' (' + esc(tr('lvs_' + x.status)) + ')</option>'; }).join('') + '</select></label><button class="a-btn ghost" id="lo-reload">' + esc(tr('reload')) + '</button><button class="a-btn ghost" id="lo-csv">' + esc(tr('csv')) + '</button></div>' +
        '<p class="small muted">' + esc(tr('lo_window')) + ': ' + esc(fmt(l.starts_at)) + ' ~ ' + esc(fmt(liveEnd(l))) + ' · ' + esc(tr('lv_products')) + ' ' + (l.product_ids || []).length + '</p>' +
        '<div class="kpis kpis4">' + kpi(tr('ld_orders'), num(s.n)) + kpi(tr('os_paid'), num(s.paidN)) + kpi(tr('ld_qty'), num(s.qty)) + kpi(tr('ld_amount'), won(s.amount)) + '</div>' +
        (rows.length ? '<div class="cols2 wide-l"><div class="tbl-wrap"><table class="tbl wide"><thead><tr><th>' + esc(tr('c_date')) + '</th><th>' + esc(tr('o_no')) + '</th><th>' + esc(tr('o_buyer')) + '</th><th>' + esc(tr('o_items')) + '</th><th class="right">' + esc(tr('ld_amount')) + '</th><th>' + esc(tr('o_status')) + '</th></tr></thead><tbody>' +
          rows.map(function (r) { var o = r.order; return '<tr data-oid="' + o.id + '"><td class="small">' + esc(fmt(o.created_at)) + '</td><td class="mono small">' + esc(o.order_no) + '</td><td>' + esc(o.buyer_name) + '</td><td class="small">' + r.items.map(function (i) { return esc(i.name) + ' ×' + i.qty; }).join('<br>') + '</td><td class="right num">' + won(r.amount) + '</td><td><span class="pill">' + esc(tr('os_' + o.status)) + '</span></td></tr>'; }).join('') + '</tbody></table></div>' +
          card(tr('lo_by_product'), Object.keys(byP).length ? '<table class="mini-tbl">' + Object.keys(byP).sort(function (a, b) { return byP[b].amount - byP[a].amount; }).map(function (k) { return '<tr><td>' + esc(k) + ' <span class="muted">×' + num(byP[k].qty) + '</span></td><td>' + won(byP[k].amount) + '</td></tr>'; }).join('') + '</table>' : none()) + '</div>' : '<p class="muted">' + esc(tr('lo_none')) + '</p>') +
        '<p class="hint" style="margin-top:12px">' + esc(tr('ld_note')) + '</p>';
      $('#lo-sel').onchange = function () { v.dataset.live = this.value; loadLiveOrders(); };
      $('#lo-reload').onclick = loadLiveOrders;
      $$('tr[data-oid]', v).forEach(function (r) { r.onclick = function () { openOrder(r.dataset.oid); }; });
      $('#lo-csv').onclick = function () {
        var out = []; rows.forEach(function (r) { r.items.forEach(function (i) { out.push({ live: l.title, created_at: r.order.created_at, order_no: r.order.order_no, status: r.order.status, buyer_name: r.order.buyer_name, sku: i.sku, name: i.name, option: i.option, qty: i.qty, amount: i.amount }); }); });
        H.csv('bistra-live-orders', ['live', 'created_at', 'order_no', 'status', 'buyer_name', 'sku', 'name', 'option', 'qty', 'amount'], out);
      };
    } catch (e) { fail(v, e); }
  }

  /* ---------- shipping board (used by mall shipping and live shipping) ---------- */
  async function shipBoard(v, orders, reload, opts) {
    opts = opts || {};
    var toShip = orders.filter(function (o) { return o.status === 'paid' || o.status === 'preparing'; }).sort(function (a, b) { return new Date(a.paid_at || a.created_at) - new Date(b.paid_at || b.created_at); });
    var transit = orders.filter(function (o) { return o.status === 'shipped'; });
    var ids = toShip.map(function (o) { return o.id; });
    var items = ids.length ? await inChunks('bistra_order_items', 'order_id', ids) : [];
    if (!H.merchants().length) await H.fetchMerchants();
    var mname = {}; H.merchants().forEach(function (m) { mname[m.id] = m.brand || m.name; });
    var byO = {}; items.forEach(function (i) { (byO[i.order_id] = byO[i.order_id] || []).push(i); });
    var ed = H.canEdit(), now = Date.now();
    v.innerHTML = (opts.head || '') + '<p class="hint lead">' + esc(tr('sh_lead')) + '</p><div class="kpis kpis4">' + kpi(tr('sh_to_ship'), num(toShip.length), null, toShip.length > 0) + kpi(tr('sh_in_transit'), num(transit.length)) + '</div>' +
      '<div class="toolbar"><button class="a-btn ghost" id="sh-reload">' + esc(tr('reload')) + '</button>' + (toShip.length ? '<button class="a-btn ghost" id="sh-csv">' + esc(tr('sh_packing')) + '</button>' : '') + (ed ? '<button class="a-btn ghost" id="sh-bulk">' + esc(tr('sh_bulk')) + '</button>' : '') + '<p class="msg" id="sh-msg"></p></div>' +
      '<h2 class="sec-h">' + esc(tr('sh_to_ship')) + '</h2>' + (toShip.length ? '<div class="tbl-wrap"><table class="tbl static ship"><thead><tr><th>' + esc(tr('o_no')) + '</th><th>' + esc(tr('o_buyer')) + ' · ' + esc(tr('o_addr')) + '</th><th>' + esc(tr('o_items')) + '</th><th>' + esc(tr('sh_waiting')) + '</th>' + (ed ? '<th>' + esc(tr('o_courier')) + ' · ' + esc(tr('o_tracking')) + '</th>' : '') + '</tr></thead><tbody>' +
        toShip.map(function (o) {
          var its = (byO[o.id] || []).filter(function (i) { return ['ordered', 'preparing'].indexOf(i.status) >= 0; });
          var mids = []; its.forEach(function (i) { if (i.merchant_id && mids.indexOf(i.merchant_id) < 0) mids.push(i.merchant_id); });
          var wait = Math.floor((now - new Date(o.paid_at || o.created_at).getTime()) / DAY);
          return '<tr data-id="' + o.id + '"><td><a href="#" data-oid="' + o.id + '" class="mono small">' + esc(o.order_no) + '</a><br><span class="pill ' + (o.status === 'paid' ? 'new' : 'review') + '">' + esc(tr('os_' + o.status)) + '</span></td>' +
            '<td><b>' + esc(o.buyer_name) + '</b> <span class="small muted">' + esc(o.buyer_phone) + '</span><br><span class="small">(' + esc(o.zip) + ') ' + esc(o.address) + ' ' + esc(o.address2) + '</span>' + (o.memo ? '<br><span class="small muted">' + esc(o.memo) + '</span>' : '') + '</td>' +
            '<td class="small">' + its.map(function (i) { return esc(i.name) + (i.option ? ' · ' + esc(i.option) : '') + ' ×' + i.qty + ' <span class="muted">' + esc(mname[i.merchant_id] || '') + '</span>'; }).join('<br>') + (mids.length > 1 ? '<br><span class="pill review">' + esc(tr('sh_merchants')) + ' ' + mids.length + '</span>' : '') + '</td>' +
            '<td class="num' + (wait >= 2 ? ' bad' : '') + '">' + wait + esc(tr('sh_days')) + '</td>' +
            (ed ? '<td><form class="ship-f" data-sid="' + o.id + '">' + courierSel('courier') + '<input name="tracking" required maxlength="40" inputmode="numeric" placeholder="' + esc(tr('o_tracking')) + '" aria-label="' + esc(tr('o_tracking')) + '"><button class="a-btn sm" type="submit">' + esc(tr('sh_ship')) + '</button>' + (o.status === 'paid' ? '<button class="a-btn ghost sm" type="button" data-prep="' + o.id + '">' + esc(tr('sh_prepare')) + '</button>' : '') + '</form></td>' : '') + '</tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">' + esc(tr('sh_none')) + '</p>') +
      '<h2 class="sec-h">' + esc(tr('sh_in_transit')) + '</h2>' + (transit.length ? '<div class="tbl-wrap"><table class="tbl static"><thead><tr><th>' + esc(tr('o_no')) + '</th><th>' + esc(tr('o_buyer')) + '</th><th>' + esc(tr('o_courier')) + '</th><th></th></tr></thead><tbody>' +
        transit.map(function (o) { var u = trackUrl(o.courier, o.tracking); return '<tr><td><a href="#" data-oid="' + o.id + '" class="mono small">' + esc(o.order_no) + '</a></td><td>' + esc(o.buyer_name) + '</td><td class="small">' + esc((COURIERS.filter(function (c) { return c[0] === o.courier; })[0] || [0, o.courier || ''])[1]) + ' ' + esc(o.tracking) + '</td><td>' + (u ? '<a class="a-btn ghost sm" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(tr('sh_track')) + '</a>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">' + esc(tr('sh_none2')) + '</p>');
    $('#sh-reload').onclick = reload;
    $$('[data-oid]', v).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); openOrder(a.dataset.oid); }; });
    var bk = $('#sh-bulk'); if (bk) bk.onclick = function () { C.openTab('orders'); var b = $('#o-bulk'); if (b) b.click(); };
    var cv = $('#sh-csv'); if (cv) cv.onclick = function () {
      var out = []; toShip.forEach(function (o) { (byO[o.id] || []).forEach(function (i) { if (['ordered', 'preparing'].indexOf(i.status) < 0) return; out.push({ order_no: o.order_no, merchant: mname[i.merchant_id] || '', buyer_name: o.buyer_name, buyer_phone: o.buyer_phone, zip: o.zip, address: o.address, address2: o.address2, memo: o.memo, sku: i.sku, name: i.name, option: i.option, qty: i.qty, courier: '', tracking: '' }); }); });
      H.csv(opts.csvName || 'bistra-packing', ['order_no', 'merchant', 'buyer_name', 'buyer_phone', 'zip', 'address', 'address2', 'memo', 'sku', 'name', 'option', 'qty', 'courier', 'tracking'], out);
    };
    $$('[data-prep]', v).forEach(function (b) { b.onclick = async function () { b.disabled = true; var r = await sb.rpc('bistra_admin_prepare', { p_order: b.dataset.prep }); if (r.error) { b.disabled = false; return msg($('#sh-msg'), tr('err') + r.error.message); } reload(); }; });
    $$('form.ship-f', v).forEach(function (f) {
      f.onsubmit = async function (e) {
        e.preventDefault(); var b = f.querySelector('button[type=submit]'); b.disabled = true;
        var r = await sb.rpc('bistra_admin_ship', { p_order: f.dataset.sid, p_courier: f.courier.value, p_tracking: f.tracking.value.trim(), p_merchant: null, p_items: null });
        if (r.error) { b.disabled = false; return msg($('#sh-msg'), tr('err') + r.error.message); }
        await reload(); msg($('#sh-msg'), tr('sh_done'), true);
      };
    });
  }

  async function loadLiveShip() {
    var v = $('#v-liveship'); loading(v);
    try {
      var LV = await q(sb.from('bistra_lives').select('*').neq('status', 'hidden').gte('starts_at', new Date(Date.now() - 30 * DAY).toISOString()).lte('starts_at', new Date().toISOString()));
      var att = await liveOrders(LV);
      var seen = {}, orders = [];
      LV.forEach(function (l) { (att.byLive[l.id] || []).forEach(function (r) { if (!seen[r.order.id]) { seen[r.order.id] = 1; orders.push(r.order); } }); });
      await shipBoard(v, orders, loadLiveShip, { csvName: 'bistra-live-packing', head: '<p class="small muted">' + esc(tr('lo_all30')) + ' · ' + LV.length + '</p>' });
    } catch (e) { fail(v, e); }
  }

  /* ======================= 3. 몰 ======================= */
  async function loadShipping() {
    var v = $('#v-shipping'); loading(v);
    try {
      var orders = await q(sb.from('bistra_orders').select('*').in('status', ['paid', 'preparing', 'shipped']).order('created_at', { ascending: false }).limit(2000));
      await shipBoard(v, orders, loadShipping, {});
    } catch (e) { fail(v, e); }
  }

  async function loadMallDash() {
    var v = $('#v-malldash'); loading(v);
    try {
      var since = new Date(Date.now() - 30 * DAY); since.setHours(0, 0, 0, 0);
      var orders = await q(sb.from('bistra_orders').select('id,order_no,created_at,total,status,buyer_name,pay_method').gte('created_at', since.toISOString()).order('created_at', { ascending: false }).limit(5000));
      var prods = await q(sb.from('bistra_products').select('id,name,sku,stock,status,merchant_id,is_sample'));
      var c = {}; try { var r = await sb.rpc('bistra_admin_counts', {}); if (!r.error) c = r.data || {}; } catch (e) { }
      var now = new Date(), t0 = new Date(now); t0.setHours(0, 0, 0, 0);
      var paid = orders.filter(function (o) { return PAID.indexOf(o.status) >= 0; });
      var sum = function (list) { return list.reduce(function (a, o) { return a + (+o.total || 0); }, 0); };
      var within = function (list, d) { return list.filter(function (o) { return new Date(o.created_at).getTime() >= now.getTime() - d * DAY; }); };
      var today = orders.filter(function (o) { return new Date(o.created_at) >= t0; });
      var daily = []; for (var i = 29; i >= 0; i--) { var d = new Date(t0.getTime() - i * DAY), k = day(d); daily.push({ day: k, amount: 0, n: 0 }); }
      var di = {}; daily.forEach(function (d, i) { di[d.day] = i; });
      paid.forEach(function (o) { var k = day(o.created_at); if (k in di) { daily[di[k]].amount += +o.total || 0; daily[di[k]].n++; } });
      var low = prods.filter(function (p) { return p.status === 'live' && (+p.stock || 0) <= 5; }).sort(function (a, b) { return a.stock - b.stock; });
      var ps = {}; prods.forEach(function (p) { ps[p.status] = (ps[p.status] || 0) + 1; });
      v.innerHTML = '<div class="kpis kpis4">' + kpi(tr('k_wait'), num(c.waiting_deposit || 0), 'orders') + kpi(tr('k_ship'), num(c.to_ship || 0), 'shipping', (c.to_ship || 0) > 0) + kpi(tr('k_shipping'), num(c.shipping || 0), 'shipping') + kpi(tr('k_claims'), num(c.claims || 0), 'claims', (c.claims || 0) > 0) +
        kpi(tr('md_today'), num(today.length), 'orders') + kpi(tr('md_7'), won(sum(within(paid, 7)))) + kpi(tr('md_30'), won(sum(paid))) + kpi(tr('md_aov'), paid.length ? won(Math.round(sum(paid) / paid.length)) : '-') + '</div>' +
        '<div class="chart"><h2 style="font-size:15px;margin:0 0 8px">' + esc(tr('md_daily')) + '</h2>' + (paid.length ? barSvg(daily, 'amount', tr('md_daily')) + '<p class="muted small">' + esc(daily[0].day) + ' → ' + esc(daily[daily.length - 1].day) + '</p>' : '<p class="muted">' + esc(tr('d_none')) + '</p>') + '</div>' +
        '<div class="cols3">' +
        card(tr('md_recent'), orders.length ? '<table class="mini-tbl click">' + orders.slice(0, 8).map(function (o) { return '<tr data-oid="' + o.id + '"><td><span class="mono small">' + esc(o.order_no) + '</span><br><span class="small muted">' + esc(o.buyer_name) + ' · ' + esc(tr('os_' + o.status)) + '</span></td><td>' + won(o.total) + '</td></tr>'; }).join('') + '</table>' : none(), '<button class="a-btn ghost sm" data-go="orders">' + esc(tr('t_orders')) + '</button>') +
        card(tr('md_low'), low.length ? '<table class="mini-tbl">' + low.slice(0, 12).map(function (p) { return '<tr><td>' + esc(p.name) + (p.is_sample ? ' <span class="pill">' + esc(tr('m_sample')) + '</span>' : '') + '<br><span class="small muted">' + esc(p.sku) + '</span></td><td' + (p.stock <= 0 ? ' class="bad"' : '') + '>' + num(p.stock) + '</td></tr>'; }).join('') + '</table>' : none(), '<button class="a-btn ghost sm" data-go="products">' + esc(tr('t_products')) + '</button>') +
        card(tr('md_pstat'), '<table class="mini-tbl">' + ['live', 'review', 'draft', 'paused'].map(function (s) { return '<tr><td>' + esc(tr('ps_' + s)) + '</td><td>' + num(ps[s] || 0) + '</td></tr>'; }).join('') + '</table>', '<button class="a-btn ghost sm" data-go="bymerchant">' + esc(tr('t_bymerchant')) + '</button>') +
        '</div><p class="hint" style="margin-top:12px">' + esc(tr('md_note')) + '</p>';
      bindGo(v);
      $$('tr[data-oid]', v).forEach(function (r) { r.onclick = function () { openOrder(r.dataset.oid); }; });
    } catch (e) { fail(v, e); }
  }

  async function loadByMerchant() {
    var v = $('#v-bymerchant'); loading(v);
    try {
      var ms = await H.fetchMerchants();
      var prods = await q(sb.from('bistra_products').select('id,merchant_id,status,stock'));
      var its = await q(sb.from('bistra_order_items').select('merchant_id,amount,status,created_at').gte('created_at', new Date(Date.now() - 30 * DAY).toISOString()).limit(10000));
      var agg = {};
      var get = function (k) { k = k || ''; return agg[k] = agg[k] || { total: 0, live: 0, review: 0, draft: 0, paused: 0, stock: 0, low: 0, sales: 0 }; };
      prods.forEach(function (p) { var a = get(p.merchant_id); a.total++; a[p.status] = (a[p.status] || 0) + 1; a.stock += +p.stock || 0; if (p.status === 'live' && (+p.stock || 0) <= 5) a.low++; });
      its.forEach(function (i) { if (['cancelled', 'returned'].indexOf(i.status) >= 0) return; get(i.merchant_id).sales += +i.amount || 0; });
      var list = ms.map(function (m) { return { m: m, a: get(m.id) }; }).sort(function (x, y) { return y.a.total - x.a.total; });
      if (agg[''] && agg[''].total) list.push({ m: { id: '', name: tr('bm_none_m') }, a: agg[''] });
      v.innerHTML = '<p class="hint lead">' + esc(tr('bm_lead')) + '</p><div class="toolbar"><input id="bm-q" placeholder="' + esc(tr('search')) + '"><select id="bm-st"><option value="">' + esc(tr('all_status')) + '</option>' + STAGES.map(function (s) { return '<option value="' + s + '">' + esc(stageName(s)) + '</option>'; }).join('') + '</select><button class="a-btn ghost" id="bm-csv">' + esc(tr('csv')) + '</button></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + esc(tr('pr_merchant')) + '</th><th>' + esc(tr('m_stage')) + '</th><th class="right">' + esc(tr('bm_total')) + '</th><th class="right">' + esc(tr('bm_live')) + '</th><th class="right">' + esc(tr('bm_review')) + '</th><th class="right">' + esc(tr('bm_draft')) + '</th><th class="right">' + esc(tr('bm_paused')) + '</th><th class="right">' + esc(tr('bm_stock')) + '</th><th class="right">' + esc(tr('bm_low')) + '</th><th class="right">' + esc(tr('bm_sales30')) + '</th><th></th></tr></thead><tbody id="bm-body"></tbody></table></div>';
      function render() {
        var t = $('#bm-q').value.toLowerCase(), st = $('#bm-st').value;
        $('#bm-body').innerHTML = list.filter(function (x) { return (!st || x.m.stage === st) && (!t || [x.m.name, x.m.brand].join(' ').toLowerCase().indexOf(t) >= 0); }).map(function (x) {
          var a = x.a; return '<tr data-mid="' + x.m.id + '"><td><b>' + esc(x.m.name) + '</b>' + (x.m.is_sample ? ' <span class="pill">' + esc(tr('m_sample')) + '</span>' : '') + '<br><span class="small muted">' + esc(x.m.brand) + '</span></td><td>' + (x.m.stage ? '<span class="pill">' + esc(stageName(x.m.stage)) + '</span>' : '') + '</td><td class="right num">' + num(a.total) + '</td><td class="right num">' + num(a.live) + '</td><td class="right num">' + num(a.review) + '</td><td class="right num">' + num(a.draft) + '</td><td class="right num">' + num(a.paused) + '</td><td class="right num">' + num(a.stock) + '</td><td class="right num' + (a.low ? ' bad' : '') + '">' + num(a.low) + '</td><td class="right num">' + won(a.sales) + '</td><td>' + (x.m.id ? '<button class="a-btn ghost sm" data-info="' + x.m.id + '">' + esc(tr('bm_info')) + '</button>' : '') + '</td></tr>';
        }).join('');
        $$('#bm-body tr', v).forEach(function (r) { r.onclick = function (e) { if (e.target.closest('[data-info]')) return; $('#v-products').dataset.mid = r.dataset.mid; C.openTab('products'); }; });
        $$('[data-info]', v).forEach(function (b) { b.onclick = function () { openMerchant(b.dataset.info); }; });
      }
      $('#bm-q').oninput = render; $('#bm-st').onchange = render;
      $('#bm-csv').onclick = function () { H.csv('bistra-products-by-merchant', ['merchant', 'stage', 'total', 'live', 'review', 'draft', 'paused', 'stock', 'low', 'sales30'], list.map(function (x) { return { merchant: x.m.name, stage: x.m.stage || '', total: x.a.total, live: x.a.live, review: x.a.review, draft: x.a.draft, paused: x.a.paused, stock: x.a.stock, low: x.a.low, sales30: x.a.sales }; })); };
      render();
    } catch (e) { fail(v, e); }
  }


  /* ---------- site settings: verification tags, analytics IDs, floating buttons (bistra_settings key 'site', public) ---------- */
  var ENG = [['google', 'google-site-verification', 'https://search.google.com/search-console'], ['naver', 'naver-site-verification', 'https://searchadvisor.naver.com/console/board'], ['bing', 'msvalidate.01', 'https://www.bing.com/webmasters'], ['yandex', 'yandex-verification', 'https://webmaster.yandex.com/']];
  var TOKEN = /^[A-Za-z0-9_\-=.+\/]{5,120}$/;
  var AN = [['ga4', 'ss_ga4', /^G-[A-Z0-9]{4,15}$/, 'G-XXXXXXXXXX'], ['naver', 'ss_naver_wa', /^[A-Za-z0-9_]{5,30}$/, ''], ['tiktok', 'ss_tiktok', /^[A-Z0-9]{10,30}$/, ''], ['meta', 'ss_meta', /^\d{8,20}$/, '']];
  function token(x) { x = String(x || '').trim(); var m = x.match(/content\s*=\s*["']([^"']+)["']/i); return (m ? m[1] : x).trim(); }
  async function loadSiteSet() {
    var v = $('#v-siteset'); loading(v);
    try {
      var r = await sb.from('bistra_settings').select('value').eq('key', 'site').maybeSingle();
      if (r.error) throw r.error;
      var S = (r.data && r.data.value) || {}, ve = S.verify || {}, an = S.analytics || {}, fl = S.float || {}, k = fl.kakao || {}, cl = fl.call || {}, ed = H.canEdit(), dis = ed ? '' : ' disabled';
      var radio = function (name, opts, cur) { return '<div class="radios" role="radiogroup">' + opts.map(function (o) { return '<label class="rd"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (String(cur) === String(o[0]) ? ' checked' : '') + dis + '> ' + esc(tr(o[1])) + '</label>'; }).join('') + '</div>'; };
      v.innerHTML = '<form id="ss-form" class="ss stack">' +
        '<div class="a-card"><h2>' + esc(tr('ss_fab')) + '</h2><p class="hint">' + esc(tr('ss_fab_p')) + '</p><div class="ss-grid">' +
          '<div class="stack"><b>' + esc(tr('ss_kakao')) + '</b>' + radio('k_on', [['1', 'ss_on'], ['0', 'ss_off']], k.on ? 1 : 0) + '<label>' + esc(tr('ss_kakao_url')) + '<input name="k_url" type="url" maxlength="200" placeholder="https://pf.kakao.com/_xxxxx/chat" value="' + esc(k.url) + '"' + dis + '></label></div>' +
          '<div class="stack"><b>' + esc(tr('ss_call')) + '</b>' + radio('c_on', [['1', 'ss_on'], ['0', 'ss_off']], cl.on ? 1 : 0) + '<label>' + esc(tr('ss_tel')) + '<input name="c_tel" type="tel" maxlength="20" placeholder="02-1234-5678" value="' + esc(cl.tel) + '"' + dis + '></label></div>' +
          '<div class="stack"><b>' + esc(tr('ss_side')) + '</b>' + radio('side', [['right', 'ss_right'], ['left', 'ss_left']], fl.side || 'right') + '<b>' + esc(tr('ss_where')) + '</b>' + radio('where', [['all', 'ss_all'], ['site', 'ss_site'], ['mall', 'ss_mall']], fl.where || 'all') + '<label class="switch"><input type="checkbox" name="mobile_only"' + (fl.mobile_only ? ' checked' : '') + dis + '> ' + esc(tr('ss_mobile')) + '</label></div>' +
          '<div class="stack"><b>' + esc(tr('ss_preview')) + '</b><div class="ss-prev" id="ss-prev"></div></div>' +
        '</div></div>' +
        '<div class="a-card"><h2>' + esc(tr('ss_verify')) + '</h2><p class="hint">' + tr('ss_verify_p') + '</p><div class="ss-rows">' + ENG.map(function (e) {
          return '<div class="ss-row"><label>' + esc(e[0].charAt(0).toUpperCase() + e[0].slice(1)) + ' <span class="mono small muted">' + esc(e[1]) + '</span><input name="v_' + e[0] + '" maxlength="400" value="' + esc(ve[e[0]]) + '"' + dis + '></label><span class="ss-st" id="vs-' + e[0] + '"></span><a class="a-btn ghost sm" href="' + e[2] + '" target="_blank" rel="noopener">' + esc(tr('ss_console')) + ' ↗</a></div>';
        }).join('') + '</div></div>' +
        '<div class="a-card"><h2>' + esc(tr('ss_an')) + '</h2><p class="hint">' + esc(tr('ss_an_p')) + '</p><div class="ss-rows">' + AN.map(function (x) {
          return '<div class="ss-row"><label>' + esc(tr(x[1])) + '<input name="a_' + x[0] + '" maxlength="40" placeholder="' + esc(x[3]) + '" value="' + esc(an[x[0]]) + '"' + dis + '></label><span class="ss-st" id="as-' + x[0] + '"></span></div>';
        }).join('') + '</div></div>' +
        (ed ? '<div class="row"><button class="a-btn" type="submit">' + esc(tr('ss_save')) + '</button><p class="msg" id="ss-msg" role="alert"></p></div>' : '<p class="hint">' + esc(tr('viewer_ro')) + '</p>') + '</form>';
      var f = $('#ss-form');
      var val = function (n) { var el = f.elements[n]; if (!el) return ''; if (el.length && el[0] && el[0].type === 'radio') { var c = $$('input[name="' + n + '"]:checked', f)[0]; return c ? c.value : ''; } return el.type === 'checkbox' ? el.checked : el.value; };
      var kUrl = function () { var u = String(val('k_url')).trim(); if (/^http:\/\//i.test(u)) u = 'https://' + u.slice(7); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; return u; };
      var kOk = function (u) { return /^https:\/\/(pf|open)\.kakao\.com\/[A-Za-z0-9_\-\/]+$/.test(u); };
      var telOk = function (t) { var d = String(t).replace(/[^0-9+]/g, ''); return d.length >= 7 && d.length <= 16; };
      function pill(el, cls, txt) { el.innerHTML = '<span class="pill ' + cls + '">' + esc(txt) + '</span>'; }
      function preview() {
        var h = '';
        if (val('k_on') === '1') h += '<span class="fab-p kakao' + (kOk(kUrl()) ? '' : ' bad') + '">💬 ' + esc(tr('ss_kakao')) + '</span>';
        if (val('c_on') === '1') h += '<span class="fab-p call' + (telOk(val('c_tel')) ? '' : ' bad') + '">📞 ' + esc(String(val('c_tel')).trim() || tr('ss_call')) + '</span>';
        $('#ss-prev').innerHTML = '<div class="ss-phone ' + (val('side') || 'right') + '"><div class="ss-fabs">' + (h || '<span class="muted small">' + esc(tr('ss_off')) + '</span>') + '</div></div>';
        AN.forEach(function (x) { var t = String(val('a_' + x[0])).trim(); pill($('#as-' + x[0]), !t ? 'closed' : x[2].test(t) ? 'replied' : 'new', !t ? tr('ss_empty') : x[2].test(t) ? tr('ss_ok') : tr('ss_bad')); });
      }
      var live = null;
      async function verifyStatus() {
        if (live === null) { try { var res = await fetch('../index.html', { cache: 'no-store' }); live = res.ok ? await res.text() : ''; } catch (e) { live = ''; } }
        ENG.forEach(function (e) {
          var t = token(val('v_' + e[0])), el = $('#vs-' + e[0]);
          if (!t) return pill(el, 'closed', tr('ss_empty'));
          if (!TOKEN.test(t)) return pill(el, 'new', tr('ss_bad'));
          var on = live.indexOf('name="' + e[1] + '" content="' + t + '"') >= 0;
          pill(el, on ? 'replied' : 'review', on ? tr('ss_live') : tr('ss_pending'));
        });
      }
      f.addEventListener('input', function () { preview(); verifyStatus(); });
      f.addEventListener('change', function () { preview(); verifyStatus(); });
      preview(); verifyStatus();
      f.onsubmit = async function (e) {
        e.preventDefault(); var M = $('#ss-msg'), bad = [];
        var nv = {}; ENG.forEach(function (x) { var t = token(val('v_' + x[0])); if (t && !TOKEN.test(t)) bad.push(x[0]); nv[x[0]] = t; });
        var na = {}; AN.forEach(function (x) { var t = String(val('a_' + x[0])).trim(); if (t && !x[2].test(t)) bad.push(tr(x[1])); na[x[0]] = t; });
        if (bad.length) return msg(M, tr('ss_bad_field') + bad.join(', '));
        var ku = kUrl(), kon = val('k_on') === '1', con = val('c_on') === '1', tel = String(val('c_tel')).trim();
        if ((kon || ku) && ku && !kOk(ku)) return msg(M, tr('ss_bad_kakao'));
        if (kon && !ku) return msg(M, tr('ss_bad_kakao'));
        if ((con || tel) && !telOk(tel)) return msg(M, tr('ss_bad_tel'));
        var value = Object.assign({}, S, { verify: nv, analytics: na, float: { kakao: { on: kon, url: ku }, call: { on: con, tel: tel }, side: val('side') || 'right', where: val('where') || 'all', mobile_only: !!val('mobile_only') } });
        var b = f.querySelector('button[type=submit]'); b.disabled = true;
        var w = await sb.from('bistra_settings').upsert({ key: 'site', value: value, is_public: true, updated_at: new Date().toISOString() });
        b.disabled = false;
        if (w.error) return msg(M, tr('err') + w.error.message);
        S = value; f.elements.k_url.value = ku; msg(M, tr('ss_saved'), true); verifyStatus();
      };
    } catch (e) { fail(v, e); }
  }

  /* ---------- wire up ---------- */
  var prevInit = window.BA.init;
  window.BA.init = function (core) {
    if (prevInit) prevInit(core);
    C = core; H = window.BA.h; sb = C.sb; tr = C.tr; esc = C.esc; $ = C.$; $$ = C.$$; fmt = C.fmt; msg = C.msg;
    ['ko', 'ja', 'en', 'zh'].forEach(function (l) { var src = I4[l] || I4.en; C.I[l] = C.I[l] || {}; Object.keys(src).forEach(function (k) { C.I[l][k] = src[k]; }); });
    var t = window.BA.tabs;
    t.salesdash = loadSalesDash; t.onboard = loadOnboard; t.restrict = loadRestrict;
    t.livedash = loadLiveDash; t.liveapply = loadLiveApply; t.liveorders = loadLiveOrders; t.liveship = loadLiveShip;
    t.malldash = loadMallDash; t.siteset = loadSiteSet; t.bymerchant = loadByMerchant; t.shipping = loadShipping;
  };
})();
