/**
 * ASTRA Content — Verified Profile, Contacts, Career Chapters & Competency Matrix (RU / UZ / EN)
 * Single source of truth for factual bio data. Only confirmed public facts appear here.
 */
(function (root) {
  "use strict";

  root.ASTRA_PROFILE = {
    contacts: {
      telegramUrl: "https://t.me/tibatman",
      telegramDisplay: "@tibatman",
      email: "tursunovsarvar23@gmail.com",
      phoneHref: "+998330067006",
      phoneDisplay: "+998 33 006 70 06",
      thecrmUrl: "https://thecrm.uz/",
      siteUrl: "https://tursunovsarvar.github.io/",
      resumeByLang: {
        ru: "assets/sarvar-tursunov-resume-ru.pdf",
        uz: "assets/sarvar-tursunov-resume-uz.pdf",
        en: "assets/sarvar-tursunov-resume-en.pdf",
      },
    },

    portrait: {
      webp480: "assets/sarvar-portrait-480.webp",
      webp600: "assets/sarvar-portrait-600.webp",
      fallback: "assets/sarvar-photo.jpg",
    },

    triptych: {
      image: "assets/triptych-journey.jpg",
      eyebrow: {
        ru: "ТРИ СРЕДЫ ОПЫТА · АТМОСФЕРНЫЙ КОНТЕКСТ",
        uz: "TAJRIBANING UCH MUHITI · ATMOSFERA KONTEKSTI",
        en: "THREE OPERATING ENVIRONMENTS · EDITORIAL CONTEXT",
      },
      panels: [
        {
          code: "01",
          title: { ru: "Концертные площадки", uz: "Konsert maydonlari", en: "Live Concert Venues" },
          sub: { ru: "Съёмка и монтаж · 2021–2024", uz: "Suratga olish va montaj · 2021–2024", en: "Filming & editing · 2021–2024" },
        },
        {
          code: "02",
          title: { ru: "Amirsoy Resort · Teriyaki", uz: "Amirsoy Resort · Teriyaki", en: "Amirsoy Resort · Teriyaki" },
          sub: { ru: "Сервис и управление сменой · 2022–2025", uz: "Servis va smena boshqaruvi · 2022–2025", en: "Hospitality & shift ops · 2022–2025" },
        },
        {
          code: "03",
          title: { ru: "Ташкент · TheCRM", uz: "Toshkent · TheCRM", en: "Tashkent · TheCRM" },
          sub: { ru: "B2B-продажи EdTech · с мая 2026", uz: "EdTech B2B savdo · 2026-yil maydan", en: "EdTech B2B sales · since May 2026" },
        },
      ],
      note: {
        ru: "Атмосферные визуальные сцены реальных сред работы; не являются рекламными фото отдельных клиентов.",
        uz: "Ish muhitlarining atmosferik vizual sahnalari; alohida mijozlarning reklama suratlari emas.",
        en: "Editorial environmental visuals representing work settings, not client promotional photography.",
      },
    },

    chapters: [
      {
        id: "early",
        image: "assets/place-concert.jpg",
        location: { ru: "Концертные туры · Медиа", uz: "Gastrol konsertlari · Media", en: "Concert Tours · Media" },
        period: { ru: "2018 — 2024", uz: "2018 — 2024", en: "2018 — 2024" },
        title: {
          ru: "Ранняя самостоятельность и медиа",
          uz: "Erta mustaqillik va media",
          en: "Early independence & media",
        },
        text: {
          ru: "Начал работать рано: доставка (2018), мобильная съёмка живых концертных выступлений во время туров (2021–2022) и самостоятельный видеомонтаж (2023–2024). Сам накопил на рабочий ноутбук и выстроил привычку доводить задачу до результата.",
          uz: "Mehnatni erta boshlaganman: yetkazib berish (2018), gastrol safarlarida jonli konsertlarni mobil suratga olish (2021–2022) va mustaqil videomontaj (2023–2024). Ishchi noutbukka o‘zim pul yig‘dim va vazifani natijagacha yetkazish odatini shakllantirdim.",
          en: "Started working early: delivery (2018), mobile filming of live concert tours (2021–2022), and self-taught video editing (2023–2024). Saved up independently for a laptop and built an ownership habit early.",
        },
      },
      {
        id: "service",
        image: "assets/place-amirsoy.jpg",
        location: { ru: "Amirsoy Resort · Teriyaki Bistro", uz: "Amirsoy Resort · Teriyaki Bistro", en: "Amirsoy Resort · Teriyaki Bistro" },
        period: { ru: "2022 — сентябрь 2025", uz: "2022 — 2025-yil sentabr", en: "2022 — September 2025" },
        title: {
          ru: "Сервис и управление сменой",
          uz: "Servis va smena boshqaruvi",
          en: "Hospitality & shift operations",
        },
        text: {
          ru: "Официант (2022–2023), год баристой в Teriyaki на курорте Amirsoy Resort, затем повышение до кассира и помощника менеджера в Teriyaki Bistro до сентября 2025. Кассовая дисциплина, пиковые смены, координация команды и спокойная работа со сложными гостями.",
          uz: "Ofitsiant (2022–2023), Amirsoy Resort’dagi Teriyaki’da bir yil barista, so‘ng 2025-yil sentabrgacha Teriyaki Bistro’da kassir va menejer yordamchisi lavozimiga ko‘tarilish. Kassa intizomi, tig‘iz smenalar va mehmonlar bilan xotirjam ishlash tajribasi.",
          en: "Restaurant waiter (2022–2023), one year as barista at Teriyaki in Amirsoy Resort, then promoted to cashier and assistant manager at Teriyaki Bistro until September 2025. Cash discipline, peak-hour coordination, and calm guest problem-solving.",
        },
      },
      {
        id: "edtech-sales",
        image: "assets/place-edtech.jpg",
        location: { ru: "Учебный центр · Ташкент", uz: "O‘quv markazi · Toshkent", en: "Learning Center · Tashkent" },
        period: { ru: "Осень 2025 — весна 2026", uz: "2025-yil kuz — 2026-yil bahor", en: "Autumn 2025 — Spring 2026" },
        title: {
          ru: "Продажи в учебном центре",
          uz: "O‘quv markazida savdo",
          en: "Educational center sales",
        },
        text: {
          ru: "Полгода работал менеджером по продажам в учебном центре: входящие обращения, перезвоны, консультации учеников и родителей, доведение до записи на курс. Этот опыт позволяет сегодня говорить с администраторами и директорами на одном языке.",
          uz: "Yarim yil o‘quv markazida savdo menejeri bo‘lib ishladim: kiruvchi murojaatlar, qayta qo‘ng‘iroqlar, o‘quvchilar va ota-onalarga maslahat, kursga yozilishgacha olib borish. Bugun rahbarlar va administratorlar bilan bir tilda gaplashishimning asosi shu tajriba.",
          en: "Spent six months as a sales manager inside an educational center: inbound leads, follow-up calls, parent/student consultations, and enrollment. That firsthand experience lets me speak the exact operational language of school directors and admins.",
        },
      },
      {
        id: "thecrm",
        image: "assets/place-tashkent-crm.jpg",
        location: { ru: "Ташкент · TheCRM (thecrm.uz)", uz: "Toshkent · TheCRM (thecrm.uz)", en: "Tashkent · TheCRM (thecrm.uz)" },
        period: { ru: "С мая 2026", uz: "2026-yil maydan", en: "Since May 2026" },
        title: {
          ru: "B2B-продажи в TheCRM",
          uz: "TheCRM’da B2B savdo",
          en: "B2B Sales at TheCRM",
        },
        text: {
          ru: "Отвечаю за продажи CRM-платформы TheCRM (thecrm.uz) для учебных центров Узбекистана: диагностика текущей воронки, демонстрации на тестовых данных, проработка требований и сопровождение переговоров. В числе учебных центров, с которыми взаимодействовал: Nekov School, My School, Grant Edu, Qorakol Ziyo.",
          uz: "O‘zbekiston o‘quv markazlari uchun TheCRM (thecrm.uz) platformasi savdosiga mas’ulman: joriy voronka diagnostikasi, test ma’lumotlarida taqdimot, talablarni aniqlash va muzokaralar. Hamkorlik va muzokara olib borgan markazlar qatorida: Nekov School, My School, Grant Edu, Qorakol Ziyo.",
          en: "Responsible for B2B sales of TheCRM (thecrm.uz) to educational centers across Uzbekistan: workflow discovery, sample-data demos, requirements scoping, and executive negotiations. Educational centers engaged include Nekov School, My School, Grant Edu, and Qorakol Ziyo.",
        },
      },
      {
        id: "education-ai",
        image: "assets/place-ttpu-ai.jpg",
        location: { ru: "ТТПУ · Artificial Intelligence", uz: "TTPU · Artificial Intelligence", en: "TTPU · Artificial Intelligence" },
        period: { ru: "Образование · ТТПУ", uz: "Ta’lim · TTPU", en: "Education · TTPU" },
        title: {
          ru: "ТТПУ (направление AI) и школа (2024)",
          uz: "TTPU (AI yo‘nalishi) va maktab (2024)",
          en: "TTPU (Artificial Intelligence) & High School (2024)",
        },
        text: {
          ru: "Учусь в Туринском политехническом университете в Ташкенте (ТТПУ) по направлению AI; окончил школу в Ташкенте в июне 2024 года. Совмещаю учёбу с B2B-продажами в TheCRM, изучая продуктовые процессы, CRM-автоматизацию и прикладной AI.",
          uz: "Toshkentdagi Turin politexnika universitetida (TTPU) AI yo‘nalishida tahsil olmoqdaman; 2024-yil iyunda Toshkentda maktabni tamomlaganman. O‘qishni TheCRM’dagi B2B savdo amaliyoti bilan birga olib borib, CRM avtomatlashtirish va amaliy AI yo‘nalishini rivojlantirmoqdaman.",
          en: "Studying Artificial Intelligence at Turin Polytechnic University in Tashkent (TTPU); graduated high school in Tashkent in June 2024. Combining university studies with B2B sales at TheCRM, focusing on product operations, CRM automation, and applied AI.",
        },
      },
    ],

    competencies: [
      {
        title: { ru: "B2B-проспектинг и квалификация", uz: "B2B prospekting va kvalifikatsiya", en: "B2B Prospecting & Qualification" },
        desc: {
          ru: "Исследование учебного центра до звонка, первичный контакт, выявление приоритетов руководителя и фиксация конкретного следующего шага.",
          uz: "Qo‘ng‘iroqdan oldin markazni o‘rganish, ilk aloqa, rahbar ustuvorliklarini aniqlash va keyingi aniq qadamni belgilash.",
          en: "Pre-call center research, outreach, identifying executive priorities, and securing a clear next commitment.",
        },
        artifact: { ru: "Артефакт: бриф первичного разбора", uz: "Artefakt: dastlabki tahlil brifi", en: "Artifact: discovery intake brief" },
      },
      {
        title: { ru: "Discovery и карта процессов", uz: "Discovery va jarayon xaritasi", en: "Discovery & Process Mapping" },
        desc: {
          ru: "Задаю вопросы до демонстрации: как приходит заявка, где фиксируется повторный звонок, как сверяются расписание, отметки и оплаты.",
          uz: "Taqdimotdan oldin savol beraman: ariza qayerdan keladi, qayta qo‘ng‘iroq qayerga yoziladi, jadval va to‘lovlar qanday tekshiriladi.",
          en: "Ask operational questions before demoing: lead sources, callback ownership, schedule matching, attendance, and payment tracking.",
        },
        artifact: { ru: "Артефакт: карта разрывов процесса", uz: "Artefakt: jarayon bo‘shliqlari xaritasi", en: "Artifact: workflow gap map" },
      },
      {
        title: { ru: "Предметная демонстрация продукта", uz: "Amaliy mahsulot taqdimoti", en: "Scenario-Based Product Demo" },
        desc: {
          ru: "Показываю TheCRM на чистых учебных данных именно по тем сценариям, которые болят у центра, честно обозначая границы функционала.",
          uz: "TheCRM’ni toza o‘quv ma’lumotlarida aynan markaz muammolari bo‘yicha ko‘rsataman va tizim chegaralarini ochiq aytaman.",
          en: "Demo TheCRM on clean sample data tailored to the center’s real bottlenecks, stating product boundaries transparently.",
        },
        artifact: { ru: "Артефакт: сценарий демо под филиал", uz: "Artefakt: filial uchun demo ssenariy", en: "Artifact: tailored demo script" },
      },
      {
        title: { ru: "Онбординг и сверка данных", uz: "Onbording va ma’lumotlarni solishtirish", en: "Onboarding & Data Reconciliation" },
        desc: {
          ru: "Помогаю собрать требования команды, сверить списки групп, тарифов и ответственных перед переходом; передаю технические задачи команде разработки.",
          uz: "O‘tishdan oldin jamoa talablarini jamlash, guruhlar, tariflar va mas’ullarni solishtirish; texnik vazifalarni dasturchilarga uzatish.",
          en: "Align team requirements, verify groups, tariffs, and ownership prior to rollout; escalate technical requests to engineering.",
        },
        artifact: { ru: "Артефакт: чек-лист сверки перед стартом", uz: "Artefakt: start oldi tekshiruv ro‘yxati", en: "Artifact: pre-launch reconciliation checklist" },
      },
      {
        title: { ru: "Сервисная и операционная дисциплина", uz: "Servis va operatsion intizom", en: "Service & Shift Discipline" },
        desc: {
          ru: "Практика на курорте Amirsoy и в роли помощника менеджера Teriyaki Bistro дала привычку к порядку в кассе, темпу и стрессоустойчивости.",
          uz: "Amirsoy kurorti va Teriyaki Bistro menejer yordamchisi tajribasi kassa tartibi, yuqori sur’at va stressga chidamlilikni berdi.",
          en: "Frontline experience at Amirsoy Resort and assistant manager duties at Teriyaki Bistro forged cash accuracy, pace, and composure.",
        },
        artifact: { ru: "Артефакт: стабильная работа в пиковой нагрузке", uz: "Artefakt: tig‘iz yuklamada barqaror natija", en: "Artifact: peak-load operational reliability" },
      },
      {
        title: { ru: "CRM / AI-грамотность и коммуникация", uz: "CRM / AI savodxonlik va muloqot", en: "CRM / AI Literacy & Communication" },
        desc: {
          ru: "Понимаю прикладные сценарии AI-инструментов в продажах (аналитика звонков, автоответы) и говорю на узбекском и русском для переговоров; усиливаю английский.",
          uz: "Savdodagi amaliy AI ssenariylarini (qo‘ng‘iroq tahlili, avtojavob) tushunaman; o‘zbek va rus tillarida muzokara olib boraman, ingliz tilini kuchaytirmoqdaman.",
          en: "Understand applied AI workflows in sales (call analytics, 24/7 response). Negotiate in Uzbek and Russian; actively advancing English.",
        },
        artifact: { ru: "Артефакт: 3 языка + прикладная аналитика", uz: "Artefakt: 3 til + amaliy analitika", en: "Artifact: trilingual B2B communication" },
      },
    ],

    languages: [
      {
        name: { ru: "Узбекский", uz: "O‘zbek tili", en: "Uzbek" },
        level: { ru: "Родной · переговоры", uz: "Ona tili · muzokaralar", en: "Native · negotiations" },
      },
      {
        name: { ru: "Русский", uz: "Rus tili", en: "Russian" },
        level: { ru: "Свободный · переговоры", uz: "Erkin · muzokaralar", en: "Fluent · negotiations" },
      },
      {
        name: { ru: "Английский", uz: "Ingliz tili", en: "English" },
        level: { ru: "Обучение и развитие (подготовка к IELTS)", uz: "O‘rganish va rivojlantirish (IELTS tayyorgarligi)", en: "Active progression (IELTS preparation)" },
      },
    ],

    creativeLab: {
      image: "assets/place-concert.jpg",
      title: { ru: "Creative Lab (ранний опыт)", uz: "Creative Lab (avvalgi tajriba)", en: "Creative Lab (earlier background)" },
      text: {
        ru: "В 2021–2024 снимал живые концертные выступления во время гастролей и выполнял частные заказы по видеомонтажу. Сегодня этот опыт помогает делать презентации структурными и наглядными, не отвлекая от основной B2B-специализации.",
        uz: "2021–2024 yillarda gastrol konsertlarini suratga olganman va xususiy videomontaj buyurtmalarini bajarganman. Bugun bu tajriba B2B taqdimotlarni aniq va tushunarli qilishga yordam beradi.",
        en: "From 2021 to 2024 I filmed live concert tours and delivered freelance video editing projects. Today that visual discipline strengthens product demos without distracting from my core B2B sales work.",
      },
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
