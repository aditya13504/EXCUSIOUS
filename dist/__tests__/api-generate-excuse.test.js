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
const node_mocks_http_1 = require("node-mocks-http");
const generate_excuse_1 = __importDefault(require("../pages/api/generate-excuse"));
const ai = __importStar(require("../lib/ai.server"));
const auth = __importStar(require("../lib/auth"));
const supabaseServer = __importStar(require("../lib/supabase.server"));
jest.mock('../lib/ai.server');
jest.mock('../lib/auth');
jest.mock('../lib/supabase.server');
describe('/api/generate', () => {
    beforeAll(() => {
        auth.getUserFromReq.mockResolvedValue({ id: 'user-1' });
        supabaseServer.from = jest.fn(() => ({ select: jest.fn().mockReturnThis(), eq: jest.fn().mockReturnThis(), single: jest.fn().mockResolvedValue({ data: { locale: 'en' } }) }));
        ai.callGemini.mockResolvedValue('Test excuse from AI');
    });
    it('returns excuse', async () => {
        const { req, res } = (0, node_mocks_http_1.createMocks)({
            method: 'POST',
            body: { scenario: 'work', tone: 'formal', apologyMode: false }
        });
        await (0, generate_excuse_1.default)(req, res);
        expect(res._getStatusCode()).toBe(200);
        const json = JSON.parse(res._getData());
        expect(json.excuse).toBeDefined();
        expect(json.excuse).toContain('Test excuse');
    });
});
