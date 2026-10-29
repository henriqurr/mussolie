import 'server-only';

export type EmailMessage = { to: string; subject: string; text: string };

export interface EmailService {
  send(message: EmailMessage): Promise<void>;
}

/** Logs instead of sending. Replace with a provider (e.g. Resend) when ready. */
class ConsoleEmailService implements EmailService {
  async send(message: EmailMessage) {
    console.info(
      `[email:mock] to=${message.to} subject="${message.subject}"\n${message.text}`
    );
  }
}

export const email: EmailService = new ConsoleEmailService();
