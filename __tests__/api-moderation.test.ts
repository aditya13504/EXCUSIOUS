// jest test for moderation API
import { createMocks } from 'node-mocks-http';
import handler from '../pages/api/moderate-text';
import * as auth from '../lib/auth';
import * as mod from '../lib/moderation';

jest.mock('../lib/auth');
jest.mock('../lib/moderation');

describe('/api/moderate-text', () => {
  beforeAll(() => {
    (auth.getUserFromReq as any).mockResolvedValue({ id: 'user-1' });
    (mod.moderateText as any).mockResolvedValue({ allowed: true });
  });

  it('returns allowed true', async () => {
    const { req, res } = createMocks({ method: 'POST', body: { text: 'hello' } });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(200);
    const j = JSON.parse(res._getData());
    expect(j.allowed).toBe(true);
  });
});
