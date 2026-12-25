/* Подключение Telegram-бота к сайту. Запуск: node worker/connect.mjs
   Токен вводится здесь, уходит только в Telegram и в секреты Cloudflare,
   на диск не записывается. */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), CONFIG = join(HERE, '..', 'js', 'config.js');
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
const ask = async q => { process.stdout.write(q); const { value = '' } = await lines.next(); return value.trim(); };
const stop = m => { console.error('\n✗ ' + m); process.exit(1); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wrangler = (args, opt = {}) => spawnSync(`npx --yes wrangler@4 ${args}`, { cwd: HERE, shell: true, stdio: 'inherit', ...opt });

console.log('\nПодключение бота LUMINA\n');
let token;
const tg = async m => { try { return await (await fetch(`https://api.telegram.org/bot${token}/${m}`)).json(); } catch { stop('Нет связи с Telegram. Проверьте интернет.'); } };
/* В Windows токен вводится в отдельном окне, в других системах — здесь */
const askToken = async note => {
  if (process.platform !== 'win32') { if (note) console.log(note); return ask('1. Вставьте токен от @BotFather и нажмите Enter: '); }
  console.log(note || '1. Вставьте токен в открывшемся окне «LUMINA: токен бота».');
  const r = spawnSync('powershell.exe', ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', join(HERE, 'token-window.ps1'), '-Note', note || ' '], { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
  if (r.status) stop('Окно закрыто, токен не введён.');
  return r.stdout.trim();
};
let me, note = '';
do {
  token = (await askToken(note)).match(/\d+:[\w-]{30,}/)?.[0];
  me = token ? await tg('getMe') : null;
  note = token ? 'Telegram не принял токен. Скопируйте его из @BotFather ещё раз.' : 'Это не похоже на токен. Он выглядит так: 123456789:AA…';
} while (!me?.ok);
console.log(`✓ Бот @${me.result.username}\n`);

console.log(`2. Откройте https://t.me/${me.result.username}, нажмите «Старт» и напишите любое слово.
   Для группы: добавьте бота в неё и напишите там /start@${me.result.username}
   Жду сообщение, нажимать ничего не нужно…`);
const chats = new Map();
for (let i = 0; !chats.size; i++) {
  const u = await tg('getUpdates');
  if (!u.ok) stop('Telegram: ' + u.description);
  for (const x of u.result) { const c = (x.message || x.channel_post || x.my_chat_member)?.chat; if (c) chats.set(c.id, c.title || [c.first_name, c.last_name].filter(Boolean).join(' ')); }
  if (chats.size) break;
  if (i === 0 && process.platform === 'win32') spawnSync('explorer.exe', [`https://t.me/${me.result.username}`]);
  if (i > 200) stop('Сообщение боту так и не пришло. Запустите подключение ещё раз.');
  await sleep(3000);
}
const list = [...chats];
list.forEach(([, n], i) => console.log(`   ${i + 1}. ${n}`));
let pick = list.length === 1 ? 1 : 0;
while (!list[pick - 1]) pick = Number(await ask(`   Номер чата для заявок (1–${list.length}): `));
const chat = String(list[pick - 1][0]);
rl.close();

console.log('\n3. Cloudflare. Если откроется браузер, войдите или создайте бесплатный аккаунт и разрешите доступ.\n');
const who = wrangler('whoami', { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
if ((who.status || /not authenticated/i.test(who.stdout + who.stderr)) && wrangler('login --scopes account:read user:read workers:write workers_scripts:write').status) stop('Вход в Cloudflare не выполнен.');
const log = join(tmpdir(), `lumina-${process.pid}.ndjson`);
if (wrangler('deploy', { env: { ...process.env, WRANGLER_OUTPUT_FILE_PATH: log } }).status) stop('Cloudflare не принял обработчик. Текст ошибки выше.');
let url;
if (existsSync(log)) { url = readFileSync(log, 'utf8').match(/https:\/\/[\w.-]+\.workers\.dev/)?.[0]; rmSync(log); }
if (!url) stop('Обработчик загружен, но его адрес не найден. Скопируйте адрес …workers.dev из текста выше и пришлите Claude.');
for (const [k, v] of [['BOT_TOKEN', token], ['CHAT_ID', chat]])
  if (wrangler(`secret put ${k}`, { input: v, stdio: ['pipe', 'inherit', 'inherit'] }).status) stop(`Не удалось сохранить ${k}.`);

const cfg = readFileSync(CONFIG, 'utf8');
if (!/API_URL: '[^']*'/.test(cfg)) stop(`Впишите вручную в js/config.js: API_URL: '${url}'`);
writeFileSync(CONFIG, cfg.replace(/API_URL: '[^']*'/, `API_URL: '${url}'`));

console.log('\n4. Отправляю пробное сообщение…');
const origin = readFileSync(join(HERE, 'wrangler.toml'), 'utf8').match(/ORIGINS = "([^",]+)/)[1];
let ok = false;
for (let i = 0; i < 8 && !ok; i++) {
  if (i) await sleep(5000);
  try { ok = (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify({ text: 'Сайт LUMINA подключён. Сюда будут приходить заявки.' }) })).ok; } catch { /* новый адрес ещё не заработал */ }
}
if (!ok) stop(`Адрес записан в js/config.js (${url}), но пробное сообщение не прошло. Сообщите об этом Claude.`);
console.log('✓ ВСЁ ПОДКЛЮЧЕНО. Проверьте Telegram: там пробное сообщение.\n');
