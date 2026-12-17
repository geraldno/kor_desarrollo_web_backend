const LADO_MAX = 1600;   // píxeles del lado más largo
const CALIDAD = 0.85;    // calidad JPG

/**
 * Reduce una foto a JPG de hasta 1600 px antes de subirla: las fotos de celular pesan 4-8 MB
 * y así quedan en unos 300 KB. Si el navegador no puede procesarla, se sube el archivo original.
 */
export async function reducirFoto(archivo: File, ladoMax = LADO_MAX): Promise<File> {
  try {
    const imagen = await createImageBitmap(archivo); // respeta la orientación EXIF
    const escala = Math.min(1, ladoMax / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    const ctx = lienzo.getContext('2d');
    if (!ctx) return archivo;
    ctx.fillStyle = '#fff'; // los PNG con transparencia quedan sobre fondo blanco
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    imagen.close();
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', CALIDAD));
    if (!blob) return archivo;
    const nombre = archivo.name.replace(/\.[^.]+$/, '') || 'foto';
    return new File([blob], `${nombre}.jpg`, { type: 'image/jpeg' });
  } catch {
    return archivo;
  }
}
