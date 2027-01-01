# Как обновлять сайт ASTRA (руководство для владельца)

Все данные сайта разложены по отдельным модулям в папке `src/content/`, поэтому для обновления контактов, биографии, кейсов или заметок не нужно переписывать вёрстку или калькуляторы.

## 1. Контакты, биография, навыки и языки

Откройте файл `src/content/profile.js`:
- `contacts` — ссылки на Telegram, Email, телефон, `thecrm.uz` и пути к PDF-резюме (`ru`, `uz`, `en`).
- `portrait` — пути к основному портрету (`assets/sarvar-portrait-480.webp`, `assets/sarvar-portrait-600.webp`, `assets/sarvar-photo.jpg`).
- `chapters` — 5 глав карьерного пути (тексты на трёх языках `ru`, `uz`, `en`).
- `competencies` — 6 карточек компетенций с проверяемым артефактом.
- `languages` — языки и уровни. Когда будет получен новый результат IELTS или подтверждена формулировка по обучению в университете, обновите соответствующий блок в `chapters` и `languages`.

> **Важно:** в текстах на сайте и в Schema.org публикуйте только подтверждённые факты (роль в TheCRM — B2B-продажи; переговоры и демо не подаются как завершённые внедрения без письменного согласия центра).

## 2. Кейсы и направления работы

Откройте файл `src/content/cases.js`:
- Каждый объект в `ASTRA_CASES` соответствует одной карточке и отдельной странице `/work/<slug>/`.
- Управляющие поля:
  - `status`: `"discussion"` | `"demo"` | `"pilot"` | `"implementation"` | `"support"` | `"completed"` | `"unknown"`.
  - `asOf`: дата актуальности (`YYYY-MM`).
  - `publishCompany`, `publishLogo`, `publishMetric`: держите `false`, пока нет письменного разрешения компании на публикацию логотипа или цифр.
- Чтобы добавить новый кейс, добавьте объект в `ASTRA_CASES`, скопируйте папку `work/pipeline-followup/` под новым именем `<slug>`, обновите `data-case="<slug>"`, `<title>`, `<meta name="description">`, `<link rel="canonical">` и добавьте новый URL в `sitemap.xml`.

## 3. Практические заметки (`/insights/`)

Откройте файл `src/content/insights.js`:
- Каждый элемент массива `ASTRA_INSIGHTS` содержит `slug`, `date`, `readTime`, `labLink`, `title`, `thesis`, `body`, `tableHead`, `tableRows` и блок `tomorrow` на трёх языках (`ru`, `uz`, `en`).
- При добавлении новой статьи скопируйте `insights/five-questions/index.html` в `insights/<slug>/index.html`, замените `data-insight="<slug>"` и мета-теги, затем добавьте маршрут в `sitemap.xml`.

## 4. Интерфейсные тексты (`RU / UZ / EN`)

Откройте файл `src/content/locales.js` — здесь лежат все заголовки, подписи кнопок, формулы пояснений в Director Lab, тексты сцены `ASTRA CORE`, `Operating Atlas` и конструктора контактов.

## 5. Фотографии, OG-карточка и PDF-резюме

- **Портрет**: замените файлы в `assets/` (`sarvar-photo.jpg`, `sarvar-portrait-480.webp`, `sarvar-portrait-600.webp`) с сохранением тех же имён.
- **OG-изображение для превью в Telegram / LinkedIn**: `assets/og-astra.png` (`1200×630`).
- **PDF-резюме**: замените `assets/sarvar-tursunov-resume-ru.pdf`, `assets/sarvar-tursunov-resume-uz.pdf`, `assets/sarvar-tursunov-resume-en.pdf`.

## 6. Проверка перед публикацией

1. Откройте `tests/run_tests.html` в браузере (или запустите `node tests/verify_models.cjs`, если установлен Node.js) — все 41 тест моделей должны пройти (`PASS`).
2. Проверьте главную страницу и `/labs/`, `/work/`, `/about/`, `/contact/` в режимах `RU`, `UZ`, `EN` и на мобильной ширине `390px`.
3. Убедитесь, что при переключении языка введённые числа в Director Lab сохраняются, а чекбокс прикрепления расчёта на странице контактов выключен по умолчанию.
