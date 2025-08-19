// test for upload-proof uses mocked formidable and supabase
import { createMocks } from 'node-mocks-http';
import handler from '../pages/api/upload-proof';
import * as auth from '../lib/auth';
import * as safety from '../lib/safety';

jest.mock('../lib/auth');
jest.mock('../lib/safety');
jest.mock('formidable', () => {
  return function() {
    return {
      parse: (req: any, cb: any) => {
        // Provide a real file path that exists (use this test file itself)
        cb(null, { type: 'document', meta: '{}' }, { file: { filepath: __filename, name: 'test.txt', type: 'text/plain', size: 10 } });
      }
    };
  };
});

jest.mock('../lib/supabase.server', () => ({
  supabaseServer: {
    storage: { from: () => ({ upload: async () => ({ error: null }) }) },
    from: () => ({ insert: () => ({ select: () => ({ single: async () => ({ data: { id: 'proof-1' }}) }) }) })
  }
}));

describe('/api/upload-proof', () => {
  beforeAll(() => {
    (auth.getUserFromReq as any).mockResolvedValue({ id: 'user-1' });
  (safety.runSafetyChecks as any).mockResolvedValue({ allowed: true });
  });

  it('uploads file', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(200);
    const j = JSON.parse(res._getData());
    expect(j.proof.id).toBeDefined();
  });
});
