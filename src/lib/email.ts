const RESEND_API_URL = "https://api.resend.com/emails";

export async function sendOtpEmail({
  to,
  code,
  purpose,
}: {
  to: string;
  code: string;
  purpose: "signup" | "reset";
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const domain = process.env.RESEND_EMAIL_DOMAIN || "trustpointfx.com";
  const from = process.env.EMAIL_FROM || `TrustPoint <no-reply@${domain}>`;
  const title = purpose === "signup" ? "Verify your TrustPoint account" : "Reset your TrustPoint password";
  const intro = purpose === "signup"
    ? "Use this verification code to finish creating your TrustPoint account."
    : "Use this verification code to reset your TrustPoint password.";

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: title,
      html: `
        <div style="font-family:Arial,sans-serif;background:#f5f7fb;padding:32px;color:#111827">
          <div style="max-width:520px;margin:auto;background:#ffffff;border-radius:16px;padding:32px;border:1px solid #e5e7eb">
            <h1 style="margin:0 0 14px;font-size:24px">TrustPoint</h1>
            <p style="font-size:15px;line-height:1.7;color:#4b5563">${intro}</p>
            <div style="font-size:36px;letter-spacing:10px;font-weight:700;text-align:center;padding:24px;margin:24px 0;background:#eef4ff;border-radius:12px">${code}</div>
            <p style="font-size:13px;line-height:1.6;color:#6b7280">This code expires in 10 minutes. Do not share it with anyone.</p>
          </div>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Resend failed: ${response.status} ${details}`);
  }
}

export function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
