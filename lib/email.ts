import nodemailer from "nodemailer";
import { montarEmailRecuperacao } from "@/lib/email-recuperacao";

export async function enviarEmailRecuperacao(
  destinatario: string,
  token: string,
  validadeMinutos: number
) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, APP_URL } =
    process.env;
  const porta = Number(SMTP_PORT);

  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !SMTP_FROM ||
    !APP_URL ||
    !Number.isInteger(porta) ||
    porta < 1 ||
    porta > 65535
  ) {
    throw new Error("Configuração de envio de e-mail incompleta ou inválida.");
  }

  const link = new URL("/redefinir-senha", APP_URL);
  if (link.protocol !== "http:" && link.protocol !== "https:") {
    throw new Error("APP_URL deve usar HTTP ou HTTPS.");
  }
  link.searchParams.set("token", token);
  const conteudo = montarEmailRecuperacao(link.toString(), validadeMinutos);

  const transporte = nodemailer.createTransport({
    host: SMTP_HOST,
    port: porta,
    secure: porta === 465,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  const resultado = await transporte.sendMail({
    from: SMTP_FROM,
    to: destinatario,
    subject: "AAD - Recuperação de senha",
    html: conteudo.html,
    text: conteudo.text,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  if (resultado.accepted.length === 0) {
    throw new Error("O servidor SMTP não aceitou o destinatário.");
  }
}
