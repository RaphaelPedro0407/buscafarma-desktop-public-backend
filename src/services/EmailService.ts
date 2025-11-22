import nodemailer from "nodemailer";
import { emailConfig } from "../config/Email";
import Logger from "../config/Logger";
import fs from "fs";
import path from "path";

const unsubscribeLink = (email: string) =>
  `https://buscafarma.techgonz.com.br/unsubscribe?email=${encodeURIComponent(email)}`;

export class EmailService {
  private static transporter = nodemailer.createTransport({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.secure,
    auth: {
      user: emailConfig.auth.user,
      pass: emailConfig.auth.pass,
    },
  });

  private static setToHTML(text: string, email: string): string {
    const filePath = path.resolve(__dirname, "../utils/email/email-template.html");
    let htmlTemplate = fs.readFileSync(filePath, "utf8");
    return htmlTemplate
      .replace("{{content}}", text)
      .replace("{{unsubscribeLink}}", unsubscribeLink(email));
  }

  private static async sendEmail(
    to: string | string[],
    subject: string,
    text: string,
    html?: string,
    headers?: {}
  ): Promise<void> {
    try {
      const email = Array.isArray(to) ? to[0] : to;
      const htmlWithTemplate = html ? this.setToHTML(html, email) : undefined;

      const updatedHeaders = {
        "X-Google-Original-From": emailConfig.auth.user,
        "X-Google-Original-Subject": subject,
        "X-Mailer": "BuscaFarmaMailer",
        "List-Unsubscribe": `<${unsubscribeLink(email)}>`,
        ...headers,
      };

      const mailOptions = {
        from: `"Busca Farma" <${emailConfig.auth.user}>`,
        to: Array.isArray(to) ? to.join(",") : to,
        subject,
        text,
        html: htmlWithTemplate,
        headers: updatedHeaders,
      };

      const info = await this.transporter.sendMail(mailOptions);
      Logger.info(`📧 E-mail enviado para ${to}: ${info.messageId}`);
    } catch (error) {
      Logger.error("❌ Erro ao enviar e-mail:", error);
      throw new Error("Falha no envio de e-mail");
    }
  }

    static async sendPasswordResetEmail(to: string, name: string, link: string) {
    const subject = "Redefinição de senha - Readover";
    const text = `Olá ${name}, aqui está o link para redefinir sua senha: ${link}`;
    const html = `<p><strong>${name}</strong>,</p>
          <p>Clique no link abaixo para redefinir sua senha:</p>
          <a href="${link}">${link}</a>
          <p>Se você não solicitou isso, ignore este e-mail.</p>`;

    const headers = {
      "X-Priority": "1",
      "X-MSMail-Priority": "High",
      Importance: "High",
    };

    await this.sendEmail(to, subject, text, html, headers);
  }

  static async sendEmailResetEmail(to: string, name: string, link: string) {
    const subject = "Redefinição de email - Readover";
    const text = `Olá ${name}, aqui está o link para redefinir seu email: ${link}`;
    const html = `<p><strong>${name}</strong>,</p>
          <p>Clique no link abaixo para redefinir seu email:</p>
          <a href="${link}">${link}</a>
          <p>Se você não solicitou isso, ignore este e-mail.</p>`;

    const headers = {
      "X-Priority": "1",
      "X-MSMail-Priority": "High",
      Importance: "High",
    };

    await this.sendEmail(to, subject, text, html, headers);
  }


