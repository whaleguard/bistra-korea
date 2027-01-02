/* BISTRA KOREA admin v3 — commerce operations: orders (payment, shipping, bulk tracking), claims (cancel/return/exchange, refunds),
   coupons, live commerce schedule, extended mall settings and business info. Loads after admin2.js, before admin.js. */
(function () {
  'use strict';
  window.BA = window.BA || {};
  var C, H, sb, tr, esc, $, $$, fmt, msg;
  var FN = 'https://eqsswegpkkyiargzggug.supabase.co/functions/v1/bistra-pay';
  var COURIERS = [['cj', 'CJ대한통운'], ['hanjin', '한진택배'], ['lotte', '롯데택배'], ['epost', '우체국택배'], ['logen', '로젠택배'], ['kdexp', '경동택배'], ['cu', 'CU편의점택배'], ['gs', 'GS Postbox']];
  var CNAME = {}; COURIERS.forEach(function (c) { CNAME[c[0]] = c[1]; });
  var I3 = {
    ko: {
      t_claims: '취소·반품·교환', t_coupons: '쿠폰', t_lives: '라이브 방송', pr_images: '추가 이미지 (쉼표로 구분)', pr_video: '판매 영상 (mp4 파일명 또는 URL)',
      k_wait: '입금 대기', k_ship: '출고 대기', k_shipping: '배송중', k_claims: '처리할 클레임',
      os_confirmed: '구매 확정', pay_method: '결제', pay_bank: '무통장', pay_toss: '토스', pay_ksnet: 'KSNET 카드', ms_pay_ksnet: 'KSNET 신용카드 사용', ms_ks_id: 'KSNET 상점ID', ms_ks_pw: 'KSNET 상점 비밀번호(웹결제)', ms_ks_mode: 'KSNET 모드', ks_test: '테스트(시연 · 실제 청구 없음)', ks_live: '실결제', ms_ks_hint: '테스트 상점ID 2999199999 / kspay. 실결제로 바꿀 때는 KSNET에서 받은 상점ID·비밀번호를 넣고 모드를 실결제로 바꾸세요. 카드 결제는 서버가 KSNET에 결제 결과(승인 여부·주문번호·금액)를 다시 조회해 일치할 때만 결제완료로 바뀝니다. 확인되지 않은 주문은 결제 대기로 남으니 KSNET 가맹점 관리자에서 확인 후 \'입금 확인\'으로 처리하세요.', test_pay: '테스트 결제', pst_ready: '결제 대기', pst_waiting_deposit: '입금 대기', pst_paid: '결제 완료', pst_partial_cancelled: '부분 취소', pst_cancelled: '결제 취소', pst_failed: '실패', pst_expired: '기한 만료',
      ist_ordered: '결제 완료', ist_preparing: '준비중', ist_shipped: '배송중', ist_delivered: '배송 완료', ist_confirmed: '구매 확정', ist_cancelled: '취소', ist_returned: '반품',
      mark_paid: '입금 확인', prepare: '상품 준비중으로', ship: '출고 처리', ship_merchant: '입점사', ship_all: '남은 상품 전체', delivered: '배송 완료 처리', bulk: '송장 일괄 등록',
      bulk_p: 'CSV 또는 붙여넣기: 주문번호, 택배사코드, 송장번호 (한 줄에 하나). 택배사코드: cj, hanjin, lotte, epost, logen, kdexp, cu, gs', bulk_run: '일괄 출고', bulk_done: '건 출고 완료', bulk_fail: '실패',
      shipments: '출고 내역', discount: '할인', remote: '추가 배송비', coupon: '쿠폰', refunded: '환불액', receipt: '영수증', pay_info: '결제 정보',
      c_no: '클레임번호', c_kind: '유형', ck_cancel: '취소', ck_return: '반품', ck_exchange: '교환', c_status: '상태',
      cs_requested: '접수', cs_approved: '승인', cs_collecting: '회수중', cs_collected: '회수 완료', cs_completed: '완료', cs_rejected: '반려', cs_withdrawn: '철회',
      c_reason: '사유', c_payer: '배송비 부담', payer_customer: '고객', payer_seller: '판매자', c_fee: '클레임 배송비', c_refund: '환불 금액', c_acc: '환불 계좌', c_photos: '첨부 사진',
      c_pickup: '회수 택배', c_reject: '반려 사유', c_approve: '승인', c_collecting: '회수 접수', c_collected: '회수 완료(검수)', c_do_reject: '반려', c_complete_toss: '토스 환불 실행 + 완료', c_complete_bank: '환불 송금 완료 처리',
      c_exchange_ship: '교환품 발송 + 완료', c_save: '금액·메모 저장', c_confirm_refund: '환불을 실행합니다. 되돌릴 수 없습니다. 계속할까요?', c_open: '진행중', c_all: '전체',
      reasons: { change_mind: '단순 변심', option: '옵션 변경', defect: '상품 불량', wrong_item: '오배송', damaged: '배송 파손', late: '배송 지연', other: '기타' },
      cp_new: '쿠폰 만들기', cp_code: '쿠폰 코드', cp_name: '쿠폰 이름', cp_kind: '종류', cpk_amount: '정액 할인', cpk_percent: '정률 할인(%)', cpk_ship: '배송비 무료', cp_value: '할인 값', cp_min: '최소 주문금액', cp_max: '최대 할인(정률)', cp_start: '시작', cp_end: '종료',
      cp_limit: '총 사용 한도(0=무제한)', cp_used: '사용', cp_once: '휴대폰 번호당 1회', cp_members: '회원 전용', cp_active: '사용 가능',
      lv_new: '방송 등록', lv_title: '방송 제목', lv_title_ja: '방송 제목(일본어)', lv_host: '진행자', lv_sum: '소개', lv_platform: '플랫폼', lv_url: '방송 주소 (유튜브/틱톡/mp4)', lv_replay: '다시보기 주소', lv_thumb: '썸네일 (파일명 또는 URL)',
      lv_status: '상태', lvs_scheduled: '예정', lvs_live: '방송 중', lvs_ended: '종료', lvs_hidden: '숨김', lv_start: '시작', lv_end: '종료', lv_products: '방송 상품', lv_benefit: '방송 혜택', lv_hint: '유튜브는 틱톡샵 안에서 바로 재생됩니다. 틱톡·인스타 라이브는 외부 앱 연결 버튼으로 표시됩니다.',
      ms_pay: '결제 수단', ms_pay_bank: '무통장입금 사용', ms_pay_toss: '토스페이먼츠 사용', ms_toss_key: '토스 클라이언트 키 (test_ck_/live_ck_ 또는 test_gck_/live_gck_)',
      ms_toss_hint: '시크릿 키는 여기 넣지 마세요. Supabase → Edge Functions → Secrets 에 TOSS_SECRET_KEY 로 저장합니다. 토스 웹훅 URL: https://eqsswegpkkyiargzggug.supabase.co/functions/v1/bistra-pay',
      ms_ship: '배송·반품 정책', ms_jeju: '제주 추가 배송비', ms_remote: '도서산간 추가 배송비', ms_zips: '추가 배송비 우편번호 구간 (한 줄에 시작-끝-jeju|remote)', ms_ret_fee: '반품 배송비(편도)', ms_ex_fee: '교환 배송비(왕복)',
      ms_ret_days: '반품 가능 기간(일)', ms_conf_days: '자동 구매확정(배송완료 후 일)', ms_bank_days: '무통장 입금 기한(일)', ms_ret_addr: '반품 주소',
      biz_head: '사업자 정보 (틱톡샵 하단 법정 표기)', biz_company: '상호', biz_ceo: '대표자', biz_no: '사업자등록번호', biz_mail: '통신판매업 신고번호', biz_addr: '사업장 주소', biz_tel: '고객센터 전화', biz_email: '고객센터 이메일', biz_cpo: '개인정보보호책임자', biz_hosting: '호스팅 제공자'
    },
    en: {
      t_claims: 'Cancels & returns', t_coupons: 'Coupons', t_lives: 'Live shows', pr_images: 'More images (comma separated)', pr_video: 'Sales video (mp4 file or URL)',
      k_wait: 'Awaiting deposit', k_ship: 'To ship', k_shipping: 'In transit', k_claims: 'Open claims',
      os_confirmed: 'Confirmed', pay_method: 'Payment', pay_bank: 'Bank', pay_toss: 'Toss', pay_ksnet: 'KSNET card', ms_pay_ksnet: 'Accept KSNET credit card', ms_ks_id: 'KSNET store ID', ms_ks_pw: 'KSNET store password (web)', ms_ks_mode: 'KSNET mode', ks_test: 'Test (demo, no charge)', ks_live: 'Live', ms_ks_hint: 'Test store 2999199999 / kspay. For live payments enter the store ID and password from KSNET and switch to Live; card orders turn Paid only after the server re-checks the result with KSNET (approval, order number, amount). Orders that could not be confirmed stay unpaid; check them in the KSNET merchant console and mark them paid.', test_pay: 'Test payment', pst_ready: 'Unpaid', pst_waiting_deposit: 'Awaiting deposit', pst_paid: 'Paid', pst_partial_cancelled: 'Partly cancelled', pst_cancelled: 'Cancelled', pst_failed: 'Failed', pst_expired: 'Expired',
      ist_ordered: 'Paid', ist_preparing: 'Preparing', ist_shipped: 'Shipped', ist_delivered: 'Delivered', ist_confirmed: 'Confirmed', ist_cancelled: 'Cancelled', ist_returned: 'Returned',
      mark_paid: 'Confirm deposit', prepare: 'Mark preparing', ship: 'Ship', ship_merchant: 'Merchant', ship_all: 'All remaining items', delivered: 'Mark delivered', bulk: 'Bulk tracking upload',
      bulk_p: 'CSV or paste: order no, courier code, tracking no (one per line). Courier codes: cj, hanjin, lotte, epost, logen, kdexp, cu, gs', bulk_run: 'Ship all', bulk_done: ' shipped', bulk_fail: 'Failed',
      shipments: 'Shipments', discount: 'Discount', remote: 'Extra shipping', coupon: 'Coupon', refunded: 'Refunded', receipt: 'Receipt', pay_info: 'Payment',
      c_no: 'Claim no.', c_kind: 'Type', ck_cancel: 'Cancel', ck_return: 'Return', ck_exchange: 'Exchange', c_status: 'Status',
      cs_requested: 'Received', cs_approved: 'Approved', cs_collecting: 'Pickup', cs_collected: 'Collected', cs_completed: 'Completed', cs_rejected: 'Rejected', cs_withdrawn: 'Withdrawn',
      c_reason: 'Reason', c_payer: 'Shipping paid by', payer_customer: 'Customer', payer_seller: 'Seller', c_fee: 'Claim shipping', c_refund: 'Refund', c_acc: 'Refund account', c_photos: 'Photos',
      c_pickup: 'Pickup courier', c_reject: 'Reject reason', c_approve: 'Approve', c_collecting: 'Pickup booked', c_collected: 'Collected (inspected)', c_do_reject: 'Reject', c_complete_toss: 'Refund via Toss + complete', c_complete_bank: 'Mark refund transferred',
      c_exchange_ship: 'Ship replacement + complete', c_save: 'Save amounts & memo', c_confirm_refund: 'This will refund the customer and cannot be undone. Continue?', c_open: 'Open', c_all: 'All',
      reasons: { change_mind: 'Changed mind', option: 'Option change', defect: 'Defective', wrong_item: 'Wrong item', damaged: 'Damaged', late: 'Late', other: 'Other' },
      cp_new: 'New coupon', cp_code: 'Code', cp_name: 'Name', cp_kind: 'Type', cpk_amount: 'Fixed amount', cpk_percent: 'Percent', cpk_ship: 'Free shipping', cp_value: 'Value', cp_min: 'Minimum order', cp_max: 'Max discount (percent)', cp_start: 'Starts', cp_end: 'Ends',
      cp_limit: 'Total limit (0 = none)', cp_used: 'Used', cp_once: 'Once per phone', cp_members: 'Members only', cp_active: 'Active',
      lv_new: 'New show', lv_title: 'Title', lv_title_ja: 'Title (Japanese)', lv_host: 'Host', lv_sum: 'Summary', lv_platform: 'Platform', lv_url: 'Stream URL (YouTube/TikTok/mp4)', lv_replay: 'Replay URL', lv_thumb: 'Thumbnail (file or URL)',
      lv_status: 'Status', lvs_scheduled: 'Scheduled', lvs_live: 'Live', lvs_ended: 'Ended', lvs_hidden: 'Hidden', lv_start: 'Starts', lv_end: 'Ends', lv_products: 'Products on air', lv_benefit: 'On-air benefit', lv_hint: 'YouTube plays inside the mall. TikTok and Instagram lives show an “open in app” button.',
      ms_pay: 'Payment methods', ms_pay_bank: 'Accept bank deposit', ms_pay_toss: 'Accept Toss Payments', ms_toss_key: 'Toss client key (test_ck_/live_ck_ or test_gck_/live_gck_)',
      ms_toss_hint: 'Never paste the secret key here. Store it in Supabase → Edge Functions → Secrets as TOSS_SECRET_KEY. Toss webhook URL: https://eqsswegpkkyiargzggug.supabase.co/functions/v1/bistra-pay',
      ms_ship: 'Shipping & returns', ms_jeju: 'Jeju surcharge', ms_remote: 'Remote island surcharge', ms_zips: 'Surcharge postcode ranges (one per line: start-end-jeju|remote)', ms_ret_fee: 'Return shipping (one way)', ms_ex_fee: 'Exchange shipping (round trip)',
      ms_ret_days: 'Return window (days)', ms_conf_days: 'Auto-confirm after delivery (days)', ms_bank_days: 'Bank deposit deadline (days)', ms_ret_addr: 'Return address',
      biz_head: 'Business information (legal footer)', biz_company: 'Company', biz_ceo: 'CEO', biz_no: 'Business reg. no.', biz_mail: 'Mail-order reg. no.', biz_addr: 'Address', biz_tel: 'Customer service phone', biz_email: 'Customer service email', biz_cpo: 'Privacy officer', biz_hosting: 'Hosting provider'
    }
  };
  I3.ja = Object.assign({}, I3.en, {
    t_claims: 'キャンセル・返品・交換', t_coupons: 'クーポン', t_lives: 'ライブ配信', pr_images: '追加画像（カンマ区切り）', pr_video: '販売動画（mp4ファイル名またはURL）',
    k_wait: '入金待ち', k_ship: '出荷待ち', k_shipping: '配送中', k_claims: '未処理の申請', mark_paid: '入金確認', prepare: '準備中にする', ship: '出荷処理', delivered: '配達完了にする', bulk: '伝票一括登録',
    shipments: '出荷履歴', c_approve: '承認', c_do_reject: '差戻し', c_complete_toss: 'Toss返金を実行して完了', c_complete_bank: '返金送金済みにする', c_exchange_ship: '交換品を発送して完了',
    cp_new: 'クーポン作成', lv_new: '配信登録', ms_pay: '決済手段', ms_ship: '配送・返品ポリシー', biz_head: '事業者情報（モール下部の法定表示）'
  });
  I3.zh = I3.en;

  var PST = ['ready', 'waiting_deposit', 'paid', 'partial_cancelled', 'cancelled', 'failed', 'expired'];
  var OST = ['pending', 'paid', 'preparing', 'shipped', 'delivered', 'confirmed', 'cancelled', 'refunded'];
  var pillc = { pending: 'new', paid: 'review', preparing: 'review', shipped: 'replied', delivered: 'replied', confirmed: 'replied', cancelled: 'closed', refunded: 'closed', requested: 'new', approved: 'review', collecting: 'review', collected: 'review', completed: 'replied', rejected: 'closed', withdrawn: 'closed' };
  function won(n) { return H.won(n); }
  async function call(fn, args) { var r = await sb.rpc(fn, args); if (r.error) throw r.error; return r.data; }
  function fail(el, e) { msg(el, tr('err') + (e && e.message ? e.message : e)); }
  function courierSel(name, val) { return '<select name="' + name + '">' + COURIERS.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === val ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>'; }

  /* ---------- dashboard commerce counters ---------- */
  async function counters(v) {
    try {
      var c = await call('bistra_admin_counts', {});
      var box = document.createElement('div'); box.className = 'kpis'; box.style.marginBottom = '16px';
      box.innerHTML = [['k_wait', c.waiting_deposit, 'orders'], ['k_ship', c.to_ship, 'orders'], ['k_shipping', c.shipping, 'orders'], ['k_claims', c.claims, 'claims']].map(function (k) { return '<button class="kpi" type="button" data-go="' + k[2] + '"><span>' + tr(k[0]) + '</span><b>' + H.num(k[1]) + '</b></button>'; }).join('');
      v.insertBefore(box, v.firstChild);
      $$('[data-go]', box).forEach(function (b) { b.onclick = function () { C.openTab(b.dataset.go); }; });
    } catch (e) { /* not fatal */ }
  }

  /* ---------- orders ---------- */
  async function loadOrders() {
    var v = $('#v-orders');
    var r = await sb.from('bistra_orders').select('*').order('created_at', { ascending: false }).limit(1000); var ORD = r.data || [];
    var cnt = {}; ORD.forEach(function (o) { cnt[o.status] = (cnt[o.status] || 0) + 1; });
    v.innerHTML = '<div class="toolbar"><select id="o-s"><option value="">' + tr('all_status') + '</option>' + OST.map(function (s) { return '<option value="' + s + '">' + tr('os_' + s) + ' (' + (cnt[s] || 0) + ')</option>'; }).join('') + '</select>' +
      '<select id="o-p"><option value="">' + tr('pay_method') + '</option><option value="bank">' + tr('pay_bank') + '</option><option value="toss">' + tr('pay_toss') + '</option><option value="ksnet">' + tr('pay_ksnet') + '</option></select><input id="o-q" placeholder="' + tr('search') + '">' +
      '<button class="a-btn ghost" id="o-reload">' + tr('reload') + '</button>' + (H.canEdit() ? '<button class="a-btn ghost" id="o-bulk">' + tr('bulk') + '</button>' : '') + '<button class="a-btn ghost" id="o-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('c_date') + '</th><th>' + tr('o_no') + '</th><th>' + tr('o_buyer') + '</th><th>' + tr('o_items') + '</th><th class="right">' + tr('o_total') + '</th><th>' + tr('pay_method') + '</th><th>' + tr('o_status') + '</th></tr></thead><tbody id="o-body"></tbody></table></div><aside class="detail a-card" id="o-detail" hidden></aside></div>';
    function render() {
      var s = $('#o-s').value, p = $('#o-p').value, q = $('#o-q').value.toLowerCase();
      $('#o-body').innerHTML = ORD.filter(function (o) { return (!s || o.status === s) && (!p || o.pay_method === p) && (!q || [o.order_no, o.buyer_name, o.buyer_phone, o.depositor, o.tracking].join(' ').toLowerCase().indexOf(q) >= 0); }).map(function (o) {
        return '<tr data-id="' + o.id + '"><td class="small">' + esc(fmt(o.created_at)) + '</td><td class="mono small">' + esc(o.order_no) + '</td><td>' + esc(o.buyer_name) + '<br><span class="muted small">' + esc(o.buyer_phone) + '</span></td><td class="small">' + esc(o.order_name || (o.items || []).map(function (i) { return i.name + '×' + i.qty; }).join(', ')) + '</td>' +
          '<td class="right num">' + won(o.total) + '</td><td class="small">' + tr('pay_' + o.pay_method) + '<br><span class="muted">' + tr('pst_' + o.pay_status) + '</span></td><td><span class="pill ' + (pillc[o.status] || '') + '">' + tr('os_' + o.status) + '</span></td></tr>';
      }).join('');
    }
    async function open(id) {
      var d = $('#o-detail'); d.hidden = false; d.innerHTML = '<p class="muted">…</p>';
      var o = (await sb.from('bistra_orders').select('*').eq('id', id).single()).data;
      var items = (await sb.from('bistra_order_items').select('*').eq('order_id', id).order('created_at')).data || [];
      var ships = (await sb.from('bistra_shipments').select('*').eq('order_id', id).order('shipped_at')).data || [];
      var claims = (await sb.from('bistra_claims').select('id,claim_no,kind,status').eq('order_id', id)).data || [];
      if (!H.merchants().length) await H.fetchMerchants();
      var mname = {}; H.merchants().forEach(function (m) { mname[m.id] = m.brand || m.name; });
      var pd = o.pay_detail || {}, ed = H.canEdit();
      var unshipped = items.filter(function (i) { return ['ordered', 'preparing'].indexOf(i.status) >= 0; });
      var mids = []; unshipped.forEach(function (i) { if (i.merchant_id && mids.indexOf(i.merchant_id) < 0) mids.push(i.merchant_id); });
      d.innerHTML = '<h2>' + esc(o.order_no) + ' <span class="pill ' + (pillc[o.status] || '') + '">' + tr('os_' + o.status) + '</span></h2><p class="small muted">' + esc(fmt(o.created_at)) + ' · ' + esc(o.lang) + (o.customer_id ? ' · member' : ' · guest') + '</p>' +
        '<dl><dt>' + tr('o_buyer') + '</dt><dd>' + esc(o.buyer_name) + ' · ' + esc(o.buyer_phone) + (o.buyer_email ? '<br>' + esc(o.buyer_email) : '') + '</dd><dt>' + tr('o_addr') + '</dt><dd>(' + esc(o.zip) + ') ' + esc(o.address) + ' ' + esc(o.address2) + '</dd>' + (o.memo ? '<dt>' + tr('memo') + '</dt><dd>' + esc(o.memo) + '</dd>' : '') +
        '<dt>' + tr('pay_info') + '</dt><dd>' + tr('pay_' + o.pay_method) + (pd.test ? ' (' + tr('test_pay') + ')' : '') + ' · ' + tr('pst_' + o.pay_status) + (o.pay_method === 'bank' ? ' · ' + tr('o_depositor') + ' ' + esc(o.depositor) : '') + (pd.method ? ' · ' + esc(pd.method) : '') + (pd.receipt ? ' · <a href="' + esc(pd.receipt) + '" target="_blank" rel="noopener">' + tr('receipt') + '</a>' : '') + (o.paid_at ? '<br><span class="small muted">' + esc(fmt(o.paid_at)) + '</span>' : '') + '</dd></dl>' +
        '<table class="mini-tbl">' + items.map(function (i) { return '<tr><td>' + esc(i.name) + (i.option ? ' · ' + esc(i.option) : '') + ' × ' + i.qty + '<br><span class="small muted">' + esc(mname[i.merchant_id] || '-') + ' · ' + tr('ist_' + i.status) + '</span></td><td>' + won(i.amount) + '</td></tr>'; }).join('') +
        '<tr><td>' + tr('se_ship') + '</td><td>' + won(o.ship_fee) + '</td></tr>' + (o.remote_fee ? '<tr><td>' + tr('remote') + '</td><td>' + won(o.remote_fee) + '</td></tr>' : '') + (o.discount ? '<tr><td>' + tr('discount') + ' ' + esc(o.coupon_code) + '</td><td>−' + won(o.discount) + '</td></tr>' : '') +
        '<tr><td><b>' + tr('o_total') + '</b></td><td><b>' + won(o.total) + '</b></td></tr>' + (o.refunded_amount ? '<tr><td>' + tr('refunded') + '</td><td>−' + won(o.refunded_amount) + '</td></tr>' : '') + '</table>' +
        (ed ? '<div class="row" style="margin-top:12px">' + (o.status === 'pending' && (o.pay_method === 'bank' || o.pay_method === 'ksnet') ? '<button class="a-btn" id="od-paid">' + tr('mark_paid') + '</button>' : '') + (o.status === 'paid' ? '<button class="a-btn ghost" id="od-prep">' + tr('prepare') + '</button>' : '') + '</div>' : '') +
        (ed && unshipped.length && o.status !== 'pending' ? '<form class="stack a-sub" id="od-ship"><h3>' + tr('ship') + '</h3><div class="row2"><label>' + tr('ship_merchant') + '<select name="mid"><option value="">' + tr('ship_all') + '</option>' + mids.map(function (m) { return '<option value="' + m + '">' + esc(mname[m] || m) + '</option>'; }).join('') + '</select></label><label>' + tr('o_courier') + courierSel('courier', 'cj') + '</label></div><label>' + tr('o_tracking') + '<input name="tracking" required maxlength="40"></label><button class="a-btn" type="submit">' + tr('ship') + '</button></form>' : '') +
        (ships.length ? '<h3 class="small muted" style="margin-top:14px">' + tr('shipments') + '</h3><table class="mini-tbl">' + ships.map(function (s) { return '<tr><td>' + esc(CNAME[s.courier] || s.courier) + ' ' + esc(s.tracking) + (s.kind === 'exchange' ? ' (' + tr('ck_exchange') + ')' : '') + '<br><span class="small muted">' + esc(fmt(s.shipped_at)) + (s.merchant_id ? ' · ' + esc(mname[s.merchant_id] || '') : '') + '</span></td><td>' + (s.status === 'delivered' ? tr('ist_delivered') : ed ? '<button class="a-btn ghost sm" data-dlv="' + s.id + '">' + tr('delivered') + '</button>' : tr('ist_shipped')) + '</td></tr>'; }).join('') + '</table>' : '') +
        (claims.length ? '<p class="small" style="margin-top:10px">' + claims.map(function (c) { return '<a href="#" data-claim="' + c.id + '">' + tr('ck_' + c.kind) + ' ' + esc(c.claim_no) + ' · ' + tr('cs_' + c.status) + '</a>'; }).join('<br>') + '</p>' : '') +
        '<form class="stack" id="od-memo" style="margin-top:14px"><label>' + tr('o_admin_memo') + '<textarea name="admin_memo" rows="3"' + (ed ? '' : ' disabled') + '>' + esc(o.admin_memo) + '</textarea></label>' + (ed ? '<button class="a-btn ghost" type="submit">' + tr('save') + '</button>' : '') + '<p class="msg" id="od-msg"></p></form>';
      var M = $('#od-msg');
      var re = async function () { await reload(); open(id); };
      var b1 = $('#od-paid'); if (b1) b1.onclick = async function () { if (!confirm(tr('mark_paid') + '?')) return; try { await call('bistra_admin_mark_paid', { p_order: id }); re(); } catch (e) { fail(M, e); } };
      var b2 = $('#od-prep'); if (b2) b2.onclick = async function () { try { await call('bistra_admin_prepare', { p_order: id }); re(); } catch (e) { fail(M, e); } };
      var sf = $('#od-ship'); if (sf) sf.onsubmit = async function (e) { e.preventDefault(); try { await call('bistra_admin_ship', { p_order: id, p_courier: sf.courier.value, p_tracking: sf.tracking.value.trim(), p_merchant: sf.mid.value || null, p_items: null }); re(); } catch (er) { fail(M, er); } };
      $$('[data-dlv]', d).forEach(function (b) { b.onclick = async function () { try { await call('bistra_admin_delivered', { p_shipment: b.dataset.dlv }); re(); } catch (e) { fail(M, e); } }; });
      $$('[data-claim]', d).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); $('#v-claims').dataset.open = a.dataset.claim; C.openTab('claims'); }; });
      $('#od-memo').onsubmit = async function (e) { e.preventDefault(); var w = await sb.from('bistra_orders').update({ admin_memo: this.admin_memo.value }).eq('id', id); msg(M, w.error ? tr('err') + w.error.message : tr('saved'), !w.error); };
    }
    async function reload() { var rr = await sb.from('bistra_orders').select('*').order('created_at', { ascending: false }).limit(1000); ORD = rr.data || []; render(); }
    $('#o-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(r.dataset.id); });
    $('#o-s').onchange = render; $('#o-p').onchange = render; $('#o-q').oninput = render; $('#o-reload').onclick = loadOrders;
    $('#o-csv').onclick = async function () {
      var it = (await sb.from('bistra_order_items').select('order_id,sku,name,option,qty,amount,status').limit(5000)).data || [];
      var by = {}; ORD.forEach(function (o) { by[o.id] = o; });
      H.csv('bistra-order-items', ['created_at', 'order_no', 'status', 'pay_method', 'pay_status', 'buyer_name', 'buyer_phone', 'zip', 'address', 'address2', 'memo', 'sku', 'name', 'option', 'qty', 'amount', 'item_status', 'total', 'courier', 'tracking'],
        it.map(function (i) { var o = by[i.order_id] || {}; return Object.assign({}, o, i, { item_status: i.status, status: o.status }); }));
    };
    var bb = $('#o-bulk'); if (bb) bb.onclick = function () {
      var d = $('#o-detail'); d.hidden = false;
      d.innerHTML = '<h2>' + tr('bulk') + '</h2><p class="hint">' + tr('bulk_p') + '</p><textarea id="bk-t" rows="10" placeholder="BM-261216-ABC123,cj,123456789012"></textarea><input type="file" id="bk-f" accept=".csv,text/csv"><div class="row"><button class="a-btn" id="bk-run">' + tr('bulk_run') + '</button></div><p class="msg" id="bk-msg"></p><pre class="small" id="bk-out"></pre>';
      $('#bk-f').onchange = function () { var f = this.files[0]; if (!f) return; f.text().then(function (t) { $('#bk-t').value = t; }); };
      $('#bk-run').onclick = async function () {
        var rows = $('#bk-t').value.split(/\r?\n/).map(function (l) { return l.split(/[,\t]/).map(function (x) { return x.replace(/^"|"$/g, '').trim(); }); }).filter(function (c) { return /^BM-/i.test(c[0] || '') && c[2]; })
          .map(function (c) { var cc = (c[1] || '').toLowerCase(); COURIERS.forEach(function (x) { if (x[1] === c[1]) cc = x[0]; }); return { order_no: c[0], courier: cc, tracking: c[2] }; });
        if (!rows.length) return msg($('#bk-msg'), tr('bulk_fail'));
        try { var res = await call('bistra_admin_ship_bulk', { p_rows: rows }); msg($('#bk-msg'), res.ok + tr('bulk_done'), true); $('#bk-out').textContent = (res.failed || []).map(function (f) { return f.order_no + ' — ' + f.error; }).join('\n'); reload(); } catch (e) { fail($('#bk-msg'), e); }
      };
    };
    render();
    if (v.dataset.open) { open(v.dataset.open); delete v.dataset.open; }
  }

  /* ---------- claims ---------- */
  async function loadClaims() {
    var v = $('#v-claims');
    var r = await sb.from('bistra_claims').select('*, bistra_orders(order_no,buyer_name,buyer_phone,pay_method,pay_detail,total,refunded_amount)').order('created_at', { ascending: false }).limit(1000);
    var CL = r.data || [];
    v.innerHTML = '<div class="toolbar"><select id="c-s"><option value="open">' + tr('c_open') + '</option><option value="">' + tr('c_all') + '</option>' + ['requested', 'approved', 'collecting', 'collected', 'completed', 'rejected', 'withdrawn'].map(function (s) { return '<option value="' + s + '">' + tr('cs_' + s) + '</option>'; }).join('') + '</select>' +
      '<select id="c-k"><option value="">' + tr('c_kind') + '</option><option value="cancel">' + tr('ck_cancel') + '</option><option value="return">' + tr('ck_return') + '</option><option value="exchange">' + tr('ck_exchange') + '</option></select><button class="a-btn ghost" id="c-reload">' + tr('reload') + '</button><button class="a-btn ghost" id="c-csv">' + tr('csv') + '</button></div>' +
      '<div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('c_date') + '</th><th>' + tr('c_no') + '</th><th>' + tr('c_kind') + '</th><th>' + tr('o_no') + '</th><th>' + tr('c_reason') + '</th><th class="right">' + tr('c_refund') + '</th><th>' + tr('c_status') + '</th></tr></thead><tbody id="c-body"></tbody></table></div><aside class="detail a-card" id="c-detail" hidden></aside></div>';
    function render() {
      var s = $('#c-s').value, k = $('#c-k').value;
      $('#c-body').innerHTML = CL.filter(function (c) { return (!s || (s === 'open' ? ['requested', 'approved', 'collecting', 'collected'].indexOf(c.status) >= 0 : c.status === s)) && (!k || c.kind === k); }).map(function (c) {
        return '<tr data-id="' + c.id + '"><td class="small">' + esc(fmt(c.created_at)) + '</td><td class="mono small">' + esc(c.claim_no) + '</td><td>' + tr('ck_' + c.kind) + '</td><td class="mono small">' + esc(c.bistra_orders && c.bistra_orders.order_no) + '<br><span class="muted">' + esc(c.bistra_orders && c.bistra_orders.buyer_name) + '</span></td>' +
          '<td class="small">' + esc((I3[C.lang()] || I3.ko).reasons ? ((I3[C.lang()] || I3.ko).reasons[c.reason_code] || c.reason_code) : c.reason_code) + '</td><td class="right num">' + (c.kind === 'exchange' ? '-' : won(c.refund_amount)) + '</td><td><span class="pill ' + (pillc[c.status] || '') + '">' + tr('cs_' + c.status) + '</span></td></tr>';
      }).join('');
    }
    async function open(id) {
      var c = CL.filter(function (x) { return x.id === id; })[0]; if (!c) return;
      var o = c.bistra_orders || {}, d = $('#c-detail'), ed = H.canEdit(), closed = ['completed', 'rejected', 'withdrawn'].indexOf(c.status) >= 0;
      var photos = await Promise.all((c.photos || []).map(function (p) { return sb.storage.from('bistra-claims').createSignedUrl(p, 600).then(function (r) { return r.data ? r.data.signedUrl : null; }); }));
      var isToss = o.pay_method === 'toss', acc = c.refund_account || {};
      var R = (I3[C.lang()] || I3.ko).reasons || I3.ko.reasons;
      d.hidden = false;
      d.innerHTML = '<h2>' + tr('ck_' + c.kind) + ' · ' + esc(c.claim_no) + ' <span class="pill ' + (pillc[c.status] || '') + '">' + tr('cs_' + c.status) + '</span></h2><p class="small muted">' + esc(fmt(c.created_at)) + ' · ' + esc(o.order_no) + ' · ' + esc(o.buyer_name) + ' ' + esc(o.buyer_phone) + '</p>' +
        '<dl><dt>' + tr('c_reason') + '</dt><dd>' + esc(R[c.reason_code] || c.reason_code) + (c.reason ? '<br>' + esc(c.reason) : '') + '</dd><dt>' + tr('o_items') + '</dt><dd>' + c.items.map(function (x) { return esc(x.name) + (x.option ? ' (' + esc(x.option) + ')' : '') + ' × ' + x.qty + ' · ' + won(x.amount); }).join('<br>') + '</dd>' +
        '<dt>' + tr('pay_info') + '</dt><dd>' + tr('pay_' + o.pay_method) + (o.pay_detail && o.pay_detail.method ? ' · ' + esc(o.pay_detail.method) : '') + ' · ' + won(o.total) + (o.refunded_amount ? ' (' + tr('refunded') + ' ' + won(o.refunded_amount) + ')' : '') + '</dd>' +
        (acc.account ? '<dt>' + tr('c_acc') + '</dt><dd>' + esc(acc.bank) + ' ' + esc(acc.account) + ' ' + esc(acc.holder) + '</dd>' : '') + '</dl>' +
        (photos.filter(Boolean).length ? '<div class="row">' + photos.filter(Boolean).map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img class="thumb" src="' + esc(u) + '" alt=""></a>'; }).join('') + '</div>' : '') +
        '<form class="stack" id="cf"><div class="row2"><label>' + tr('c_payer') + '<select name="payer"' + (closed || !ed ? ' disabled' : '') + '><option value="customer"' + (c.fee_payer === 'customer' ? ' selected' : '') + '>' + tr('payer_customer') + '</option><option value="seller"' + (c.fee_payer === 'seller' ? ' selected' : '') + '>' + tr('payer_seller') + '</option></select></label>' +
        '<label>' + tr('c_fee') + '<input type="number" name="fee" value="' + c.claim_fee + '"' + (closed || !ed ? ' disabled' : '') + '></label></div>' +
        (c.kind !== 'exchange' ? '<label>' + tr('c_refund') + '<input type="number" name="refund" value="' + c.refund_amount + '"' + (closed || !ed ? ' disabled' : '') + '></label>' : '') +
        (c.kind !== 'cancel' ? '<div class="row2"><label>' + tr('c_pickup') + courierSel('pc', c.pickup_courier || 'cj') + '</label><label>' + tr('o_tracking') + '<input name="pt" value="' + esc(c.pickup_tracking) + '"' + (closed || !ed ? ' disabled' : '') + '></label></div>' : '') +
        '<label>' + tr('o_admin_memo') + '<textarea name="memo" rows="2"' + (!ed ? ' disabled' : '') + '>' + esc(c.admin_memo) + '</textarea></label>' +
        (!closed && ed ? '<label>' + tr('c_reject') + '<input name="reject" value="' + esc(c.reject_reason) + '"></label>' +
          '<div class="row"><button class="a-btn ghost" type="button" data-st="">' + tr('c_save') + '</button>' + (c.status === 'requested' ? '<button class="a-btn ghost" type="button" data-st="approved">' + tr('c_approve') + '</button>' : '') +
          (c.kind !== 'cancel' && ['requested', 'approved'].indexOf(c.status) >= 0 ? '<button class="a-btn ghost" type="button" data-st="collecting">' + tr('c_collecting') + '</button>' : '') + (c.kind !== 'cancel' && c.status === 'collecting' ? '<button class="a-btn ghost" type="button" data-st="collected">' + tr('c_collected') + '</button>' : '') +
          '<button class="a-btn ghost danger" type="button" data-st="rejected">' + tr('c_do_reject') + '</button></div>' +
          (c.kind === 'exchange' ? '<div class="a-sub stack"><h3>' + tr('c_exchange_ship') + '</h3><div class="row2"><label>' + tr('o_courier') + courierSel('xc', 'cj') + '</label><label>' + tr('o_tracking') + '<input name="xt"></label></div><button class="a-btn" type="button" id="c-xship">' + tr('c_exchange_ship') + '</button></div>' :
            '<div class="row">' + (isToss ? '<button class="a-btn" type="button" id="c-toss">' + tr('c_complete_toss') + '</button>' : '<button class="a-btn" type="button" id="c-bank">' + tr('c_complete_bank') + '</button>') + '</div>') : '') +
        '<p class="msg" id="c-msg"></p></form>';
      var f = $('#cf'), M = $('#c-msg');
      var re = async function () { await reloadC(); open(id); };
      var setSt = async function (st) {
        try {
          if (st === 'rejected' && !f.reject.value.trim()) { f.reject.focus(); return msg(M, tr('c_reject')); }
          await call('bistra_claim_set', { p_claim: id, p_status: st || c.status, p_memo: f.memo.value, p_reject: f.reject ? f.reject.value.trim() : null, p_refund: f.refund ? +f.refund.value || 0 : null,
            p_fee: +f.fee.value || 0, p_payer: f.payer.value, p_pickup_courier: f.pc ? f.pc.value : null, p_pickup_tracking: f.pt ? f.pt.value.trim() : null });
          re();
        } catch (e) { fail(M, e); }
      };
      $$('[data-st]', f).forEach(function (b) { b.onclick = function () { setSt(b.dataset.st); }; });
      var tb = $('#c-toss'); if (tb) tb.onclick = async function () {
        if (!confirm(tr('c_confirm_refund') + ' ' + won(+f.refund.value || 0))) return;
        tb.disabled = true;
        try {
          await call('bistra_claim_set', { p_claim: id, p_status: c.status, p_refund: +f.refund.value || 0, p_memo: f.memo.value });
          var s = (await sb.auth.getSession()).data.session;
          var res = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: sb.supabaseKey || '', Authorization: 'Bearer ' + (s ? s.access_token : '') }, body: JSON.stringify({ action: 'refund', claimId: id, amount: +f.refund.value || 0, reason: c.reason || c.reason_code }) });
          var j = await res.json(); if (!res.ok) throw new Error(j.error || res.status); re();
        } catch (e) { fail(M, e); tb.disabled = false; }
      };
      var bk = $('#c-bank'); if (bk) bk.onclick = async function () { if (!confirm(tr('c_confirm_refund') + ' ' + won(+f.refund.value || 0))) return; try { await call('bistra_claim_finalize', { p_claim: id, p_refund: +f.refund.value || 0, p_pay_detail: null }); re(); } catch (e) { fail(M, e); } };
      var xs = $('#c-xship'); if (xs) xs.onclick = async function () { if (!f.xt.value.trim()) return f.xt.focus(); try { await call('bistra_claim_exchange_ship', { p_claim: id, p_courier: f.xc.value, p_tracking: f.xt.value.trim() }); re(); } catch (e) { fail(M, e); } };
    }
    async function reloadC() { var rr = await sb.from('bistra_claims').select('*, bistra_orders(order_no,buyer_name,buyer_phone,pay_method,pay_detail,total,refunded_amount)').order('created_at', { ascending: false }).limit(1000); CL = rr.data || []; render(); }
    $('#c-body').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (r) open(r.dataset.id); });
    $('#c-s').onchange = render; $('#c-k').onchange = render; $('#c-reload').onclick = loadClaims;
    $('#c-csv').onclick = function () { H.csv('bistra-claims', ['created_at', 'claim_no', 'kind', 'status', 'order_no', 'reason_code', 'reason', 'fee_payer', 'claim_fee', 'refund_amount', 'pickup_courier', 'pickup_tracking', 'admin_memo'], CL.map(function (c) { return Object.assign({ order_no: c.bistra_orders && c.bistra_orders.order_no }, c); })); };
    render();
    if (v.dataset.open) { open(v.dataset.open); delete v.dataset.open; }
  }

  /* ---------- coupons ---------- */
  async function loadCoupons() {
    var v = $('#v-coupons');
    var r = await sb.from('bistra_coupons').select('*').order('created_at', { ascending: false }); var CP = r.data || [];
    var F = [{ n: 'code', l: 'cp_code', req: 1 }, { n: 'name', l: 'cp_name' }, { n: 'kind', l: 'cp_kind', type: 'select', opts: [{ v: 'amount', t: tr('cpk_amount') }, { v: 'percent', t: tr('cpk_percent') }, { v: 'ship', t: tr('cpk_ship') }] }, { n: 'value', l: 'cp_value', type: 'number' },
      { n: 'min_order', l: 'cp_min', type: 'number' }, { n: 'max_discount', l: 'cp_max', type: 'number' }, { n: 'starts_at', l: 'cp_start', type: 'datetime' }, { n: 'ends_at', l: 'cp_end', type: 'datetime' },
      { n: 'usage_limit', l: 'cp_limit', type: 'number' }, { n: 'once_per_phone', l: 'cp_once', type: 'check' }, { n: 'members_only', l: 'cp_members', type: 'check' }, { n: 'active', l: 'cp_active', type: 'check' }];
    v.innerHTML = '<div class="toolbar">' + (H.canEdit() ? '<button class="a-btn" id="cp-new">' + tr('cp_new') + '</button>' : '') + '</div><div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('cp_code') + '</th><th>' + tr('cp_name') + '</th><th>' + tr('cp_kind') + '</th><th class="right">' + tr('cp_value') + '</th><th class="right">' + tr('cp_used') + '</th><th>' + tr('cp_end') + '</th><th></th></tr></thead><tbody>' +
      CP.map(function (c) { return '<tr data-code="' + esc(c.code) + '"><td class="mono">' + esc(c.code) + '</td><td>' + esc(c.name) + '</td><td class="small">' + tr('cpk_' + c.kind) + '</td><td class="right num">' + (c.kind === 'percent' ? c.value + '%' : c.kind === 'ship' ? '-' : won(c.value)) + '</td><td class="right num">' + c.used_count + (c.usage_limit ? '/' + c.usage_limit : '') + '</td><td class="small">' + esc(c.ends_at ? fmt(c.ends_at) : '-') + '</td><td>' + (c.active ? '<span class="pill replied">ON</span>' : '<span class="pill closed">OFF</span>') + '</td></tr>'; }).join('') +
      '</tbody></table></div><form class="detail a-card stack" id="cp-form" hidden></form></div>';
    function open(c) {
      var f = $('#cp-form'); f.hidden = false; var isNew = !c; c = c || { kind: 'amount', value: 3000, once_per_phone: true, active: true };
      f.innerHTML = '<h2>' + esc(c.code || tr('cp_new')) + '</h2><div class="row2">' + F.map(function (x) { return H.fieldHtml(x, c[x.n]); }).join('') + '</div>' + (H.canEdit() ? '<div class="row"><button class="a-btn" type="submit">' + tr('save') + '</button>' + (!isNew ? '<button class="a-btn ghost danger" type="button" id="cp-del">' + tr('delete') + '</button>' : '') + '</div>' : '') + '<p class="msg" id="cp-msg"></p>';
      if (!isNew) f.elements.code.readOnly = true;
      f.onsubmit = async function (e) {
        e.preventDefault(); var row = H.readForm(f, F); row.code = row.code.toUpperCase().replace(/\s+/g, '');
        var w = isNew ? await sb.from('bistra_coupons').insert(row) : await sb.from('bistra_coupons').update(row).eq('code', c.code);
        if (w.error) return msg($('#cp-msg'), tr('err') + w.error.message); loadCoupons();
      };
      var del = $('#cp-del'); if (del) del.onclick = async function () { if (!confirm(tr('confirm_del'))) return; var w = await sb.from('bistra_coupons').delete().eq('code', c.code); if (w.error) return msg($('#cp-msg'), tr('err') + w.error.message); loadCoupons(); };
    }
    $$('tr[data-code]', v).forEach(function (r) { r.onclick = function () { open(CP.filter(function (c) { return c.code === r.dataset.code; })[0]); }; });
    var nb = $('#cp-new'); if (nb) nb.onclick = function () { open(null); };
  }

  /* ---------- lives ---------- */
  async function loadLives() {
    var v = $('#v-lives');
    var r = await sb.from('bistra_lives').select('*').order('starts_at', { ascending: false }); var LV = r.data || [];
    var pr = (await sb.from('bistra_products').select('id,name,sku,status').order('sort')).data || [];
    var pname = {}; pr.forEach(function (p) { pname[p.id] = p.name; });
    var F = [{ n: 'title', l: 'lv_title', req: 1, full: 1 }, { n: 'title_ja', l: 'lv_title_ja', full: 1 }, { n: 'host', l: 'lv_host' }, { n: 'status', l: 'lv_status', type: 'select', opts: ['scheduled', 'live', 'ended', 'hidden'].map(function (s) { return { v: s, t: tr('lvs_' + s) }; }) },
      { n: 'starts_at', l: 'lv_start', type: 'datetime' }, { n: 'ends_at', l: 'lv_end', type: 'datetime' }, { n: 'platform', l: 'lv_platform', type: 'select', opts: ['youtube', 'tiktok', 'instagram', 'video', 'other'] },
      { n: 'url', l: 'lv_url', full: 1 }, { n: 'replay_url', l: 'lv_replay', full: 1 }, { n: 'thumbnail', l: 'lv_thumb', full: 1 }, { n: 'benefit', l: 'lv_benefit', full: 1 }, { n: 'summary', l: 'lv_sum', type: 'textarea', rows: 2 }];
    v.innerHTML = '<div class="toolbar">' + (H.canEdit() ? '<button class="a-btn" id="lv-new">' + tr('lv_new') + '</button>' : '') + '<span class="hint">' + tr('lv_hint') + '</span></div><div class="split"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + tr('lv_start') + '</th><th>' + tr('lv_title') + '</th><th>' + tr('lv_platform') + '</th><th>' + tr('lv_products') + '</th><th>' + tr('lv_status') + '</th></tr></thead><tbody>' +
      LV.map(function (l) { return '<tr data-id="' + l.id + '"><td class="small">' + esc(fmt(l.starts_at)) + '</td><td><b>' + esc(l.title) + '</b>' + (l.is_sample ? ' <span class="pill">' + tr('m_sample') + '</span>' : '') + '<br><span class="small muted">' + esc(l.host) + '</span></td><td class="small">' + esc(l.platform) + '</td><td class="small">' + (l.product_ids || []).length + '</td><td><span class="pill ' + (l.status === 'live' ? 'new' : l.status === 'scheduled' ? 'review' : 'closed') + '">' + tr('lvs_' + l.status) + '</span></td></tr>'; }).join('') +
      '</tbody></table></div><form class="detail a-card stack" id="lv-form" hidden></form></div>';
    function open(l) {
      var f = $('#lv-form'); f.hidden = false; var isNew = !l || !l.id; l = Object.assign({ status: 'scheduled', platform: 'youtube', starts_at: new Date(Date.now() + 86400000).toISOString(), product_ids: [] }, l || {});
      f.innerHTML = '<h2>' + esc(l.title || tr('lv_new')) + '</h2><div class="row2">' + F.map(function (x) { return H.fieldHtml(x, l[x.n]); }).join('') + '</div>' +
        '<fieldset class="a-sub"><legend>' + tr('lv_products') + '</legend><div class="chk-grid">' + pr.map(function (p) { return '<label class="switch" style="font-weight:600"><input type="checkbox" name="pids" value="' + p.id + '"' + ((l.product_ids || []).indexOf(p.id) >= 0 ? ' checked' : '') + '> ' + esc(p.name) + (p.status !== 'live' ? ' <span class="muted">(' + esc(p.status) + ')</span>' : '') + '</label>'; }).join('') + '</div></fieldset>' +
        (H.canEdit() ? '<div class="row"><button class="a-btn" type="submit">' + tr('save') + '</button>' + (!isNew ? '<button class="a-btn ghost danger" type="button" id="lv-del">' + tr('delete') + '</button>' : '') + '</div>' : '') + '<p class="msg" id="lv-msg"></p>';
      f.onsubmit = async function (e) {
        e.preventDefault(); var row = H.readForm(f, F); row.product_ids = $$('input[name=pids]:checked', f).map(function (i) { return i.value; }); row.updated_at = new Date().toISOString();
        var w = isNew ? await sb.from('bistra_lives').insert(row) : await sb.from('bistra_lives').update(row).eq('id', l.id);
        if (w.error) return msg($('#lv-msg'), tr('err') + w.error.message); loadLives();
      };
      var del = $('#lv-del'); if (del) del.onclick = async function () { if (!confirm(tr('confirm_del'))) return; await sb.from('bistra_lives').delete().eq('id', l.id); loadLives(); };
    }
    $$('tr[data-id]', v).forEach(function (r) { r.onclick = function () { open(LV.filter(function (l) { return l.id === r.dataset.id; })[0]); }; });
    var nb = $('#lv-new'); if (nb) nb.onclick = function () { open(null); };
    if (v.dataset.open) { var lo = LV.filter(function (x) { return x.id === v.dataset.open; })[0]; delete v.dataset.open; if (lo) open(lo); }
    if (v.dataset.prefill && H.canEdit()) { var pf = {}; try { pf = JSON.parse(v.dataset.prefill); } catch (e) {} delete v.dataset.prefill; open(pf); }
  }

  /* ---------- mall settings v3 ---------- */
  async function loadMallset() {
    var v = $('#v-mallset');
    var r = await sb.from('bistra_settings').select('key,value').in('key', ['mall', 'biz']);
    var m = {}, b = {}; (r.data || []).forEach(function (x) { if (x.key === 'mall') m = x.value || {}; if (x.key === 'biz') b = x.value || {}; });
    var ro = H.canEdit() ? '' : ' disabled';
    var inp = function (n, l, val, type) { return '<label>' + tr(l) + '<input name="' + n + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '"' + ro + '></label>'; };
    var zips = (m.remote_zips || []).map(function (z) { return z.join('-'); }).join('\n');
    v.innerHTML = '<form class="stack" id="ms3" style="max-width:820px">' +
      '<div class="a-card stack"><h2>' + tr('ms_head') + '</h2><label class="switch"><input type="checkbox" name="open"' + (m.open ? ' checked' : '') + ro + '> ' + tr('ms_open') + '</label><p class="hint">' + tr('ms_open_d') + '</p>' +
      '<label>' + tr('ms_notice') + '<textarea name="notice" rows="2"' + ro + '>' + esc(m.notice) + '</textarea></label></div>' +
      '<div class="a-card stack"><h2>' + tr('ms_pay') + '</h2><label class="switch"><input type="checkbox" name="pay_bank"' + (m.pay_bank !== false ? ' checked' : '') + ro + '> ' + tr('ms_pay_bank') + '</label>' +
      '<div class="row2">' + inp('bank', 'ms_bank', m.bank) + inp('holder', 'ms_holder', m.holder) + '</div>' + inp('account', 'ms_account', m.account) + inp('bank_expire_days', 'ms_bank_days', m.bank_expire_days || 3, 'number') +
      '<label class="switch"><input type="checkbox" name="pay_ksnet"' + (m.pay_ksnet ? ' checked' : '') + ro + '> ' + tr('ms_pay_ksnet') + '</label><div class="row2">' + inp('ksnet_store_id', 'ms_ks_id', m.ksnet_store_id) + inp('ksnet_store_pw', 'ms_ks_pw', m.ksnet_store_pw) + '</div><label>' + tr('ms_ks_mode') + '<select name="ksnet_mode"' + ro + '><option value="test"' + (m.ksnet_mode !== 'live' ? ' selected' : '') + '>' + tr('ks_test') + '</option><option value="live"' + (m.ksnet_mode === 'live' ? ' selected' : '') + '>' + tr('ks_live') + '</option></select></label><p class="hint">' + esc(tr('ms_ks_hint')) + '</p>' +
      '<label class="switch"><input type="checkbox" name="pay_toss"' + (m.pay_toss ? ' checked' : '') + ro + '> ' + tr('ms_pay_toss') + '</label>' + inp('toss_client_key', 'ms_toss_key', m.toss_client_key) + '<p class="hint">' + esc(tr('ms_toss_hint')) + '</p></div>' +
      '<div class="a-card stack"><h2>' + tr('ms_ship') + '</h2><div class="row2">' + inp('ship_fee', 'ms_fee', m.ship_fee || 0, 'number') + inp('free_over', 'ms_free', m.free_over || 0, 'number') + inp('jeju_fee', 'ms_jeju', m.jeju_fee || 0, 'number') + inp('remote_fee', 'ms_remote', m.remote_fee || 0, 'number') +
      inp('return_fee', 'ms_ret_fee', m.return_fee || 0, 'number') + inp('exchange_fee', 'ms_ex_fee', m.exchange_fee || 0, 'number') + inp('return_days', 'ms_ret_days', m.return_days || 7, 'number') + inp('confirm_days', 'ms_conf_days', m.confirm_days || 7, 'number') + '</div>' +
      '<label>' + tr('ms_zips') + '<textarea name="remote_zips" rows="4"' + ro + '>' + esc(zips) + '</textarea></label>' + inp('return_addr', 'ms_ret_addr', m.return_addr) + '</div>' +
      '<div class="a-card stack"><h2>' + tr('biz_head') + '</h2><div class="row2">' + inp('b_company', 'biz_company', b.company) + inp('b_ceo', 'biz_ceo', b.ceo) + inp('b_biz_no', 'biz_no', b.biz_no) + inp('b_mail_order_no', 'biz_mail', b.mail_order_no) + inp('b_tel', 'biz_tel', b.tel) + inp('b_email', 'biz_email', b.email) + inp('b_cpo', 'biz_cpo', b.cpo) + inp('b_hosting', 'biz_hosting', b.hosting) + '</div>' + inp('b_address', 'biz_addr', b.address) + '</div>' +
      (H.canEdit() ? '<button class="a-btn" type="submit">' + tr('save') + '</button>' : '') + '<p class="msg" id="ms-msg"></p></form>';
    $('#ms3').onsubmit = async function (e) {
      e.preventDefault(); var f = this, n = function (k) { return +f[k].value || 0; };
      var val = Object.assign({}, m, { open: f.open.checked, notice: f.notice.value.trim(), pay_bank: f.pay_bank.checked, bank: f.bank.value.trim(), account: f.account.value.trim(), holder: f.holder.value.trim(), bank_expire_days: n('bank_expire_days') || 3,
        pay_toss: f.pay_toss.checked, toss_client_key: f.toss_client_key.value.trim(), pay_ksnet: f.pay_ksnet.checked, ksnet_store_id: f.ksnet_store_id.value.trim(), ksnet_store_pw: f.ksnet_store_pw.value.trim(), ksnet_mode: f.ksnet_mode.value, ship_fee: n('ship_fee'), free_over: n('free_over'), jeju_fee: n('jeju_fee'), remote_fee: n('remote_fee'), return_fee: n('return_fee'), exchange_fee: n('exchange_fee'),
        return_days: n('return_days') || 7, confirm_days: n('confirm_days') || 7, return_addr: f.return_addr.value.trim(),
        remote_zips: f.remote_zips.value.split(/\n/).map(function (l) { var p = l.trim().split(/\s*-\s*/); return p.length >= 2 && /^\d{5}$/.test(p[0]) && /^\d{5}$/.test(p[1]) ? [p[0], p[1], p[2] === 'jeju' ? 'jeju' : 'remote'] : null; }).filter(Boolean) });
      if (/_sk_|_gsk_/.test(val.toss_client_key)) return msg($('#ms-msg'), tr('ms_toss_hint'));
      if (val.open && val.pay_bank && (!val.bank || !val.account || !val.holder)) return msg($('#ms-msg'), tr('ms_need_bank'));
      if (val.pay_toss && !val.toss_client_key) return msg($('#ms-msg'), tr('ms_toss_key'));
      var bz = {}; ['company', 'ceo', 'biz_no', 'mail_order_no', 'address', 'tel', 'email', 'cpo', 'hosting'].forEach(function (k) { bz[k] = f['b_' + k].value.trim(); });
      var w1 = await sb.from('bistra_settings').upsert({ key: 'mall', value: val, is_public: true, updated_at: new Date().toISOString() });
      var w2 = await sb.from('bistra_settings').upsert({ key: 'biz', value: bz, is_public: true, updated_at: new Date().toISOString() });
      var er = w1.error || w2.error; msg($('#ms-msg'), er ? tr('err') + er.message : tr('saved'), !er);
    };
  }

  var prevInit = window.BA.init;
  window.BA.init = function (core) {
    if (prevInit) prevInit(core);
    C = core; H = window.BA.h; sb = C.sb; tr = C.tr; esc = C.esc; $ = C.$; $$ = C.$$; fmt = C.fmt; msg = C.msg;
    ['ko', 'ja', 'en', 'zh'].forEach(function (l) { var src = I3[l] || I3.en; C.I[l] = C.I[l] || {}; Object.keys(src).forEach(function (k) { if (k !== 'reasons') C.I[l][k] = src[k]; }); });
    var t = window.BA.tabs, dash = t.dash;
    t.dash = async function () { await dash(); await counters($('#v-dash')); };
    t.orders = loadOrders; t.claims = loadClaims; t.coupons = loadCoupons; t.lives = loadLives; t.mallset = loadMallset;
  };
})();
