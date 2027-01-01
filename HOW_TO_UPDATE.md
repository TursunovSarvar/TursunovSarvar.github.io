# Как обновлять сайт без правок вёрстки

Все тексты, контакты, проекты и переводы (`RU`, `UZ`, `EN`) вынесены в один файл — [`data.js`](./data.js). Править `index.html` и `styles.css` при добавлении нового кейса не нужно.

## 1. Как добавить новый проект (например, Brooklyn Academy)

1. Подготовьте оптимизированную фотографию в формате WebP (и запасную JPG) и положите в папку `assets/`.
   - Для кадра 3:2 или 16:9 достаточно ширины `1200–1280 px` и веса до `150 КБ`.
2. Откройте `data.js` и найдите массив `projects.items` в каждом языке (`ru`, `uz`, `en`).
3. Добавьте новый объект в массив `items` по образцу:

```js
{
  id: "brooklyn-academy",
  period: "Осень 2025 — весна 2026",
  role: "Менеджер по продажам",
  name: "Brooklyn Academy",
  subtitle: "Учебный центр, Ташкент",
  task: "Задача в 1–2 предложениях.",
  actions: [
    "Первое конкретное личное действие.",
    "Второе конкретное личное действие.",
  ],
  stage: "Завершённый этап.",
  proof: "Ссылка или подтверждение (необязательно)",
  proofUrl: "https://...",
  note: "Дополнительная сноска (необязательно).",
  media: {
    type: "image",
    src: "assets/brooklyn-academy.webp",
    fallbackSrc: "assets/brooklyn-academy.jpg",
    width: 1280,
    height: 720,
    alt: "Описание снимка для скринридера",
    caption: "Короткая подпись под снимком.",
  },
}
```

Если вместо фото нужен ролик (20–30 секунд с загрузкой по нажатию и субтитрами):

```js
media: {
  type: "video",
  poster: "assets/crm-demo-cover.webp",
  videoSrc: "assets/crm-demo.mp4",
  captionsSrc: "assets/crm-demo-ru.vtt",
  width: 1280,
  height: 720,
  alt: "Кадр из разбора задачи в TheCRM",
  playLabel: "Смотреть 25 сек",
  caption: "Как выглядит задача на повторный звонок в TheCRM.",
}
```

## 2. Как обновить Telegram, учёбу в TTPU и резюме

- **Telegram:** в `data.js` → блок `contacts` замените `telegramUrl` на прямой профиль (`https://t.me/ваш_ник`) и `telegramDisplay` на `@ваш_ник`. Также обновите fallback-ссылки в `index.html` для режима без JavaScript.
- **Учёба в TTPU (Artificial Intelligence):** в `data.js` → `locales.<lang>.about.facts.edu` обновите строку образования в `ru`, `uz` и `en` после сверки.
- **Портрет после новой съёмки (4:5):** сохраните файлы `assets/sarvar-portrait-480.webp`, `assets/sarvar-portrait-600.webp` и запасной `assets/sarvar-photo.jpg`.
- **Резюме PDF:** замените файлы `assets/sarvar-tursunov-resume-ru.pdf`, `assets/sarvar-tursunov-resume-uz.pdf`, `assets/sarvar-tursunov-resume-en.pdf`.

## 3. Старые ссылки, которые продолжают работать

- `#clients` → открывает раздел «Проекты» (`#projects`)
- `#simulator` → открывает «Учебный пример» (`#example`)
- `#experience` и `#skills` → открывают опыт в разделе «Обо мне» (`#about`)
