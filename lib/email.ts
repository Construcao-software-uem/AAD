import nodemailer from "nodemailer";
import { montarEmailNotificacao } from "@/lib/email-notificacao";
import { montarEmailRecuperacao } from "@/lib/email-recuperacao";

type ConteudoEmail = { html: string; text: string };

function lerConfiguracao() {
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

  return { host: SMTP_HOST, porta, usuario: SMTP_USER, senha: SMTP_PASS, remetente: SMTP_FROM, appUrl: APP_URL };
}

function montarLink(caminho: string, appUrl: string): URL {
  const link = new URL(caminho, appUrl);
  if (link.protocol !== "http:" && link.protocol !== "https:") {
    throw new Error("APP_URL deve usar HTTP ou HTTPS.");
  }
  return link;
}

async function enviar(
  configuracao: ReturnType<typeof lerConfiguracao>,
  destinatario: string,
  assunto: string,
  conteudo: ConteudoEmail
) {
  const transporte = nodemailer.createTransport({
    host: configuracao.host,
    port: configuracao.porta,
    secure: configuracao.porta === 465,
    requireTLS: true,
    auth: { user: configuracao.usuario, pass: configuracao.senha },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  const resultado = await transporte.sendMail({
    from: configuracao.remetente,
    to: destinatario,
    subject: assunto,
    html: conteudo.html,
    text: conteudo.text,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  if (resultado.accepted.length === 0) {
    throw new Error("O servidor SMTP não aceitou o destinatário.");
  }
}

export async function enviarEmailRecuperacao(
  destinatario: string,
  token: string,
  validadeMinutos: number
) {
  const configuracao = lerConfiguracao();
  const link = montarLink("/redefinir-senha", configuracao.appUrl);
  link.searchParams.set("token", token);

  await enviar(
    configuracao,
    destinatario,
    "AAD - Recuperação de senha",
    montarEmailRecuperacao(link.toString(), validadeMinutos)
  );
}

export async function enviarEmailNotificacao(
  destinatario: string,
  titulo: string,
  mensagem: string
) {
  const configuracao = lerConfiguracao();
  const link = montarLink("/notificacoes", configuracao.appUrl);

  await enviar(
    configuracao,
    destinatario,
    `AAD - ${titulo}`,
    montarEmailNotificacao(titulo, mensagem, link.toString())
  );
}
