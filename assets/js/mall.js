/* BISTRA MALL — catalog, cart, bank-transfer checkout, order lookup (Supabase) */
(function () {
  'use strict';
  var B = window.BISTRA || {}, LANG = B.lang || 'ko', ROOT = B.root || '../';
  var app = document.getElementById('mall');
  if (!app) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(path, opt) {
    opt = opt || {};
    return fetch(B.sb + path, { method: opt.method || 'GET', headers: { apikey: B.key, 'Content-Type': 'application/json' }, body: opt.body });
  }
  function rpc(fn, args) { return api('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) }); }

  var T = {
    ko: { all: '전체', beauty: '뷰티', living: '리빙', food: '식품', fashion: '패션', tech: '테크', hobby: '취미', etc: '기타', cart: '장바구니', add: '장바구니 담기', buy: '바로 구매', qty: '수량', option: '옵션', select: '선택하세요', empty: '장바구니가 비어 있습니다.', total: '합계', subtotal: '상품 금액', ship: '배송비', free: '무료', checkout: '주문하기', cont: '계속 쇼핑하기', remove: '삭제', name: '받는 분', phone: '연락처', email: '이메일 (선택)', zip: '우편번호', addr: '주소', addr2: '상세 주소', memo: '배송 메모 (선택)', depositor: '입금자명', consent: '주문 정보(이름·연락처·주소)를 주문 처리와 배송 목적으로 수집·이용하는 데 동의합니다.', place: '주문 접수', done: '주문이 접수되었습니다', done_p: '아래 계좌로 입금하시면 확인 후 배송을 준비합니다. 주문번호와 연락처로 주문 상태를 조회할 수 있습니다.', orderno: '주문번호', bank: '입금 계좌', amount: '입금 금액', lookup: '주문 조회', lookup_btn: '조회', notfound: '일치하는 주문이 없습니다.', closed: '현재 온라인 주문을 받지 않고 있습니다. 구매 문의는 상담 신청으로 남겨 주세요.', ask: '구매 상담', sample: '샘플 상품', samples_note: '샘플 상품은 몰 구성 예시이며 실제 입점 상품으로 교체됩니다.', soldout: '품절', stock: '재고', back: '목록으로', required: '필수 항목을 입력해 주세요.', fail: '주문을 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.', oos: '재고가 부족한 상품이 있습니다.', toomany: '잠시 후 다시 시도해 주세요.', st: { pending: '입금 대기', paid: '입금 확인', preparing: '상품 준비중', shipped: '배송중', delivered: '배송 완료', cancelled: '주문 취소', refunded: '환불 완료' }, tracking: '송장', loading: '불러오는 중…', search: '상품 검색', featured: '추천', added: '장바구니에 담았습니다.', ship_note: '이상 구매 시 무료 배송', policy: '교환·반품은 상품 수령 후 7일 이내 고객센터로 문의해 주세요.' },
    en: { all: 'All', beauty: 'Beauty', living: 'Living', food: 'Food', fashion: 'Fashion', tech: 'Tech', hobby: 'Hobby', etc: 'Other', cart: 'Cart', add: 'Add to cart', buy: 'Buy now', qty: 'Qty', option: 'Option', select: 'Select', empty: 'Your cart is empty.', total: 'Total', subtotal: 'Items', ship: 'Shipping', free: 'Free', checkout: 'Checkout', cont: 'Continue shopping', remove: 'Remove', name: 'Recipient', phone: 'Phone', email: 'Email (optional)', zip: 'Postal code', addr: 'Address', addr2: 'Address line 2', memo: 'Delivery note (optional)', depositor: 'Depositor name', consent: 'I agree to the collection and use of my name, phone and address to process and deliver this order.', place: 'Place order', done: 'Order received', done_p: 'Please transfer the amount below. We will prepare shipping once payment is confirmed. Check status with your order number and phone.', orderno: 'Order no.', bank: 'Bank account', amount: 'Amount', lookup: 'Order lookup', lookup_btn: 'Look up', notfound: 'No matching order.', closed: 'Online orders are currently closed. Please send a purchase inquiry instead.', ask: 'Purchase inquiry', sample: 'Sample', samples_note: 'Sample items illustrate the mall and will be replaced with real merchant products.', soldout: 'Sold out', stock: 'Stock', back: 'Back to list', required: 'Please fill in the required fields.', fail: 'We could not place the order. Please try again shortly.', oos: 'Some items are out of stock.', toomany: 'Please try again in a moment.', st: { pending: 'Awaiting payment', paid: 'Paid', preparing: 'Preparing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded' }, tracking: 'Tracking', loading: 'Loading…', search: 'Search products', featured: 'Featured', added: 'Added to cart.', ship_note: 'or more ships free', policy: 'For exchanges or returns, contact us within 7 days of delivery.' },
    ja: { all: 'すべて', beauty: 'ビューティー', living: 'リビング', food: 'フード', fashion: 'ファッション', tech: 'テック', hobby: '趣味', etc: 'その他', cart: 'カート', add: 'カートに入れる', buy: '今すぐ購入', qty: '数量', option: 'オプション', select: '選択してください', empty: 'カートは空です。', total: '合計', subtotal: '商品金額', ship: '送料', free: '無料', checkout: '注文する', cont: '買い物を続ける', remove: '削除', name: 'お届け先氏名', phone: '電話番号', email: 'メール（任意）', zip: '郵便番号', addr: '住所', addr2: '建物名など', memo: '配送メモ（任意）', depositor: '振込名義', consent: '注文処理と配送のため、氏名・連絡先・住所の収集・利用に同意します。', place: '注文を確定', done: 'ご注文を受け付けました', done_p: '下記口座へお振込みください。入金確認後に発送準備を行います。注文番号と電話番号で状況を確認できます。', orderno: '注文番号', bank: '振込口座', amount: '振込金額', lookup: '注文照会', lookup_btn: '照会', notfound: '該当する注文がありません。', closed: '現在オンライン注文を受け付けていません。購入のご相談はお問い合わせからどうぞ。', ask: '購入相談', sample: 'サンプル', samples_note: 'サンプル商品はモールの構成例で、実際の出店商品に置き換わります。', soldout: '品切れ', stock: '在庫', back: '一覧へ', required: '必須項目を入力してください。', fail: '注文を受け付けられませんでした。しばらくしてから再度お試しください。', oos: '在庫が不足している商品があります。', toomany: 'しばらくしてから再度お試しください。', st: { pending: '入金待ち', paid: '入金確認', preparing: '発送準備中', shipped: '配送中', delivered: '配達完了', cancelled: 'キャンセル', refunded: '返金済み' }, tracking: '伝票番号', loading: '読み込み中…', search: '商品検索', featured: 'おすすめ', added: 'カートに追加しました。', ship_note: '以上で送料無料', policy: '交換・返品は商品受け取り後7日以内にお問い合わせください。' },
    zh: { all: '全部', beauty: '美妆', living: '家居', food: '食品', fashion: '时尚', tech: '数码', hobby: '兴趣', etc: '其他', cart: '购物车', add: '加入购物车', buy: '立即购买', qty: '数量', option: '选项', select: '请选择', empty: '购物车是空的。', total: '合计', subtotal: '商品金额', ship: '运费', free: '免运费', checkout: '去下单', cont: '继续购物', remove: '删除', name: '收件人', phone: '电话', email: '邮箱（选填）', zip: '邮编', addr: '地址', addr2: '详细地址', memo: '配送备注（选填）', depositor: '汇款人姓名', consent: '同意为处理与配送订单而收集和使用姓名、电话与地址。', place: '提交订单', done: '订单已受理', done_p: '请汇款至以下账户，确认到账后安排发货。可凭订单号与电话查询订单状态。', orderno: '订单号', bank: '收款账户', amount: '汇款金额', lookup: '订单查询', lookup_btn: '查询', notfound: '未找到匹配的订单。', closed: '目前暂停网上下单，购买请通过咨询联系我们。', ask: '购买咨询', sample: '示例', samples_note: '示例商品用于展示商城结构，将替换为真实入驻商品。', soldout: '售罄', stock: '库存', back: '返回列表', required: '请填写必填项。', fail: '下单失败，请稍后再试。', oos: '部分商品库存不足。', toomany: '请稍后再试。', st: { pending: '待付款', paid: '已付款', preparing: '备货中', shipped: '配送中', delivered: '已送达', cancelled: '已取消', refunded: '已退款' }, tracking: '运单号', loading: '加载中…', search: '搜索商品', featured: '推荐', added: '已加入购物车。', ship_note: '以上免运费', policy: '换货或退货请于收货后 7 天内联系我们。' }
  }[LANG] || {};
  var CATS = ['all', 'beauty', 'living', 'food', 'fashion', 'tech', 'hobby'];
  var won = function (n) { return '₩' + Number(n || 0).toLocaleString('ko-KR'); };
  var img = function (p) { return !p ? ROOT + 'assets/img/og.jpg' : /^https?:/.test(p) ? p : ROOT + 'assets/img/products/' + p; };
  var pname = function (p) { return (LANG === 'ja' && p.name_ja) || (LANG !== 'ko' && p.name_en) || p.name; };
  var psum = function (p) { return (LANG === 'ja' && p.summary_ja) || p.summary; };
  var pdet = function (p) { return (LANG === 'ja' && p.detail_ja) || p.detail; };
  var parseOpts = function (s) { var m = String(s || '').match(/^\s*([^:]+):\s*(.+)$/); return m ? { label: m[1].trim(), values: m[2].split(',').map(function (x) { return x.trim(); }).filter(Boolean) } : null; };

  var S = { products: [], mall: { open: false }, cat: 'all', q: '' };
  var CK = 'bistra_cart';
  function cart() { try { return JSON.parse(localStorage.getItem(CK) || '[]'); } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) {} badge(); }
  function badge() { var n = cart().reduce(function (a, l) { return a + l.qty; }, 0); $$('[data-cart-n]').forEach(function (el) { el.textContent = n; el.hidden = !n; }); }
  function byId(id) { return S.products.filter(function (p) { return p.id === id; })[0]; }
  function toast(m) { var t = $('.m-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'm-toast', role: 'status' })); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 1800); }
  function track(path) { if (window.BISTRA_TRACK) window.BISTRA_TRACK(path, 'mall'); }

  function bar() {
    return '<div class="m-bar"><nav class="m-cats" aria-label="Category">' + CATS.map(function (c) { return '<button type="button" data-cat="' + c + '" aria-pressed="' + (S.cat === c) + '">' + esc(T[c]) + '</button>'; }).join('') + '</nav>' +
      '<div class="m-tools"><input type="search" class="m-search" placeholder="' + esc(T.search) + '" value="' + esc(S.q) + '" aria-label="' + esc(T.search) + '">' +
      '<a class="m-cart-btn" href="#/cart">' + esc(T.cart) + ' <b data-cart-n hidden>0</b></a><a class="m-link" href="#/lookup">' + esc(T.lookup) + '</a></div></div>';
  }
  function closedNote() { return S.mall.open ? '' : '<p class="m-closed">' + esc(T.closed) + ' <a class="link-arrow" href="' + ROOT + LANG + '/' + (B.flat ? 'contact.html' : 'contact/') + '?type=general">' + esc(T.ask) + '</a></p>'; }
  function card(p) {
    var sale = p.list_price > p.price ? Math.round((1 - p.price / p.list_price) * 100) : 0;
    return '<a class="m-card" href="#/p/' + p.id + '"><div class="ph"><img src="' + esc(img(p.image)) + '" alt="' + esc(pname(p)) + '" loading="lazy">' +
      (p.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + (p.stock <= 0 ? '<span class="m-so">' + esc(T.soldout) + '</span>' : '') + '</div>' +
      '<div class="b"><small>' + esc(p.brand) + '</small><h3>' + esc(pname(p)) + '</h3><p class="pr">' + (sale ? '<em>' + sale + '%</em>' : '') + '<b>' + won(p.price) + '</b>' + (sale ? '<s>' + won(p.list_price) + '</s>' : '') + '</p></div></a>';
  }
  function list() {
    var q = S.q.trim().toLowerCase();
    var ps = S.products.filter(function (p) { return (S.cat === 'all' || p.category === S.cat) && (!q || (pname(p) + ' ' + p.name + ' ' + p.brand).toLowerCase().indexOf(q) >= 0); });
    var feat = S.cat === 'all' && !q ? S.products.filter(function (p) { return p.featured; }) : [];
    var anySample = S.products.some(function (p) { return p.is_sample; });
    app.innerHTML = bar() + closedNote() +
      (feat.length ? '<h2 class="m-h">' + esc(T.featured) + '</h2><div class="m-grid feat">' + feat.slice(0, 4).map(card).join('') + '</div><h2 class="m-h">' + esc(T.all) + '</h2>' : '') +
      '<div class="m-grid">' + (ps.length ? ps.map(card).join('') : '<p class="muted">—</p>') + '</div>' +
      (anySample ? '<p class="notice">' + esc(T.samples_note) + '</p>' : '');
    wireBar(); badge();
  }
  function wireBar() {
    $$('[data-cat]', app).forEach(function (b) { b.addEventListener('click', function () { S.cat = b.dataset.cat; list(); }); });
    var s = $('.m-search', app); if (s) s.addEventListener('input', function () { S.q = s.value; clearTimeout(wireBar.t); wireBar.t = setTimeout(function () { list(); var n = $('.m-search', app); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); });
  }
  function detail(id) {
    var p = byId(id);
    if (!p) { location.hash = '#/'; return; }
    track('mall/p/' + (p.sku || p.id));
    var o = parseOpts(p.options);
    var sale = p.list_price > p.price ? Math.round((1 - p.price / p.list_price) * 100) : 0;
    app.innerHTML = bar() + closedNote() + '<a class="m-back" href="#/">← ' + esc(T.back) + '</a>' +
      '<div class="m-detail"><div class="ph"><img src="' + esc(img(p.image)) + '" alt="' + esc(pname(p)) + '">' + (p.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + '</div>' +
      '<div class="info"><small>' + esc(p.brand) + '</small><h1>' + esc(pname(p)) + '</h1><p class="sum">' + esc(psum(p)) + '</p>' +
      '<p class="pr big">' + (sale ? '<em>' + sale + '%</em>' : '') + '<b>' + won(p.price) + '</b>' + (sale ? '<s>' + won(p.list_price) + '</s>' : '') + '</p>' +
      (o ? '<label class="m-fld">' + esc(o.label) + '<select id="m-opt"><option value="">' + esc(T.select) + '</option>' + o.values.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="m-fld">' + esc(T.qty) + '<div class="m-qty"><button type="button" data-d="-1" aria-label="-">−</button><input id="m-q" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-d="1" aria-label="+">+</button></div></label>' +
      '<p class="muted small">' + esc(T.stock) + ' ' + Math.max(0, p.stock) + '</p>' +
      '<div class="m-actions"><button class="btn btn-ghost" type="button" id="m-add"' + (p.stock <= 0 ? ' disabled' : '') + '>' + esc(T.add) + '</button><button class="btn btn-pink" type="button" id="m-buy"' + (p.stock <= 0 ? ' disabled' : '') + '>' + esc(T.buy) + '</button></div>' +
      '<div class="m-desc">' + esc(pdet(p)).replace(/\n/g, '<br>') + '</div><p class="muted small">' + esc(T.policy) + '</p></div></div>';
    wireBar(); badge();
    var q = $('#m-q');
    $$('[data-d]').forEach(function (b) { b.addEventListener('click', function () { q.value = Math.max(1, Math.min(99, (+q.value || 1) + (+b.dataset.d))); }); });
    function add(go) {
      var opt = $('#m-opt'); if (opt && !opt.value) { opt.focus(); toast(T.select); return; }
      var c = cart(), ov = opt ? opt.value : '', qty = Math.max(1, Math.min(99, +q.value || 1));
      var ex = c.filter(function (l) { return l.id === p.id && l.option === ov; })[0];
      if (ex) ex.qty = Math.min(99, ex.qty + qty); else c.push({ id: p.id, option: ov, qty: qty });
      saveCart(c);
      if (go) location.hash = '#/cart'; else toast(T.added);
    }
    $('#m-add').addEventListener('click', function () { add(false); });
    $('#m-buy').addEventListener('click', function () { add(true); });
  }
  function totals(lines) {
    var sub = lines.reduce(function (a, l) { return a + l.p.price * l.qty; }, 0);
    var fo = +S.mall.free_over || 0, fee = sub > 0 && !(fo > 0 && sub >= fo) ? (+S.mall.ship_fee || 0) : 0;
    return { sub: sub, fee: fee, total: sub + fee };
  }
  function lines() { return cart().map(function (l) { var p = byId(l.id); return p ? { p: p, qty: l.qty, option: l.option } : null; }).filter(Boolean); }
  function cartView() {
    track('mall/cart');
    var ls = lines(), t = totals(ls);
    app.innerHTML = bar() + closedNote() + '<h1 class="m-title">' + esc(T.cart) + '</h1>' +
      (ls.length ? '<div class="m-lines">' + ls.map(function (l, i) {
        return '<div class="m-line"><img src="' + esc(img(l.p.image)) + '" alt=""><div class="t"><b>' + esc(pname(l.p)) + '</b>' + (l.option ? '<small>' + esc(l.option) + '</small>' : '') + '<span>' + won(l.p.price) + '</span></div>' +
          '<div class="m-qty sm"><button type="button" data-i="' + i + '" data-d="-1" aria-label="-">−</button><span>' + l.qty + '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="+">+</button></div>' +
          '<b class="amt">' + won(l.p.price * l.qty) + '</b><button class="m-x" type="button" data-rm="' + i + '" aria-label="' + esc(T.remove) + '">×</button></div>';
      }).join('') + '</div>' + sumBox(t) +
        '<div class="m-actions end"><a class="btn btn-ghost" href="#/">' + esc(T.cont) + '</a>' + (S.mall.open ? '<a class="btn btn-pink" href="#/checkout">' + esc(T.checkout) + '</a>' : '') + '</div>'
        : '<p class="m-empty">' + esc(T.empty) + '</p><a class="btn btn-ghost" href="#/">' + esc(T.cont) + '</a>');
    wireBar(); badge();
    var c = cart().filter(function (l) { return byId(l.id); });
    $$('[data-d][data-i]').forEach(function (b) { b.addEventListener('click', function () { var l = c[+b.dataset.i]; l.qty = Math.max(1, Math.min(99, l.qty + (+b.dataset.d))); saveCart(c); cartView(); }); });
    $$('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { c.splice(+b.dataset.rm, 1); saveCart(c); cartView(); }); });
  }
  function sumBox(t) {
    return '<dl class="m-sum"><dt>' + esc(T.subtotal) + '</dt><dd>' + won(t.sub) + '</dd><dt>' + esc(T.ship) + '</dt><dd>' + (t.fee ? won(t.fee) : esc(T.free)) + '</dd>' +
      '<dt class="tot">' + esc(T.total) + '</dt><dd class="tot">' + won(t.total) + '</dd></dl>' + (+S.mall.free_over ? '<p class="muted small">' + won(S.mall.free_over) + ' ' + esc(T.ship_note) + '</p>' : '');
  }
  function checkout() {
    var ls = lines();
    if (!ls.length || !S.mall.open) { location.hash = '#/cart'; return; }
    track('mall/checkout');
    var f = function (n, lab, type, req, full) { return '<label class="m-fld' + (full ? ' full' : '') + '">' + esc(lab) + (req ? ' <span class="req">*</span>' : '') + '<input name="' + n + '" type="' + (type || 'text') + '"' + (req ? ' required' : '') + ' maxlength="200"></label>'; };
    app.innerHTML = bar() + '<h1 class="m-title">' + esc(T.checkout) + '</h1><div class="m-co"><form id="m-form" class="m-form" novalidate>' +
      f('name', T.name, 'text', 1) + f('phone', T.phone, 'tel', 1) + f('email', T.email, 'email') + f('zip', T.zip) + f('address', T.addr, 'text', 1, 1) + f('address2', T.addr2, 'text', 0, 1) +
      f('depositor', T.depositor) + f('memo', T.memo, 'text', 0, 1) +
      '<label class="m-consent full"><input type="checkbox" name="consent" required> ' + esc(T.consent) + '</label><p class="m-err full" role="alert"></p>' +
      '<button class="btn btn-pink full" type="submit">' + esc(T.place) + '</button></form><aside>' +
      ls.map(function (l) { return '<div class="m-mini"><span>' + esc(pname(l.p)) + (l.option ? ' · ' + esc(l.option) : '') + ' × ' + l.qty + '</span><b>' + won(l.p.price * l.qty) + '</b></div>'; }).join('') + sumBox(totals(ls)) + '</aside></div>';
    wireBar(); badge();
    var form = $('#m-form'), busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var err = $('.m-err', form); err.textContent = '';
      var v = {}; $$('input', form).forEach(function (i) { v[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
      if (!v.name || !/^[+0-9()\-\s]{7,20}$/.test(v.phone) || v.address.length < 3 || !v.consent) { err.textContent = T.required; return; }
      busy = true; var btn = $('button[type=submit]', form); btn.disabled = true;
      rpc('bistra_place_order', { p_items: cart().map(function (l) { return { id: l.id, qty: l.qty, option: l.option }; }), p_buyer: v, p_lang: LANG })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          if (!x.ok) { var m = String((x.j && x.j.message) || ''); err.textContent = /stock/.test(m) ? T.oos : /too many/.test(m) ? T.toomany : /closed/.test(m) ? T.closed : T.fail; busy = false; btn.disabled = false; return; }
          saveCart([]); try { sessionStorage.setItem('bistra_last_order', JSON.stringify(x.j)); } catch (e2) {}
          if (window.BISTRA_TRACK) window.BISTRA_TRACK('mall/order-done', 'event');
          location.hash = '#/done/' + x.j.order_no;
        })
        .catch(function () { err.textContent = T.fail; busy = false; btn.disabled = false; });
    });
  }
  function done(no) {
    var o = {}; try { o = JSON.parse(sessionStorage.getItem('bistra_last_order') || '{}'); } catch (e) {}
    if (o.order_no !== no) o = { order_no: no };
    app.innerHTML = '<div class="m-done"><h1>' + esc(T.done) + '</h1><p class="muted">' + esc(T.done_p) + '</p><dl class="m-sum">' +
      '<dt>' + esc(T.orderno) + '</dt><dd><b>' + esc(no) + '</b></dd>' +
      (o.total != null ? '<dt>' + esc(T.amount) + '</dt><dd><b>' + won(o.total) + '</b></dd>' : '') +
      (o.account ? '<dt>' + esc(T.bank) + '</dt><dd>' + esc(o.bank) + ' ' + esc(o.account) + ' (' + esc(o.holder) + ')</dd>' : '') +
      '</dl><div class="m-actions"><a class="btn btn-ghost" href="#/lookup">' + esc(T.lookup) + '</a><a class="btn btn-dark" href="#/">' + esc(T.cont) + '</a></div></div>';
  }
  function lookup() {
    track('mall/lookup');
    app.innerHTML = bar() + '<h1 class="m-title">' + esc(T.lookup) + '</h1><form class="m-form m-lookup" id="m-lk"><label class="m-fld">' + esc(T.orderno) + '<input name="no" required placeholder="BM-"></label><label class="m-fld">' + esc(T.phone) + '<input name="phone" type="tel" required></label><button class="btn btn-dark" type="submit">' + esc(T.lookup_btn) + '</button></form><div id="m-lk-r"></div>';
    wireBar(); badge();
    $('#m-lk').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, out = $('#m-lk-r');
      rpc('bistra_order_lookup', { p_no: f.no.value, p_phone: f.phone.value }).then(function (r) { return r.json(); }).then(function (o) {
        if (!o || !o.order_no) { out.innerHTML = '<p class="m-err">' + esc(T.notfound) + '</p>'; return; }
        out.innerHTML = '<div class="m-order"><h3>' + esc(o.order_no) + ' · <span class="badge">' + esc(T.st[o.status] || o.status) + '</span></h3>' +
          (o.items || []).map(function (l) { return '<div class="m-mini"><span>' + esc(l.name) + (l.option ? ' · ' + esc(l.option) : '') + ' × ' + l.qty + '</span><b>' + won(l.amount) + '</b></div>'; }).join('') +
          '<dl class="m-sum"><dt>' + esc(T.ship) + '</dt><dd>' + won(o.ship_fee) + '</dd><dt class="tot">' + esc(T.total) + '</dt><dd class="tot">' + won(o.total) + '</dd></dl>' +
          (o.tracking ? '<p>' + esc(T.tracking) + ': ' + esc(o.courier) + ' ' + esc(o.tracking) + '</p>' : '') + '</div>';
      }).catch(function () { out.innerHTML = '<p class="m-err">' + esc(T.fail) + '</p>'; });
    });
  }
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var m;
    if ((m = h.match(/^p\/([\w-]+)/))) detail(m[1]);
    else if (h === 'cart') cartView();
    else if (h === 'checkout') checkout();
    else if ((m = h.match(/^done\/([\w-]+)/))) done(m[1]);
    else if (h === 'lookup') lookup();
    else list();
    if (h) window.scrollTo({ top: app.getBoundingClientRect().top + window.scrollY - 90 });
  }
  app.innerHTML = '<p class="muted">' + esc(T.loading) + '</p>';
  Promise.all([
    api('/rest/v1/bistra_mall_products?select=*&order=sort.asc,created_at.desc&limit=300').then(function (r) { return r.ok ? r.json() : []; }),
    api('/rest/v1/bistra_settings?select=value&key=eq.mall').then(function (r) { return r.ok ? r.json() : []; })
  ]).then(function (res) {
    S.products = res[0] || []; S.mall = (res[1][0] && res[1][0].value) || { open: false };
    window.addEventListener('hashchange', route); route();
  }).catch(function () { app.innerHTML = '<p class="m-err">' + esc(T.fail) + '</p>'; });
})();
