// supabase/functions/send-approval-email/index.ts
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

export default async (req: Request) => {
  const { user_email, excuse_title } = await req.json();

  const RESEND_API_KEY = (globalThis as any).Deno?.env?.get("RESEND_API_KEY");
  const RESEND_FROM = (globalThis as any).Deno?.env?.get("RESEND_FROM");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [user_email],
      subject: "Your Predicted Excuse is Approved 🎉",
      text: `Your excuse "${excuse_title}" has been approved. Check it out in your dashboard!`,
    }),
  });

  return new Response(res.statusText, { status: res.status });
};
