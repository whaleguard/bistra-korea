/* TikTok Shop v3 — catalog, cart, members, checkout (Toss Payments + bank transfer), orders, delivery tracking,
   cancel / return / exchange, purchase confirmation. Data: Supabase (RLS + security-definer RPCs). */
(function () {
  'use strict';
  var B = window.BISTRA || {}, ROOT = B.root || '../';
  var LANG = (function () { var q = new URLSearchParams(location.search).get('lang'), l; try { l = localStorage.getItem('bistra_mall_lang'); } catch (e) { } var n = (navigator.language || 'ko').slice(0, 2); var c = [q, B.lang, l, n].filter(function (x) { return ['ko', 'en', 'ja', 'zh'].indexOf(x) >= 0; })[0] || 'ko'; try { localStorage.setItem('bistra_mall_lang', c); } catch (e) { } document.documentElement.lang = c === 'zh' ? 'zh-Hans' : c; return c; })();
  var app = document.getElementById('mall');
  if (!app) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var FN = B.sb + '/functions/v1/bistra-pay';
  var PAGE = location.origin + location.pathname;

  /* ---------- i18n ---------- */
  var K = {
    ko: {
      pay_ksnet: '신용카드', test_mode: '테스트 결제', ks_open: '결제창 열기', ks_p: '아래 버튼을 누르면 KSNET 결제창이 열립니다. 팝업이 차단되면 주소창의 팝업 허용을 눌러 주세요.', ks_verify: '결제 결과를 확인 중입니다. 확인되면 결제 완료로 바뀝니다.', ks_test_note: '테스트 모드 — 실제로 청구되지 않습니다.', 
      all: '전체', beauty: '뷰티', living: '리빙', food: '식품', fashion: '패션', tech: '테크', hobby: '취미', etc: '기타',
      sort_rec: '추천순', sort_new: '신상품순', sort_low: '낮은 가격순', sort_high: '높은 가격순', search: '상품 검색', featured: '추천 상품', count: '개 상품', none: '조건에 맞는 상품이 없습니다.',
      cart: '장바구니', login: '로그인', my: '마이페이지', lookup: '비회원 주문조회', logout: '로그아웃',
      add: '장바구니 담기', buy: '바로 구매', qty: '수량', select: '선택하세요', soldout: '품절', left: '남은 수량', sample: '샘플', samples_note: '샘플 상품은 몰 구성 예시이며 실제 입점 상품으로 교체됩니다.',
      t_detail: '상품 정보', t_ship: '배송 안내', t_return: '교환·반품 안내', added: '장바구니에 담았습니다.', go_cart: '장바구니 보기', back: '목록으로',
      ship_info: '배송비 {fee} · {free} 이상 무료배송', ship_extra: '제주 +{jeju} / 도서산간 +{remote}', ship_days: '결제 확인 후 1~3 영업일 내 출고 (입점사별 개별 출고될 수 있습니다)',
      empty: '장바구니가 비어 있습니다.', sel_all: '전체 선택', del_sel: '선택 삭제', order_sel: '선택 상품 주문', order_all: '전체 주문', cont: '계속 쇼핑하기', remove: '삭제', over_stock: '재고 {n}개 남음 — 수량을 줄여 주세요.', unavailable: '판매 종료된 상품',
      subtotal: '상품 금액', ship: '배송비', remote: '추가 배송비', discount: '할인', total: '결제 예정 금액', free: '무료', free_more: '{n} 더 담으면 무료배송',
      checkout: '주문/결제', orderer: '주문자 정보', shipping: '배송지', name: '이름', phone: '휴대폰 번호', email: '이메일', same: '주문자 정보와 동일', recipient: '받는 분',
      zip: '우편번호', find_zip: '주소 검색', addr: '주소', addr2: '상세 주소', memo: '배송 메모', memo_opts: ['선택 안 함', '문 앞에 놓아 주세요', '경비실에 맡겨 주세요', '배송 전 연락 바랍니다', '직접 입력'],
      book: '배송지 목록', save_addr: '배송지 목록에 저장', coupon: '쿠폰', coupon_ph: '쿠폰 코드', apply: '적용', coupon_ok: '쿠폰이 적용되었습니다.', coupon_err: { invalid: '사용할 수 없는 쿠폰입니다.', expired: '기간이 지난 쿠폰입니다.', not_started: '아직 사용 기간이 아닙니다.', sold_out: '소진된 쿠폰입니다.', min_order: '최소 주문금액 {n} 이상에서 사용할 수 있습니다.', used: '이미 사용한 쿠폰입니다.', members_only: '회원 전용 쿠폰입니다. 로그인해 주세요.', empty: '쿠폰 코드를 입력해 주세요.' },
      pay: '결제 수단', pay_toss: '카드 · 간편결제 · 계좌이체', pay_bank: '무통장입금', depositor: '입금자명', bank_note: '주문 후 {d}일 이내 입금하지 않으면 자동 취소됩니다.',
      m_card: '신용·체크카드', m_transfer: '계좌이체', m_vbank: '가상계좌', m_phone: '휴대폰',
      agree_all: '주문 내용을 확인했으며 아래 내용에 모두 동의합니다.', agree_buy: '[필수] 구매조건 확인 및 결제 진행 동의', agree_priv: '[필수] 개인정보 수집·이용 동의', agree_3rd: '[필수] 개인정보 제3자 제공 동의 (판매 입점사)', view: '보기',
      priv_txt: '수집 항목: 이름, 휴대폰 번호, 이메일, 배송 주소 / 목적: 주문·결제·배송·교환·반품 처리와 고객 응대 / 보유 기간: 전자상거래법에 따라 계약·청약철회·대금결제 기록 5년, 소비자 불만·분쟁 기록 3년.',
      third_txt: '제공받는 자: 주문 상품의 판매 입점사 / 제공 항목: 받는 분 이름, 연락처, 배송 주소, 주문 상품 / 목적: 상품 배송과 교환·반품 처리 / 보유 기간: 배송 완료 후 교환·반품 기간 종료 시까지.',
      pay_btn: '{n} 결제하기', place_btn: '{n} 주문하기', required: '필수 항목을 확인해 주세요.', phone_err: '휴대폰 번호를 확인해 주세요.', zip_err: '주소 검색으로 우편번호를 입력해 주세요.', agree_err: '필수 약관에 동의해 주세요.',
      fail: '처리하지 못했습니다. 잠시 후 다시 시도해 주세요.', oos: '재고가 부족한 상품이 있습니다. 장바구니를 확인해 주세요.', toomany: '요청이 많습니다. 잠시 후 다시 시도해 주세요.', closed: '현재 온라인 주문을 받지 않고 있습니다. 구매 문의는 상담 신청으로 남겨 주세요.', ask: '구매 상담', pay_off: '선택한 결제 수단을 지금 사용할 수 없습니다.',
      paying: '결제 확인 중…', pay_fail: '결제가 완료되지 않았습니다.', retry: '다시 결제하기',
      done: '주문이 완료되었습니다', done_bank: '아래 계좌로 입금해 주세요. 입금이 확인되면 상품 준비를 시작합니다.', done_paid: '결제가 완료되었습니다. 상품 준비가 시작되면 알려 드립니다.', done_vbank: '아래 가상계좌로 입금 기한 내 입금해 주세요.',
      orderno: '주문번호', bank_acc: '입금 계좌', amount: '결제 금액', due: '입금 기한', detail: '주문 상세 보기',
      lk_title: '비회원 주문조회', lk_p: '주문번호와 주문 시 입력한 휴대폰 번호로 조회합니다.', lk_btn: '조회하기', notfound: '일치하는 주문이 없습니다.',
      st: { pending: '결제 대기', paid: '결제 완료', preparing: '상품 준비중', shipped: '배송중', delivered: '배송 완료', confirmed: '구매 확정', cancelled: '주문 취소', refunded: '환불 완료' },
      ist: { ordered: '결제 완료', preparing: '상품 준비중', shipped: '배송중', delivered: '배송 완료', confirmed: '구매 확정', cancelled: '취소', returned: '반품 완료' },
      pst: { ready: '결제 대기', waiting_deposit: '입금 대기', paid: '결제 완료', partial_cancelled: '부분 취소', cancelled: '결제 취소', failed: '결제 실패', expired: '기한 만료' },
      steps: ['결제', '상품 준비', '배송중', '배송 완료', '구매 확정'],
      items: '주문 상품', payinfo: '결제 정보', method: '결제 수단', receipt: '영수증', shipto: '배송지 정보', tracking: '배송 조회', courier: '택배사', inv: '송장번호', exch_ship: '교환 상품 발송',
      cancel: '주문 취소', ret: '반품 신청', exch: '교환 신청', confirm: '구매 확정', confirm_q: '구매를 확정하면 교환·반품을 신청할 수 없습니다. 확정할까요?', confirmed_ok: '구매가 확정되었습니다.',
      claims: '취소·교환·반품 내역', ck: { cancel: '취소', return: '반품', exchange: '교환' }, cst: { requested: '접수', approved: '승인', collecting: '회수중', collected: '회수 완료', completed: '완료', rejected: '반려', withdrawn: '철회' },
      withdraw: '신청 철회', claim_fee: '반품/교환 배송비', refund: '환불 예정 금액', refund_done: '환불 금액', reject: '반려 사유',
      c_title: { cancel: '주문 취소 신청', return: '반품 신청', exchange: '교환 신청' }, c_items: '대상 상품', c_reason: '사유', c_detail: '상세 내용', c_photos: '사진 첨부 (최대 5장)', c_refund_acc: '환불 받을 계좌', bank_name: '은행', acc_no: '계좌번호', acc_holder: '예금주',
      reasons: { change_mind: '단순 변심', option: '사이즈·색상 등 옵션 변경', defect: '상품 불량', wrong_item: '오배송', damaged: '배송 중 파손', late: '배송 지연', other: '기타' },
      c_fee_note: '단순 변심·옵션 변경은 고객 부담 배송비({ret} / 교환 {ex})가 차감·청구되며, 상품 불량·오배송·파손은 판매자가 부담합니다.', c_submit: '신청하기', c_done: '신청이 접수되었습니다.', c_cancel_now: '결제 전 주문은 즉시 취소됩니다.',
      c_no_items: '대상 상품을 선택해 주세요.', c_err: { 'cannot cancel': '이미 출고된 상품은 취소 대신 반품을 신청해 주세요.', 'cannot return': '배송이 시작된 후에 반품·교환을 신청할 수 있습니다.', 'return period over': '반품·교환 가능 기간이 지났습니다. 고객센터로 문의해 주세요.', 'claim in progress': '이미 처리 중인 신청이 있는 상품입니다.' },
      li_title: '로그인 / 회원가입', li_p: '이메일로 받은 링크를 누르면 바로 로그인됩니다. 처음이면 자동으로 가입됩니다.', li_btn: '로그인 링크 받기', li_sent: '{e} 로 로그인 링크를 보냈습니다. 메일함을 확인해 주세요. (스팸함도 확인)', li_guest: '비회원으로 주문하기', li_err: '메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.',
      my_orders: '주문 내역', my_addr: '배송지 관리', my_profile: '회원 정보', no_orders: '주문 내역이 없습니다.', add_addr: '새 배송지', label: '배송지 이름', default: '기본 배송지', edit: '수정', save: '저장', saved: '저장했습니다.', marketing: '이벤트·혜택 소식 받기 (선택)',
      policy: '교환·반품·환불 안내', biz: '사업자 정보', biz_pending: '사업자 정보는 등록 후 표시됩니다.',
      company: '상호', ceo: '대표', biz_no: '사업자등록번호', mail_order: '통신판매업 신고', address: '주소', tel: '고객센터', cpo: '개인정보보호책임자', hosting: '호스팅',
      pol: [['신청 기간', '상품 수령 후 {d}일 이내 (상품 불량·오배송은 수령 후 3개월 이내 또는 사실을 안 날부터 30일 이내)'], ['배송비', '단순 변심 반품 {ret} (무료배송 주문은 왕복 비용), 교환 {ex} — 불량·오배송·파손은 판매자 부담'],
            ['교환·반품 불가', '고객 책임으로 상품이 멸실·훼손된 경우, 사용·일부 소비로 가치가 현저히 감소한 경우, 복제 가능한 상품의 포장을 훼손한 경우, 주문 제작 상품'],
            ['환불', '반품 상품 회수·검수 후 3영업일 이내 환불합니다. 카드 결제는 카드사 사정에 따라 취소 반영까지 3~7영업일이 걸릴 수 있습니다.'], ['반품 주소', '{addr}']],
      loading: '불러오는 중…', close: '닫기'
    },
    en: {
      pay_ksnet: 'Credit card', test_mode: 'Test payment', ks_open: 'Open payment window', ks_p: 'Press the button to open the KSNET payment window. If it is blocked, allow pop-ups in the address bar.', ks_verify: 'We are confirming your payment. It will show as paid once confirmed.', ks_test_note: 'Test mode — you will not be charged.', 
      all: 'All', beauty: 'Beauty', living: 'Living', food: 'Food', fashion: 'Fashion', tech: 'Tech', hobby: 'Hobby', etc: 'Other',
      sort_rec: 'Recommended', sort_new: 'Newest', sort_low: 'Price: low', sort_high: 'Price: high', search: 'Search products', featured: 'Featured', count: ' items', none: 'No products match.',
      cart: 'Cart', login: 'Sign in', my: 'My account', lookup: 'Guest order lookup', logout: 'Sign out',
      add: 'Add to cart', buy: 'Buy now', qty: 'Qty', select: 'Select', soldout: 'Sold out', left: 'Left', sample: 'Sample', samples_note: 'Sample items illustrate the mall and will be replaced with real merchant products.',
      t_detail: 'Details', t_ship: 'Shipping', t_return: 'Returns', added: 'Added to cart.', go_cart: 'View cart', back: 'Back to list',
      ship_info: 'Shipping {fee} · free over {free}', ship_extra: 'Jeju +{jeju} / remote islands +{remote}', ship_days: 'Ships in 1–3 business days after payment (merchants may ship separately). Delivery within Korea only.',
      empty: 'Your cart is empty.', sel_all: 'Select all', del_sel: 'Remove selected', order_sel: 'Order selected', order_all: 'Order all', cont: 'Continue shopping', remove: 'Remove', over_stock: 'Only {n} left — please reduce the quantity.', unavailable: 'No longer available',
      subtotal: 'Items', ship: 'Shipping', remote: 'Extra shipping', discount: 'Discount', total: 'Total', free: 'Free', free_more: 'Add {n} more for free shipping',
      checkout: 'Checkout', orderer: 'Your details', shipping: 'Shipping address', name: 'Name', phone: 'Mobile', email: 'Email', same: 'Same as above', recipient: 'Recipient',
      zip: 'Postcode', find_zip: 'Find address', addr: 'Address', addr2: 'Address line 2', memo: 'Delivery note', memo_opts: ['None', 'Leave at the door', 'Leave with the security desk', 'Call before delivery', 'Write my own'],
      book: 'Saved addresses', save_addr: 'Save to my addresses', coupon: 'Coupon', coupon_ph: 'Coupon code', apply: 'Apply', coupon_ok: 'Coupon applied.', coupon_err: { invalid: 'This coupon is not valid.', expired: 'This coupon has expired.', not_started: 'This coupon is not active yet.', sold_out: 'This coupon has run out.', min_order: 'Minimum order {n}.', used: 'You have already used this coupon.', members_only: 'Members only — please sign in.', empty: 'Enter a coupon code.' },
      pay: 'Payment', pay_toss: 'Card · easy pay · bank transfer', pay_bank: 'Direct bank deposit', depositor: 'Depositor name', bank_note: 'Orders not paid within {d} days are cancelled automatically.',
      m_card: 'Credit / debit card', m_transfer: 'Bank transfer', m_vbank: 'Virtual account', m_phone: 'Mobile',
      agree_all: 'I have checked my order and agree to all of the following.', agree_buy: '[Required] Purchase terms and payment', agree_priv: '[Required] Collection and use of personal data', agree_3rd: '[Required] Sharing personal data with the selling merchant', view: 'View',
      priv_txt: 'Items: name, mobile, email, shipping address. Purpose: order, payment, delivery, exchange/return and support. Retention: 5 years for contract/payment records and 3 years for complaint records, as required by Korean e-commerce law.',
      third_txt: 'Recipient: the merchant selling the item. Items: recipient name, phone, address and ordered products. Purpose: delivery and exchange/return. Retention: until the return period ends.',
      pay_btn: 'Pay {n}', place_btn: 'Place order {n}', required: 'Please check the required fields.', phone_err: 'Please check the mobile number.', zip_err: 'Please use “Find address” to enter the postcode.', agree_err: 'Please accept the required terms.',
      fail: 'Something went wrong. Please try again shortly.', oos: 'Some items are out of stock. Please check your cart.', toomany: 'Too many requests. Please try again shortly.', closed: 'Online orders are currently closed. Please send a purchase inquiry instead.', ask: 'Purchase inquiry', pay_off: 'This payment method is not available right now.',
      paying: 'Confirming payment…', pay_fail: 'Payment was not completed.', retry: 'Try again',
      done: 'Thank you for your order', done_bank: 'Please transfer the amount below. We start preparing your order once payment is confirmed.', done_paid: 'Payment completed. We will start preparing your order.', done_vbank: 'Please deposit to the virtual account below before the deadline.',
      orderno: 'Order no.', bank_acc: 'Bank account', amount: 'Amount', due: 'Deadline', detail: 'View order',
      lk_title: 'Guest order lookup', lk_p: 'Enter your order number and the mobile number used for the order.', lk_btn: 'Look up', notfound: 'No matching order.',
      st: { pending: 'Awaiting payment', paid: 'Paid', preparing: 'Preparing', shipped: 'Shipped', delivered: 'Delivered', confirmed: 'Confirmed', cancelled: 'Cancelled', refunded: 'Refunded' },
      ist: { ordered: 'Paid', preparing: 'Preparing', shipped: 'Shipped', delivered: 'Delivered', confirmed: 'Confirmed', cancelled: 'Cancelled', returned: 'Returned' },
      pst: { ready: 'Awaiting payment', waiting_deposit: 'Awaiting deposit', paid: 'Paid', partial_cancelled: 'Partly cancelled', cancelled: 'Cancelled', failed: 'Failed', expired: 'Expired' },
      steps: ['Payment', 'Preparing', 'Shipped', 'Delivered', 'Confirmed'],
      items: 'Items', payinfo: 'Payment', method: 'Method', receipt: 'Receipt', shipto: 'Ship to', tracking: 'Track', courier: 'Courier', inv: 'Tracking no.', exch_ship: 'Exchange shipment',
      cancel: 'Cancel order', ret: 'Request return', exch: 'Request exchange', confirm: 'Confirm purchase', confirm_q: 'After confirming you can no longer request a return or exchange. Confirm?', confirmed_ok: 'Purchase confirmed.',
      claims: 'Cancellations & returns', ck: { cancel: 'Cancel', return: 'Return', exchange: 'Exchange' }, cst: { requested: 'Received', approved: 'Approved', collecting: 'Pickup', collected: 'Collected', completed: 'Completed', rejected: 'Rejected', withdrawn: 'Withdrawn' },
      withdraw: 'Withdraw', claim_fee: 'Return / exchange shipping', refund: 'Expected refund', refund_done: 'Refunded', reject: 'Reason',
      c_title: { cancel: 'Cancel order', return: 'Return request', exchange: 'Exchange request' }, c_items: 'Items', c_reason: 'Reason', c_detail: 'Details', c_photos: 'Photos (up to 5)', c_refund_acc: 'Refund account', bank_name: 'Bank', acc_no: 'Account no.', acc_holder: 'Holder',
      reasons: { change_mind: 'Changed my mind', option: 'Different size / colour', defect: 'Defective', wrong_item: 'Wrong item', damaged: 'Damaged in transit', late: 'Late delivery', other: 'Other' },
      c_fee_note: 'For change of mind, the customer pays shipping (return {ret} / exchange {ex}). Defects, wrong items and damage are covered by the seller.', c_submit: 'Submit', c_done: 'Your request has been received.', c_cancel_now: 'Unpaid orders are cancelled immediately.',
      c_no_items: 'Please select items.', c_err: { 'cannot cancel': 'Items already shipped must be returned instead.', 'cannot return': 'Returns are possible after shipping starts.', 'return period over': 'The return period has ended. Please contact us.', 'claim in progress': 'A request is already in progress for this item.' },
      li_title: 'Sign in / join', li_p: 'We email you a sign-in link — no password needed. New emails are registered automatically.', li_btn: 'Email me a link', li_sent: 'We sent a sign-in link to {e}. Please check your inbox (and spam).', li_guest: 'Continue as guest', li_err: 'We could not send the email. Please try again shortly.',
      my_orders: 'Orders', my_addr: 'Addresses', my_profile: 'Profile', no_orders: 'No orders yet.', add_addr: 'New address', label: 'Label', default: 'Default', edit: 'Edit', save: 'Save', saved: 'Saved.', marketing: 'Send me offers and news (optional)',
      policy: 'Returns & refunds', biz: 'Business information', biz_pending: 'Business details will be shown once registered.',
      company: 'Company', ceo: 'CEO', biz_no: 'Business reg. no.', mail_order: 'Mail-order reg.', address: 'Address', tel: 'Customer service', cpo: 'Privacy officer', hosting: 'Hosting',
      pol: [['Period', 'Within {d} days of delivery (defects or wrong items: within 3 months of delivery or 30 days of discovery)'], ['Shipping', 'Change-of-mind return {ret} (round trip if shipping was free), exchange {ex}. Seller pays for defects, wrong items and damage.'],
            ['Not returnable', 'Items lost or damaged by the customer, items whose value dropped through use or consumption, opened copyable goods, made-to-order items'],
            ['Refunds', 'Within 3 business days after the returned item is inspected. Card cancellations may take 3–7 business days to appear.'], ['Return address', '{addr}']],
      loading: 'Loading…', close: 'Close'
    },
    ja: {
      pay_ksnet: 'クレジットカード', test_mode: 'テスト決済', ks_open: '決済画面を開く', ks_p: 'ボタンを押すとKSNETの決済画面が開きます。ポップアップがブロックされた場合はアドレスバーで許可してください。', ks_verify: '決済結果を確認しています。確認後に支払い完了になります。', ks_test_note: 'テストモード — 実際には請求されません。', 
      all: 'すべて', beauty: 'ビューティー', living: 'リビング', food: 'フード', fashion: 'ファッション', tech: 'テック', hobby: '趣味', etc: 'その他',
      sort_rec: 'おすすめ順', sort_new: '新着順', sort_low: '価格の安い順', sort_high: '価格の高い順', search: '商品検索', featured: 'おすすめ', count: '件', none: '該当する商品がありません。',
      cart: 'カート', login: 'ログイン', my: 'マイページ', lookup: '注文照会（ゲスト）', logout: 'ログアウト',
      add: 'カートに入れる', buy: '今すぐ購入', qty: '数量', select: '選択してください', soldout: '品切れ', left: '残り', sample: 'サンプル', samples_note: 'サンプル商品はモールの構成例で、実際の出店商品に置き換わります。',
      t_detail: '商品情報', t_ship: '配送について', t_return: '交換・返品', added: 'カートに追加しました。', go_cart: 'カートを見る', back: '一覧へ',
      ship_info: '送料 {fee}・{free}以上で送料無料', ship_extra: '済州 +{jeju} / 離島 +{remote}', ship_days: 'お支払い確認後1〜3営業日で出荷（出店者ごとに別送の場合あり）。配送は韓国国内のみ。',
      empty: 'カートは空です。', sel_all: 'すべて選択', del_sel: '選択を削除', order_sel: '選択商品を注文', order_all: 'すべて注文', cont: '買い物を続ける', remove: '削除', over_stock: '在庫残り{n}点 — 数量を減らしてください。', unavailable: '販売終了',
      subtotal: '商品金額', ship: '送料', remote: '追加送料', discount: '割引', total: 'お支払い金額', free: '無料', free_more: 'あと{n}で送料無料',
      checkout: 'ご注文手続き', orderer: 'ご注文者', shipping: 'お届け先', name: '氏名', phone: '携帯電話', email: 'メール', same: 'ご注文者と同じ', recipient: 'お届け先氏名',
      zip: '郵便番号', find_zip: '住所検索', addr: '住所', addr2: '建物名・部屋番号', memo: '配送メモ', memo_opts: ['指定なし', '玄関前に置いてください', '管理室に預けてください', '配送前に連絡してください', '自由入力'],
      book: 'お届け先リスト', save_addr: 'お届け先リストに保存', coupon: 'クーポン', coupon_ph: 'クーポンコード', apply: '適用', coupon_ok: 'クーポンを適用しました。', coupon_err: { invalid: 'ご利用いただけないクーポンです。', expired: '期限切れのクーポンです。', not_started: 'まだ利用期間ではありません。', sold_out: '配布終了したクーポンです。', min_order: '{n}以上のご注文で利用できます。', used: '既に利用済みのクーポンです。', members_only: '会員限定です。ログインしてください。', empty: 'クーポンコードを入力してください。' },
      pay: 'お支払い方法', pay_toss: 'カード・簡単決済・口座振替', pay_bank: '銀行振込', depositor: '振込名義', bank_note: 'ご注文後{d}日以内に入金がない場合は自動キャンセルされます。',
      m_card: 'クレジット・デビット', m_transfer: '口座振替', m_vbank: 'バーチャル口座', m_phone: '携帯決済',
      agree_all: '注文内容を確認し、以下すべてに同意します。', agree_buy: '[必須] 購入条件の確認と決済への同意', agree_priv: '[必須] 個人情報の収集・利用への同意', agree_3rd: '[必須] 個人情報の第三者提供への同意（販売出店者）', view: '表示',
      priv_txt: '収集項目：氏名、携帯電話、メール、配送先住所／目的：注文・決済・配送・交換・返品とお問い合わせ対応／保存期間：韓国電子商取引法により契約・決済記録5年、苦情記録3年。',
      third_txt: '提供先：注文商品の販売出店者／提供項目：お届け先氏名、連絡先、住所、注文商品／目的：配送と交換・返品処理／保存期間：返品期間終了まで。',
      pay_btn: '{n} 支払う', place_btn: '{n} 注文する', required: '必須項目をご確認ください。', phone_err: '携帯電話番号をご確認ください。', zip_err: '住所検索で郵便番号を入力してください。', agree_err: '必須項目に同意してください。',
      fail: '処理できませんでした。しばらくしてから再度お試しください。', oos: '在庫不足の商品があります。カートをご確認ください。', toomany: 'しばらくしてから再度お試しください。', closed: '現在オンライン注文を受け付けていません。購入のご相談はお問い合わせからどうぞ。', ask: '購入相談', pay_off: '選択したお支払い方法は現在ご利用いただけません。',
      paying: '決済を確認しています…', pay_fail: '決済が完了しませんでした。', retry: 'もう一度支払う',
      done: 'ご注文ありがとうございます', done_bank: '下記口座へお振込みください。入金確認後に発送準備を始めます。', done_paid: 'お支払いが完了しました。発送準備を始めます。', done_vbank: '期限内に下記のバーチャル口座へご入金ください。',
      orderno: '注文番号', bank_acc: '振込先', amount: 'お支払い金額', due: '入金期限', detail: '注文詳細',
      lk_title: 'ゲスト注文照会', lk_p: '注文番号とご注文時の携帯電話番号で照会します。', lk_btn: '照会する', notfound: '該当する注文がありません。',
      st: { pending: '支払い待ち', paid: '支払い完了', preparing: '発送準備中', shipped: '配送中', delivered: '配達完了', confirmed: '購入確定', cancelled: 'キャンセル', refunded: '返金完了' },
      ist: { ordered: '支払い完了', preparing: '発送準備中', shipped: '配送中', delivered: '配達完了', confirmed: '購入確定', cancelled: 'キャンセル', returned: '返品完了' },
      pst: { ready: '支払い待ち', waiting_deposit: '入金待ち', paid: '支払い完了', partial_cancelled: '一部取消', cancelled: '取消', failed: '失敗', expired: '期限切れ' },
      steps: ['お支払い', '発送準備', '配送中', '配達完了', '購入確定'],
      items: '注文商品', payinfo: 'お支払い情報', method: '方法', receipt: '領収書', shipto: 'お届け先', tracking: '配送状況', courier: '配送業者', inv: '伝票番号', exch_ship: '交換品の発送',
      cancel: '注文キャンセル', ret: '返品申請', exch: '交換申請', confirm: '購入確定', confirm_q: '購入確定後は交換・返品を申請できません。確定しますか？', confirmed_ok: '購入を確定しました。',
      claims: 'キャンセル・交換・返品', ck: { cancel: 'キャンセル', return: '返品', exchange: '交換' }, cst: { requested: '受付', approved: '承認', collecting: '回収中', collected: '回収済み', completed: '完了', rejected: '差戻し', withdrawn: '取下げ' },
      withdraw: '申請を取り下げる', claim_fee: '返品・交換送料', refund: '返金予定額', refund_done: '返金額', reject: '理由',
      c_title: { cancel: '注文キャンセル申請', return: '返品申請', exchange: '交換申請' }, c_items: '対象商品', c_reason: '理由', c_detail: '詳細', c_photos: '写真（最大5枚）', c_refund_acc: '返金口座', bank_name: '銀行', acc_no: '口座番号', acc_holder: '名義',
      reasons: { change_mind: 'お客様都合', option: 'サイズ・色の変更', defect: '不良品', wrong_item: '誤配送', damaged: '配送中の破損', late: '配送遅延', other: 'その他' },
      c_fee_note: 'お客様都合の場合は送料（返品 {ret}／交換 {ex}）をご負担いただきます。不良・誤配送・破損は販売者負担です。', c_submit: '申請する', c_done: '申請を受け付けました。', c_cancel_now: 'お支払い前のご注文はすぐにキャンセルされます。',
      c_no_items: '対象商品を選択してください。', c_err: { 'cannot cancel': '出荷済みの商品は返品を申請してください。', 'cannot return': '配送開始後に返品・交換を申請できます。', 'return period over': '返品・交換期間が過ぎています。お問い合わせください。', 'claim in progress': '処理中の申請がある商品です。' },
      li_title: 'ログイン／会員登録', li_p: 'メールで届くリンクを押すだけでログインできます。初めての方は自動で登録されます。', li_btn: 'ログインリンクを受け取る', li_sent: '{e} にログインリンクを送りました。受信箱（迷惑メール）をご確認ください。', li_guest: 'ゲストとして注文', li_err: 'メールを送信できませんでした。しばらくしてから再度お試しください。',
      my_orders: '注文履歴', my_addr: 'お届け先管理', my_profile: '会員情報', no_orders: '注文履歴はありません。', add_addr: '新しいお届け先', label: '名称', default: '既定', edit: '編集', save: '保存', saved: '保存しました。', marketing: 'キャンペーン情報を受け取る（任意）',
      policy: '交換・返品・返金について', biz: '事業者情報', biz_pending: '事業者情報は登録後に表示されます。',
      company: '商号', ceo: '代表者', biz_no: '事業者登録番号', mail_order: '通信販売業届出', address: '所在地', tel: 'カスタマーセンター', cpo: '個人情報保護責任者', hosting: 'ホスティング',
      pol: [['申請期間', '商品受け取り後{d}日以内（不良・誤配送は受け取り後3か月以内または判明から30日以内）'], ['送料', 'お客様都合の返品 {ret}（送料無料注文は往復）、交換 {ex}。不良・誤配送・破損は販売者負担'],
            ['交換・返品不可', 'お客様の責任による滅失・破損、使用・消費により価値が著しく減少した場合、複製可能な商品の包装開封、受注生産品'],
            ['返金', '返品商品の回収・検品後3営業日以内に返金します。カードの取消反映には3〜7営業日かかる場合があります。'], ['返品先', '{addr}']],
      loading: '読み込み中…', close: '閉じる'
    }
  };
  K.zh = Object.assign({}, K.en, {
    pay_ksnet: '信用卡', test_mode: '测试支付', ks_open: '打开支付窗口', ks_p: '点击按钮打开 KSNET 支付窗口。若被拦截，请在地址栏允许弹出窗口。', ks_verify: '正在确认支付结果，确认后将显示为已付款。', ks_test_note: '测试模式 — 不会实际扣款。',
    all: '全部', beauty: '美妆', living: '家居', food: '食品', fashion: '时尚', tech: '数码', hobby: '兴趣', etc: '其他',
    sort_rec: '推荐', sort_new: '最新', sort_low: '价格从低到高', sort_high: '价格从高到低', search: '搜索商品', featured: '推荐商品', count: '件商品', none: '没有符合条件的商品。',
    cart: '购物车', login: '登录', my: '我的', lookup: '非会员订单查询', logout: '退出',
    add: '加入购物车', buy: '立即购买', qty: '数量', select: '请选择', soldout: '售罄', left: '剩余', sample: '示例', samples_note: '示例商品用于展示商城结构，将替换为真实入驻商品。',
    t_detail: '商品信息', t_ship: '配送说明', t_return: '退换货', added: '已加入购物车。', go_cart: '查看购物车', back: '返回列表',
    ship_info: '运费 {fee}，满 {free} 免运费', ship_extra: '济州 +{jeju} / 偏远岛屿 +{remote}', ship_days: '付款确认后 1–3 个工作日发货（不同商家可能分开发货）。仅限韩国境内配送。',
    empty: '购物车是空的。', sel_all: '全选', del_sel: '删除所选', order_sel: '结算所选商品', order_all: '全部结算', cont: '继续购物', remove: '删除', over_stock: '仅剩 {n} 件，请减少数量。', unavailable: '已下架',
    subtotal: '商品金额', ship: '运费', remote: '附加运费', discount: '优惠', total: '应付金额', free: '免运费', free_more: '再买 {n} 即可免运费',
    checkout: '结算', orderer: '订购人', shipping: '收货地址', name: '姓名', phone: '手机', email: '邮箱', same: '与订购人相同', recipient: '收件人',
    zip: '邮编', find_zip: '搜索地址', addr: '地址', addr2: '详细地址', memo: '配送备注', memo_opts: ['无', '放在门口', '交给物业', '配送前请联系', '自行填写'],
    book: '地址簿', save_addr: '保存到地址簿', coupon: '优惠券', coupon_ph: '优惠码', apply: '使用', coupon_ok: '已使用优惠券。',
    coupon_err: { invalid: '优惠券无效。', expired: '优惠券已过期。', not_started: '优惠券尚未开始。', sold_out: '优惠券已领完。', min_order: '满 {n} 可用。', used: '您已使用过此优惠券。', members_only: '仅限会员，请登录。', empty: '请输入优惠码。' },
    pay: '支付方式', pay_toss: '银行卡·快捷支付·转账', pay_bank: '银行汇款', depositor: '汇款人姓名', bank_note: '下单后 {d} 天内未付款将自动取消。',
    m_card: '信用卡/借记卡', m_transfer: '账户转账', m_vbank: '虚拟账户', m_phone: '手机支付',
    agree_all: '我已确认订单并同意以下全部条款。', agree_buy: '[必选] 确认购买条件并同意付款', agree_priv: '[必选] 同意收集和使用个人信息', agree_3rd: '[必选] 同意向销售商家提供个人信息', view: '查看',
    priv_txt: '收集项目：姓名、手机、邮箱、收货地址；目的：订单、支付、配送、退换货及客服；保存期限：依韩国电子商务法，合同与支付记录 5 年，投诉记录 3 年。',
    third_txt: '接收方：所购商品的销售商家；提供项目：收件人姓名、电话、地址及订购商品；目的：配送与退换货；保存期限：至退换货期限结束。',
    pay_btn: '支付 {n}', place_btn: '提交订单 {n}', required: '请检查必填项。', phone_err: '请检查手机号码。', zip_err: '请通过“搜索地址”填写邮编。', agree_err: '请同意必选条款。',
    fail: '处理失败，请稍后再试。', oos: '部分商品库存不足，请检查购物车。', toomany: '请求过多，请稍后再试。', closed: '目前暂停网上下单，购买请通过咨询联系我们。', ask: '购买咨询', pay_off: '所选支付方式暂不可用。',
    paying: '正在确认付款…', pay_fail: '付款未完成。', retry: '重新支付',
    done: '下单成功', done_bank: '请汇款至以下账户，确认到账后开始备货。', done_paid: '付款完成，我们将开始备货。', done_vbank: '请在期限内汇款至以下虚拟账户。',
    orderno: '订单号', bank_acc: '收款账户', amount: '金额', due: '截止时间', detail: '查看订单',
    lk_title: '非会员订单查询', lk_p: '请输入订单号和下单时填写的手机号码。', lk_btn: '查询', notfound: '未找到匹配的订单。',
    st: { pending: '待付款', paid: '已付款', preparing: '备货中', shipped: '配送中', delivered: '已送达', confirmed: '已确认收货', cancelled: '已取消', refunded: '已退款' },
    ist: { ordered: '已付款', preparing: '备货中', shipped: '配送中', delivered: '已送达', confirmed: '已确认收货', cancelled: '已取消', returned: '已退货' },
    pst: { ready: '待付款', waiting_deposit: '待汇款', paid: '已付款', partial_cancelled: '部分取消', cancelled: '已取消', failed: '失败', expired: '已过期' },
    steps: ['付款', '备货', '配送中', '已送达', '确认收货'],
    items: '订购商品', payinfo: '支付信息', method: '方式', receipt: '收据', shipto: '收货信息', tracking: '查询物流', courier: '快递公司', inv: '运单号', exch_ship: '换货发出',
    cancel: '取消订单', ret: '申请退货', exch: '申请换货', confirm: '确认收货', confirm_q: '确认收货后将无法申请退换货，确定吗？', confirmed_ok: '已确认收货。',
    claims: '取消·退换货记录', ck: { cancel: '取消', return: '退货', exchange: '换货' }, cst: { requested: '已受理', approved: '已批准', collecting: '取件中', collected: '已取回', completed: '已完成', rejected: '已驳回', withdrawn: '已撤回' },
    withdraw: '撤回申请', claim_fee: '退换货运费', refund: '预计退款', refund_done: '退款金额', reject: '驳回原因',
    c_title: { cancel: '申请取消订单', return: '申请退货', exchange: '申请换货' }, c_items: '对象商品', c_reason: '原因', c_detail: '详细说明', c_photos: '上传照片（最多 5 张）', c_refund_acc: '退款账户', bank_name: '银行', acc_no: '账号', acc_holder: '户名',
    reasons: { change_mind: '不想要了', option: '更换尺码/颜色', defect: '商品瑕疵', wrong_item: '发错货', damaged: '运输破损', late: '配送延迟', other: '其他' },
    c_fee_note: '因个人原因退换货需承担运费（退货 {ret}／换货 {ex}）；商品瑕疵、发错货、破损由卖家承担。', c_submit: '提交申请', c_done: '申请已受理。', c_cancel_now: '未付款订单将立即取消。',
    c_no_items: '请选择商品。', c_err: { 'cannot cancel': '已发货商品请申请退货。', 'cannot return': '发货后才可申请退换货。', 'return period over': '已超过退换货期限，请联系客服。', 'claim in progress': '该商品已有处理中的申请。' },
    li_title: '登录 / 注册', li_p: '点击邮件中的链接即可登录，无需密码。新邮箱将自动注册。', li_btn: '发送登录链接', li_sent: '登录链接已发送至 {e}，请查收（含垃圾邮件）。', li_guest: '以非会员身份下单', li_err: '邮件发送失败，请稍后再试。',
    my_orders: '订单记录', my_addr: '地址管理', my_profile: '会员信息', no_orders: '暂无订单。', add_addr: '新增地址', label: '名称', default: '默认地址', edit: '编辑', save: '保存', saved: '已保存。', marketing: '接收活动与优惠信息（选填）',
    policy: '退换货与退款说明', biz: '商家信息', biz_pending: '商家信息将在登记后显示。',
    company: '公司名称', ceo: '代表', biz_no: '营业执照号', mail_order: '通信销售业申报', address: '地址', tel: '客服', cpo: '个人信息保护负责人', hosting: '托管',
    pol: [['申请期限', '收货后 {d} 天内（瑕疵或发错货：收货后 3 个月内或发现后 30 天内）'], ['运费', '个人原因退货 {ret}（免运费订单为往返运费），换货 {ex}；瑕疵、发错货、破损由卖家承担'],
          ['不可退换', '因顾客原因丢失或损坏、因使用或消耗导致价值明显降低、可复制商品已拆封、定制商品'],
          ['退款', '退货商品取回并检验后 3 个工作日内退款。银行卡取消可能需要 3–7 个工作日到账。'], ['退货地址', '{addr}']],
    loading: '加载中…', close: '关闭'
  });
  var T = K[LANG] || K.ko;
  function F(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o && o[k] != null ? o[k] : ''; }); }

  var CATS = ['all', 'beauty', 'living', 'food', 'fashion', 'tech', 'hobby'];
  var BANKS = [['39', '경남'], ['34', '광주'], ['06', 'KB국민'], ['03', 'IBK기업'], ['11', 'NH농협'], ['12', '단위농협'], ['31', 'iM뱅크(대구)'], ['32', '부산'], ['02', 'KDB산업'], ['45', '새마을'], ['07', '수협'], ['88', '신한'], ['48', '신협'], ['27', '씨티'], ['20', '우리'], ['71', '우체국'], ['50', '저축은행'], ['37', '전북'], ['35', '제주'], ['90', '카카오뱅크'], ['89', '케이뱅크'], ['92', '토스뱅크'], ['81', '하나'], ['23', 'SC제일']];
  var COURIERS = { cj: ['CJ대한통운', 'https://trace.cjlogistics.com/next/tracking.html?wblNo='], hanjin: ['한진택배', 'https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2='],
    lotte: ['롯데택배', 'https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo='], epost: ['우체국택배', 'https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1='],
    logen: ['로젠택배', 'https://www.ilogen.com/web/personal/trace/'], kdexp: ['경동택배', 'https://kdexp.com/service/delivery/etc/delivery.do?barcode='], cu: ['CU편의점택배', 'https://www.cupost.co.kr/postbox/delivery/localResult.cupost?invoice_no='],
    gs: ['GS Postbox', 'https://www.cvsnet.co.kr/invoice/tracking.do?invoice_no='] };
  function trackLink(c, no) { var x = COURIERS[c]; return x ? '<a class="link-arrow" href="' + esc(x[1] + encodeURIComponent(no)) + '" target="_blank" rel="noopener">' + esc(x[0]) + ' ' + esc(no) + '</a>' : esc(c + ' ' + no); }

  var won = function (n) { return '₩' + Number(n || 0).toLocaleString('ko-KR'); };
  var img = function (p) { return !p ? ROOT + 'assets/img/og.jpg' : /^https?:/.test(p) ? p : ROOT + 'assets/img/products/' + p; };
  var pname = function (p) { return (LANG === 'ja' && p.name_ja) || (LANG !== 'ko' && LANG !== 'ja' && p.name_en) || p.name; };
  var psum = function (p) { return (LANG === 'ja' && p.summary_ja) || p.summary; };
  var pdet = function (p) { return (LANG === 'ja' && p.detail_ja) || p.detail; };
  var parseOpts = function (s) { var m = String(s || '').match(/^\s*([^:]+):\s*(.+)$/); return m ? { label: m[1].trim(), values: m[2].split(',').map(function (x) { return x.trim(); }).filter(Boolean) } : null; };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var fmtPhone = function (s) { var d = digits(s); return d.length === 11 ? d.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3') : d.length === 10 ? d.replace(/(\d{2,3})(\d{3,4})(\d{4})/, '$1-$2-$3') : s; };
  var dt = function (s) { if (!s) return ''; var d = new Date(s); return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };

  /* ---------- data ---------- */
  var sb = null;
  var S = { products: [], lives: [], mall: { open: false }, biz: {}, cat: 'all', q: '', sort: 'rec', user: null };
  function rpc(fn, args) {
    return sb.rpc(fn, args).then(function (r) { if (r.error) { var e = new Error(r.error.message); e.raw = r.error; throw e; } return r.data; });
  }
  function errText(e) {
    var m = String((e && e.message) || '');
    if (/stock|unavailable/.test(m)) return T.oos;
    if (/too many/.test(m)) return T.toomany;
    if (/closed/.test(m)) return T.closed;
    if (/pay disabled/.test(m)) return T.pay_off;
    var ce = m.match(/coupon (\w+)/); if (ce) return T.coupon_err[ce[1]] || T.coupon_err.invalid;
    for (var k in T.c_err) if (m.indexOf(k) >= 0) return T.c_err[k];
    return T.fail;
  }

  /* cart: [{id, option, qty, sel}] in localStorage; mirrored to bistra_carts for members */
  var CK = 'bistra_cart';
  function cart() { try { var a = JSON.parse(localStorage.getItem(CK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveCart(c, nosync) {
    c = c.slice(0, 50); try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) { }
    badge();
    if (S.user && !nosync) { clearTimeout(saveCart.t); saveCart.t = setTimeout(function () { sb.from('bistra_carts').upsert({ customer_id: S.user.id, items: cart(), updated_at: new Date().toISOString() }).then(function () { }); }, 500); }
  }
  function mergeServerCart() {
    return sb.from('bistra_carts').select('items').maybeSingle().then(function (r) {
      var srv = (r.data && r.data.items) || [], loc = cart();
      srv.forEach(function (l) { if (!loc.some(function (x) { return x.id === l.id && x.option === l.option; })) loc.push(l); });
      saveCart(loc);
    });
  }
  function badge() { var n = cart().reduce(function (a, l) { return a + (l.qty || 0); }, 0); $$('[data-cart-n]').forEach(function (el) { el.textContent = n; el.hidden = !n; }); }
  function byId(id) { return S.products.filter(function (p) { return p.id === id; })[0]; }
  function toast(m) { var t = $('.m-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'm-toast', role: 'status' })); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function track(path, kind) { if (window.BISTRA_TRACK) window.BISTRA_TRACK(path, kind || 'mall'); }
  function load(src) { return new Promise(function (ok, no) { if ($('script[src="' + src + '"]')) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function shipFee(sub) { var fo = +S.mall.free_over || 0; return sub > 0 && !(fo > 0 && sub >= fo) ? (+S.mall.ship_fee || 0) : 0; }

  /* ---------- extra UI strings (mall shell, video, live) ---------- */
  var K2 = {
    ko: { nav_cat: '전체 카테고리', nav_live: '라이브', nav_new: '신상품', nav_sale: '특가', nav_brand: '브랜드', home: '홈', menu: '메뉴', live_now: 'LIVE NOW', on_air: 'LIVE', live_products: '지금 방송 중인 상품', buy_now: '바로 구매', put: '담기',
      shorts_k: '지금 가장 핫한', shorts_h: '숏폼 상품 영상', shorts_p: '짧은 영상으로 상품의 매력을 더 생생하게 확인하세요.', rec_h: '추천 상품', rec_p: '지금 가장 많이 찾는 상품을 만나보세요.', more: '더 많은 상품 보기',
      sched_h: '라이브 편성표', sched_p: '다가오는 라이브를 미리 확인하고 캘린더에 추가하세요.', sched_all: '라이브 전체 보기', add_cal: '캘린더 추가', watch_app: '앱에서 시청하기', replay: '다시보기', next_live: '다음 방송 예고', live_deal: '지금 라이브 특가 진행 중', live_benefit: '라이브 구매 혜택',
      upcoming: '방송 예정', ended: '방송 종료', live_list_h: '라이브', today: '오늘', tomorrow: '내일', no_live: '예정된 라이브가 없습니다.', sample_live: '샘플 방송', go_live: '라이브 보러가기', soon_live: '곧 시작합니다',
      terms: '이용약관', privacy: '개인정보처리방침', partner: '입점·제휴 문의', site: 'BISTRA KOREA', cs: '고객센터', mall_sub: '한·일 라이브 커머스 쇼핑몰', brand_all: '전체 브랜드', sale_h: '특가', new_h: '신상품', media: '상품 영상' },
    en: { nav_cat: 'All categories', nav_live: 'Live', nav_new: 'New', nav_sale: 'Deals', nav_brand: 'Brands', home: 'Home', menu: 'Menu', live_now: 'LIVE NOW', on_air: 'LIVE', live_products: 'On air now', buy_now: 'Buy now', put: 'Add',
      shorts_k: 'Trending now', shorts_h: 'Shop the shorts', shorts_p: 'See products come alive in short videos.', rec_h: 'Recommended', rec_p: 'What shoppers are looking at now.', more: 'See more',
      sched_h: 'Live schedule', sched_p: 'See what is coming up and add it to your calendar.', sched_all: 'All lives', add_cal: 'Add to calendar', watch_app: 'Watch in app', replay: 'Replay', next_live: 'Up next', live_deal: 'Live deal on now', live_benefit: 'Live benefit',
      upcoming: 'Upcoming', ended: 'Ended', live_list_h: 'Live', today: 'Today', tomorrow: 'Tomorrow', no_live: 'No lives scheduled.', sample_live: 'Sample show', go_live: 'Watch live', soon_live: 'Starting soon',
      terms: 'Terms', privacy: 'Privacy', partner: 'Sell with us', site: 'BISTRA KOREA', cs: 'Customer service', mall_sub: 'Korea–Japan live commerce mall', brand_all: 'All brands', sale_h: 'Deals', new_h: 'New arrivals', media: 'Video' },
    ja: { nav_cat: '全カテゴリー', nav_live: 'ライブ', nav_new: '新着', nav_sale: 'セール', nav_brand: 'ブランド', home: 'ホーム', menu: 'メニュー', live_now: 'LIVE NOW', on_air: 'LIVE', live_products: '配信中の商品', buy_now: '今すぐ購入', put: 'カートへ',
      shorts_k: 'いま話題の', shorts_h: 'ショート動画で見る商品', shorts_p: '短い動画で商品の魅力をリアルに。', rec_h: 'おすすめ商品', rec_p: 'いま人気の商品をチェック。', more: 'もっと見る',
      sched_h: 'ライブ配信スケジュール', sched_p: 'これからのライブを確認してカレンダーに追加。', sched_all: 'ライブ一覧', add_cal: 'カレンダーに追加', watch_app: 'アプリで視聴', replay: 'アーカイブ', next_live: '次回の配信', live_deal: 'ライブ特価実施中', live_benefit: 'ライブ購入特典',
      upcoming: '配信予定', ended: '配信終了', live_list_h: 'ライブ', today: '今日', tomorrow: '明日', no_live: '予定されたライブはありません。', sample_live: 'サンプル配信', go_live: 'ライブを見る', soon_live: 'まもなく開始',
      terms: '利用規約', privacy: 'プライバシーポリシー', partner: '出店・提携のお問い合わせ', site: 'BISTRA KOREA', cs: 'カスタマーセンター', mall_sub: '日韓ライブコマースモール', brand_all: 'すべてのブランド', sale_h: 'セール', new_h: '新着商品', media: '商品動画' }
  };
  K2.zh = Object.assign({}, K2.en, { nav_cat: '全部分类', nav_live: '直播', nav_new: '新品', nav_sale: '特惠', nav_brand: '品牌', home: '首页', menu: '菜单', live_products: '正在直播的商品', buy_now: '立即购买', put: '加购',
    shorts_k: '当下最热', shorts_h: '短视频看商品', shorts_p: '用短视频更直观地了解商品。', rec_h: '推荐商品', rec_p: '大家正在看的商品。', more: '查看更多', sched_h: '直播日程', sched_p: '提前查看直播并加入日历。', sched_all: '全部直播', add_cal: '加入日历',
    watch_app: '在 App 中观看', replay: '回放', next_live: '下一场直播', live_deal: '直播特价进行中', live_benefit: '直播购买福利', upcoming: '即将开播', ended: '已结束', live_list_h: '直播', today: '今天', tomorrow: '明天', no_live: '暂无直播安排。', sample_live: '示例直播', go_live: '去看直播', soon_live: '即将开始',
    terms: '使用条款', privacy: '隐私政策', partner: '入驻·合作咨询', cs: '客服', mall_sub: '韩日直播电商商城', brand_all: '全部品牌', sale_h: '特惠', new_h: '新品', media: '商品视频' });
  Object.assign(T, K2[LANG] || K2.ko);

  var vsrc = function (v) { return !v ? '' : /^https?:/.test(v) ? v : ROOT + 'assets/video/' + v; };
  var thumb = function (t) { return !t ? ROOT + 'assets/img/og.jpg' : /^https?:/.test(t) ? t : ROOT + 'assets/img/' + t; };
  var ltitle = function (l) { return (LANG === 'ja' && l.title_ja) || l.title; };
  var sale = function (p) { return p.list_price > p.price ? Math.round((1 - p.price / p.list_price) * 100) : 0; };
  function liveWhen(l) {
    var d = new Date(l.starts_at), now = new Date(), day = Math.round((new Date(d.toDateString()) - new Date(now.toDateString())) / 864e5);
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    return (day === 0 ? T.today : day === 1 ? T.tomorrow : (d.getMonth() + 1) + '/' + d.getDate()) + ' ' + hm;
  }
  function liveProducts(l) { return (l.product_ids || []).map(byId).filter(Boolean); }
  function currentLive() { return S.lives.filter(function (l) { return l.status === 'live'; })[0]; }
  function upcoming() { return S.lives.filter(function (l) { return l.status === 'scheduled'; }).sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); }); }
  function liveOf(p) { var l = currentLive(); return l && (l.product_ids || []).indexOf(p.id) >= 0 ? l : null; }
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|\/live\/|\/embed\/|\/shorts\/)([\w-]{11})/); return m ? m[1] : ''; }
  function player(l, opts) {
    opts = opts || {};
    var url = l.status === 'ended' && l.replay_url ? l.replay_url : l.url, yt = ytId(url);
    if (yt) return '<iframe class="m-player" src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&mute=1&playsinline=1&rel=0" title="' + esc(ltitle(l)) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    if (l.platform === 'video' || /\.mp4(\?|$)/.test(url)) return '<video class="m-player" src="' + esc(vsrc(url)) + '" poster="' + esc(thumb(l.thumbnail)) + '" autoplay muted loop playsinline' + (opts.controls ? ' controls' : '') + '></video>';
    return '<div class="m-player ext" style="background-image:url(\'' + esc(thumb(l.thumbnail)) + '\')"><a class="btn btn-pink" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(T.watch_app) + ' ↗</a></div>';
  }
  function icsHref(l) {
    var f = function (d) { return new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var end = l.ends_at || new Date(new Date(l.starts_at).getTime() + 3600e3).toISOString();
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TikTok Shop//LIVE//KO', 'BEGIN:VEVENT', 'UID:' + l.id + '@bistra', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(l.starts_at), 'DTEND:' + f(end),
      'SUMMARY:' + ltitle(l).replace(/[,;]/g, ' '), 'URL:' + PAGE + '#/live/' + l.id, 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:BISTRA LIVE', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
  }
  function pcard(p, opts) {
    opts = opts || {}; var s = sale(p);
    return '<a class="m-card" href="#/p/' + p.id + '"><div class="ph"><img src="' + esc(img(p.image)) + '" alt="' + esc(pname(p)) + '" loading="lazy">' +
      (shipFee(p.price) === 0 ? '<span class="m-free">' + esc(T.free) + ' ' + esc(T.ship) + '</span>' : '') + (p.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + (p.stock <= 0 ? '<span class="m-so">' + esc(T.soldout) + '</span>' : '') + (liveOf(p) ? '<span class="m-onair">● LIVE</span>' : '') + '</div>' +
      '<div class="b"><small>' + esc(p.brand) + '</small><h3>' + esc(pname(p)) + '</h3><p class="pr">' + (s ? '<em>' + s + '%</em>' : '') + (s ? '<s>' + won(p.list_price) + '</s>' : '') + '<b>' + won(p.price) + '</b></p></div></a>';
  }
  var card = pcard;
  function minicard(p, btn) {
    var s = sale(p);
    return '<div class="m-lp"><a href="#/p/' + p.id + '"><img src="' + esc(img(p.image)) + '" alt=""></a><div class="t"><a href="#/p/' + p.id + '"><b>' + esc(pname(p)) + '</b></a>' + (s ? '<s>' + won(p.list_price) + '</s>' : '') + '<p>' + (s ? '<em>' + s + '%</em> ' : '') + '<b>' + won(p.price) + '</b></p></div>' +
      (btn === 'add' ? '<button type="button" class="btn btn-pink sm" data-quick="' + p.id + '"' + (p.stock > 0 && S.mall.open ? '' : ' disabled') + '>' + esc(T.put) + '</button>' : '<a class="btn btn-pink sm" href="#/p/' + p.id + '">' + esc(T.buy_now) + '</a>') + '</div>';
  }
  function quickAdd(id) {
    var p = byId(id); if (!p) return;
    if (parseOpts(p.options)) { location.hash = '#/p/' + id; return; }
    var c = cart(), ex = c.filter(function (l) { return l.id === id && !l.option; })[0];
    if (ex) ex.qty = Math.min(99, ex.qty + 1); else c.push({ id: id, option: '', qty: 1, sel: true });
    saveCart(c); toast(T.added);
  }

  /* ---------- shell: header, drawer, footer ---------- */
  var SITE = B.site ? B.site.replace(/\/$/, '') + '/' + LANG + '/' : (ROOT + LANG + '/');
  var TOUR = B.mallRoot === './' && B.site ? B.site.replace(/\/$/, '') + '/tour/' : ROOT + 'tour/';
  function siteUrl(path) { return B.site ? B.site.replace(/\/$/, '') + '/' + LANG + '/' + (path ? path + '/' : '') : ROOT + LANG + '/' + (path ? path + '/' : ''); }
  function contactUrl() { return siteUrl('contact') + '?type=general'; }
  function shell() {
    var brands = []; S.products.forEach(function (p) { if (p.brand && brands.indexOf(p.brand) < 0) brands.push(p.brand); });
    var catLinks = CATS.map(function (c) { return '<a href="#/c/' + c + '">' + esc(T[c]) + '</a>'; }).join('');
    app.innerHTML = '<header class="mh"><div class="mh-in"><button type="button" class="mh-ico mh-burger" aria-label="' + esc(T.menu) + '" aria-controls="m-drawer" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '<a class="mh-logo" href="#/">TikTok <b>Shop</b></a>' +
      '<nav class="mh-nav" aria-label="Mall"><div class="mh-dd"><button type="button" class="mh-ddb" aria-expanded="false">☰ ' + esc(T.nav_cat) + '</button><div class="mh-ddm">' + catLinks + '</div></div>' +
      '<a href="#/live">' + esc(T.nav_live) + (currentLive() ? ' <i class="dot"></i>' : '') + '</a><a href="' + TOUR + '">3D</a><a href="#/new">' + esc(T.nav_new) + '</a><a href="#/sale">' + esc(T.nav_sale) + '</a><a href="#/brands">' + esc(T.nav_brand) + '</a></nav>' +
      '<form class="mh-search" role="search"><input type="search" name="q" placeholder="' + esc(T.search) + '" aria-label="' + esc(T.search) + '"><button type="submit" aria-label="' + esc(T.search) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></form>' +
      '<div class="mh-acts"><button type="button" class="mh-ico mh-sbtn" aria-label="' + esc(T.search) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><a class="mh-txt" id="mh-acct" href="#/login">' + esc(T.login) + '</a><a class="mh-ico mh-cart" href="#/cart" aria-label="' + esc(T.cart) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.5" fill="currentColor"/><circle cx="17" cy="20" r="1.5" fill="currentColor"/></svg><b data-cart-n hidden>0</b></a></div></div></header>' +
      '<div class="m-drawer" id="m-drawer" hidden><div class="m-drawer-in"><div class="m-drawer-h"><b class="mh-logo">TikTok <b>Shop</b></b><button type="button" class="m-x" aria-label="' + esc(T.close) + '">×</button></div>' +
      '<nav><a href="#/">' + esc(T.home) + '</a><a href="#/live">' + esc(T.nav_live) + '</a><a href="' + TOUR + '">3D</a><a href="#/new">' + esc(T.nav_new) + '</a><a href="#/sale">' + esc(T.nav_sale) + '</a><a href="#/brands">' + esc(T.nav_brand) + '</a></nav><h3>' + esc(T.nav_cat) + '</h3><nav class="cats">' + catLinks + '</nav>' +
      '<nav class="sub"><a href="#/my" data-acct>' + esc(T.my) + '</a><a href="#/lookup">' + esc(T.lookup) + '</a><a href="#/policy">' + esc(T.policy) + '</a><a href="' + esc(SITE) + '">' + esc(T.site) + ' ↗</a></nav></div></div>' +
      '<main id="mv" class="mv" tabindex="-1"></main>' +
      '<footer class="mf"><div class="mf-in"><div class="mf-brand"><b class="mh-logo">TikTok <b>Shop</b></b><p>' + esc(T.mall_sub) + '</p></div>' +
      '<div class="mf-body"><div class="mf-cols">' +
      '<nav><h3>' + esc(T.f_cs) + '</h3><a href="#/policy">' + esc(T.policy) + '</a><a href="#/lookup">' + esc(T.lookup) + '</a><a href="#/my" data-acct>' + esc(T.my) + '</a><a href="' + esc(contactUrl()) + '">' + esc(T.cs) + '</a></nav>' +
      '<nav><h3>' + esc(T.f_shop) + '</h3><a href="#/c/all">' + esc(T.nav_cat) + '</a><a href="#/live">' + esc(T.nav_live) + '</a><a href="' + TOUR + '">' + esc(T.hx_3d) + '</a><a href="#/new">' + esc(T.nav_new) + '</a><a href="#/sale">' + esc(T.nav_sale) + '</a><a href="#/brands">' + esc(T.nav_brand) + '</a></nav>' +
      '<nav><h3>' + esc(T.f_seller) + '</h3><a href="' + esc(siteUrl('shop/onboarding')) + '">' + esc(T.f_seller_join) + '</a><a href="' + esc(siteUrl('contact')) + '?type=brand">' + esc(T.f_seller_ask) + '</a></nav>' +
      '<nav><h3>' + esc(T.f_co) + '</h3><a href="' + esc(siteUrl('about')) + '">' + esc(T.f_about) + '</a><a href="' + esc(siteUrl('terms')) + '">' + esc(T.terms) + '</a><a href="' + esc(siteUrl('privacy')) + '"><b>' + esc(T.privacy) + '</b></a><a href="' + esc(SITE) + '">' + esc(T.site) + ' ↗</a></nav>' +
      '</div><div id="mf-biz"></div></div>' +
      '<label class="mf-lang"><span class="sr-only">Language</span><select id="mf-lang">' + [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '中文']].map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === LANG ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select></label></div></footer>';
    var dr = $('#m-drawer'), bg = $('.mh-burger');
    var setDr = function (o) { dr.hidden = !o; bg.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
    bg.onclick = function () { setDr(dr.hidden); }; $('.m-x', dr).onclick = function () { setDr(false); };
    dr.addEventListener('click', function (e) { if (e.target === dr || e.target.closest('a')) setDr(false); });
    var dd = $('.mh-dd'), ddb = $('.mh-ddb'); ddb.onclick = function () { var o = !dd.classList.contains('on'); dd.classList.toggle('on', o); ddb.setAttribute('aria-expanded', o); };
    document.addEventListener('click', function (e) { if (!e.target.closest('.mh-dd')) { dd.classList.remove('on'); ddb.setAttribute('aria-expanded', 'false'); } });
    $('.mh-sbtn').onclick = function () { var h = $('.mh'); h.classList.toggle('s-open'); if (h.classList.contains('s-open')) $('.mh-search input').focus(); };
    $('.mh-search').onsubmit = function (e) { e.preventDefault(); S.q = this.q.value.trim(); S.cat = 'all'; location.hash = '#/search/' + encodeURIComponent(S.q); };
    $('#mf-lang').onchange = function () { try { localStorage.setItem('bistra_mall_lang', this.value); } catch (e) { } var u = new URL(location.href); u.searchParams.set('lang', this.value); location.href = u.toString(); };
    acctLink();
  }
  function acctLink() { var a = $('#mh-acct'); if (a) { a.textContent = S.user ? T.my : T.login; a.href = S.user ? '#/my' : '#/login'; } }
  function bizBox() {
    var b = S.biz || {}, has = b.company || b.biz_no;
    var row = function (k, v) { return v ? '<span>' + esc(T[k]) + ' ' + esc(v) + '</span>' : ''; };
    return has ? '<p>' + row('company', b.company) + row('ceo', b.ceo) + row('biz_no', b.biz_no) + row('mail_order', b.mail_order_no) + '</p><p>' + row('address', b.address) + row('tel', b.tel) + row('email', b.email) + row('cpo', b.cpo) + row('hosting', b.hosting) + '</p>' : '<p>' + esc(T.biz_pending) + '</p>';
  }
  function closedNote() { return S.mall.open ? (S.mall.notice ? '<p class="m-notice">' + esc(S.mall.notice) + '</p>' : '') : '<p class="m-closed">' + esc(T.closed) + ' <a class="link-arrow" href="' + contactUrl() + '">' + esc(T.ask) + '</a></p>'; }
  function frame(html, wide) {
    var mv = $('#mv'); mv.className = 'mv' + (wide ? ' wide' : ''); mv.innerHTML = '<div class="mv-in">' + html + '</div>';
    $('#mf-biz').innerHTML = bizBox(); badge(); acctLink();
    $$('[data-quick]', mv).forEach(function (b) { b.onclick = function () { quickAdd(b.dataset.quick); }; });
    $$('video[data-hover]', mv).forEach(function (v) { var c = v.closest('a'); if (!c) return; c.addEventListener('mouseenter', function () { v.play().catch(function () { }); }); c.addEventListener('mouseleave', function () { v.pause(); }); });
    autoplayInView(mv);
    var lo = $('#m-logout', mv); if (lo) lo.addEventListener('click', function () { sb.auth.signOut().then(function () { S.user = null; location.hash = '#/'; }); });
  }
  function autoplayInView(root) {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) v.play().catch(function () { }); else v.pause(); }); }, { threshold: .5 });
    $$('video[data-auto]', root).forEach(function (v) { io.observe(v); });
  }
  function modal(title, html) {
    var d = document.createElement('div'); d.className = 'm-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', title);
    d.innerHTML = '<div class="m-modal-in"><div class="m-modal-h"><b>' + esc(title) + '</b><button type="button" class="m-x" aria-label="' + esc(T.close) + '">×</button></div><div class="m-modal-b">' + html + '</div></div>';
    document.body.appendChild(d); document.body.style.overflow = 'hidden';
    var close = function () { d.remove(); document.body.style.overflow = ''; };
    $('.m-x', d).addEventListener('click', close); d.addEventListener('click', function (e) { if (e.target === d) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    return { el: d, close: close };
  }

  /* ---------- home ---------- */
  function liveHero() {
    var l = currentLive() || upcoming()[0];
    if (!l) return '';
    var ps = liveProducts(l).slice(0, 3), on = l.status === 'live';
    return '<section class="m-hero"><a class="m-hero-v" href="#/live/' + l.id + '">' + player(l) + '<span class="m-live-b ' + (on ? '' : 'soon') + '">' + (on ? '● LIVE' : esc(liveWhen(l))) + '</span>' + (l.is_sample ? '<span class="m-sample">' + esc(T.sample_live) + '</span>' : '') + '</a>' +
      '<div class="m-hero-p"><p class="k">TikTok Shop <em>' + esc(on ? T.live_now : T.upcoming) + '</em></p><h2>' + esc(ltitle(l)) + '</h2><p class="s">' + esc(l.benefit || l.summary) + '</p>' +
      '<div class="m-lps">' + ps.map(function (p) { return minicard(p, 'buy'); }).join('') + '</div><a class="m-hero-go" href="#/live/' + l.id + '">' + esc(T.go_live) + ' →</a></div></section>';
  }
  function shortsRail() {
    var vs = S.products.filter(function (p) { return p.video; });
    if (!vs.length) return '';
    return '<section class="m-shorts"><div class="m-shorts-h"><p class="k">' + esc(T.shorts_k) + '</p><h2>' + esc(T.shorts_h) + ' <em>▶</em></h2><p>' + esc(T.shorts_p) + '</p></div><div class="m-rail" tabindex="0" aria-label="' + esc(T.shorts_h) + '">' +
      vs.map(function (p) { return '<a class="m-short" href="#/p/' + p.id + '"><video src="' + esc(vsrc(p.video)) + '" poster="' + esc(img(p.image)) + '" muted loop playsinline preload="metadata" data-auto></video><span class="pl" aria-hidden="true">▶</span><div class="cap"><b>' + esc(pname(p)) + '</b><span>' + won(p.price) + '</span></div></a>'; }).join('') + '</div></section>';
  }
  function catChips() {
    return '<nav class="m-chips" aria-label="Category">' + CATS.slice(1).map(function (c) { var p = S.products.filter(function (x) { return x.category === c; })[0]; return '<a href="#/c/' + c + '"' + (S.cat === c ? ' aria-current="true"' : '') + '>' + (p ? '<img src="' + esc(img(p.image)) + '" alt="">' : '') + '<span>' + esc(T[c]) + '</span></a>'; }).join('') + '</nav>';
  }
  function schedule(limit) {
    var up = upcoming().slice(0, limit || 4);
    return '<section class="m-sec"><div class="m-sec-h"><h2>' + esc(T.sched_h) + '</h2><p>' + esc(T.sched_p) + '</p><a href="#/live">' + esc(T.sched_all) + ' ›</a></div>' +
      (up.length ? '<div class="m-sched">' + up.map(function (l, i) { return '<div class="m-sc' + (i ? '' : ' hl') + '"><a href="#/live/' + l.id + '" class="ph"><img src="' + esc(thumb(l.thumbnail)) + '" alt="" loading="lazy"><span class="when">' + esc(liveWhen(l)) + '</span></a><div><a href="#/live/' + l.id + '"><b>' + esc(ltitle(l)) + '</b></a><small>' + esc(l.host) + '</small><a class="btn btn-ghost sm" href="' + icsHref(l) + '" download="bistra-live.ics">🔔 ' + esc(T.add_cal) + '</a></div></div>'; }).join('') + '</div>' : '<p class="muted">' + esc(T.no_live) + '</p>') + '</section>';
  }
  /* ---------- home (TikTok Shop main, per the ChatGPT mockup of 2026-12-18) ----------
     hero slides with tab bar, perks, shorts, category circles, live deals, picks + category tabs,
     3D band, new arrivals, live schedule, brands, price bands, replays, guide + seller banners.
     No viewer / sales / rating numbers anywhere: only real product, price and schedule data. */
  var K3 = {
    ko: { hx_live: '지금 라이브', hx_soon: '방송 예정', hx_intro: 'TikTok Shop 소개', hx_deal: '라이브 특가', hx_3d: '3D 체험관', hx_new: '신상품',
      hx_live_k: 'TikTok Shop 라이브', hx_live_pk: '지금 라이브에서 만나는', hx_live_ph: '방송 상품', hx_soon_pk: '방송에서 소개할',
      hx_intro_k: 'TikTok Shop', hx_intro_h: '라이브와 숏폼에서 본 한·일 브랜드, 바로 구매', hx_intro_s: 'TikTok 라이브와 숏폼 영상으로 소개한 상품을 한곳에 모았습니다.', hx_intro_pk: '지금 많이 보는', hx_intro_ph: '추천 상품', hx_intro_go: '전체 상품 보기',
      hx_deal_k: '라이브 특가', hx_deal_h: '방송에서 소개한 할인 상품', hx_deal_s: '정가보다 할인된 상품을 할인율이 큰 순서로 모았습니다.', hx_deal_pk: '할인율 높은 순', hx_deal_ph: '라이브 특가 상품', hx_deal_go: '특가 전체 보기',
      hx_3d_k: '온라인에서도 생생하게', hx_3d_h: '성수 & 시부야 3D 체험관', hx_3d_s: '센터를 3D로 걸어 다니며 진열 상품을 누르면 바로 장바구니에 담깁니다.', hx_3d_pk: 'TikTok Shop KOREA · JAPAN', hx_3d_ph: '두 센터를 3D로', hx_3d_go: '3D 체험관 입장하기',
      hx_new_k: '따끈따끈한', hx_new_h: '새로 들어온 상품', hx_new_s: '최근 등록된 상품부터 먼저 보여 드립니다.', hx_new_pk: '최근 등록 순', hx_new_ph: '신상품', hx_new_go: '신상품 전체 보기',
      seongsu: '성수 센터', shibuya: '시부야 센터', prev: '이전', next: '다음', slide: '슬라이드', all: '전체보기',
      pk_free: '{n} 이상 무료배송', pk_ret: '배송 완료 후 {d}일 이내 교환·반품', pk_guest: '비회원 주문조회', pk_live: '라이브 알림 받기',
      sh_k: '짧게 보고 바로 쇼핑', sh_p: '사용 모습을 영상으로 확인하고 바로 구매해 보세요.', cat_k: '카테고리로', cat_h2: '빠르게 쇼핑하기',
      deal_k: '방송에서 소개한', deal_h: '라이브 특가', deal_p: '할인율이 큰 상품부터 보여 드립니다.',
      rec_h2: '지금 추천하는 상품', cat_h: '카테고리별 추천 상품',
      new_k: '따끈따끈한', new_p: '새롭게 입고된 상품을 가장 먼저 만나보세요.',
      sch_h: '라이브 방송 일정', sch_p: '곧 시작하는 라이브를 미리 확인하고 캘린더에 추가하세요.', sch_all: '전체 편성표',
      brand_h: '브랜드관', brand_p: '입점 브랜드의 상품을 한곳에서 만나보세요.', brand_go: '브랜드관 바로가기',
      price_h: '가격대별 추천', price_p: '예산에 맞는 상품을 쉽게 찾아보세요.', pb1: '1만 원 미만', pb2: '1~3만 원', pb3: '3~5만 원', pb4: '5~10만 원', pb5: '10만 원 이상', pb_none: '이 가격대 상품이 아직 없습니다.',
      replay_h: '라이브 다시보기', replay_p: '놓친 라이브도 지금 바로 다시 보고 구매할 수 있어요.',
      guide_h: '쇼핑 가이드', guide_p: '주문, 배송, 교환·반품 안내를 확인하세요.', guide_go: '자세히 보기',
      seller_h: '입점·판매 문의', seller_p: 'TikTok Shop에서 라이브로 판매할 브랜드를 기다립니다.', seller_go: '문의하기',
      f_cs: '고객센터', f_shop: '쇼핑 정보', f_seller: '셀러 센터', f_co: '회사 정보', f_seller_join: '입점 안내', f_seller_ask: '입점·제휴 문의', f_about: '회사 소개' },
    en: { hx_live: 'Live now', hx_soon: 'Upcoming', hx_intro: 'About TikTok Shop', hx_deal: 'Live deals', hx_3d: '3D tour', hx_new: 'New',
      hx_live_k: 'TikTok Shop Live', hx_live_pk: 'On this live', hx_live_ph: 'Featured items', hx_soon_pk: 'Coming up on air',
      hx_intro_k: 'TikTok Shop', hx_intro_h: 'Korean & Japanese brands from live and shorts, ready to buy', hx_intro_s: 'Everything shown on TikTok lives and short videos, in one place.', hx_intro_pk: 'Popular picks', hx_intro_ph: 'Recommended', hx_intro_go: 'Shop all',
      hx_deal_k: 'Live deals', hx_deal_h: 'Deals featured on air', hx_deal_s: 'Discounted items, biggest discount first.', hx_deal_pk: 'Biggest discounts', hx_deal_ph: 'Live deals', hx_deal_go: 'All deals',
      hx_3d_k: 'Feel it online', hx_3d_h: 'Seongsu & Shibuya 3D tour', hx_3d_s: 'Walk the centers in 3D and tap any item on display to add it to your cart.', hx_3d_pk: 'TikTok Shop KOREA · JAPAN', hx_3d_ph: 'Two centers in 3D', hx_3d_go: 'Enter the 3D tour',
      hx_new_k: 'Just in', hx_new_h: 'New arrivals', hx_new_s: 'Newest listings first.', hx_new_pk: 'Newest first', hx_new_ph: 'New arrivals', hx_new_go: 'All new arrivals',
      seongsu: 'Seongsu center', shibuya: 'Shibuya center', prev: 'Previous', next: 'Next', slide: 'Slide', all: 'See all',
      pk_free: 'Free shipping over {n}', pk_ret: 'Returns within {d} days of delivery', pk_guest: 'Guest order lookup', pk_live: 'Live reminders',
      sh_k: 'Watch, then shop', sh_p: 'See products in use and buy right away.', cat_k: 'Shop by', cat_h2: 'category',
      deal_k: 'Featured on air', deal_h: 'Live deals', deal_p: 'Biggest discounts first.',
      rec_h2: 'Recommended now', cat_h: 'Picks by category',
      new_k: 'Just in', new_p: 'The newest arrivals, first.',
      sch_h: 'Live schedule', sch_p: 'See what is coming up and add it to your calendar.', sch_all: 'Full schedule',
      brand_h: 'Brands', brand_p: 'Shop each brand in one place.', brand_go: 'Visit brand',
      price_h: 'Shop by price', price_p: 'Find items that fit your budget.', pb1: 'Under ₩10k', pb2: '₩10k–30k', pb3: '₩30k–50k', pb4: '₩50k–100k', pb5: '₩100k+', pb_none: 'Nothing in this range yet.',
      replay_h: 'Live replays', replay_p: 'Missed a live? Watch it again and shop.',
      guide_h: 'Shopping guide', guide_p: 'Ordering, shipping and returns.', guide_go: 'Learn more',
      seller_h: 'Sell with us', seller_p: 'We are looking for brands to sell live on TikTok Shop.', seller_go: 'Contact us',
      f_cs: 'Customer service', f_shop: 'Shopping', f_seller: 'Sellers', f_co: 'Company', f_seller_join: 'Selling guide', f_seller_ask: 'Partnership inquiry', f_about: 'About' },
    ja: { hx_live: 'ライブ配信中', hx_soon: '配信予定', hx_intro: 'TikTok Shopとは', hx_deal: 'ライブ特価', hx_3d: '3D体験館', hx_new: '新着',
      hx_live_k: 'TikTok Shop ライブ', hx_live_pk: '今のライブで紹介中', hx_live_ph: '配信商品', hx_soon_pk: '配信で紹介予定',
      hx_intro_k: 'TikTok Shop', hx_intro_h: 'ライブとショート動画で見た日韓ブランドを、すぐ購入', hx_intro_s: 'TikTokのライブやショート動画で紹介した商品をひとつに集めました。', hx_intro_pk: 'いま注目の', hx_intro_ph: 'おすすめ商品', hx_intro_go: 'すべての商品',
      hx_deal_k: 'ライブ特価', hx_deal_h: '配信で紹介したセール商品', hx_deal_s: '割引率の大きい順に並べています。', hx_deal_pk: '割引率の高い順', hx_deal_ph: 'ライブ特価商品', hx_deal_go: 'セール一覧',
      hx_3d_k: 'オンラインでもリアルに', hx_3d_h: '聖水 & 渋谷 3D体験館', hx_3d_s: 'センターを3Dで歩き、陳列商品をタップするとそのままカートに入ります。', hx_3d_pk: 'TikTok Shop KOREA · JAPAN', hx_3d_ph: '2つのセンターを3Dで', hx_3d_go: '3D体験館へ',
      hx_new_k: '入荷したて', hx_new_h: '新しく入った商品', hx_new_s: '最近登録された商品から表示します。', hx_new_pk: '新しい順', hx_new_ph: '新着商品', hx_new_go: '新着一覧',
      seongsu: '聖水センター', shibuya: '渋谷センター', prev: '前へ', next: '次へ', slide: 'スライド', all: 'すべて見る',
      pk_free: '{n}以上で送料無料', pk_ret: '配達後{d}日以内の交換・返品', pk_guest: 'ゲスト注文照会', pk_live: 'ライブ通知',
      sh_k: '見てすぐ買える', sh_p: '使用シーンを動画で確認して、そのまま購入できます。', cat_k: 'カテゴリーから', cat_h2: 'すぐに探す',
      deal_k: '配信で紹介した', deal_h: 'ライブ特価', deal_p: '割引率の大きい順です。',
      rec_h2: 'いまのおすすめ商品', cat_h: 'カテゴリー別おすすめ',
      new_k: '入荷したて', new_p: '新しく入った商品をいち早くチェック。',
      sch_h: 'ライブ配信スケジュール', sch_p: 'これからのライブを確認してカレンダーに追加。', sch_all: 'スケジュール一覧',
      brand_h: 'ブランド館', brand_p: 'ブランドごとに商品をまとめました。', brand_go: 'ブランド館へ',
      price_h: '価格帯別おすすめ', price_p: 'ご予算に合わせて探せます。', pb1: '1万ウォン未満', pb2: '1〜3万ウォン', pb3: '3〜5万ウォン', pb4: '5〜10万ウォン', pb5: '10万ウォン以上', pb_none: 'この価格帯の商品はまだありません。',
      replay_h: 'ライブアーカイブ', replay_p: '見逃したライブも、今すぐ見て購入できます。',
      guide_h: 'ショッピングガイド', guide_p: '注文・配送・交換・返品のご案内。', guide_go: '詳しく見る',
      seller_h: '出店・販売のお問い合わせ', seller_p: 'TikTok Shopでライブ販売するブランドを募集しています。', seller_go: 'お問い合わせ',
      f_cs: 'カスタマーセンター', f_shop: 'ショッピング情報', f_seller: 'セラーセンター', f_co: '会社情報', f_seller_join: '出店のご案内', f_seller_ask: '出店・提携のお問い合わせ', f_about: '会社概要' }
  };
  K3.zh = Object.assign({}, K3.en, { hx_live: '正在直播', hx_soon: '即将开播', hx_intro: '关于 TikTok Shop', hx_deal: '直播特价', hx_3d: '3D 体验馆', hx_new: '新品',
    hx_live_k: 'TikTok Shop 直播', hx_live_pk: '本场直播', hx_live_ph: '直播商品', hx_soon_pk: '即将在直播中介绍',
    hx_intro_h: '在直播和短视频中看到的韩日品牌，立即购买', hx_intro_s: '汇集了在 TikTok 直播和短视频中介绍的商品。', hx_intro_pk: '大家都在看', hx_intro_ph: '推荐商品', hx_intro_go: '查看全部商品',
    hx_deal_k: '直播特价', hx_deal_h: '直播中介绍的优惠商品', hx_deal_s: '按折扣力度从大到小排列。', hx_deal_pk: '折扣从大到小', hx_deal_ph: '直播特价商品', hx_deal_go: '全部特价',
    hx_3d_k: '线上也能身临其境', hx_3d_h: '圣水 & 涩谷 3D 体验馆', hx_3d_s: '在 3D 中逛中心，点击陈列商品即可加入购物车。', hx_3d_ph: '3D 逛两大中心', hx_3d_go: '进入 3D 体验馆',
    hx_new_k: '新鲜上架', hx_new_h: '新上架商品', hx_new_s: '按上架时间从新到旧。', hx_new_pk: '最新上架', hx_new_ph: '新品', hx_new_go: '全部新品',
    seongsu: '圣水中心', shibuya: '涩谷中心', prev: '上一张', next: '下一张', slide: '幻灯片', all: '查看全部',
    pk_free: '满 {n} 免运费', pk_ret: '签收后 {d} 天内可退换', pk_guest: '免注册订单查询', pk_live: '直播提醒',
    sh_k: '看完即买', sh_p: '用视频查看使用效果，直接下单。', cat_k: '按分类', cat_h2: '快速选购',
    deal_k: '直播中介绍的', deal_h: '直播特价', deal_p: '折扣从大到小。', rec_h2: '当前推荐商品', cat_h: '分类推荐商品',
    new_k: '新鲜上架', new_p: '第一时间看到新到商品。', sch_h: '直播日程', sch_p: '提前查看直播并加入日历。', sch_all: '全部日程',
    brand_h: '品牌馆', brand_p: '按品牌汇总商品。', brand_go: '进入品牌馆',
    price_h: '按价格推荐', price_p: '按预算轻松挑选。', pb1: '1 万韩元以下', pb2: '1–3 万韩元', pb3: '3–5 万韩元', pb4: '5–10 万韩元', pb5: '10 万韩元以上', pb_none: '该价格区间暂无商品。',
    replay_h: '直播回放', replay_p: '错过的直播也能立即回看并购买。', guide_h: '购物指南', guide_p: '下单、配送与退换货说明。', guide_go: '查看详情',
    seller_h: '入驻·销售咨询', seller_p: '欢迎品牌在 TikTok Shop 开启直播销售。', seller_go: '立即咨询',
    f_cs: '客服中心', f_shop: '购物信息', f_seller: '商家中心', f_co: '公司信息', f_seller_join: '入驻说明', f_seller_ask: '入驻·合作咨询', f_about: '公司介绍' });
  Object.assign(T, K3[LANG] || K3.ko);

  var PBANDS = [[0, 10000], [10000, 30000], [30000, 50000], [50000, 100000], [100000, Infinity]];
  var ICO = {
    truck: '<path d="M2 6h11v9H2zM13 9h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="6" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.7"/>',
    swap: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 4v4h-4M4 20v-4h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    find: '<path d="M6 3h9l4 4v6M6 3v18h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="17" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m19.5 19.5 2 2M9 9h6M9 13h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function onSale() { return S.products.filter(function (p) { return sale(p) > 0 && p.stock > 0; }).sort(function (a, b) { return sale(b) - sale(a); }); }
  function newest() { return S.products.slice().sort(function (a, b) { return new Date(b.created_at || 0) - new Date(a.created_at || 0); }); }
  function picks(ps) { return ps.slice().sort(function (a, b) { return ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)) || ((b.stock > 0 ? 1 : 0) - (a.stock > 0 ? 1 : 0)) || ((a.sort || 0) - (b.sort || 0)); }); }
  function sbadge(p) { return p.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : ''; }
  /* section with a title column on the left (mockup layout) */
  function side(k, h, p) { return '<div class="m-side">' + (k ? '<p class="k">' + esc(k) + '</p>' : '') + '<h2>' + esc(h) + ' <em aria-hidden="true">▶</em></h2>' + (p ? '<p>' + esc(p) + '</p>' : '') + '</div>'; }
  function row(cls, sideHtml, body, href) { return '<section class="m-row ' + (cls || '') + '">' + sideHtml + '<div class="m-row-b">' + (href ? '<a class="m-all" href="' + esc(href) + '">' + esc(T.all) + ' ›</a>' : '') + body + '</div></section>'; }
  function rail(items, label, cls) {
    return '<div class="m-rw"><div class="m-rl ' + (cls || '') + '" tabindex="0" aria-label="' + esc(label) + '">' + items.join('') + '</div>' +
      '<button type="button" class="m-rb prev" data-rb="-1" aria-label="' + esc(T.prev) + '" hidden>‹</button><button type="button" class="m-rb next" data-rb="1" aria-label="' + esc(T.next) + '">›</button></div>';
  }
  function bindRails(root) {
    $$('.m-rw', root).forEach(function (w) {
      var r = $('.m-rl', w), pv = $('.prev', w), nx = $('.next', w);
      var upd = function () { pv.hidden = r.scrollLeft < 4; nx.hidden = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4; };
      $$('[data-rb]', w).forEach(function (b) { b.onclick = function () { r.scrollBy({ left: +b.dataset.rb * r.clientWidth * .85, behavior: 'smooth' }); }; });
      r.addEventListener('scroll', function () { clearTimeout(r.t); r.t = setTimeout(upd, 80); }, { passive: true });
      upd();
    });
  }
  /* compact card: image, discount + name, price */
  function ccard(p, showSale) {
    var s = sale(p);
    return '<a class="m-cc" href="#/p/' + p.id + '"><div class="ph"><img src="' + esc(img(p.image)) + '" alt="" loading="lazy">' + sbadge(p) + (p.stock <= 0 ? '<span class="m-so">' + esc(T.soldout) + '</span>' : '') + (liveOf(p) ? '<span class="m-onair">● LIVE</span>' : '') + '</div>' +
      '<p class="n">' + (showSale && s ? '<em>' + s + '%</em>' : '') + '<span>' + esc(pname(p)) + '</span></p><p class="pr">' + (s && !showSale ? '<em>' + s + '%</em> ' : '') + '<b>' + won(p.price) + '</b></p></a>';
  }
  /* grid card with a buy pill (whole card opens the product) */
  function gcard(p) {
    var s = sale(p);
    return '<a class="m-gc" href="#/p/' + p.id + '"><div class="ph"><img src="' + esc(img(p.image)) + '" alt="" loading="lazy">' + sbadge(p) + (p.stock <= 0 ? '<span class="m-so">' + esc(T.soldout) + '</span>' : '') + '</div>' +
      '<p class="n">' + esc(pname(p)) + '</p><div class="f"><p class="pr">' + (s ? '<em>' + s + '%</em> ' : '') + '<b>' + won(p.price) + '</b></p><span class="m-pill">' + esc(T.buy_now) + '</span></div></a>';
  }
  function hpanel(o) {
    var body = o.ps && o.ps.length ? '<div class="m-lps">' + o.ps.slice(0, 3).map(function (p) { var s = sale(p);
      return '<div class="m-lp"><a href="#/p/' + p.id + '" class="im"><img src="' + esc(img(p.image)) + '" alt="">' + (p.is_sample ? '<i>' + esc(T.sample) + '</i>' : '') + '</a><div class="t"><a href="#/p/' + p.id + '"><b>' + esc(pname(p)) + '</b></a><p>' + (s ? '<em>' + s + '%</em> ' : '') + '<b>' + won(p.price) + '</b></p></div><a class="btn btn-pink sm" href="#/p/' + p.id + '">' + esc(T.buy_now) + '</a></div>'; }).join('') + '</div>' : (o.extra || '');
    return '<div class="m-hero-p"><p class="pk">' + esc(o.pk) + '</p><h3>' + esc(o.ph) + '</h3>' + body + (o.go ? '<a class="m-hero-go" href="' + esc(o.href) + '">' + esc(o.go) + ' →</a>' : '') + '</div>';
  }
  function hslide(o) {
    return '<div class="m-hs" role="group" aria-roledescription="' + esc(T.slide) + '" aria-label="' + esc(o.tab) + '"><a class="m-hero-v" href="' + esc(o.href) + '">' + o.media + (o.badge ? '<span class="m-live-b' + (o.soon ? ' soon' : '') + '">' + esc(o.badge) + '</span>' : '') + (o.sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') +
      '<div class="m-hero-c"><p class="k">' + esc(o.k) + '</p><h2>' + esc(o.h) + '</h2>' + (o.s ? '<p>' + esc(o.s) + '</p>' : '') + '</div></a>' + hpanel(o) + '</div>';
  }
  function vid(v, poster) { return '<video class="m-player" src="' + esc(vsrc(v)) + '" poster="' + esc(thumb(poster)) + '" muted loop playsinline preload="metadata"></video>'; }
  function heroSlides() {
    var s = [], l = currentLive() || upcoming()[0], deals = onSale(), nw = newest().filter(function (p) { return p.stock > 0; });
    if (l) { var on = l.status === 'live';
      s.push({ tab: on ? T.hx_live : T.hx_soon, href: '#/live/' + l.id, media: player(l), badge: on ? '● LIVE' : liveWhen(l), soon: !on, sample: l.is_sample, k: T.hx_live_k, h: ltitle(l), s: l.benefit || l.summary, pk: on ? T.hx_live_pk : T.hx_soon_pk, ph: T.hx_live_ph, ps: liveProducts(l), go: T.go_live }); }
    s.push({ tab: T.hx_intro, href: '#/c/all', media: vid('tts-hero.mp4', 'v-tts-hero.jpg'), k: T.hx_intro_k, h: T.hx_intro_h, s: T.hx_intro_s, pk: T.hx_intro_pk, ph: T.hx_intro_ph, ps: picks(S.products).filter(function (p) { return p.stock > 0; }), go: T.hx_intro_go });
    if (deals.length) s.push({ tab: T.hx_deal, href: '#/sale', media: vid('tts-live-b.mp4', 'v-tts-live-b.jpg'), k: T.hx_deal_k, h: T.hx_deal_h, s: T.hx_deal_s, pk: T.hx_deal_pk, ph: T.hx_deal_ph, ps: deals, go: T.hx_deal_go });
    s.push({ tab: T.hx_3d, href: TOUR, media: vid('tts-tour.mp4', 'v-tts-tour.jpg'), k: T.hx_3d_k, h: T.hx_3d_h, s: T.hx_3d_s, pk: T.hx_3d_pk, ph: T.hx_3d_ph, go: T.hx_3d_go,
      extra: '<div class="m-h3d"><a href="' + esc(TOUR) + '"><img src="' + esc(ROOT + 'assets/img/off-select.jpg') + '" alt=""><b>' + esc(T.seongsu) + '</b></a><a href="' + esc(TOUR) + '"><img src="' + esc(ROOT + 'assets/img/off-tokyo.jpg') + '" alt=""><b>' + esc(T.shibuya) + '</b></a></div>' });
    if (nw.length) s.push({ tab: T.hx_new, href: '#/new', media: vid('tts-creator.mp4', 'v-tts-creator.jpg'), k: T.hx_new_k, h: T.hx_new_h, s: T.hx_new_s, pk: T.hx_new_pk, ph: T.hx_new_ph, ps: nw, go: T.hx_new_go, dot: true });
    var n = s.length;
    return '<section class="m-hx" aria-roledescription="carousel" aria-label="TikTok Shop"><div class="m-hx-track">' + s.map(hslide).join('') + '</div>' +
      (n > 1 ? '<button type="button" class="m-hx-b prev" data-hx="-1" aria-label="' + esc(T.prev) + '">‹</button><button type="button" class="m-hx-b next" data-hx="1" aria-label="' + esc(T.next) + '">›</button>' +
        '<div class="m-hx-dots" aria-hidden="true">' + s.map(function (_, i) { return '<i data-hd="' + i + '"></i>'; }).join('') + '<span class="m-hx-n"><b>1</b> / ' + n + '</span></div>' : '') +
      '<nav class="m-hx-tabs" aria-label="' + esc(T.slide) + '">' + s.map(function (o, i) { return '<button type="button" data-ht="' + i + '"' + (i ? '' : ' aria-current="true"') + '>' + esc(o.tab) + (o.dot ? '<i class="nd">N</i>' : '') + '</button>'; }).join('') + '</nav></section>';
  }
  function bindHero(root) {
    var box = $('.m-hx', root); if (!box) return;
    var sl = $$('.m-hs', box), dots = $$('[data-hd]', box), tabs = $$('[data-ht]', box), num = $('.m-hx-n b', box), i = 0, timer, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n) {
      i = (n + sl.length) % sl.length;
      sl.forEach(function (el, k) { el.hidden = k !== i; var v = $('video', el); if (v) { if (k === i) v.play().catch(function () { }); else v.pause(); } });
      dots.forEach(function (d, k) { d.className = k === i ? 'on' : ''; });
      tabs.forEach(function (t, k) { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      if (num) num.textContent = i + 1;
    }
    function auto() { clearInterval(timer); if (!reduce && sl.length > 1) timer = setInterval(function () { if (!document.body.contains(box)) return clearInterval(timer); show(i + 1); }, 7000); }
    $$('[data-hx]', box).forEach(function (b) { b.onclick = function () { show(i + (+b.dataset.hx)); auto(); }; });
    tabs.forEach(function (t) { t.onclick = function () { show(+t.dataset.ht); auto(); }; });
    box.addEventListener('mouseenter', function () { clearInterval(timer); }); box.addEventListener('mouseleave', auto);
    box.addEventListener('focusin', function () { clearInterval(timer); });
    var x0 = null, tr = $('.m-hx-track', box);
    tr.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    tr.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); auto(); } });
    show(0); auto();
  }
  function perks() {
    var m = S.mall || {}, it = [];
    if (+m.free_over > 0) it.push(['truck', F(T.pk_free, { n: won(m.free_over) }), '#/policy']);
    it.push(['swap', F(T.pk_ret, { d: m.return_days || 7 }), '#/policy']);
    it.push(['find', T.pk_guest, '#/lookup']);
    it.push(['bell', T.pk_live, '#/live']);
    return '<nav class="m-perks" aria-label="' + esc(T.guide_h) + '">' + it.map(function (x) { return '<a href="' + x[2] + '">' + ico(x[0]) + '<span>' + esc(x[1]) + '</span></a>'; }).join('') + '</nav>';
  }
  function shortsSec() {
    var vs = S.products.filter(function (p) { return p.video; });
    if (!vs.length) return '';
    return row('m-shorts2', side(T.sh_k, T.shorts_h, T.sh_p), rail(vs.map(function (p) {
      return '<a class="m-sv" href="#/p/' + p.id + '"><div class="ph"><video src="' + esc(vsrc(p.video)) + '" poster="' + esc(img(p.image)) + '" muted loop playsinline preload="metadata" data-auto></video>' + sbadge(p) + '<span class="pl" aria-hidden="true">▶</span></div><p class="n">' + esc(pname(p)) + '</p><p class="pr"><b>' + won(p.price) + '</b></p></a>'; }), T.shorts_h));
  }
  function catSec2() {
    var cs = CATS.slice(1).map(function (c) { return [c, picks(S.products.filter(function (x) { return x.category === c; }))[0]]; }).filter(function (x) { return x[1]; });
    if (!cs.length) return '';
    return '<section class="m-row m-cats"><div class="m-side"><h2>' + esc(T.cat_k) + ' <br>' + esc(T.cat_h2) + '</h2></div><div class="m-row-b"><nav class="m-circ" aria-label="Category">' +
      cs.map(function (x) { return '<a href="#/c/' + x[0] + '"><span><img src="' + esc(img(x[1].image)) + '" alt="" loading="lazy"></span><b>' + esc(T[x[0]]) + '</b></a>'; }).join('') + '</nav></div></section>';
  }
  function dealsSec() { var d = onSale().slice(0, 14); return d.length ? row('', side(T.deal_k, T.deal_h, T.deal_p), rail(d.map(function (p) { return ccard(p, true); }), T.deal_h), '#/sale') : ''; }
  function tabBlock(tabs, render) {
    return '<div class="m-seg" role="tablist">' + tabs.map(function (t, k) { return '<button type="button" role="tab" data-t="' + k + '" aria-selected="' + (k ? 'false' : 'true') + '">' + esc(t.label) + '</button>'; }).join('') + '</div>' +
      tabs.map(function (t, k) { return '<div class="m-tabp" role="tabpanel"' + (k ? ' hidden' : '') + '>' + (t.ps.length ? render(t) : '<p class="muted">' + esc(T.pb_none) + '</p>') + '</div>'; }).join('');
  }
  function bindTabs(root) {
    $$('.m-seg', root).forEach(function (bar) {
      var bs = $$('[data-t]', bar), ps = $$('.m-tabp', bar.parentNode);
      bs.forEach(function (b) { b.onclick = function () { bs.forEach(function (x) { x.setAttribute('aria-selected', x === b); }); ps.forEach(function (p, k) { p.hidden = k !== +b.dataset.t; }); bindRails(ps[+b.dataset.t]); }; });
    });
  }
  function recSec() {
    var feat = picks(S.products).filter(function (p) { return p.featured; }); if (!feat.length) feat = picks(S.products);
    var tabs = CATS.slice(1).map(function (c) { return { label: T[c], href: '#/c/' + c, ps: picks(S.products.filter(function (p) { return p.category === c; })) }; }).filter(function (t) { return t.ps.length; });
    if (!S.products.length) return '';
    return '<section class="m-duo"><div><div class="m-duo-h"><h2>' + esc(T.rec_h2) + '</h2><a class="m-all" href="#/c/all">' + esc(T.all) + ' ›</a></div><div class="m-g4">' + feat.slice(0, 4).map(gcard).join('') + '</div></div>' +
      '<div><div class="m-duo-h"><h2>' + esc(T.cat_h) + '</h2></div>' + tabBlock(tabs, function (t) { return '<div class="m-g4">' + t.ps.slice(0, 4).map(gcard).join('') + '</div>'; }) + '</div></section>';
  }
  function band() {
    return '<section class="m-band"><div class="m-band-t"><p class="k">' + esc(T.hx_3d_k) + '</p><h2>' + esc(T.hx_3d_h) + '</h2><p>' + esc(T.hx_3d_s) + '</p><a class="btn btn-pink" href="' + esc(TOUR) + '">' + esc(T.hx_3d_go) + ' ›</a></div>' +
      '<a class="m-band-i" href="' + esc(TOUR) + '"><img src="' + esc(ROOT + 'assets/img/off-select.jpg') + '" alt="" loading="lazy"><span><b>' + esc(T.seongsu) + '</b><small>SEOUL SEONGSU</small></span></a>' +
      '<a class="m-band-i" href="' + esc(TOUR) + '"><img src="' + esc(ROOT + 'assets/img/off-tokyo.jpg') + '" alt="" loading="lazy"><span><b>' + esc(T.shibuya) + '</b><small>TOKYO SHIBUYA</small></span></a></section>';
  }
  function newSec() { var n = newest().slice(0, 14); return n.length ? row('', side(T.new_k, T.new_h, T.new_p), rail(n.map(function (p) { return ccard(p); }), T.new_h), '#/new') : ''; }
  function schedSec() {
    var up = upcoming().slice(0, 3);
    if (!up.length && !currentLive()) return '';
    return '<section class="m-row m-pinkrow">' + side('', T.sch_h, T.sch_p) + '<div class="m-row-b"><div class="m-sch">' + (up.length ? up.map(function (l) {
      return '<div class="m-si"><a class="ph" href="#/live/' + l.id + '"><img src="' + esc(thumb(l.thumbnail)) + '" alt="" loading="lazy">' + (l.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + '</a><a class="t" href="#/live/' + l.id + '"><em>' + esc(liveWhen(l)) + '</em><b>' + esc(ltitle(l)) + '</b><small>' + esc(l.host || '') + '</small></a><a class="bell" href="' + icsHref(l) + '" download="tiktokshop-live.ics" aria-label="' + esc(T.add_cal) + '" title="' + esc(T.add_cal) + '">' + ico('bell') + '</a></div>'; }).join('') : '<p class="muted">' + esc(T.no_live) + '</p>') +
      '<a class="m-sch-all" href="#/live">' + ico('bell') + esc(T.sch_all) + '</a></div></div></section>';
  }
  function brandSec() {
    var bs = {}; S.products.forEach(function (p) { if (p.brand) (bs[p.brand] = bs[p.brand] || []).push(p); });
    var ks = Object.keys(bs).sort(function (a, b) { return bs[b].length - bs[a].length || a.localeCompare(b); }).slice(0, 4);
    if (!ks.length) return '';
    return row('', side('', T.brand_h, T.brand_p), '<div class="m-bc4">' + ks.map(function (b) { var ps = picks(bs[b]);
      return '<a class="m-bc" href="#/brand/' + encodeURIComponent(b) + '"><b>' + esc(b) + '</b>' + (ps.some(function (p) { return p.is_sample; }) ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + '<div class="ims">' + ps.slice(0, 3).map(function (p) { return '<img src="' + esc(img(p.image)) + '" alt="" loading="lazy">'; }).join('') + '</div><small>' + esc(T.brand_go) + ' ›</small></a>'; }).join('') + '</div>', '#/brands');
  }
  function priceSec() {
    if (!S.products.length) return '';
    var tabs = PBANDS.map(function (b, k) { return { label: T['pb' + (k + 1)], ps: picks(S.products.filter(function (p) { return p.price >= b[0] && p.price < b[1]; })) }; });
    return row('', side('', T.price_h, T.price_p), tabBlock(tabs, function (t) { return rail(t.ps.slice(0, 12).map(function (p) {
      return '<a class="m-mc" href="#/p/' + p.id + '"><span class="ph"><img src="' + esc(img(p.image)) + '" alt="" loading="lazy">' + (p.is_sample ? '<i>' + esc(T.sample) + '</i>' : '') + '</span><span class="t"><span>' + esc(pname(p)) + '</span><b>' + won(p.price) + '</b></span></a>'; }), t.label, 'm-rl-mini'); }));
  }
  function replaySec() {
    var past = S.lives.filter(function (l) { return l.status === 'ended'; }).sort(function (a, b) { return new Date(b.starts_at) - new Date(a.starts_at); }).slice(0, 10);
    if (!past.length) return '';
    return row('', side('', T.replay_h, T.replay_p), rail(past.map(function (l) { return '<a class="m-rp" href="#/live/' + l.id + '"><div class="ph"><img src="' + esc(thumb(l.thumbnail)) + '" alt="" loading="lazy">' + (l.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + '<span class="rp">▶ ' + esc(T.replay) + '</span></div><b>' + esc(ltitle(l)) + '</b></a>'; }), T.replay_h), '#/live');
  }
  function guideSec() {
    return '<section class="m-duo2"><a class="m-pb" href="#/policy"><div><h2>' + esc(T.guide_h) + ' <em aria-hidden="true">▶</em></h2><p>' + esc(T.guide_p) + '</p><span class="m-wpill">' + esc(T.guide_go) + ' ›</span></div><img src="' + esc(ROOT + 'assets/img/biz-shop.jpg') + '" alt="" loading="lazy"></a>' +
      '<a class="m-pb" href="' + esc(siteUrl('contact')) + '?type=brand"><div><h2>' + esc(T.seller_h) + ' <em aria-hidden="true">▶</em></h2><p>' + esc(T.seller_p) + '</p><span class="m-wpill">' + esc(T.seller_go) + ' ›</span></div><img src="' + esc(ROOT + 'assets/img/biz-live.jpg') + '" alt="" loading="lazy"></a></section>';
  }

  function home() {
    track('mall');
    frame(closedNote() + heroSlides() + perks() + shortsSec() + catSec2() + dealsSec() + recSec() + band() + newSec() + schedSec() + brandSec() + priceSec() + replaySec() + guideSec() +
      (S.products.some(function (p) { return p.is_sample; }) ? '<p class="notice">' + esc(T.samples_note) + '</p>' : ''), true);
    var mv = $('#mv'); bindHero(mv); bindTabs(mv); bindRails(mv);
  }

  /* ---------- listing ---------- */
  function list(mode, arg) {
    var q = (mode === 'search' ? arg : '').toLowerCase(), cat = mode === 'c' ? arg : 'all';
    S.cat = cat; track('mall/' + (mode || 'all'));
    var ps = S.products.filter(function (p) {
      if (mode === 'sale' && !sale(p)) return false;
      if (mode === 'brand' && p.brand !== arg) return false;
      return (cat === 'all' || p.category === cat) && (!q || (pname(p) + ' ' + p.name + ' ' + p.brand + ' ' + (p.name_en || '') + ' ' + (p.name_ja || '')).toLowerCase().indexOf(q) >= 0);
    });
    var sorters = { rec: function (a, b) { return (b.featured - a.featured) || (a.sort - b.sort); }, new: function (a, b) { return new Date(b.created_at || 0) - new Date(a.created_at || 0) || b.sort - a.sort; }, low: function (a, b) { return a.price - b.price; }, high: function (a, b) { return b.price - a.price; }, disc: function (a, b) { return sale(b) - sale(a); } };
    var sort = mode === 'new' ? 'new' : mode === 'sale' ? 'disc' : S.sort;
    ps = ps.slice().sort(sorters[sort] || sorters.rec);
    var title = mode === 'search' ? '“' + arg + '”' : mode === 'new' ? T.new_h : mode === 'sale' ? T.sale_h : mode === 'brand' ? arg : T[cat];
    frame(closedNote() + (mode === 'c' || !mode ? catChips() : '') + '<div class="m-listhead"><h1 class="m-h">' + esc(title) + ' <small>' + ps.length + esc(T.count) + '</small></h1>' +
      (mode === 'new' || mode === 'sale' ? '' : '<select class="m-sort" aria-label="sort">' + ['rec', 'new', 'low', 'high'].map(function (k) { return '<option value="' + k + '"' + (S.sort === k ? ' selected' : '') + '>' + esc(T['sort_' + k]) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="m-grid">' + (ps.length ? ps.map(pcard).join('') : '<p class="muted">' + esc(T.none) + '</p>') + '</div>');
    var so = $('.m-sort'); if (so) so.addEventListener('change', function (e) { S.sort = e.target.value; list(mode, arg); });
  }
  function brands() {
    var bs = {}; S.products.forEach(function (p) { if (!p.brand) return; (bs[p.brand] = bs[p.brand] || []).push(p); });
    frame('<h1 class="m-title">' + esc(T.nav_brand) + '</h1><div class="m-brands">' + Object.keys(bs).sort().map(function (b) { var p = bs[b][0]; return '<a href="#/brand/' + encodeURIComponent(b) + '"><img src="' + esc(img(p.image)) + '" alt="" loading="lazy"><b>' + esc(b) + '</b><small>' + bs[b].length + esc(T.count) + '</small></a>'; }).join('') + '</div>');
  }
  function shipInfoHtml() {
    var m = S.mall;
    return '<div class="m-shipbox"><span class="ic" aria-hidden="true">🚚</span><b>' + esc(T.ship) + '</b><div>' + esc(won(m.ship_fee)) + ' <em>(' + esc(F(T.ship_info, { fee: '', free: won(m.free_over) }).replace(/^[^·]*·\s*/, '')) + ')</em><small>' + esc(F(T.ship_extra, { jeju: won(m.jeju_fee), remote: won(m.remote_fee) })) + '</small><small>' + esc(T.ship_days) + '</small></div></div>';
  }
  function policyRows() {
    var m = S.mall;
    return '<dl class="m-pol">' + T.pol.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(F(r[1], { d: m.return_days || 7, ret: won(m.return_fee), ex: won(m.exchange_fee), addr: m.return_addr || '-' })) + '</dd>'; }).join('') + '</dl>';
  }

  /* ---------- product detail ---------- */
  function detail(id) {
    var p = byId(id);
    if (!p) { location.hash = '#/'; return; }
    track('mall/p/' + (p.sku || p.id));
    var o = parseOpts(p.options), s = sale(p), lv = liveOf(p), canBuy = p.stock > 0 && S.mall.open;
    var media = []; if (p.video) media.push({ v: p.video }); media.push({ i: p.image }); (p.images || []).forEach(function (x) { media.push({ i: x }); });
    var slide = function (m, i) { return m.v ? '<video src="' + esc(vsrc(m.v)) + '" poster="' + esc(img(p.image)) + '" muted loop playsinline autoplay controls aria-label="' + esc(T.media) + '"></video>' : '<img src="' + esc(img(m.i)) + '" alt="' + esc(pname(p)) + (i ? ' ' + (i + 1) : '') + '">'; };
    frame(closedNote() + '<a class="m-back" href="javascript:history.back()">← ' + esc(T.back) + '</a>' +
      '<div class="m-detail"><div class="m-gal"><div class="m-gal-main">' + slide(media[0], 0) + (lv ? '<a class="m-live-b" href="#/live/' + lv.id + '">● LIVE</a>' : '') + (media.length > 1 ? '<span class="m-cnt">1/' + media.length + '</span>' : '') + (p.is_sample ? '<span class="m-sample">' + esc(T.sample) + '</span>' : '') + '</div>' +
      (media.length > 1 ? '<div class="m-thumbs">' + media.map(function (m, i) { return '<button type="button" data-m="' + i + '"' + (i ? '' : ' aria-current="true"') + ' aria-label="' + (i + 1) + '">' + (m.v ? '<img src="' + esc(img(p.image)) + '" alt=""><span class="pl">▶</span>' : '<img src="' + esc(img(m.i)) + '" alt="">') + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="info"><a class="m-brand" href="#/brand/' + encodeURIComponent(p.brand) + '">' + esc(p.brand) + ' ›</a><h1>' + esc(pname(p)) + '</h1><p class="sum">' + esc(psum(p)) + '</p>' +
      '<div class="m-price">' + (s ? '<em>' + s + '%</em><s>' + won(p.list_price) + '</s>' : '') + '<b>' + won(p.price) + '</b>' + (lv ? '<a class="m-deal" href="#/live/' + lv.id + '">' + esc(T.live_deal) + ' ›</a>' : '') + '</div>' +
      (lv && lv.benefit ? '<p class="m-benefit"><b>🎁 ' + esc(T.live_benefit) + '</b> ' + esc(lv.benefit) + '</p>' : '') + shipInfoHtml() +
      (o ? '<label class="m-fld"><span>' + esc(o.label) + '</span><select id="m-opt"><option value="">' + esc(T.select) + '</option>' + o.values.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></label>' : '') +
      '<div class="m-fld row"><span>' + esc(T.qty) + '</span><div class="m-qty"><button type="button" data-d="-1" aria-label="-">−</button><input id="m-q" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="' + esc(T.qty) + '"><button type="button" data-d="1" aria-label="+">+</button></div></div>' +
      (p.stock > 0 && p.stock <= 10 ? '<p class="m-warn">' + esc(T.left) + ' ' + p.stock + '</p>' : '') +
      '<p class="m-lineprice"><span>' + esc(T.total) + '</span><b id="m-lt">' + won(p.price) + '</b></p>' +
      '<div class="m-actions m-buybar"><button class="btn btn-ghost" type="button" id="m-add"' + (canBuy ? '' : ' disabled') + '>' + esc(p.stock > 0 ? T.add : T.soldout) + '</button><button class="btn btn-pink" type="button" id="m-buy"' + (canBuy ? '' : ' disabled') + '>' + esc(T.buy) + '</button></div></div></div>' +
      '<div class="m-tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="d">' + esc(T.t_detail) + '</button><button role="tab" aria-selected="false" data-tab="s">' + esc(T.t_ship) + '</button><button role="tab" aria-selected="false" data-tab="r">' + esc(T.t_return) + '</button></div>' +
      '<div class="m-tabp" data-p="d"><div class="m-desc">' + esc(pdet(p)).replace(/\n/g, '<br>') + '</div>' + (p.video ? '<video class="m-desc-v" src="' + esc(vsrc(p.video)) + '" muted loop playsinline data-auto></video>' : '') + '</div><div class="m-tabp" data-p="s" hidden>' + shipInfoHtml() + '</div><div class="m-tabp" data-p="r" hidden>' + policyRows() + '</div>' +
      related(p));
    var main = $('.m-gal-main'), cnt = $('.m-cnt', main);
    $$('[data-m]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.m, m = media[i]; var old = main.firstChild; var tmp = document.createElement('div'); tmp.innerHTML = slide(m, i); main.replaceChild(tmp.firstChild, old); if (cnt) cnt.textContent = (i + 1) + '/' + media.length; $$('[data-m]').forEach(function (x) { x.setAttribute('aria-current', x === b); }); }); });
    var q = $('#m-q'), lt = $('#m-lt');
    var upd = function () { q.value = Math.max(1, Math.min(Math.min(99, Math.max(1, p.stock)), +q.value || 1)); lt.textContent = won(p.price * q.value); };
    $$('[data-d]').forEach(function (b) { b.addEventListener('click', function () { q.value = (+q.value || 1) + (+b.dataset.d); upd(); }); });
    q.addEventListener('change', upd);
    $$('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); $$('[data-p]').forEach(function (x) { x.hidden = x.dataset.p !== b.dataset.tab; }); }); });
    function add(go) {
      var opt = $('#m-opt'); if (opt && !opt.value) { opt.focus(); toast(T.select); return; }
      var c = cart(), ov = opt ? opt.value : '', qty = +q.value || 1;
      var ex = c.filter(function (l) { return l.id === p.id && l.option === ov; })[0];
      if (ex) { ex.qty = Math.min(99, ex.qty + qty); ex.sel = true; } else c.push({ id: p.id, option: ov, qty: qty, sel: true });
      if (go) c.forEach(function (l) { l.sel = l.id === p.id && l.option === ov; });
      saveCart(c);
      if (go) location.hash = '#/checkout'; else toast(T.added);
    }
    $('#m-add').addEventListener('click', function () { add(false); });
    $('#m-buy').addEventListener('click', function () { add(true); });
  }
  function related(p) {
    var rs = S.products.filter(function (x) { return x.id !== p.id && (x.category === p.category || x.brand === p.brand); }).slice(0, 4);
    return rs.length ? '<section class="m-sec"><div class="m-sec-h"><h2>' + esc(T.rec_h) + '</h2></div><div class="m-grid">' + rs.map(pcard).join('') + '</div></section>' : '';
  }

  /* ---------- live ---------- */
  function liveList() {
    track('mall/live');
    var cur = S.lives.filter(function (l) { return l.status === 'live'; }), up = upcoming(), past = S.lives.filter(function (l) { return l.status === 'ended'; });
    var tile = function (l) { return '<a class="m-lt" href="#/live/' + l.id + '"><div class="ph"><img src="' + esc(thumb(l.thumbnail)) + '" alt="" loading="lazy"><span class="m-live-b ' + (l.status === 'live' ? '' : 'soon') + '">' + (l.status === 'live' ? '● LIVE' : l.status === 'ended' ? esc(T.replay) : esc(liveWhen(l))) + '</span>' + (l.is_sample ? '<span class="m-sample">' + esc(T.sample_live) + '</span>' : '') + '</div><b>' + esc(ltitle(l)) + '</b><small>' + esc(l.host) + '</small></a>'; };
    frame('<h1 class="m-title">' + esc(T.live_list_h) + '</h1>' + (cur.length ? '<h2 class="m-h">' + esc(T.live_now) + '</h2><div class="m-lgrid">' + cur.map(tile).join('') + '</div>' : '') +
      '<h2 class="m-h">' + esc(T.upcoming) + '</h2>' + (up.length ? '<div class="m-lgrid">' + up.map(tile).join('') + '</div>' : '<p class="muted">' + esc(T.no_live) + '</p>') +
      (past.length ? '<h2 class="m-h">' + esc(T.replay) + '</h2><div class="m-lgrid">' + past.map(tile).join('') + '</div>' : ''), true);
  }
  function liveView(id) {
    var l = S.lives.filter(function (x) { return x.id === id; })[0];
    if (!l) { location.hash = '#/live'; return; }
    track('mall/live/' + id, 'event');
    var ps = liveProducts(l), nx = upcoming().filter(function (x) { return x.id !== id; })[0];
    var badge_ = l.status === 'live' ? '● LIVE' : l.status === 'ended' ? T.replay : liveWhen(l);
    frame('<div class="m-live"><div class="m-live-v">' + player(l, { controls: l.status === 'ended' }) + '<div class="m-live-top"><span class="m-live-b ' + (l.status === 'live' ? '' : 'soon') + '">' + esc(badge_) + '</span>' + (l.is_sample ? '<span class="m-sample">' + esc(T.sample_live) + '</span>' : '') + '<a class="m-live-x" href="#/live" aria-label="' + esc(T.close) + '">×</a></div>' +
      '<div class="m-live-cap"><p class="k">TikTok Shop</p><h1>' + esc(ltitle(l)) + '</h1><p>' + esc(l.summary) + '</p>' + (l.benefit ? '<span class="m-chip">🎁 ' + esc(l.benefit) + '</span>' : '') + '</div></div>' +
      '<aside class="m-live-side"><h2>' + esc(T.live_products) + ' <small>' + ps.length + '</small></h2><div class="m-live-ps">' + ps.map(function (p) { return minicard(p, 'add'); }).join('') + '</div>' +
      (l.status === 'scheduled' ? '<a class="btn btn-dark" href="' + icsHref(l) + '" download="bistra-live.ics">🔔 ' + esc(T.add_cal) + '</a>' : '') + (l.platform !== 'video' && l.url ? '<a class="btn btn-ghost" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(T.watch_app) + ' ↗</a>' : '') +
      (nx ? '<a class="m-next" href="#/live/' + nx.id + '"><img src="' + esc(thumb(nx.thumbnail)) + '" alt=""><div><small>' + esc(T.next_live) + ' · ' + esc(liveWhen(nx)) + '</small><b>' + esc(ltitle(nx)) + '</b></div></a>' : '') + '</aside></div>', true);
  }

  /* ---------- cart ---------- */
  function lines(onlySel) {
    return cart().map(function (l, i) { var p = byId(l.id); return { i: i, p: p, qty: l.qty, option: l.option, sel: l.sel !== false }; })
      .filter(function (l) { return !onlySel || (l.sel && l.p && l.p.stock >= l.qty); });
  }
  function sums(ls, extra) {
    extra = extra || {};
    var sub = ls.reduce(function (a, l) { return a + (l.p ? l.p.price * l.qty : 0); }, 0), fee = shipFee(sub);
    var disc = extra.discount || 0, rf = extra.remote || 0;
    return { sub: sub, fee: fee, remote: rf, discount: disc, total: Math.max(0, sub + fee + rf - disc) };
  }
  function sumBox(t, final) {
    var fo = final ? 0 : +S.mall.free_over || 0;
    return '<dl class="m-sum"><dt>' + esc(T.subtotal) + '</dt><dd>' + won(t.sub) + '</dd><dt>' + esc(T.ship) + '</dt><dd>' + (t.fee ? won(t.fee) : esc(T.free)) + '</dd>' +
      (t.remote ? '<dt>' + esc(T.remote) + '</dt><dd>' + won(t.remote) + '</dd>' : '') + (t.discount ? '<dt>' + esc(T.discount) + '</dt><dd class="disc">−' + won(t.discount) + '</dd>' : '') +
      '<dt class="tot">' + esc(final ? T.amount : T.total) + '</dt><dd class="tot">' + won(t.total) + '</dd></dl>' + (fo && t.fee && t.sub < fo ? '<p class="m-free-more">' + esc(F(T.free_more, { n: won(fo - t.sub) })) + '</p>' : '');
  }
  function cartView() {
    track('mall/cart');
    var ls = lines(), selected = ls.filter(function (l) { return l.sel && l.p; });
    var t = sums(selected);
    if (!ls.length) { frame(closedNote() + '<h1 class="m-title">' + esc(T.cart) + '</h1><p class="m-empty">' + esc(T.empty) + '</p><a class="btn btn-ghost" href="#/">' + esc(T.cont) + '</a>'); return; }
    var allSel = ls.every(function (l) { return l.sel; });
    frame(closedNote() + '<h1 class="m-title">' + esc(T.cart) + '</h1><div class="m-co"><div>' +
      '<div class="m-cart-tools"><label class="m-chk"><input type="checkbox" id="m-all"' + (allSel ? ' checked' : '') + '> ' + esc(T.sel_all) + ' (' + selected.length + '/' + ls.length + ')</label><button type="button" class="m-linkbtn" id="m-delsel">' + esc(T.del_sel) + '</button></div>' +
      '<div class="m-lines">' + ls.map(function (l) {
        if (!l.p) return '<div class="m-line off"><input type="checkbox" disabled aria-label="-"><div class="t"><b>' + esc(T.unavailable) + '</b></div><button class="m-x" type="button" data-rm="' + l.i + '" aria-label="' + esc(T.remove) + '">×</button></div>';
        var over = l.p.stock < l.qty;
        return '<div class="m-line' + (over ? ' warn' : '') + '"><input type="checkbox" data-sel="' + l.i + '"' + (l.sel ? ' checked' : '') + ' aria-label="' + esc(pname(l.p)) + '"><a href="#/p/' + l.p.id + '"><img src="' + esc(img(l.p.image)) + '" alt=""></a>' +
          '<div class="t"><b>' + esc(pname(l.p)) + '</b>' + (l.option ? '<small>' + esc(l.option) + '</small>' : '') + '<span>' + won(l.p.price) + '</span>' + (l.p.stock <= 0 ? '<em class="m-warn">' + esc(T.soldout) + '</em>' : over ? '<em class="m-warn">' + esc(F(T.over_stock, { n: l.p.stock })) + '</em>' : '') + '</div>' +
          '<div class="m-qty sm"><button type="button" data-i="' + l.i + '" data-d="-1" aria-label="-">−</button><span>' + l.qty + '</span><button type="button" data-i="' + l.i + '" data-d="1" aria-label="+">+</button></div>' +
          '<b class="amt">' + won(l.p.price * l.qty) + '</b><button class="m-x" type="button" data-rm="' + l.i + '" aria-label="' + esc(T.remove) + '">×</button></div>';
      }).join('') + '</div></div><aside>' + sumBox(t) +
      '<div class="m-actions col">' + (S.mall.open ? '<button class="btn btn-pink" type="button" id="m-go"' + (selected.length ? '' : ' disabled') + '>' + esc(T.order_sel) + ' (' + selected.length + ')</button>' : '') + '<a class="btn btn-ghost" href="#/">' + esc(T.cont) + '</a></div></aside></div>');
    var c = cart();
    $('#m-all').addEventListener('change', function (e) { c.forEach(function (l) { l.sel = e.target.checked; }); saveCart(c); cartView(); });
    $$('[data-sel]').forEach(function (b) { b.addEventListener('change', function () { c[+b.dataset.sel].sel = b.checked; saveCart(c); cartView(); }); });
    $$('[data-d][data-i]').forEach(function (b) { b.addEventListener('click', function () { var l = c[+b.dataset.i], p = byId(l.id); l.qty = Math.max(1, Math.min(p ? Math.max(1, Math.min(99, p.stock)) : 99, l.qty + (+b.dataset.d))); saveCart(c); cartView(); }); });
    $$('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { c.splice(+b.dataset.rm, 1); saveCart(c); cartView(); }); });
    $('#m-delsel').addEventListener('click', function () { saveCart(c.filter(function (l) { return l.sel === false; })); cartView(); });
    var go = $('#m-go'); if (go) go.addEventListener('click', function () { location.hash = '#/checkout'; });
  }

  /* ---------- checkout ---------- */
  var CO = { coupon: null, remote: 0, addrs: [] };
  function openPostcode(cb) {
    load('https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js').then(function () {
      var m = modal(T.find_zip, '<div id="m-pc" style="height:460px"></div>');
      new window.daum.Postcode({
        oncomplete: function (d) {
          var a = d.roadAddress || d.jibunAddress, extra = [];
          if (d.bname && /[동로가]$/.test(d.bname)) extra.push(d.bname);
          if (d.buildingName && d.apartment === 'Y') extra.push(d.buildingName);
          cb(d.zonecode, a + (extra.length ? ' (' + extra.join(', ') + ')' : '')); m.close();
        }, width: '100%', height: '100%'
      }).embed($('#m-pc', m.el));
    }).catch(function () { toast(T.fail); });
  }
  function checkout() {
    var ls = lines(true);
    if (!ls.length || !S.mall.open) { location.hash = '#/cart'; return; }
    track('mall/checkout');
    var m = S.mall, useKs = m.pay_ksnet && m.ksnet_store_id, useToss = m.pay_toss && m.toss_client_key, useBank = m.pay_bank !== false && m.bank && m.account;
    var fld = function (n, lab, type, req, extra) { return '<label class="m-fld' + (extra && extra.full ? ' full' : '') + '"><span>' + esc(lab) + (req ? ' <span class="req">*</span>' : '') + '</span><input name="' + n + '" type="' + (type || 'text') + '"' + (req ? ' required' : '') + ' maxlength="' + ((extra && extra.max) || 120) + '"' + (extra && extra.ro ? ' readonly' : '') + (extra && extra.ac ? ' autocomplete="' + extra.ac + '"' : '') + '></label>'; };
    var method = useKs ? 'ksnet' : useToss ? 'toss' : 'bank';
    frame('<h1 class="m-title">' + esc(T.checkout) + '</h1><form id="m-form" class="m-co" novalidate><div class="m-co-main">' +
      '<section class="m-box"><h2>' + esc(T.orderer) + '</h2><div class="m-form">' + fld('o_name', T.name, 'text', 1, { ac: 'name', max: 60 }) + fld('o_phone', T.phone, 'tel', 1, { ac: 'tel', max: 20 }) + fld('email', T.email, 'email', 0, { full: 1, ac: 'email', max: 160 }) + '</div></section>' +
      '<section class="m-box"><h2>' + esc(T.shipping) + '</h2>' + (S.user ? '<div id="m-book"></div>' : '') +
      '<label class="m-chk"><input type="checkbox" id="m-same" checked> ' + esc(T.same) + '</label><div class="m-form">' + fld('name', T.recipient, 'text', 1, { max: 60 }) + fld('phone', T.phone, 'tel', 1, { max: 20 }) +
      '<div class="m-fld full"><span>' + esc(T.addr) + ' <span class="req">*</span></span><div class="m-zip"><input name="zip" readonly required placeholder="' + esc(T.zip) + '" aria-label="' + esc(T.zip) + '"><button type="button" class="btn btn-dark" id="m-findzip">' + esc(T.find_zip) + '</button></div>' +
      '<input name="address" readonly required aria-label="' + esc(T.addr) + '"><input name="address2" maxlength="120" placeholder="' + esc(T.addr2) + '" aria-label="' + esc(T.addr2) + '"></div>' +
      '<label class="m-fld full">' + esc(T.memo) + '<select id="m-memo">' + T.memo_opts.map(function (o, i) { return '<option value="' + i + '">' + esc(o) + '</option>'; }).join('') + '</select><input name="memo" maxlength="100" hidden aria-label="' + esc(T.memo) + '"></label>' +
      (S.user ? '<label class="m-chk full"><input type="checkbox" id="m-saveaddr"> ' + esc(T.save_addr) + '</label>' : '') + '</div></section>' +
      '<section class="m-box"><h2>' + esc(T.items) + ' (' + ls.length + ')</h2>' + ls.map(function (l) { return '<div class="m-mini"><img src="' + esc(img(l.p.image)) + '" alt=""><span>' + esc(pname(l.p)) + (l.option ? '<small>' + esc(l.option) + '</small>' : '') + '<small>' + esc(T.qty) + ' ' + l.qty + '</small></span><b>' + won(l.p.price * l.qty) + '</b></div>'; }).join('') + '</section>' +
      '<section class="m-box"><h2>' + esc(T.coupon) + '</h2><div class="m-zip"><input id="m-cp" maxlength="40" placeholder="' + esc(T.coupon_ph) + '" aria-label="' + esc(T.coupon_ph) + '" autocapitalize="characters"><button type="button" class="btn btn-ghost" id="m-cp-ap">' + esc(T.apply) + '</button></div><p class="m-hint" id="m-cp-msg" aria-live="polite"></p></section>' +
      '<section class="m-box"><h2>' + esc(T.pay) + '</h2><div class="m-paysel">' +
      (useKs ? '<label class="m-radio"><input type="radio" name="pay" value="ksnet" checked> ' + esc(T.pay_ksnet) + (m.ksnet_mode !== 'live' ? ' <span class="m-badge pending">' + esc(T.test_mode) + '</span>' : '') + '</label>' : '') +
      (useToss ? '<label class="m-radio"><input type="radio" name="pay" value="toss"' + (useKs ? '' : ' checked') + '> ' + esc(T.pay_toss) + '</label>' : '') +
      (useBank ? '<label class="m-radio"><input type="radio" name="pay" value="bank"' + (useKs || useToss ? '' : ' checked') + '> ' + esc(T.pay_bank) + '</label>' : '') + '</div>' +
      (useKs && m.ksnet_mode !== 'live' ? '<p class="m-hint" id="m-ks-note">' + esc(T.ks_test_note) + '</p>' : '') +
      '<div id="m-toss" ' + (useToss && !useKs ? '' : 'hidden') + '><div id="m-toss-methods"></div><div id="m-toss-agree"></div></div>' +
      '<div id="m-bank" ' + (useToss || useKs ? 'hidden' : '') + '><p class="m-hint">' + esc(m.bank) + ' ' + esc(m.account) + ' (' + esc(m.holder) + ')<br>' + esc(F(T.bank_note, { d: m.bank_expire_days || 3 })) + '</p><div class="m-form">' + fld('depositor', T.depositor, 'text', 0, { max: 60 }) + '</div></div>' +
      (!useToss && !useBank ? '<p class="m-err">' + esc(T.pay_off) + '</p>' : '') + '</section>' +
      '<section class="m-box m-agree"><label class="m-chk strong"><input type="checkbox" id="m-ag-all"> ' + esc(T.agree_all) + '</label>' +
      [['buy', T.agree_buy, ''], ['priv', T.agree_priv, T.priv_txt], ['3rd', T.agree_3rd, T.third_txt]].map(function (a) { return '<div class="m-ag"><label class="m-chk"><input type="checkbox" class="m-ag" data-ag="' + a[0] + '"> ' + esc(a[1]) + '</label>' + (a[2] ? '<details><summary>' + esc(T.view) + '</summary><p>' + esc(a[2]) + '</p></details>' : '') + '</div>'; }).join('') + '</section>' +
      '</div><aside><div id="m-co-sum"></div><p class="m-err" role="alert"></p><button class="btn btn-pink" type="submit" id="m-pay"></button></aside></form>');
    var form = $('#m-form'), err = $('aside .m-err', form);
    CO.coupon = null; CO.remote = 0; CO.ks = null;
    function refresh() {
      var t = sums(ls, { discount: CO.coupon ? CO.coupon.discount : 0, remote: CO.remote });
      if (CO.coupon && CO.coupon.kind === 'ship') t.discount = Math.min(t.fee, CO.coupon.discount), t.total = t.sub + t.fee + t.remote - t.discount;
      $('#m-co-sum').innerHTML = sumBox(t);
      var pay = (form.querySelector('input[name=pay]:checked') || {}).value || method;
      $('#m-pay').textContent = F(pay === 'toss' || pay === 'ksnet' ? T.pay_btn : T.place_btn, { n: won(t.total) });
      if (pay === 'toss' && CO.widgets) CO.widgets.setAmount({ currency: 'KRW', value: t.total });
      return t;
    }
    // orderer → recipient
    var same = $('#m-same');
    function copyOrderer() { if (!same.checked) return; form.name.value = form.o_name.value; form.phone.value = form.o_phone.value; }
    form.o_name.addEventListener('input', copyOrderer); form.o_phone.addEventListener('input', copyOrderer); same.addEventListener('change', copyOrderer);
    [form.o_phone, form.phone].forEach(function (i) { i.addEventListener('blur', function () { i.value = fmtPhone(i.value); }); });
    if (S.user) {
      form.email.value = S.user.email || '';
      sb.from('bistra_customers').select('*').maybeSingle().then(function (r) { if (r.data) { form.o_name.value = form.o_name.value || r.data.name; form.o_phone.value = form.o_phone.value || r.data.phone; copyOrderer(); } });
      sb.from('bistra_addresses').select('*').order('is_default', { ascending: false }).order('created_at').then(function (r) {
        CO.addrs = r.data || []; if (!CO.addrs.length) return;
        $('#m-book').innerHTML = '<label class="m-fld">' + esc(T.book) + '<select id="m-book-s"><option value="">—</option>' + CO.addrs.map(function (a, i) { return '<option value="' + i + '">' + esc((a.label ? a.label + ' · ' : '') + a.name + ' · ' + a.addr1) + '</option>'; }).join('') + '</select></label>';
        var bs = $('#m-book-s'); bs.addEventListener('change', function () { var a = CO.addrs[bs.value]; if (!a) return; same.checked = false; form.name.value = a.name; form.phone.value = a.phone; setAddr(a.zip, a.addr1); form.address2.value = a.addr2; });
        bs.value = '0'; bs.dispatchEvent(new Event('change'));
      });
    }
    function setAddr(zip, a1) {
      form.zip.value = zip; form.address.value = a1; form.address2.focus();
      rpc('bistra_remote_fee', { p_zip: zip }).then(function (f) { CO.remote = +f || 0; refresh(); }).catch(function () { CO.remote = 0; refresh(); });
    }
    $('#m-findzip').addEventListener('click', function () { openPostcode(setAddr); });
    form.zip.addEventListener('click', function () { openPostcode(setAddr); }); form.address.addEventListener('click', function () { if (!form.address.value) openPostcode(setAddr); });
    var memoS = $('#m-memo'); memoS.addEventListener('change', function () { var last = memoS.value === String(T.memo_opts.length - 1); form.memo.hidden = !last; form.memo.value = last ? '' : (memoS.value === '0' ? '' : T.memo_opts[memoS.value]); if (last) form.memo.focus(); });
    // coupon
    $('#m-cp-ap').addEventListener('click', function () {
      var code = $('#m-cp').value.trim(), msg = $('#m-cp-msg'), t = sums(ls);
      if (!code) { CO.coupon = null; msg.textContent = T.coupon_err.empty; refresh(); return; }
      rpc('bistra_coupon_check', { p_code: code, p_subtotal: t.sub, p_phone: digits(form.o_phone.value) }).then(function (r) {
        if (!r || !r.ok) { CO.coupon = null; msg.className = 'm-hint bad'; msg.textContent = F((T.coupon_err[r && r.error] || T.coupon_err.invalid), { n: won(r && r.min_order) }); }
        else { CO.coupon = { code: r.code, kind: r.kind, discount: r.kind === 'ship' ? t.fee : r.discount }; msg.className = 'm-hint ok'; msg.textContent = T.coupon_ok + ' ' + (r.name ? '(' + r.name + ') ' : '') + '−' + won(CO.coupon.discount); }
        refresh();
      }).catch(function () { msg.textContent = T.fail; });
    });
    // agreements
    var agAll = $('#m-ag-all'), ags = $$('.m-ag input', form);
    agAll.addEventListener('change', function () { ags.forEach(function (a) { a.checked = agAll.checked; }); });
    ags.forEach(function (a) { a.addEventListener('change', function () { agAll.checked = ags.every(function (x) { return x.checked; }); }); });
    // payment method
    $$('input[name=pay]', form).forEach(function (r) { r.addEventListener('change', function () { var v = (form.querySelector('input[name=pay]:checked') || {}).value; $('#m-toss').hidden = v !== 'toss'; $('#m-bank').hidden = v !== 'bank'; var kn = $('#m-ks-note'); if (kn) kn.hidden = v !== 'ksnet'; refresh(); }); });
    refresh();
    if (useToss) mountToss(refresh);
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (form.dataset.busy) return; err.textContent = '';
      var pay = (form.querySelector('input[name=pay]:checked') || {}).value;
      var v = { name: form.name.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim(), zip: form.zip.value, address: form.address.value, address2: form.address2.value.trim(), memo: form.memo.value.trim(), depositor: form.depositor ? form.depositor.value.trim() || form.o_name.value.trim() : '', consent: true, orderer: form.o_name.value.trim(), orderer_phone: form.o_phone.value.trim() };
      if (!form.o_name.value.trim() || !v.name) { err.textContent = T.required; return; }
      if (digits(form.o_phone.value).length < 9 || digits(v.phone).length < 9) { err.textContent = T.phone_err; return; }
      if (digits(v.zip).length !== 5 || !v.address) { err.textContent = T.zip_err; return; }
      if (!ags.every(function (a) { return a.checked; })) { err.textContent = T.agree_err; return; }
      if (!pay) { err.textContent = T.pay_off; return; }
      form.dataset.busy = '1'; var btn = $('#m-pay'); btn.disabled = true;
      var items = ls.map(function (l) { return { id: l.p.id, qty: l.qty, option: l.option }; });
      if (pay === 'ksnet' && CO.ks && CO.ks.key === JSON.stringify(items) + (CO.coupon ? CO.coupon.code : '')) { ksnetPay(CO.ks.o, CO.ks.v); delete form.dataset.busy; btn.disabled = false; return; }
      if (S.user && $('#m-saveaddr') && $('#m-saveaddr').checked) sb.from('bistra_addresses').insert({ name: v.name, phone: v.phone, zip: v.zip, addr1: v.address, addr2: v.address2, is_default: !CO.addrs.length }).then(function () { });
      if (S.user) sb.from('bistra_customers').upsert({ id: S.user.id, name: form.o_name.value.trim(), phone: form.o_phone.value.trim() }).then(function () { });
      rpc('bistra_place_order3', { p_items: items, p_buyer: v, p_pay: pay, p_coupon: CO.coupon ? CO.coupon.code : '', p_lang: LANG }).then(function (o) {
        // remove ordered lines from the cart
        var c = cart().filter(function (l) { return !(l.sel !== false && ls.some(function (x) { return x.p.id === l.id && x.option === l.option; })); });
        saveCart(c);
        try { sessionStorage.setItem('bistra_last_order', JSON.stringify(Object.assign({}, o, { phone: v.orderer_phone }))); sessionStorage.setItem('bistra_lk', JSON.stringify({ no: o.order_no, phone: v.orderer_phone })); } catch (e2) { }
        track('mall/order-' + pay, 'event');
        if (pay === 'bank') { location.hash = '#/done/' + o.order_no; return; }
        if (pay === 'ksnet') { CO.ks = { o: o, v: v, key: JSON.stringify(items) + (CO.coupon ? CO.coupon.code : '') }; ksnetPay(o, v); delete form.dataset.busy; btn.disabled = false; return; }
        return requestToss(o, v).catch(function (e3) { err.textContent = (e3 && e3.message) || T.pay_fail; delete form.dataset.busy; btn.disabled = false; });
      }).catch(function (e2) { err.textContent = errText(e2); delete form.dataset.busy; btn.disabled = false; });
    });
  }
  function customerKey() { var k; try { k = localStorage.getItem('bistra_ck'); if (!k) { k = 'ck_' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('bistra_ck', k); } } catch (e) { k = 'ck_anon_' + Date.now(); } return S.user ? 'ck_' + S.user.id.replace(/-/g, '') : k; }
  function mountToss(refresh) {
    var key = S.mall.toss_client_key, isWidget = /_gck_/.test(key);
    load('https://js.tosspayments.com/v2/standard').then(function () {
      var tp = window.TossPayments(key);
      if (isWidget) {
        CO.widgets = tp.widgets({ customerKey: customerKey() });
        var t = refresh();
        return CO.widgets.setAmount({ currency: 'KRW', value: t.total }).then(function () {
          return Promise.all([CO.widgets.renderPaymentMethods({ selector: '#m-toss-methods', variantKey: 'DEFAULT' }), CO.widgets.renderAgreement({ selector: '#m-toss-agree', variantKey: 'AGREEMENT' })]);
        });
      }
      CO.payment = tp.payment({ customerKey: customerKey() });
      $('#m-toss-methods').innerHTML = '<div class="m-paysel sub">' + [['CARD', T.m_card], ['TRANSFER', T.m_transfer], ['VIRTUAL_ACCOUNT', T.m_vbank], ['MOBILE_PHONE', T.m_phone]].map(function (x, i) { return '<label class="m-radio"><input type="radio" name="tm" value="' + x[0] + '"' + (i ? '' : ' checked') + '> ' + esc(x[1]) + '</label>'; }).join('') + '</div>';
    }).catch(function () { $('#m-toss-methods').innerHTML = '<p class="m-err">' + esc(T.pay_off) + '</p>'; });
  }
  function requestToss(o, v) {
    var back = PAGE + '?pay=', base = { orderId: o.order_no, orderName: o.order_name || 'TikTok Shop', successUrl: back + 'ok', failUrl: back + 'fail', customerName: v.orderer || v.name, customerMobilePhone: digits(v.orderer_phone || v.phone) };
    if (v.email) base.customerEmail = v.email;
    if (CO.widgets) return CO.widgets.setAmount({ currency: 'KRW', value: o.total }).then(function () { return CO.widgets.requestPayment(base); });
    if (CO.payment) {
      var m = (document.querySelector('input[name=tm]:checked') || {}).value || 'CARD';
      var req = Object.assign({ method: m, amount: { currency: 'KRW', value: o.total } }, base);
      if (m === 'VIRTUAL_ACCOUNT') req.virtualAccount = { validHours: 72, cashReceipt: { type: '소득공제' } };
      return CO.payment.requestPayment(req);
    }
    return Promise.reject(new Error(T.pay_off));
  }
  /* KSNET KSPayWeb V1.4 — popup; result comes back through the bistra-ksnet function to ksnet-return.html */
  var KS_JS = 'https://kspay.ksnet.to/store/KSPayWebV1.4/js/kspay_web_ssl.js';
  window.eparamSet = window.eparamSet || function () { }; window.goResult = window.goResult || function () { }; window.mcancel = window.mcancel || function () { };
  function ksnetPay(o, v) {
    var m = S.mall, mallBase = location.origin + location.pathname.replace(/\/[^\/]*$/, '');
    var reply = B.sb + '/functions/v1/bistra-ksnet?ord=' + encodeURIComponent(o.order_no) + '&ret=' + encodeURIComponent(mallBase);
    // field set mirrors the working KSPayWeb V1.4 integration (mirrorphoto.kr)
    var f = { sndStoreid: m.ksnet_store_id, sndReply: reply, sndNotiUrl: reply, sndOrdernumber: o.order_no, sndGoodname: 'TikTok Shop ' + o.order_no, sndAmount: String(o.total),
      sndOrdername: /^[\x20-\x7e]+$/.test(v.orderer || v.name || '') ? (v.orderer || v.name) : 'BISTRA CUSTOMER', sndEmail: v.email || '', sndMobile: digits(v.orderer_phone || v.phone), sndPaymethod: '1000000000', sndGoodType: '1',
      sndCurrencytype: 'WON', sndShowcard: 'C', sndCharset: 'UTF-8', reCommConId: '', reCommType: '', reHash: '' };
    var old = document.getElementById('KSPayWeb'); if (old) old.remove();
    var form = document.createElement('form'); form.name = 'KSPayWeb'; form.id = 'KSPayWeb'; form.method = 'post'; form.style.display = 'none';
    Object.keys(f).forEach(function (k) { var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.id = k; i.value = f[k]; form.appendChild(i); });
    document.body.appendChild(form);
    var md = modal(T.pay_ksnet, '<div class="m-ks"><p><b>' + esc(o.order_no) + '</b> · ' + won(o.total) + '</p><p class="m-hint">' + esc(T.ks_p) + '</p>' + (m.ksnet_mode !== 'live' ? '<p class="m-hint">' + esc(T.ks_test_note) + '</p>' : '') + '<button type="button" class="btn btn-pink" id="m-ks-go" disabled>' + esc(T.ks_open) + '</button><a class="btn btn-ghost" href="#/order/' + esc(o.order_no) + '">' + esc(T.detail) + '</a></div>');
    var go = $('#m-ks-go', md.el);
    load('https://code.jquery.com/jquery-3.7.1.min.js').then(function () { return load(KS_JS); }).then(function () { go.disabled = false; }).catch(function () { go.outerHTML = '<p class="m-err">' + esc(T.pay_off) + '</p>'; });
    go.addEventListener('click', function () { if (typeof window._pay === 'function') { window._pay(document.getElementById('KSPayWeb')); track('mall/ksnet-open', 'event'); } else toast(T.pay_off); });
    $$('a', md.el).forEach(function (a) { a.addEventListener('click', function () { md.close(); }); });
  }
  function handlePayReturn() {
    var q = new URLSearchParams(location.search), st = q.get('pay');
    if (!st) return false;
    var orderId = q.get('orderId') || '', clean = function (h) { history.replaceState(null, '', PAGE + (h || '')); };
    if (st === 'fail') {
      clean('#/order/' + orderId);
      try { sessionStorage.setItem('bistra_payfail', q.get('message') || ''); } catch (e) { }
      return false;
    }
    app.innerHTML = '<div class="m-done"><div class="m-spin" aria-hidden="true"></div><p>' + esc(T.paying) + '</p></div>';
    fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: B.key }, body: JSON.stringify({ action: 'confirm', paymentKey: q.get('paymentKey'), orderId: orderId, amount: Number(q.get('amount')) }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok) { try { sessionStorage.setItem('bistra_payfail', x.j.error || ''); } catch (e) { } clean('#/order/' + orderId); route(); return; }
        clean('#/done/' + orderId); route();
      }).catch(function () { clean('#/order/' + orderId); route(); });
    return true;
  }
  function done(no) {
    var o = {}; try { o = JSON.parse(sessionStorage.getItem('bistra_last_order') || '{}'); } catch (e) { }
    var lk = lkGet();
    rpc('bistra_order_detail', { p_no: no, p_phone: (lk && lk.no === no && lk.phone) || o.phone || '' }).then(function (d) {
      d = d || {};
      var vb = d.pay_detail && d.pay_detail.vbank, bank = d.pay_method === 'bank';
      var msg = bank ? T.done_bank : vb && d.pay_status === 'waiting_deposit' ? T.done_vbank : T.done_paid;
      var bnk = bank ? (d.bank || {}) : null;
      frame('<div class="m-done"><div class="m-check" aria-hidden="true">✓</div><h1>' + esc(T.done) + '</h1><p class="muted">' + esc(msg) + '</p><dl class="m-sum">' +
        '<dt>' + esc(T.orderno) + '</dt><dd><b>' + esc(no) + '</b></dd><dt>' + esc(T.amount) + '</dt><dd><b>' + won(d.total != null ? d.total : o.total) + '</b></dd>' +
        (bnk ? '<dt>' + esc(T.bank_acc) + '</dt><dd>' + esc(bnk.bank) + ' ' + esc(bnk.account) + '<br>' + esc(bnk.holder) + '</dd><dt>' + esc(T.due) + '</dt><dd>' + esc(dt(d.expires_at)) + '</dd>' : '') +
        (vb ? '<dt>' + esc(T.m_vbank) + '</dt><dd>' + esc(bankName(vb.bank)) + ' ' + esc(vb.account) + '</dd><dt>' + esc(T.due) + '</dt><dd>' + esc(dt(vb.due)) + '</dd>' : '') +
        '</dl><div class="m-actions"><a class="btn btn-dark" href="#/order/' + esc(no) + '">' + esc(T.detail) + '</a><a class="btn btn-ghost" href="#/">' + esc(T.cont) + '</a></div></div>', true);
    }).catch(function () { frame('<div class="m-done"><h1>' + esc(T.done) + '</h1><p><b>' + esc(no) + '</b></p><a class="btn btn-dark" href="#/order/' + esc(no) + '">' + esc(T.detail) + '</a></div>', true); });
  }
  function bankName(code) { var b = BANKS.filter(function (x) { return x[0] === String(code); })[0]; return b ? b[1] : code || ''; }

  /* ---------- orders ---------- */
  function lkGet() { try { return JSON.parse(sessionStorage.getItem('bistra_lk') || 'null'); } catch (e) { return null; } }
  function lookup() {
    track('mall/lookup');
    frame('<div class="m-narrow"><h1 class="m-title">' + esc(T.lk_title) + '</h1><p class="muted">' + esc(T.lk_p) + '</p><form class="m-form" id="m-lk"><label class="m-fld full">' + esc(T.orderno) + '<input name="no" required placeholder="BM-000000-XXXXXX" autocapitalize="characters"></label><label class="m-fld full">' + esc(T.phone) + '<input name="phone" type="tel" required></label><p class="m-err full" role="alert"></p><button class="btn btn-dark full" type="submit">' + esc(T.lk_btn) + '</button></form>' +
      (S.user ? '' : '<p class="m-or"><a href="#/login">' + esc(T.login) + '</a></p>') + '</div>');
    $('#m-lk').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, no = f.no.value.trim().toUpperCase(), ph = f.phone.value;
      rpc('bistra_order_detail', { p_no: no, p_phone: ph }).then(function (d) {
        if (!d) { $('.m-err', f).textContent = T.notfound; return; }
        try { sessionStorage.setItem('bistra_lk', JSON.stringify({ no: no, phone: ph })); } catch (e2) { }
        location.hash = '#/order/' + no;
      }).catch(function () { $('.m-err', f).textContent = T.fail; });
    });
  }
  function phoneFor(no) { var lk = lkGet(); return lk && lk.no === no ? lk.phone : ''; }
  function stepper(d) {
    var idx = { pending: 0, paid: 1, preparing: 1, shipped: 2, delivered: 3, confirmed: 4 }[d.status];
    if (idx == null) return '';
    return '<ol class="m-steps">' + T.steps.map(function (s, i) { return '<li class="' + (i < idx ? 'done' : i === idx ? 'cur' : '') + '"><span>' + (i + 1) + '</span>' + esc(i === 0 && d.status === 'pending' ? T.pst[d.pay_status] || s : s) + '</li>'; }).join('') + '</ol>';
  }
  function orderView(no) {
    track('mall/order');
    var ph = phoneFor(no);
    frame('<p class="muted">' + esc(T.loading) + '</p>');
    rpc('bistra_order_detail', { p_no: no, p_phone: ph }).then(function (d) {
      if (!d) { location.hash = S.user ? '#/my' : '#/lookup'; return; }
      var payfail = ''; try { payfail = sessionStorage.getItem('bistra_payfail') || ''; sessionStorage.removeItem('bistra_payfail'); } catch (e) { }
      var ksq = new URLSearchParams(location.search).get('ksnet'); if (ksq && ksq !== 'ok') payfail = ksq === 'verify' ? T.ks_verify : (payfail || ' '); if (ksq) { var u0 = new URL(location.href); u0.searchParams.delete('ksnet'); history.replaceState(null, '', u0.pathname + u0.search + location.hash); }
      var openClaim = function (id) { return d.claims.some(function (c) { return ['requested', 'approved', 'collecting', 'collected'].indexOf(c.status) >= 0 && c.items.some(function (x) { return x.id === id; }); }); };
      var canCancel = d.items.some(function (i) { return ['ordered', 'preparing'].indexOf(i.status) >= 0 && !openClaim(i.id); }) && d.status !== 'cancelled';
      var canReturn = d.items.some(function (i) { return ['shipped', 'delivered'].indexOf(i.status) >= 0 && !openClaim(i.id); });
      var canConfirm = d.items.some(function (i) { return i.status === 'delivered' || i.status === 'shipped'; });
      var ships = {}; d.shipments.forEach(function (s) { ships[s.id] = s; });
      var pd = d.pay_detail || {}, vb = pd.vbank;
      var bnk = d.pay_method === 'bank' ? d.bank || {} : null;
      frame('<a class="m-back" href="' + (S.user ? '#/my' : '#/lookup') + '">← ' + esc(S.user ? T.my_orders : T.lookup) + '</a>' +
        '<div class="m-ohead"><div><h1 class="m-title">' + esc(d.order_no) + '</h1><p class="muted">' + esc(dt(d.created_at)) + '</p></div><span class="m-badge ' + d.status + '">' + esc(T.st[d.status] || d.status) + '</span></div>' +
        (payfail ? '<p class="m-closed">' + esc(T.pay_fail) + ' ' + esc(payfail) + '</p>' : '') + stepper(d) +
        (d.status === 'pending' && bnk ? '<div class="m-box hl"><b>' + esc(T.bank_acc) + '</b><p>' + esc(bnk.bank) + ' ' + esc(bnk.account) + ' (' + esc(bnk.holder) + ') · ' + won(d.total) + '<br><small>' + esc(T.due) + ' ' + esc(dt(d.expires_at)) + '</small></p></div>' : '') +
        (d.status === 'pending' && vb ? '<div class="m-box hl"><b>' + esc(T.m_vbank) + '</b><p>' + esc(bankName(vb.bank)) + ' ' + esc(vb.account) + ' · ' + won(d.total) + '<br><small>' + esc(T.due) + ' ' + esc(dt(vb.due)) + '</small></p></div>' : '') +
        '<section class="m-box"><h2>' + esc(T.items) + '</h2>' + d.items.map(function (i) {
          var s = i.shipment && ships[i.shipment];
          return '<div class="m-oitem"><img src="' + esc(img(i.image)) + '" alt=""><div><b>' + esc(i.name) + '</b>' + (i.option ? '<small>' + esc(i.option) + '</small>' : '') + '<small>' + won(i.price) + ' × ' + i.qty + '</small>' +
            (s ? '<small>' + trackLink(s.courier, s.tracking) + '</small>' : '') + '</div><div class="r"><span class="m-badge ' + (d.status === 'pending' && i.status === 'ordered' ? 'pending' : i.status) + '">' + esc(d.status === 'pending' && i.status === 'ordered' ? T.st.pending : (T.ist[i.status] || i.status)) + '</span><b>' + won(i.amount) + '</b>' +
            (i.status === 'delivered' || i.status === 'shipped' ? '<button type="button" class="m-linkbtn" data-confirm="' + i.id + '">' + esc(T.confirm) + '</button>' : '') + '</div></div>';
        }).join('') +
        (d.shipments.filter(function (s) { return s.kind === 'exchange'; }).map(function (s) { return '<p class="m-hint">' + esc(T.exch_ship) + ': ' + trackLink(s.courier, s.tracking) + '</p>'; }).join('')) +
        '<div class="m-actions">' + (canCancel ? '<a class="btn btn-ghost" href="#/claim/' + esc(d.order_no) + '/cancel">' + esc(T.cancel) + '</a>' : '') +
        (canReturn ? '<a class="btn btn-ghost" href="#/claim/' + esc(d.order_no) + '/return">' + esc(T.ret) + '</a><a class="btn btn-ghost" href="#/claim/' + esc(d.order_no) + '/exchange">' + esc(T.exch) + '</a>' : '') +
        (canConfirm ? '<button type="button" class="btn btn-dark" data-confirm="">' + esc(T.confirm) + '</button>' : '') +
        (d.status === 'pending' && (d.pay_method === 'toss' || d.pay_method === 'ksnet') && d.pay_status === 'ready' ? '<button type="button" class="btn btn-pink" id="m-repay">' + esc(T.retry) + '</button>' : '') + '</div></section>' +
        (d.claims.length ? '<section class="m-box"><h2>' + esc(T.claims) + '</h2>' + d.claims.map(function (c) {
          return '<div class="m-claim"><div class="h"><b>' + esc(T.ck[c.kind]) + ' · ' + esc(c.claim_no) + '</b><span class="m-badge ' + c.status + '">' + esc(T.cst[c.status] || c.status) + '</span></div>' +
            '<p class="muted small">' + esc(dt(c.created_at)) + ' · ' + esc(T.reasons[c.reason_code] || c.reason_code) + (c.reason ? ' — ' + esc(c.reason) : '') + '</p>' +
            '<p class="small">' + c.items.map(function (x) { return esc(x.name) + (x.option ? ' (' + esc(x.option) + ')' : '') + ' × ' + x.qty; }).join(', ') + '</p>' +
            (c.fee ? '<p class="small">' + esc(T.claim_fee) + ' ' + won(c.fee) + '</p>' : '') + (c.kind !== 'exchange' && c.refund ? '<p class="small"><b>' + esc(c.status === 'completed' ? T.refund_done : T.refund) + ' ' + won(c.refund) + '</b></p>' : '') +
            (c.pickup_tracking ? '<p class="small">' + trackLink(c.pickup_courier, c.pickup_tracking) + '</p>' : '') + (c.status === 'rejected' && c.reject_reason ? '<p class="small m-warn">' + esc(T.reject) + ': ' + esc(c.reject_reason) + '</p>' : '') +
            (c.status === 'requested' ? '<button type="button" class="m-linkbtn" data-withdraw="' + esc(c.claim_no) + '">' + esc(T.withdraw) + '</button>' : '') + '</div>';
        }).join('') + '</section>' : '') +
        '<div class="m-cols"><section class="m-box"><h2>' + esc(T.payinfo) + '</h2><dl class="m-kv"><dt>' + esc(T.method) + '</dt><dd>' + esc(d.pay_method === 'bank' ? T.pay_bank : (pd.method || (d.pay_method === 'ksnet' ? T.pay_ksnet : 'Toss'))) + (pd.test ? ' (' + esc(T.test_mode) + ')' : '') + (pd.card && pd.card.number ? ' ' + esc(pd.card.number) : '') + ' · ' + esc(T.pst[d.pay_status] || d.pay_status) + '</dd>' +
        (pd.receipt ? '<dt>' + esc(T.receipt) + '</dt><dd><a class="link-arrow" href="' + esc(pd.receipt) + '" target="_blank" rel="noopener">' + esc(T.receipt) + '</a></dd>' : '') + '</dl>' +
        sumBox({ sub: d.subtotal, fee: d.ship_fee, remote: d.remote_fee, discount: d.discount, total: d.total }, true) + (d.refunded ? '<p class="small"><b>' + esc(T.refund_done) + ' ' + won(d.refunded) + '</b></p>' : '') + '</section>' +
        '<section class="m-box"><h2>' + esc(T.shipto) + '</h2><dl class="m-kv"><dt>' + esc(T.recipient) + '</dt><dd>' + esc(d.buyer.name) + ' · ' + esc(fmtPhone(d.buyer.phone)) + '</dd><dt>' + esc(T.addr) + '</dt><dd>(' + esc(d.ship.zip) + ') ' + esc(d.ship.address) + ' ' + esc(d.ship.address2) + '</dd>' +
        (d.ship.memo ? '<dt>' + esc(T.memo) + '</dt><dd>' + esc(d.ship.memo) + '</dd>' : '') + '</dl></section></div>');
      $$('[data-confirm]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm(T.confirm_q)) return; rpc('bistra_confirm_purchase', { p_no: no, p_phone: ph, p_item: b.dataset.confirm || null }).then(function () { toast(T.confirmed_ok); orderView(no); }).catch(function (e) { toast(errText(e)); }); }); });
      $$('[data-withdraw]').forEach(function (b) { b.addEventListener('click', function () { rpc('bistra_claim_withdraw', { p_no: no, p_phone: ph, p_claim: b.dataset.withdraw }).then(function () { orderView(no); }).catch(function (e) { toast(errText(e)); }); }); });
      var rp = $('#m-repay'); if (rp && d.pay_method === 'ksnet') rp.addEventListener('click', function () { ksnetPay({ order_no: d.order_no, order_name: d.order_name, total: d.total }, { name: d.buyer.name, phone: d.buyer.phone, email: d.buyer.email }); });
      else if (rp) rp.addEventListener('click', function () {
        rp.disabled = true;
        var prep = function () { mountToss(function () { return { total: d.total }; }); return new Promise(function (ok) { setTimeout(ok, 1200); }); };
        $('section.m-box').insertAdjacentHTML('beforeend', '<div id="m-toss"><div id="m-toss-methods"></div><div id="m-toss-agree"></div></div>');
        prep().then(function () { return requestToss({ order_no: d.order_no, order_name: d.order_name, total: d.total }, { name: d.buyer.name, phone: d.buyer.phone, email: d.buyer.email }); }).catch(function (e) { toast((e && e.message) || T.pay_fail); rp.disabled = false; });
      });
    }).catch(function () { frame('<p class="m-err">' + esc(T.fail) + '</p>'); });
  }
  function claimForm(no, kind) {
    var ph = phoneFor(no);
    rpc('bistra_order_detail', { p_no: no, p_phone: ph }).then(function (d) {
      if (!d) { location.hash = '#/lookup'; return; }
      var ok = function (i) { return kind === 'cancel' ? ['ordered', 'preparing'].indexOf(i.status) >= 0 : ['shipped', 'delivered'].indexOf(i.status) >= 0; };
      var items = d.items.filter(ok);
      var needAcc = kind !== 'exchange' && d.status !== 'pending' && (d.pay_method === 'bank' || (d.pay_detail && d.pay_detail.vbank));
      var reasons = kind === 'cancel' ? ['change_mind', 'option', 'late', 'other'] : ['change_mind', 'option', 'defect', 'wrong_item', 'damaged', 'other'];
      frame('<a class="m-back" href="#/order/' + esc(no) + '">← ' + esc(no) + '</a><div class="m-narrow wide"><h1 class="m-title">' + esc(T.c_title[kind]) + '</h1><form id="m-cf" class="m-cf" novalidate>' +
        '<section class="m-box"><h2>' + esc(T.c_items) + '</h2>' + items.map(function (i) { return '<label class="m-oitem sel"><input type="checkbox" name="it" value="' + i.id + '"' + (items.length === 1 ? ' checked' : '') + '><img src="' + esc(img(i.image)) + '" alt=""><div><b>' + esc(i.name) + '</b>' + (i.option ? '<small>' + esc(i.option) + '</small>' : '') + '<small>' + won(i.price) + ' × ' + i.qty + '</small></div><b class="r">' + won(i.amount) + '</b></label>'; }).join('') + '</section>' +
        '<section class="m-box"><h2>' + esc(T.c_reason) + '</h2><div class="m-paysel">' + reasons.map(function (r, i) { return '<label class="m-radio"><input type="radio" name="reason" value="' + r + '"' + (i ? '' : ' checked') + '> ' + esc(T.reasons[r]) + '</label>'; }).join('') + '</div>' +
        '<label class="m-fld">' + esc(T.c_detail) + '<textarea name="detail" rows="4" maxlength="1000"></textarea></label>' +
        (kind !== 'cancel' ? '<label class="m-fld">' + esc(T.c_photos) + '<input type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/heic" multiple></label><p class="m-hint">' + esc(F(T.c_fee_note, { ret: won(S.mall.return_fee), ex: won(S.mall.exchange_fee) })) + '</p>' : (d.status === 'pending' ? '<p class="m-hint">' + esc(T.c_cancel_now) + '</p>' : '')) + '</section>' +
        (needAcc ? '<section class="m-box"><h2>' + esc(T.c_refund_acc) + '</h2><div class="m-form"><label class="m-fld">' + esc(T.bank_name) + '<select name="bank">' + BANKS.map(function (b) { return '<option value="' + b[0] + '">' + esc(b[1]) + '</option>'; }).join('') + '</select></label><label class="m-fld">' + esc(T.acc_holder) + '<input name="holder" maxlength="30"></label><label class="m-fld full">' + esc(T.acc_no) + '<input name="account" inputmode="numeric" maxlength="40"></label></div></section>' : '') +
        '<p class="m-err" role="alert"></p><button class="btn btn-pink" type="submit">' + esc(T.c_submit) + '</button></form></div>');
      var f = $('#m-cf');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var er = $('.m-err', f); er.textContent = '';
        var sel = $$('input[name=it]:checked', f).map(function (x) { return { id: x.value }; });
        if (!sel.length) { er.textContent = T.c_no_items; return; }
        if (needAcc && (!f.account.value.trim() || !f.holder.value.trim())) { er.textContent = T.required; return; }
        var btn = $('button[type=submit]', f); btn.disabled = true;
        var files = f.photos ? Array.prototype.slice.call(f.photos.files || [], 0, 5) : [];
        Promise.all(files.map(function (file) {
          if (file.size > 5 * 1024 * 1024) return null;
          var path = 'claims/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + '.' + ((file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg');
          return sb.storage.from('bistra-claims').upload(path, file, { contentType: file.type, upsert: false }).then(function (r) { return r.error ? null : path; });
        })).then(function (paths) {
          return rpc('bistra_claim_request', { p_no: no, p_phone: ph, p_kind: kind, p_items: sel, p_reason_code: (f.querySelector('input[name=reason]:checked') || {}).value || 'other', p_reason: f.detail.value.trim(),
            p_photos: paths.filter(Boolean), p_refund: needAcc ? { bank: f.bank.value, account: f.account.value.trim(), holder: f.holder.value.trim() } : {} });
        }).then(function () { toast(T.c_done); track('mall/claim-' + kind, 'event'); location.hash = '#/order/' + no; })
          .catch(function (e2) { er.textContent = errText(e2); btn.disabled = false; });
      });
    }).catch(function () { frame('<p class="m-err">' + esc(T.fail) + '</p>'); });
  }

  /* ---------- members ---------- */
  function loginView() {
    if (S.user) { location.hash = '#/my'; return; }
    track('mall/login');
    frame('<div class="m-narrow"><h1 class="m-title">' + esc(T.li_title) + '</h1><p class="muted">' + esc(T.li_p) + '</p><form class="m-form" id="m-li"><label class="m-fld full">' + esc(T.email) + '<input name="email" type="email" required autocomplete="email"></label><p class="m-err full" role="alert"></p><button class="btn btn-dark full" type="submit">' + esc(T.li_btn) + '</button></form>' +
      '<p class="m-or"><a href="#/lookup">' + esc(T.lookup) + '</a> · <a href="#/cart">' + esc(T.li_guest) + '</a></p></div>');
    $('#m-li').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, em = f.email.value.trim(), btn = $('button', f);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $('.m-err', f).textContent = T.required; return; }
      btn.disabled = true;
      sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: PAGE + '?login=1', shouldCreateUser: true } }).then(function (r) {
        if (r.error) { $('.m-err', f).textContent = T.li_err; btn.disabled = false; return; }
        f.outerHTML = '<p class="m-box hl">' + esc(F(T.li_sent, { e: em })) + '</p>';
      });
    });
  }
  function myView(tab) {
    if (!S.user) { location.hash = '#/login'; return; }
    tab = tab || 'orders';
    track('mall/my');
    frame('<h1 class="m-title">' + esc(T.my) + '</h1><p class="muted">' + esc(S.user.email) + '</p><div class="m-tabs" role="tablist">' +
      [['orders', T.my_orders], ['addr', T.my_addr], ['profile', T.my_profile]].map(function (x) { return '<a role="tab" aria-selected="' + (tab === x[0]) + '" href="#/my/' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + '</div><div id="m-myb"><p class="muted">' + esc(T.loading) + '</p></div>');
    var box = $('#m-myb');
    if (tab === 'orders') rpc('bistra_my_orders', {}).then(function (os) {
      os = os || [];
      box.innerHTML = os.length ? os.map(function (o) { return '<a class="m-orow" href="#/order/' + esc(o.order_no) + '"><img src="' + esc(img(o.image)) + '" alt=""><div><b>' + esc(o.order_name) + '</b><small>' + esc(o.order_no) + ' · ' + esc(dt(o.created_at)) + '</small></div><div class="r"><span class="m-badge ' + o.status + '">' + esc(T.st[o.status] || o.status) + '</span><b>' + won(o.total) + '</b></div></a>'; }).join('') : '<p class="m-empty">' + esc(T.no_orders) + '</p>';
    }).catch(function () { box.innerHTML = '<p class="m-err">' + esc(T.fail) + '</p>'; });
    if (tab === 'addr') addrBook(box);
    if (tab === 'profile') sb.from('bistra_customers').select('*').maybeSingle().then(function (r) {
      var c = r.data || {};
      box.innerHTML = '<form class="m-form m-narrow" id="m-pf"><label class="m-fld">' + esc(T.name) + '<input name="name" maxlength="60" value="' + esc(c.name || '') + '"></label><label class="m-fld">' + esc(T.phone) + '<input name="phone" type="tel" maxlength="20" value="' + esc(c.phone || '') + '"></label>' +
        '<label class="m-chk full"><input type="checkbox" name="marketing"' + (c.marketing ? ' checked' : '') + '> ' + esc(T.marketing) + '</label><button class="btn btn-dark full" type="submit">' + esc(T.save) + '</button></form>';
      $('#m-pf').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target; sb.from('bistra_customers').upsert({ id: S.user.id, name: f.name.value.trim(), phone: fmtPhone(f.phone.value.trim()), marketing: f.marketing.checked, updated_at: new Date().toISOString() }).then(function (x) { toast(x.error ? T.fail : T.saved); }); });
    });
  }
  function addrBook(box) {
    sb.from('bistra_addresses').select('*').order('is_default', { ascending: false }).order('created_at').then(function (r) {
      var as = r.data || [];
      box.innerHTML = as.map(function (a) { return '<div class="m-addr"><div><b>' + esc(a.label || a.name) + (a.is_default ? ' <span class="m-badge">' + esc(T.default) + '</span>' : '') + '</b><small>' + esc(a.name) + ' · ' + esc(a.phone) + '</small><small>(' + esc(a.zip) + ') ' + esc(a.addr1) + ' ' + esc(a.addr2) + '</small></div><div class="r">' + (a.is_default ? '' : '<button type="button" class="m-linkbtn" data-def="' + a.id + '">' + esc(T.default) + '</button>') + '<button type="button" class="m-linkbtn" data-del="' + a.id + '">' + esc(T.remove) + '</button></div></div>'; }).join('') +
        '<details class="m-box"><summary><b>+ ' + esc(T.add_addr) + '</b></summary><form class="m-form" id="m-af"><label class="m-fld">' + esc(T.label) + '<input name="label" maxlength="30"></label><label class="m-fld">' + esc(T.recipient) + '<input name="name" maxlength="60" required></label><label class="m-fld">' + esc(T.phone) + '<input name="phone" type="tel" maxlength="20" required></label>' +
        '<div class="m-fld full"><span>' + esc(T.addr) + '</span><div class="m-zip"><input name="zip" readonly required aria-label="' + esc(T.zip) + '"><button type="button" class="btn btn-dark" id="m-af-zip">' + esc(T.find_zip) + '</button></div><input name="addr1" readonly required aria-label="' + esc(T.addr) + '"><input name="addr2" maxlength="120" placeholder="' + esc(T.addr2) + '" aria-label="' + esc(T.addr2) + '"></div>' +
        '<label class="m-chk full"><input type="checkbox" name="is_default"> ' + esc(T.default) + '</label><button class="btn btn-dark full" type="submit">' + esc(T.save) + '</button></form></details>';
      var f = $('#m-af');
      $('#m-af-zip').addEventListener('click', function () { openPostcode(function (z, a) { f.zip.value = z; f.addr1.value = a; f.addr2.focus(); }); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!f.zip.value || !f.name.value.trim() || digits(f.phone.value).length < 9) { toast(T.required); return; }
        var p = f.is_default.checked || !as.length ? sb.from('bistra_addresses').update({ is_default: false }).eq('customer_id', S.user.id) : Promise.resolve();
        p.then(function () { return sb.from('bistra_addresses').insert({ label: f.label.value.trim(), name: f.name.value.trim(), phone: fmtPhone(f.phone.value), zip: f.zip.value, addr1: f.addr1.value, addr2: f.addr2.value.trim(), is_default: f.is_default.checked || !as.length }); })
          .then(function (x) { toast(x && x.error ? T.fail : T.saved); addrBook(box); });
      });
      $$('[data-del]', box).forEach(function (b) { b.addEventListener('click', function () { sb.from('bistra_addresses').delete().eq('id', b.dataset.del).then(function () { addrBook(box); }); }); });
      $$('[data-def]', box).forEach(function (b) { b.addEventListener('click', function () { sb.from('bistra_addresses').update({ is_default: false }).eq('customer_id', S.user.id).then(function () { return sb.from('bistra_addresses').update({ is_default: true }).eq('id', b.dataset.def); }).then(function () { addrBook(box); }); }); });
    });
  }
  function policyView() {
    track('mall/policy');
    frame('<div class="m-narrow wide"><h1 class="m-title">' + esc(T.policy) + '</h1>' + policyRows() + '<h2 class="m-h">' + esc(T.t_ship) + '</h2>' + shipInfoHtml() + '</div>');
  }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), m;
    if ((m = h.match(/^p\/([\w-]+)/))) detail(m[1]);
    else if ((m = h.match(/^c\/(\w+)/))) list('c', m[1]);
    else if ((m = h.match(/^search\/(.*)/))) list('search', decodeURIComponent(m[1]));
    else if (h === 'new' || h === 'sale') list(h);
    else if (h === 'brands') brands();
    else if ((m = h.match(/^brand\/(.+)/))) list('brand', decodeURIComponent(m[1]));
    else if (h === 'live') liveList();
    else if ((m = h.match(/^live\/([\w-]+)/))) liveView(m[1]);
    else if (h === 'cart') cartView();
    else if (h === 'checkout') checkout();
    else if ((m = h.match(/^done\/([\w-]+)/))) done(m[1]);
    else if (h === 'lookup') lookup();
    else if ((m = h.match(/^order\/([\w-]+)/))) orderView(m[1].toUpperCase());
    else if ((m = h.match(/^claim\/([\w-]+)\/(cancel|return|exchange)/))) claimForm(m[1].toUpperCase(), m[2]);
    else if (h === 'login') loginView();
    else if ((m = h.match(/^my(?:\/(\w+))?/))) myView(m[1]);
    else if (h === 'policy') policyView();
    else home();
    window.scrollTo({ top: 0 });
    document.title = 'TikTok Shop';
  }
  app.innerHTML = '<p class="muted">' + esc(T.loading) + '</p>';
  load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js').then(function () {
    sb = window.supabase.createClient(B.sb, B.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'bistra-mall-auth' } });
    return Promise.all([
      sb.from('bistra_mall_products').select('*').order('sort').order('sku').limit(300),
      sb.from('bistra_settings').select('key,value').in('key', ['mall', 'biz']),
      sb.auth.getSession(),
      sb.from('bistra_lives').select('*').neq('status', 'hidden').order('starts_at')
    ]);
  }).then(function (res) {
    S.products = res[0].data || [];
    (res[1].data || []).forEach(function (r) { if (r.key === 'mall') S.mall = r.value || { open: false }; if (r.key === 'biz') S.biz = r.value || {}; });
    S.user = (res[2].data && res[2].data.session && res[2].data.session.user) || null;
    S.lives = (res[3] && res[3].data) || [];
    shell();
    if (/[?&](code|login)=/.test(location.search)) history.replaceState(null, '', PAGE + (/[?&]login=/.test(location.search) && S.user ? '#/my' : location.hash));
    sb.auth.onAuthStateChange(function (ev, session) {
      var was = !!S.user; S.user = session ? session.user : null;
      if (ev === 'SIGNED_IN' && !was) { mergeServerCart(); route(); }
    });
    var qc = new URLSearchParams(location.search).get('cart');
    if (qc) {
      try {
        var inc = JSON.parse(decodeURIComponent(escape(atob(qc)))), cur = cart();
        (Array.isArray(inc) ? inc : []).slice(0, 50).forEach(function (l) {
          if (!l || !l.id || !(l.qty > 0)) return;
          var ex = cur.filter(function (x) { return x.id === l.id && (x.option || '') === (l.option || ''); })[0];
          if (ex) { ex.qty = Math.max(ex.qty, Math.min(99, +l.qty)); ex.sel = l.sel !== false; } else cur.push({ id: String(l.id), option: String(l.option || '').slice(0, 80), qty: Math.min(99, +l.qty), sel: l.sel !== false });
        });
        saveCart(cur);
      } catch (e) { }
      var u = new URL(location.href); u.searchParams.delete('cart'); history.replaceState(null, '', u.pathname + u.search + location.hash);
    }
    if (S.user) mergeServerCart();
    window.addEventListener('hashchange', route);
    if (!handlePayReturn()) route();
  }).catch(function () { app.innerHTML = '<p class="m-err">' + esc(T.fail) + '</p>'; });
})();
