import { createMocks } from 'node-mocks-http';
import handler from '../pages/api/generate-excuse';
import * as ai from '../lib/ai.server';
import * as auth from '../lib/auth';
import * as supabaseServer from '../lib/supabase.server';

jest.mock('../lib/ai.server');
jest.mock('../lib/auth');
jest.mock('../lib/supabase.server');

describe('/api/generate', () => {
  beforeAll(() => {
    (auth.getUserFromReq as any).mockResolvedValue({ id: 'user-1' });
    (supabaseServer as any).from = jest.fn(() => ({ select: jest.fn().mockReturnThis(), eq: jest.fn().mockReturnThis(), single: jest.fn().mockResolvedValue({ data: { locale: 'en' } }) }));
    (ai.callGemini as any).mockResolvedValue('Test excuse from AI');
  });

  it('returns excuse', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { scenario: 'work', tone: 'formal', apologyMode: false }
    });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(200);
    const json = JSON.parse(res._getData());
    expect(json.excuse).toBeDefined();
    expect(json.excuse).toContain('Test excuse');
  });
});
