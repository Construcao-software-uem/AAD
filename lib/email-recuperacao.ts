import { escaparHtml, montarBotaoEmail, montarLayoutEmail } from "@/lib/email-layout";

export function montarEmailRecuperacao(link: string, validadeMinutos: number) {
  const introducao =
    "Recebemos uma solicitação para redefinir a senha da sua conta no AAD.";
  const avisoValidade =
    `Este link é válido por ${validadeMinutos} minutos e pode ser utilizado uma única vez.`;
  const avisoSolicitacao =
    "Se você não solicitou a redefinição, pode ignorar este e-mail.";

  const linkSeguro = escaparHtml(link);

  const text = [
    introducao,
    "",
    "Acesse o link para definir uma nova senha:",
    link,
    "",
    avisoValidade,
    avisoSolicitacao,
  ].join("\n");

  const html = montarLayoutEmail({
    tituloPagina: "Recuperação de senha",
    previa: `Redefina sua senha do AAD. Seu link é válido por ${validadeMinutos} minutos.`,
    titulo: "Vamos recuperar seu acesso?",
    corpo: `<p style="margin:0 0 24px;font-size:16px;line-height:26px;color:#475569;">
                  ${introducao} Clique no botão abaixo para escolher uma nova senha.
                </p>
                ${montarBotaoEmail(linkSeguro, "Redefinir minha senha")}
                <p style="margin:24px 0;font-size:14px;line-height:22px;color:#475569;">
                  ${avisoValidade}
                </p>
                <p style="margin:0 0 8px;font-size:13px;line-height:21px;color:#64748b;">Se o botão não funcionar, copie e cole este endereço no navegador:</p>
                <p style="margin:0 0 24px;font-size:12px;line-height:20px;word-break:break-all;overflow-wrap:anywhere;"><a href="${linkSeguro}" style="color:#05479A;text-decoration:underline;">${linkSeguro}</a></p>
                <p style="margin:0;padding-top:24px;border-top:1px solid #e2e8f0;font-size:13px;line-height:21px;color:#64748b;">
                  ${avisoSolicitacao}
                </p>`,
  });

  return { html, text };
}
