// BISTRA KOREA · bistra-pay — Toss Payments confirm / cancel / deposit webhook.
// Secrets: TOSS_SECRET_KEY (test_sk_… / live_sk_… or test_gsk_… / live_gsk_…). SUPABASE_URL, SUPABASE_ANON_KEY,
// SUPABASE_SERVICE_ROLE_KEY are provided by Supabase. Deploy with "Verify JWT" OFF (the webhook has no JWT);
// every action checks its own authority below.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SECRET = Deno.env.get('TOSS_SECRET_KEY') || '';
const ALLOW = (Deno.env.get('ALLOWED_ORIGINS') || 'https://bistrakorea.com,https://www.bistrakorea.com,https://whaleguard.github.io,http://127.0.0.1:8765,http://127.0.0.1:8766').split(',');
const TOSS = 'https://api.tosspayments.com/v1';
const db = createClient(URL_, SERVICE, { auth: { persistSession: false } });

function cors(req: Request) {
  const o = req.headers.get('origin') || '';
  return { 'Access-Control-Allow-Origin': ALLOW.includes(o) ? o : ALLOW[0], 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
           'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
}
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });
const auth = () => 'Basic ' + btoa(SECRET + ':');

async function toss(path: string, init: RequestInit = {}) {
  const r = await fetch(TOSS + path, { ...init, headers: { Authorization: auth(), 'Content-Type': 'application/json', ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}

function detail(p: any) {
  const d: Record<string, unknown> = { method: p.method, status: p.status, approvedAt: p.approvedAt, receipt: p.receipt?.url || '', secret: p.secret || '' };
  if (p.card) d.card = { company: p.card.issuerCode, number: p.card.number, installment: p.card.installmentPlanMonths, type: p.card.cardType };
  if (p.easyPay) d.easyPay = { provider: p.easyPay.provider };
  if (p.transfer) d.transfer = { bank: p.transfer.bankCode };
  if (p.virtualAccount) d.vbank = { bank: p.virtualAccount.bankCode, account: p.virtualAccount.accountNumber, holder: p.virtualAccount.customerName, due: p.virtualAccount.dueDate };
  return d;
}

async function applyPayment(orderNo: string, p: any) {
  const d = detail(p);
  if (p.status === 'DONE') {
    await db.from('bistra_orders').update({ pay_status: 'paid', status: 'paid', paid_at: new Date().toISOString(), expires_at: null, toss_payment_key: p.paymentKey, pay_detail: d })
      .eq('order_no', orderNo).eq('status', 'pending');
    return 'paid';
  }
  if (p.status === 'WAITING_FOR_DEPOSIT') {
    await db.from('bistra_orders').update({ pay_status: 'waiting_deposit', toss_payment_key: p.paymentKey, pay_detail: d, expires_at: p.virtualAccount?.dueDate || null })
      .eq('order_no', orderNo).eq('status', 'pending');
    return 'waiting_deposit';
  }
  return String(p.status || 'unknown').toLowerCase();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'method' }, 405);
  if (!SECRET) return json(req, { error: 'TOSS_SECRET_KEY not set' }, 503);
  let body: any = {};
  try { body = await req.json(); } catch { return json(req, { error: 'bad json' }, 400); }

  // Toss webhook (virtual-account deposit / status change): never trust the body, re-read the payment from Toss
  if (body.eventType || (body.orderId && body.status && !body.action)) {
    const orderNo = String(body.orderId || body.data?.orderId || '');
    if (!orderNo) return json(req, { ok: true });
    const r = await toss('/payments/orders/' + encodeURIComponent(orderNo));
    if (r.ok) {
      if (r.j.status === 'DONE') await applyPayment(orderNo, r.j);
      if (r.j.status === 'CANCELED' || r.j.status === 'EXPIRED' || r.j.status === 'ABORTED') {
        const { data: o } = await db.from('bistra_orders').select('id,status').eq('order_no', orderNo).maybeSingle();
        if (o && o.status === 'pending') await db.from('bistra_orders').update({ status: 'cancelled', pay_status: r.j.status === 'EXPIRED' ? 'expired' : 'cancelled' }).eq('id', o.id);
      }
    }
    return json(req, { ok: true });
  }

  // buyer: confirm after redirect from the Toss payment window
  if (body.action === 'confirm') {
    const orderNo = String(body.orderId || ''), paymentKey = String(body.paymentKey || ''), amount = Number(body.amount);
    const { data: o } = await db.from('bistra_orders').select('id,order_no,total,status,pay_method,pay_status').eq('order_no', orderNo).maybeSingle();
    if (!o || o.pay_method !== 'toss') return json(req, { error: 'order not found' }, 404);
    if (o.pay_status === 'paid' || o.pay_status === 'waiting_deposit') return json(req, { ok: true, status: o.pay_status, order_no: o.order_no });
    if (o.status !== 'pending' || o.pay_status !== 'ready') return json(req, { error: 'order not payable', code: o.pay_status }, 409);
    if (!Number.isFinite(amount) || amount !== o.total) return json(req, { error: 'amount mismatch' }, 400);
    const r = await toss('/payments/confirm', { method: 'POST', headers: { 'Idempotency-Key': 'confirm-' + orderNo }, body: JSON.stringify({ paymentKey, orderId: orderNo, amount }) });
    if (!r.ok) {
      await db.from('bistra_orders').update({ pay_detail: { lastError: { code: r.j.code, message: r.j.message } } }).eq('id', o.id);
      return json(req, { error: r.j.message || 'confirm failed', code: r.j.code }, 400);
    }
    const st = await applyPayment(orderNo, r.j);
    return json(req, { ok: true, status: st, order_no: orderNo });
  }

  // staff: refund a claim through Toss (card / transfer / easy pay / virtual account)
  if (body.action === 'refund') {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const user = createClient(URL_, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } }, auth: { persistSession: false } });
    const { data: can } = await user.rpc('bistra_can_edit');
    if (can !== true) return json(req, { error: 'not allowed' }, 403);
    const { data: c } = await db.from('bistra_claims').select('id,claim_no,order_id,kind,status,refund_amount,refund_account,reason').eq('id', body.claimId).maybeSingle();
    if (!c || c.kind === 'exchange' || ['completed', 'rejected', 'withdrawn'].includes(c.status)) return json(req, { error: 'claim closed' }, 409);
    const { data: o } = await db.from('bistra_orders').select('id,order_no,toss_payment_key,pay_method,pay_status,pay_detail').eq('id', c.order_id).single();
    const amount = Math.max(0, Math.round(Number(body.amount ?? c.refund_amount)));
    let cancel: any = null;
    if (amount > 0) {
      if (o.pay_method !== 'toss' || !o.toss_payment_key) return json(req, { error: 'not a toss payment' }, 400);
      const payload: any = { cancelReason: String(body.reason || c.reason || '고객 요청').slice(0, 200), cancelAmount: amount };
      if (o.pay_detail?.vbank) {
        const ra = c.refund_account || {};
        if (!ra.bank || !ra.account || !ra.holder) return json(req, { error: 'refund account required' }, 400);
        payload.refundReceiveAccount = { bank: ra.bank, accountNumber: String(ra.account).replace(/\D/g, ''), holderName: ra.holder };
      }
      const r = await toss('/payments/' + encodeURIComponent(o.toss_payment_key) + '/cancel', { method: 'POST', headers: { 'Idempotency-Key': 'claim-' + c.id + '-' + amount }, body: JSON.stringify(payload) });
      if (!r.ok) return json(req, { error: r.j.message || 'cancel failed', code: r.j.code }, 400);
      const last = (r.j.cancels || []).slice(-1)[0] || {};
      cancel = { amount, at: last.canceledAt || new Date().toISOString(), key: last.transactionKey || '', claim: c.claim_no };
    }
    const { error } = await db.rpc('bistra_claim_finalize', { p_claim: c.id, p_refund: amount, p_pay_detail: cancel });
    if (error) return json(req, { error: error.message, refunded: !!cancel }, 500);
    return json(req, { ok: true, refunded: amount });
  }

  return json(req, { error: 'unknown action' }, 400);
});
