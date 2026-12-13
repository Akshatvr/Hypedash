// Vercel serverless function: POST /api/contact
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  let body;
  try {
    body = req.body;
    if (typeof body === 'string') {
      body = req.headers['content-type']?.includes('json') ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
    }
  } catch {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  body = body || {};

  if (body.website) return res.status(200).json({ ok: true }); // honeypot: silently drop bots

  const limits = { name: 100, email: 200, company: 150, phone: 30, service: 40, budget: 40, message: 3000 };
  const data = Object.fromEntries(Object.entries(limits).map(([k, n]) => [k, clean(body[k], n)]));
  if (!data.name || !data.company || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Please fill in name, a valid email, company and message.' });
  }

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error('Contact form is not configured: set RESEND_API_KEY, CONTACT_TO and CONTACT_FROM.');
    return res.status(503).json({ error: 'The form is not set up yet.' });
  }

  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: CONTACT_TO,
        reply_to: data.email,
        subject: `Website enquiry: ${data.company.replace(/[\r\n]+/g, ' ')}`,
        text: Object.entries(data).map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
      }),
    });
    if (!sent.ok) throw new Error(`Resend ${sent.status}: ${await sent.text()}`);
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: 'We could not send your message.' });
  }
  return res.status(200).json({ ok: true });
}
