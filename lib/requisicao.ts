export async function lerFormulario(
  request: Request
): Promise<FormData | null> {
  try {
    return await request.formData();
  } catch {
    return null;
  }
}