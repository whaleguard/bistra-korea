// BISTRA KOREA · bistra-ksnet — receives the KSPayWeb V1.4 result (sndReply target) and sends the
// payment popup back to the mall on our own domain. Deploy with "Verify JWT" OFF.
// TEST mode (mall setting ksnet_mode = 'test'): the order is marked paid as a demo payment (pay_detail.test = true).
// LIVE mode: the KSNET result must be verified server-to-server (KSPayWebHost) before marking paid — not enabled here,
// orders stay pending and admins confirm them after checking the KSNET merchant console.
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const ALLOW = ['https://bistrakorea.com', 'https://www.bistrakorea.com', 'https://bistrakorea.co.kr', 'https://www.bistrakorea.co.kr', 'https://whaleguard.github.io', 'http://127.0.0.1:8765', 'http://127.0.0.1:8766'];

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const ord = (url.searchParams.get('ord') || '').toUpperCase().slice(0, 40);
  const ret = url.searchParams.get('ret') || '';
  const base = ALLOW.find((a) => ret === a || ret.startsWith(a + '/')) ? ret.replace(/\/+$/, '') : ALLOW[0] + '/mall';
  let f: Record<string, string> = {};
  try {
    if (req.method === 'POST') {
      const ct = req.headers.get('content-type') || '';
      if (ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data')) { const fd = await req.formData(); fd.forEach((v, k) => { f[k] = String(v); }); }
      else { const t = await req.text(); new URLSearchParams(t).forEach((v, k) => { f[k] = v; }); }
    }
  } catch (_) { /* ignore */ }
  const rcid = (f.reCommConId || '').slice(0, 64), rctype = (f.reCommType || '').slice(0, 16), rhash = (f.reHash || '').slice(0, 128);
  let state = 'fail';
  if (ord && rcid) {
    const { data: m } = await db.from('bistra_settings').select('value').eq('key', 'mall').single();
    const mode = (m && m.value && m.value.ksnet_mode) || 'test';
    const detail = { provider: 'ksnet', method: '신용카드 (KSNET)', test: mode === 'test', rcid, rctype, rhash, at: new Date().toISOString() };
    const { data } = await db.rpc('bistra_ksnet_result', { p_order: ord, p_detail: detail, p_paid: mode === 'test' });
    state = data === 'paid' ? 'ok' : data === 'failed' ? 'verify' : String(data || 'fail');
  }
  const q = new URLSearchParams({ ord, s: state });
  return new Response(null, { status: 303, headers: { Location: base + '/ksnet-return.html?' + q.toString() } });
});
