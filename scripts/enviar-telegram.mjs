// Envía por Telegram la dirección de GitHub (y la del sitio publicado).
// Uso (PowerShell):
//   $env:TELEGRAM_BOT_TOKEN="123:ABC"; $env:TELEGRAM_CHAT_ID="123456789"
//   node scripts/enviar-telegram.mjs https://github.com/usuario/repo https://mi-sitio.vercel.app
const [github, sitio] = process.argv.slice(2);
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;

if (!token || !chat || !github) {
  console.error('Faltan datos: define TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID, y pasa la URL de GitHub como argumento.');
  process.exit(1);
}

const texto = ['Proyecto: Archivo personal (tienda de ropa)', `GitHub: ${github}`, sitio ? `Sitio: ${sitio}` : null]
  .filter(Boolean)
  .join('\n');

const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chat_id: chat, text: texto }),
});
console.log(res.ok ? 'Mensaje enviado a Telegram.' : `Telegram respondió con error: ${await res.text()}`);
process.exit(res.ok ? 0 : 1);
