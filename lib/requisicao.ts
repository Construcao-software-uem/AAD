export async function lerCorpoObjeto(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const corpo = await request.json();
    const ehObjeto =
      typeof corpo === "object" && corpo !== null && !Array.isArray(corpo);
    return ehObjeto ? corpo : null;
  } catch {
    return null;
  }
}