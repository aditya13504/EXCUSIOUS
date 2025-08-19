import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  const text = (req.query.text as string) || 'This is an emergency call.';
    const voice = (process.env.TWILIO_VOICE_NAME as string) || 'alice';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<Response>\n  <Say voice="${voice}">${text}</Say>\n</Response>`;
  res.setHeader('Content-Type', 'text/xml');
  res.status(200).send(xml);
}
