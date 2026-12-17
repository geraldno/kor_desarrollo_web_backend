import { join } from 'node:path';

/**
 * Carpeta donde se guardan las fotos subidas. En Docker/Kubernetes hay que montar un volumen
 * persistente en esta ruta (ver k8s/uploads-pvc.yaml); si no, las fotos se pierden al redesplegar.
 */
export const UPLOADS_DIR = join(process.cwd(), 'uploads');

/** Prefijo público con el que se sirven las fotos: /uploads/<nombre>.jpg */
export const UPLOADS_PREFIX = '/uploads/';

/** Una foto válida es una imagen subida al servidor (/uploads/xxx.jpg) o, para datos antiguos, un enlace http(s). */
export const FOTO_VALIDA = /^(\/uploads\/[\w.-]+\.(jpe?g|png|webp|avif)|https?:\/\/\S+)$/i;
