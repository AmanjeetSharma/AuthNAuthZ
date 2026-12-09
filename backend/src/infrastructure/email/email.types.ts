export interface SendEmailOptions {
    to: string;
    subject: string;
    text: string;
    html?: string;
}

export interface SendEmailResult {
    messageId: string;
    accepted: string[];
    rejected: string[];
}

export interface EmailService {
    send(options: SendEmailOptions): Promise<SendEmailResult>;
}

export type EmailTemplate = Omit<SendEmailOptions, "to">;