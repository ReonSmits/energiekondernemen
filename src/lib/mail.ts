import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { isDemo, isDemoUser } from "./demo";
import { site } from "./site";

// SMTP via SMTP_URL, bijv. smtp://user:pass@smtp.provider.nl:587
// Zonder SMTP_URL wordt de mail in de serverlog getoond (handig in ontwikkeling).
let transporter: Transporter | null = null;

function getTransporter() {
  if (!process.env.SMTP_URL) return null;
  transporter ??= nodemailer.createTransport(process.env.SMTP_URL);
  return transporter;
}

type Mail = {
  to: string;
  subject: string;
  heading: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  /** De gebruiker namens wie de mail gaat. Een demo-account verstuurt nooit mail. */
  namens?: { email: string };
  /** Antwoorden gaan naar dit adres, bijvoorbeeld de bezoeker die het contactformulier invulde. */
  replyTo?: string;
  /** Weergavenaam van de afzender. Het adres blijft dat van de site, zodat SPF en DMARC kloppen. */
  fromName?: string;
};

export async function sendMail(mail: Mail) {
  const baseFrom = process.env.MAIL_FROM ?? `${site.name} <noreply@${site.domain}>`;
  const fromAddress = baseFrom.match(/<([^>]+)>/)?.[1] ?? baseFrom.trim();
  const from = mail.fromName ? `"${mail.fromName.replace(/["\\\r\n]/g, "")}" <${fromAddress}>` : baseFrom;
  const text = [mail.heading, "", ...mail.paragraphs, mail.button ? `\n${mail.button.label}: ${mail.button.url}` : ""].join("\n");
  // Demo-accounts versturen nooit mail: bezoekers kunnen elk adres invullen.
  if (isDemo() || isDemoUser({ email: mail.to }) || isDemoUser(mail.namens)) {
    console.info(`[mail] (demo, niet verstuurd) ${mail.subject}`);
    return;
  }
  const t = getTransporter();
  if (!t) {
    console.info(`[mail] (geen SMTP_URL ingesteld) aan ${mail.to}${mail.replyTo ? ` (antwoord aan ${mail.replyTo})` : ""}: ${mail.subject}\n${text}`);
    return;
  }
  await t.sendMail({ from, to: mail.to, replyTo: mail.replyTo, subject: mail.subject, text, html: renderHtml(mail) });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function renderHtml(mail: Mail) {
  const button = mail.button
    ? `<p style="margin:28px 0"><a href="${esc(mail.button.url)}" style="background:#ee7203;color:#fff;text-decoration:none;padding:14px 22px;border-radius:999px;font-weight:600;display:inline-block">${esc(mail.button.label)}</a></p>`
    : "";
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#fbf8f4;font-family:Arial,Helvetica,sans-serif;color:#241914">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;padding:32px" cellpadding="0" cellspacing="0"><tr><td>
<p style="margin:0 0 24px;font-weight:700;color:#f5a400">Energiek <span style="color:#bd3418;font-weight:400">ondernemen</span></p>
<h1 style="font-size:22px;margin:0 0 16px">${esc(mail.heading)}</h1>
${mail.paragraphs.map((p) => `<p style="line-height:1.6;margin:0 0 12px">${esc(p)}</p>`).join("")}
${button}
<p style="font-size:12px;color:#5f4f47;margin-top:32px">${esc(site.name)} · ${esc(site.domain)}</p>
</td></tr></table></td></tr></table></body></html>`;
}
