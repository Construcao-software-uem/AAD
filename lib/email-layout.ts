type LayoutEmail = {
  tituloPagina: string;
  previa: string;
  titulo: string;
  corpo: string;
};

export function escaparHtml(texto: string): string {
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&#39;");
}

export function montarBotaoEmail(linkSeguro: string, rotulo: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td bgcolor="#05479A" style="border-radius:8px;text-align:center;">
                      <a href="${linkSeguro}" style="display:inline-block;padding:16px 24px;border:1px solid #05479A;border-radius:8px;background-color:#05479A;color:#ffffff;font-size:16px;font-weight:bold;line-height:20px;text-decoration:none;">${rotulo}</a>
                    </td>
                  </tr>
                </table>`;
}

export function montarLayoutEmail({ tituloPagina, previa, titulo, corpo }: LayoutEmail): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${tituloPagina} — AAD</title>
  </head>
  <body style="margin:0;padding:0;background-color:#eff6ff;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="display:none;max-height:0;overflow:hidden;">${previa}</div>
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
                <h1 style="margin:0 0 16px;font-size:24px;line-height:32px;color:#05479A;">${titulo}</h1>
                ${corpo}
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
}
