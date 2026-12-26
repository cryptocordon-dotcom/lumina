# LUMINA Beauty & Wellness & SPA

Статический сайт без сборки: каталог, запись, SPA-день, подарочный сертификат. Языки RU / EN / BG.

| Файл | Что внутри |
| --- | --- |
| `js/config.js` | Telegram, телефон, ссылки, мессенджеры, слот оплаты |
| `js/data.js` | все услуги и цены, комбо, бонус, шаги SPA-дня, номиналы |
| `js/i18n.js` | тексты интерфейса |
| `video/` | ролики салона; список задаётся в `VIDEOS` в `js/data.js`, пока он пуст, раздел скрыт |
| `css/style.css` | темы: ночь в `:root`, день (шампань) в `:root[data-theme=day]`; картинка дня `assets/hero-day.webp` |
| `worker/telegram-worker.js` | обработчик заявок, который прячет токен бота |

## Публикация

Сайт: https://cryptocordon-dotcom.github.io/lumina/
GitHub Pages берёт файлы из ветки `main`. После каждого push сайт обновляется сам за минуту-две.
При переходе на свой домен поправьте `canonical`, `og:url`, `og:image` в `index.html` и `ORIGINS` в `worker/wrangler.toml`.

## Заявки в Telegram

Нужны Node.js 22.19+ и бесплатный аккаунт Cloudflare. Из папки сайта:

```
node worker/connect.mjs
```

Скрипт спросит токен, найдёт чат, загрузит обработчик, сохранит токен в секретах Cloudflare и впишет `API_URL` в `js/config.js`.
Заявки принимаются только с адресов из `ORIGINS` в `worker/wrangler.toml`. Если адрес сайта другой, поправьте его и запустите скрипт снова.

Пока ничего не заполнено или если отправка не удалась, гость видит готовый текст заявки с кнопками «Скопировать», WhatsApp, Viber, Telegram и SMS.
