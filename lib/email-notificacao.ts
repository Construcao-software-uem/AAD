import { escaparHtml, montarBotaoEmail, montarLayoutEmail } from "@/lib/email-layout";

export function montarEmailNotificacao(titulo: string, mensagem: string, link: string) {
  const tituloSeguro = escaparHtml(titulo);
  const mensagemSegura = escaparHtml(mensagem);

  const text = [mensagem, "", "Veja suas notificações no AAD:", link].join("\n");

  const html = montarLayoutEmail({
    tituloPagina: tituloSeguro,
    previa: mensagemSegura,
    titulo: tituloSeguro,
    corpo: `<p style="margin:0 0 24px;font-size:16px;line-height:26px;color:#475569;">
                  ${mensagemSegura}
                </p>
                ${montarBotaoEmail(escaparHtml(link), "Ver minhas notificações")}`,
  });

  return { html, text };
}
