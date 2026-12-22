/** Lado, en píxeles, de la imagen propia ya recortada. Alcanza para el tamaño más grande en que se muestra. */
export const PHOTO_SIDE = 256;

/**
 * Side, in art pixels, of a portrait. An own picture is stored at `PHOTO_SIDE` and reduced to this grid only when
 * it is drawn, so pictures saved by earlier versions keep working and no detail is thrown away.
 */
export const PORTRAIT_SIDE = 32;

/**
 * Convierte un archivo de imagen en la imagen propia del jugador: recorte cuadrado al centro,
 * achicada y comprimida. El resultado se guarda en el dispositivo y nunca se envía (ADR 0003).
 */
export async function fileToPhoto(file: Blob): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('not an image');
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PHOTO_SIDE;
    const ctx = canvas.getContext('2d');
    if (!ctx || !side) throw new Error('cannot draw');
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, PHOTO_SIDE, PHOTO_SIDE);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    bitmap.close();
  }
}
