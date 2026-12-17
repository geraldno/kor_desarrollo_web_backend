/** Minúsculas y sin tildes, para que "Camiseta" encuentre "camiseta" y "cámiseta". */
export const normalizar = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