  static async sendWelcomeEmail(to: string, name: string) {
    const subject = "Bem-vindo à Busca Farma!";
    const text = `Olá ${name}, bem-vindo à Busca Farma! Esperamos te ajudar a encontrar seus medicamentos com mais praticidade.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Bem-vindo à <strong>Busca Farma</strong>! Agora você pode buscar, agendar e receber medicamentos com facilidade.</p>
      <p>Estamos felizes por tê-lo conosco 💙</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendPasswordChangedEmail(to: string, name: string) {
    const subject = "Sua senha foi alterada com sucesso";
    const text = `Olá ${name}, sua senha foi alterada com sucesso. Caso não tenha sido você, entre em contato imediatamente.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Sua senha foi alterada com sucesso.</p>
      <p>Se você não realizou essa alteração, entre em contato conosco imediatamente.</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendAccountDeletedEmail(to: string, name: string) {
    const subject = "Conta excluída - Busca Farma";
    const text = `Olá ${name}, sua conta na Busca Farma foi excluída conforme solicitado.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Sua conta na <strong>Busca Farma</strong> foi excluída com sucesso.</p>
      <p>Sentiremos sua falta 💙</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendProfileUpdatedEmail(to: string, name: string) {
    const subject = "Seus dados foram atualizados";
    const text = `Olá ${name}, seus dados pessoais foram atualizados com sucesso.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Seus dados foram atualizados com sucesso em nosso sistema.</p>
      <p>Se você não realizou essa alteração, entre em contato conosco.</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }


  static async sendSchedulingConfirmedEmail(
    to: string,
    name: string,
    medicationName: string,
    date: string
  ) {
    const subject = "Agendamento confirmado - Busca Farma";
    const text = `Olá ${name}, seu agendamento para o medicamento "${medicationName}" foi confirmado para ${date}.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Seu agendamento para o medicamento <strong>${medicationName}</strong> foi confirmado!</p>
      <p>Data prevista: <strong>${date}</strong>.</p>
      <p>Obrigado por utilizar a Busca Farma 💊</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendRescheduledEmail(
    to: string,
    name: string,
    medicationName: string,
    newDate: string
  ) {
    const subject = "Seu agendamento foi reagendado";
    const text = `Olá ${name}, seu agendamento para o medicamento "${medicationName}" foi reagendado para ${newDate}.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>O agendamento do medicamento <strong>${medicationName}</strong> foi reagendado.</p>
      <p>Nova data: <strong>${newDate}</strong>.</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendSchedulingReminderEmail(
    to: string,
    name: string,
    medicationName: string,
    date: string
  ) {
    const subject = "Lembrete: seu agendamento é amanhã";
    const text = `Olá ${name}, lembrando que seu agendamento para o medicamento "${medicationName}" está marcado para ${date}.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Não se esqueça! Seu agendamento para o medicamento <strong>${medicationName}</strong> é em <strong>${date}</strong>.</p>
      <p>Esperamos por você 👋</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendSchedulingCompletedEmail(to: string, name: string, medicationName: string) {
    const subject = "Retirada concluída - Busca Farma";
    const text = `Olá ${name}, a retirada do medicamento "${medicationName}" foi concluída com sucesso.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>A retirada do medicamento <strong>${medicationName}</strong> foi concluída com sucesso.</p>
      <p>Obrigado por utilizar a Busca Farma!</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendSchedulingCanceledByUserEmail(
    to: string,
    name: string,
    medicationName: string
  ) {
    const subject = "Agendamento cancelado - Busca Farma";
    const text = `Olá ${name}, seu agendamento para o medicamento "${medicationName}" foi cancelado conforme solicitado.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Confirmamos o cancelamento do seu agendamento para <strong>${medicationName}</strong>.</p>
      <p>Você pode reagendar quando quiser!</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendSchedulingCanceledByPharmacyEmail(
    to: string,
    name: string,
    medicationName: string,
    reason?: string
  ) {
    const subject = "Agendamento cancelado pela farmácia";
    const text = `Olá ${name}, o agendamento para o medicamento "${medicationName}" foi cancelado pela farmácia.${
      reason ? " Motivo: " + reason : ""
    }`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>O agendamento do medicamento <strong>${medicationName}</strong> foi cancelado pela farmácia.</p>
      ${reason ? `<p><em>Motivo: ${reason}</em></p>` : ""}
      <p>Pedimos desculpas pelo transtorno. Você pode reagendar novamente.</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendMedicationAvailableEmail(
    to: string,
    name: string,
    medicationName: string
  ) {
    const subject = "Medicamento disponível - Busca Farma";
    const text = `Olá ${name}, o medicamento "${medicationName}" está disponível novamente.`;
    const html = `
      <p><strong>${name}</strong>,</p>
      <p>Boas notícias! O medicamento <strong>${medicationName}</strong> está disponível novamente em estoque 🎉</p>
      <p>Você pode realizar o agendamento agora mesmo.</p>
    `;
    await this.sendEmail(to, subject, text, html);
  }

  static async sendNewSchedulingEmail(
      to: string,
      pharmacyName: string,
      userName: string,
      medicationNames: string[]
  ) {
      const subject = "Novo agendamento - Busca Farma";
      const text = `Olá ${pharmacyName}, você recebeu um novo agendamento de ${userName} para os medicamentos: ${medicationNames.join(', ')}`;
      const html = `
          <p><strong>${pharmacyName}</strong>,</p>
          <p>Você recebeu um novo agendamento de <strong>${userName}</strong>!</p>
          <p>Medicamentos: <strong>${medicationNames.join(', ')}</strong></p>
          <p>Acesse o sistema para aprovar ou recusar.</p>
      `;
      await this.sendEmail(to, subject, text, html);
  }

  static async sendSchedulingExpiredEmail(
      to: string,
      name: string,
      medicationNames: string
  ) {
      const subject = "Agendamento expirado - Busca Farma";
      const text = `Olá ${name}, seu agendamento para ${medicationNames} expirou.`;
      const html = `
          <p><strong>${name}</strong>,</p>
          <p>Seu agendamento para <strong>${medicationNames}</strong> expirou.</p>
          <p>Você pode fazer um novo agendamento se necessário.</p>
      `;
      await this.sendEmail(to, subject, text, html);
  }
}

export const emailService = new EmailService();