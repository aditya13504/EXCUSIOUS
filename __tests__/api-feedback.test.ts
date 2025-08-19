// __tests__/api-feedback.test.ts
import { createMocks } from 'node-mocks-http';
import handler from '../pages/api/feedback';
import * as auth from '../lib/auth';
import { supabaseServer } from '../lib/supabase.server';

jest.mock('../lib/auth');
jest.mock('../lib/supabase.server');

describe('/api/feedback', () => {
  beforeAll(() => {
    (auth.getUserFromReq as any).mockResolvedValue({ id: 'user-1' });
    (supabaseServer as any).from = jest.fn().mockReturnValue({
      insert: jest.fn().mockResolvedValue({ error: null })
    });
  });

  it('accepts thumbs up', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { excuse_id: 'exc-1', score: 1 }
    });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(200);
    const json = JSON.parse(res._getData());
    expect(json.ok).toBe(true);
  });
});