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
// __tests__/api-feedback.test.ts
const node_mocks_http_1 = require("node-mocks-http");
const feedback_1 = __importDefault(require("../pages/api/feedback"));
const auth = __importStar(require("../lib/auth"));
const supabase_server_1 = require("../lib/supabase.server");
jest.mock('../lib/auth');
jest.mock('../lib/supabase.server');
describe('/api/feedback', () => {
    beforeAll(() => {
        auth.getUserFromReq.mockResolvedValue({ id: 'user-1' });
        supabase_server_1.supabaseServer.from = jest.fn().mockReturnValue({
            insert: jest.fn().mockResolvedValue({ error: null })
        });
    });
    it('accepts thumbs up', async () => {
        const { req, res } = (0, node_mocks_http_1.createMocks)({
            method: 'POST',
            body: { excuse_id: 'exc-1', score: 1 }
        });
        await (0, feedback_1.default)(req, res);
        expect(res._getStatusCode()).toBe(200);
        const json = JSON.parse(res._getData());
        expect(json.ok).toBe(true);
    });
});
