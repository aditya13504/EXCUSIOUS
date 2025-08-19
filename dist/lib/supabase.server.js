"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.supabaseServer = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'test_service_role_key';
exports.supabaseServer = (0, supabase_js_1.createClient)(url, serviceRoleKey, {
    auth: { persistSession: false }
});
