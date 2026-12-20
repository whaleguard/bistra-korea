// TikTok Shop mall · bistra-ksnet — receives the KSPayWeb V1.4 result (sndReply / sndNotiUrl target),
// checks it with KSNET server-to-server, and only then marks the order paid. Deploy with "Verify JWT" OFF.
//
// What the browser posts here (reCommConId etc.) is only a lookup key: anyone could post a made-up one.
// So before marking an order paid we ask KSNET itself (web_host/recv_post.jsp, action 1) for the result
// of that reCommConId and require all of:
//   - authyn = 'O' (approved)
//   - ordno  = this order number
//   - amt    = this order's total in our database
// Anything else leaves the order pending (it expires on its own like an unpaid card order).
// Test mode (mall setting ksnet_mode = 'test') goes through the same check against KSNET's test store,
// so a test order is only "paid" when the KSNET test window really approved it (pay_detail.test = true).
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const ALLOW = ['https://bistrakorea.com', 'https://www.bistrakorea.com', 'https://bistrakorea.co.kr', 'https://www.bistrakorea.co.kr', 'https://whaleguard.github.io', 'http://127.0.0.1:8765', 'http://127.0.0.1:8766'];

// KSPayWebHost (KSNET's PHP/JSP helper) talks to this endpoint; the reply is EUC-KR text whose fields are
// separated by '`', starting with one header field, then the values in the order asked for in sndRpyParams.
const KS_HOSTS = ['https://kspay.ksnet.to', 'http://kspay.ksnet.to'];
const KS_PATH = '/store/KSPayWebV1.4/web_host/recv_post.jsp';
const KS_FIELDS = ['authyn', 'trno', 'trddt', 'trdtm', 'amt', 'authno', 'msg1', 'msg2', 'ordno', 'isscd', 'aqucd', 'result'];

async function ksnetQuery(rcid: string, action: '1' | '3'): Promise<Record<string, string> | null> {
  const body = new URLSearchParams({ sndCommConId: rcid, sndActionType: action, sndRpyParams: KS_FIELDS.join('`') }).toString();
  for (const host of KS_HOSTS) {
    try {
      const r = await fetch(host + KS_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept-Language': 'ko' },
        body,
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) continue;
      const text = new TextDecoder('euc-kr').decode(await r.arrayBuffer());
      if (action === '3') return {};
      if (!text.includes('`')) continue;
      const parts = text.split('`');
      if (parts.length <= KS_FIELDS.length) continue;
      const out: Record<string, string> = {};
      KS_FIELDS.forEach((k, i) => { out[k] = (parts[i + 1] || '').trim(); });
      return out;
    } catch (_) { /* try the next host */ }
  }
  return null;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const ord = (url.searchParams.get('ord') || '').toUpperCase().slice(0, 40);
  const ret = url.searchParams.get('ret') || '';
  const base = ALLOW.find((a) => ret === a || ret.startsWith(a + '/')) ? ret.replace(/\/+$/, '') : ALLOW[0] + '/mall';
  const f: Record<string, string> = {};
  try {
    if (req.method === 'POST') {
      const ct = req.headers.get('content-type') || '';
      if (ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data')) { const fd = await req.formData(); fd.forEach((v, k) => { f[k] = String(v); }); }
      else { const t = await req.text(); new URLSearchParams(t).forEach((v, k) => { f[k] = v; }); }
    }
  } catch (_) { /* ignore */ }
  const rcid = (f.reCommConId || '').slice(0, 64), rctype = (f.reCommType || '').slice(0, 16), rhash = (f.reHash || '').slice(0, 128);

  // 'ok' = verified and paid · 'verify' = could not get a definite answer from KSNET (order stays pending)
  // 'fail' = not approved / does not match this order
  let state = 'fail';
  if (ord && rcid && /^[\w-]+$/.test(rcid)) {
    const [{ data: m }, { data: o }] = await Promise.all([
      db.from('bistra_settings').select('value').eq('key', 'mall').single(),
      db.from('bistra_orders').select('order_no,total,status,pay_status,pay_method').eq('order_no', ord).eq('pay_method', 'ksnet').maybeSingle(),
    ]);
    const mode = (m && m.value && m.value.ksnet_mode) || 'test';
    if (!o) state = 'fail';
    else if (o.status !== 'pending') state = o.pay_status === 'paid' ? 'ok' : 'fail';
    else {
      const ks = await ksnetQuery(rcid, '1');
      const base_detail = { provider: 'ksnet', method: '신용카드 (KSNET)', test: mode === 'test', rcid, rctype, rhash, at: new Date().toISOString() };
      if (!ks) {
        await db.rpc('bistra_ksnet_result', { p_order: ord, p_detail: { ...base_detail, error: 'ksnet unreachable' }, p_paid: false });
        state = 'verify';
      } else {
        const amtOk = /^\d+$/.test(ks.amt) && Number(ks.amt) === Number(o.total);
        const ordOk = ks.ordno.toUpperCase() === ord;
        const approved = ks.authyn === 'O';
        const paid = approved && amtOk && ordOk;
        const detail = { ...base_detail, trno: ks.trno, authno: ks.authno, amt: ks.amt, ordno: ks.ordno, trddt: ks.trddt, trdtm: ks.trdtm, msg1: ks.msg1, msg2: ks.msg2, result: ks.result, isscd: ks.isscd, aqucd: ks.aqucd,
          ...(paid ? {} : { error: !approved ? 'not approved' : !ordOk ? 'order mismatch' : 'amount mismatch' }) };
        const { data } = await db.rpc('bistra_ksnet_result', { p_order: ord, p_detail: detail, p_paid: paid });
        if (paid && data === 'paid') { state = 'ok'; await ksnetQuery(rcid, '3'); } // tell KSNET we recorded it
        else state = data === 'paid' ? 'ok' : 'fail';
      }
    }
  }
  const q = new URLSearchParams({ ord, s: state });
  return new Response(null, { status: 303, headers: { Location: base + '/ksnet-return.html?' + q.toString() } });
});
