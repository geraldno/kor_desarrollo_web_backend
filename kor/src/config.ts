export const API: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** Las fotos subidas llegan como /uploads/x.jpg (relativas a la API); los enlaces completos se dejan igual. */
export const urlFoto = (src: string): string => (src.startsWith('/') ? `${API}${src}` : src);

/** Clave del sitio de Google reCAPTCHA (VITE_RECAPTCHA_SITE_KEY en .env). Sin ella se usa el CAPTCHA de imagen de texto. */
export const RECAPTCHA_SITE_KEY: string = import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? '';
