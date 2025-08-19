"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// test for upload-proof uses mocked formidable and supabase
const node_mocks_http_1 = require("node-mocks-http");
const upload_proof_1 = __importDefault(require("../pages/api/upload-proof"));
const auth = __importStar(require("../lib/auth"));
const safety = __importStar(require("../lib/safety"));
jest.mock('../lib/auth');
jest.mock('../lib/safety');
jest.mock('formidable', () => {
    return function () {
        return {
            parse: (req, cb) => {
                // Provide a real file path that exists (use this test file itself)
                cb(null, { type: 'document', meta: '{}' }, { file: { filepath: __filename, name: 'test.txt', type: 'text/plain', size: 10 } });
            }
        };
    };
});
jest.mock('../lib/supabase.server', () => ({
    supabaseServer: {
        storage: { from: () => ({ upload: async () => ({ error: null }) }) },
        from: () => ({ insert: () => ({ select: () => ({ single: async () => ({ data: { id: 'proof-1' } }) }) }) })
    }
}));
describe('/api/upload-proof', () => {
    beforeAll(() => {
        auth.getUserFromReq.mockResolvedValue({ id: 'user-1' });
        safety.runSafetyChecks.mockResolvedValue({ allowed: true });
    });
    it('uploads file', async () => {
        const { req, res } = (0, node_mocks_http_1.createMocks)({ method: 'POST' });
        await (0, upload_proof_1.default)(req, res);
        expect(res._getStatusCode()).toBe(200);
        const j = JSON.parse(res._getData());
        expect(j.proof.id).toBeDefined();
    });
});
