
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const adminEmail = process.env.SCOLIA_NOTIFICATION_EMAIL;

type Notification = {
  to: string;
  subject: string;
  title: string;
  message: string;
  details?: string[];
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendNotification(notification: Notification) {
  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY manquante.");
    return;
  }

  const detailsHtml = (notification.details ?? [])
    .map((detail) => `<li>${escapeHtml(detail)}</li>`)
    .join("");

  try {
    const { data, error } = await resend.emails.send({
      from:
        process.env.RESEND_FROM_EMAIL ||
        "Scolia <onboarding@resend.dev>",
      to: [notification.to],
      subject: `[Scolia] ${notification.subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #07124F;">
          <h2 style="color: #0352E6;">${escapeHtml(notification.title)}</h2>
          <p>${escapeHtml(notification.message)}</p>
          ${detailsHtml ? `<ul>${detailsHtml}</ul>` : ""}
          <p style="margin-top: 30px;">Connectez-vous à Scolia pour consulter votre demande.</p>
          <p style="color: #64748b;">Notification automatique — Scolia</p>
        </div>
      `,
    });

    if (error) {
      console.error("Erreur Resend :", error);
      return;
    }

    console.log("Notification Scolia envoyée :", data?.id);
  } catch (error) {
    console.error("Échec notification Scolia :", error);
  }
}

export async function sendAdminNotification(
  notification: Omit<Notification, "to">,
) {
  if (!adminEmail) {
    console.error("SCOLIA_NOTIFICATION_EMAIL manquante.");
    return;
  }

  await sendNotification({
    ...notification,
    to: adminEmail,
  });
}

export async function sendUserNotification(
  notification: Notification,
) {
  await sendNotification(notification);
}
