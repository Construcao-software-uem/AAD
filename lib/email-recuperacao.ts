export function montarEmailRecuperacao(link: string, validadeMinutos: number) {
  const introducao =
    "Recebemos uma solicitação para redefinir a senha da sua conta no AAD.";
  const avisoValidade =
    `Este link é válido por ${validadeMinutos} minutos e pode ser utilizado uma única vez.`;
  const avisoSolicitacao =
    "Se você não solicitou a redefinição, pode ignorar este e-mail.";

  const linkSeguro = link
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&#39;");

  const text = [
    introducao,
    "",
    "Acesse o link para definir uma nova senha:",
    link,
    "",
    avisoValidade,
    avisoSolicitacao,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recuperação de senha — AAD</title>
  </head>
  <body style="margin:0;padding:0;background-color:#eff6ff;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="display:none;max-height:0;overflow:hidden;">Redefina sua senha do AAD. Seu link é válido por ${validadeMinutos} minutos.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eff6ff;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border:1px solid #dbeafe;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;background-color:#05479A;color:#ffffff;">
                <p style="margin:0 0 6px;font-size:28px;font-weight:bold;letter-spacing:1px;">AAD</p>
                <p style="margin:0;font-size:14px;line-height:22px;">Agenda Acadêmica Digital</p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px;font-size:24px;line-height:32px;color:#05479A;">Vamos recuperar seu acesso?</h1>
                <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:#475569;">
                  ${introducao} Clique no botão abaixo para escolher uma nova senha.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td bgcolor="#05479A" style="border-radius:8px;text-align:center;">
                      <a href="${linkSeguro}" style="display:inline-block;padding:16px 24px;border:1px solid #05479A;border-radius:8px;background-color:#05479A;color:#ffffff;font-size:16px;font-weight:bold;line-height:20px;text-decoration:none;">Redefinir minha senha</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0;font-size:14px;line-height:22px;color:#475569;">
                  ${avisoValidade}
                </p>
                <p style="margin:0 0 8px;font-size:13px;line-height:21px;color:#64748b;">Se o botão não funcionar, copie e cole este endereço no navegador:</p>
                <p style="margin:0 0 24px;font-size:12px;line-height:20px;word-break:break-all;overflow-wrap:anywhere;"><a href="${linkSeguro}" style="color:#05479A;text-decoration:underline;">${linkSeguro}</a></p>
                <p style="margin:0;padding-top:24px;border-top:1px solid #e2e8f0;font-size:13px;line-height:21px;color:#64748b;">
                  ${avisoSolicitacao}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
                <p style="margin:0;font-size:12px;line-height:20px;color:#64748b;">AAD · Agenda Acadêmica Digital</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { html, text };
}
