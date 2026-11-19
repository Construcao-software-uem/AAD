export type TipoImagem = "jpeg" | "png" | "webp";

const ASSINATURA_JPEG = [0xff, 0xd8, 0xff];
const ASSINATURA_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const ASSINATURA_RIFF = [0x52, 0x49, 0x46, 0x46]; // "RIFF"
const ASSINATURA_WEBP = [0x57, 0x45, 0x42, 0x50]; // "WEBP"
const DESLOCAMENTO_WEBP = 8;

const comecaCom = (
  bytes: Uint8Array,
  assinatura: number[],
  deslocamento = 0
): boolean =>
  assinatura.every((byte, i) => bytes[deslocamento + i] === byte);

export function detectarTipoImagem(bytes: Uint8Array): TipoImagem | null {
  if (comecaCom(bytes, ASSINATURA_JPEG)) return "jpeg";
  if (comecaCom(bytes, ASSINATURA_PNG)) return "png";
  if (
    comecaCom(bytes, ASSINATURA_RIFF) &&
    comecaCom(bytes, ASSINATURA_WEBP, DESLOCAMENTO_WEBP)
  ) {
    return "webp";
  }
  return null;
}