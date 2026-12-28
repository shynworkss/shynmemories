export interface EmailSendResult {
  sent: boolean;
  reason?: "not_configured" | "provider_error";
  providerId?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

/**
 * Sends transactional email via Resend when configured.
 * Never fakes a sent status when credentials are absent.
 */
export async function sendTransactionalEmail(opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [opts.to],
        subject: opts.subject,
        html: opts.html,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: "provider_error" };
    }

    const data = (await res.json()) as { id?: string };
    return { sent: true, providerId: data.id };
  } catch {
    return { sent: false, reason: "provider_error" };
  }
}
