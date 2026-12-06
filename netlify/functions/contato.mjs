// Envio do formulário via Resend. A chave fica só nas variáveis de ambiente do servidor.
const SERVICOS = ['Criação de Sites', 'Design Gráfico', 'Identidade Visual', 'Outro'];
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const fail = (status, error) => reply(status, { ok: false, error });

export default async (req) => {
  if (req.method !== 'POST') return fail(405, 'Método não permitido.');
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return fail(403, 'Origem não permitida.');
  let d;
  try { const raw = await req.text(); if (raw.length > 20000) return fail(413, 'Mensagem muito longa.'); d = JSON.parse(raw); }
  catch { return fail(400, 'Dados inválidos.'); }
  if (!d || typeof d !== 'object') return fail(400, 'Dados inválidos.');
  const t = (k) => (typeof d[k] === 'string' ? d[k].trim() : '');
  const nome = t('nome'), empresa = t('empresa'), email = t('email'), servico = t('servico'), descricao = t('descricao');
  if (t('website')) return fail(400, 'Envio bloqueado.');
  if (!nome || nome.length > 100 || empresa.length > 120 || email.length > 160 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email) || !SERVICOS.includes(servico) || descricao.length < 10 || descricao.length > 4000)
    return fail(422, 'Verifique os campos obrigatórios.');
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, 'O envio pelo formulário ainda não está configurado.');
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Studios Almeida <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || 'kauacidrinho20@gmail.com'],
        reply_to: email,
        subject: 'Solicitação de orçamento — Studios Almeida',
        text: `Nome: ${nome}\nEmpresa: ${empresa || '-'}\nE-mail: ${email}\nServiço: ${servico}\n\nDescrição:\n${descricao}`,
      }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.id) { console.error('Resend', r.status, j?.name, j?.message); return fail(502, 'O serviço de e-mail recusou o envio.'); }
    return reply(200, { ok: true });
  } catch (e) { console.error('Resend', e.name); return fail(502, 'O serviço de e-mail não respondeu.'); }
};

export const config = { path: '/api/contato', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
