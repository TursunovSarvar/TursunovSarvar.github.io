/**
 * ASTRA Content — Structured Case Files (Section 14 Schema)
 * Strict factual discipline: negotiations != implementation; no unverified metrics or logos.
 */
(function (root) {
  "use strict";

  root.ASTRA_CASES = [
    {
      id: "pipeline-followup",
      slug: "pipeline-followup",
      category: "sales",
      featured: true,
      artType: "pipeline",
      image: "assets/place-tashkent-crm.jpg",
      status: "discussion", // discussion | demo | pilot | implementation | support | completed | unknown
      asOf: "2027-01",
      publishCompany: false,
      publishLogo: false,
      publishMetric: false,
      tag: {
        ru: "TheCRM · направление работы",
        uz: "TheCRM · ish yo‘nalishi",
        en: "TheCRM · core workflow",
      },
      publicTitle: {
        ru: "Воронка и повторный контакт: от первого звонка до оплаты",
        uz: "Voronka va qayta aloqa: birinchi qo‘ng‘iroqdan to‘lovgacha",
        en: "Pipeline & Follow-Up: From First Call to Payment",
      },
      period: { ru: "С мая 2026", uz: "2026-yil maydan", en: "Since May 2026" },
      role: {
        ru: "B2B-продажи: диагностика, презентация на тестовых данных, разбор требований",
        uz: "B2B savdo: diagnostika, test ma’lumotlarida taqdimot, talablarni aniqlash",
        en: "B2B sales: discovery, sample-data demo, requirements scoping",
      },
      summary: {
        ru: "Разбор пути обращения в учебном центре, выявление точек потери между звонком и пробным занятием и перевод повторных контактов в задачи с ответственным и сроком.",
        uz: "O‘quv markazida murojaat yo‘lini tahlil qilish, qo‘ng‘iroq va sinov darsi orasidagi yo‘qotish nuqtalarini topish hamda qayta aloqani mas’ul va muddatli vazifaga o‘tkazish.",
        en: "Mapping inquiry flow inside an educational center, locating drop-offs between first call and trial class, and converting verbal callbacks into owned, dated tasks.",
      },
      problem: {
        ru: "Руководители учебных центров часто видят общий объём заявок, но не знают, сколько обращений остановилось на фразе «перезвоните завтра». Без фиксированного срока и ответственного повторный контакт зависит от памяти администратора.",
        uz: "O‘quv markazlari rahbarlari ko‘pincha umumiy arizalar sonini ko‘radi, lekin «ertaga qo‘ng‘iroq qiling» bosqichida nechta murojaat to‘xtab qolganini bilmaydi.",
        en: "School directors often know total monthly leads, but cannot see how many stalled after “call me back tomorrow.” Without an owner and due time, follow-up relies purely on memory.",
      },
      actions: {
        ru: [
          "Провожу предварительный разбор текущего процесса с руководителем: источники заявок, распределение звонков, запись на пробное и фиксация оплаты.",
          "Прохожу тот же маршрут в TheCRM на обезличенных учебных данных, показывая очередь задач и контроль просрочек.",
          "Фиксирую открытые вопросы команды центра и передаю технические запросы разработчикам, не обещая функционал без подтверждения.",
        ],
        uz: [
          "Rahbar bilan joriy jarayonni tahlil qilaman: ariza manbalari, qo‘ng‘iroqlar taqsimoti, sinov darsiga yozish va to‘lovni qayd etish.",
          "Xuddi shu yo‘lni shaxssizlantirilgan o‘quv ma’lumotlarida TheCRM ichida ko‘rsatib, vazifalar navbati va kechikishlar nazoratini tushuntiraman.",
          "Markaz jamoasining ochiq savollarini qayd etib, texnik so‘rovlarni dasturchilarga uzataman.",
        ],
        en: [
          "Run a structured discovery walkthrough with the director covering lead sources, call routing, trial booking, and payment logging.",
          "Demonstrate the exact same sequence inside TheCRM using anonymized sample data, highlighting task queues and overdue flags.",
          "Document the center’s open requirements and hand technical requests to engineering without overpromising unconfirmed features.",
        ],
      },
      evidence: [
        {
          label: {
            ru: "Интерактивный разбор учебной заявки №1042 (Pipeline X-Ray)",
            uz: "№1042 o‘quv arizasining interaktiv tahlili (Pipeline X-Ray)",
            en: "Interactive sample lead #1042 walkthrough (Pipeline X-Ray)",
          },
          href: "method/",
          public: true,
          date: "2027-01",
        },
        {
          label: {
            ru: "Сценарный калькулятор потерь воронки (Lab 01)",
            uz: "Voronka yo‘qotishlari ssenariy kalkulyatori (Lab 01)",
            en: "Funnel leak scenario calculator (Lab 01)",
          },
          href: "labs/pipeline/",
          public: true,
          date: "2027-01",
        },
      ],
      outcome: {
        ru: "Учебные центры, с которыми велось рабочее взаимодействие в рамках TheCRM: Nekov School, My School, Grant Edu, Qorakol Ziyo.",
        uz: "TheCRM doirasida ishchi muloqot olib borilgan o‘quv markazlari: Nekov School, My School, Grant Edu, Qorakol Ziyo.",
        en: "Educational centers engaged during B2B work at TheCRM include Nekov School, My School, Grant Edu, and Qorakol Ziyo.",
      },
      limitation: {
        ru: "Статус — текущие переговоры и демонстрации. Конкретные показатели конверсии, суммы и статусы внедрения отдельных центров не публикуются без письменного согласия сторон.",
        uz: "Holat — joriy muzokaralar va taqdimotlar. Alohida markazlarning konversiya ko‘rsatkichlari va joriy etish natijalari roziliksiz e’lon qilinmaydi.",
        en: "Stage reflects ongoing negotiations and product demos. Specific conversion numbers, contract scopes, and rollout statuses of individual centers are not published without explicit permission.",
      },
      nextStep: {
        ru: "Пройти вашу текущую воронку в Lab 01 и определить одно самое чувствительное звено для проверки на следующей неделе.",
        uz: "Lab 01’da joriy voronkangizni hisoblab, kelasi hafta tekshirish uchun eng sezgir bosqichni aniqlash.",
        en: "Model your current funnel in Lab 01 to isolate the single highest-sensitivity stage to inspect next week.",
      },
    },

    {
      id: "data-reconciliation",
      slug: "data-reconciliation",
      category: "operations",
      featured: false,
      artType: "reconciliation",
      image: "assets/place-edtech.jpg",
      status: "demo",
      asOf: "2027-01",
      publishCompany: false,
      publishLogo: false,
      publishMetric: false,
      tag: {
        ru: "Методический сценарий",
        uz: "Metodik ssenariy",
        en: "Methodological scenario",
      },
      publicTitle: {
        ru: "Миграция и сверка данных перед переходом на CRM",
        uz: "CRM’ga o‘tishdan oldin migratsiya va ma’lumotlarni solishtirish",
        en: "Migration & Data Reconciliation Before Switching CRM",
      },
      period: { ru: "Методика подготовки", uz: "Tayyorgarlik metodikasi", en: "Preparation methodology" },
      role: {
        ru: "Сбор вводных, согласование правил сверки, координация с командой внедрения",
        uz: "Kirish ma’lumotlarini yig‘ish, solishtirish qoidalarini kelishish, jamoa bilan muvofiqlashtirish",
        en: "Requirements gathering, reconciliation rules alignment, coordination with rollout team",
      },
      summary: {
        ru: "Как перенести активных учеников, тарифы, филиалы и расписание без потери остатков и двойного учёта оплат.",
        uz: "Faol o‘quvchilar, tariflar, filiallar va dars jadvalini qoldiqlarni yo‘qotmasdan hamda to‘lovlarni ikki marta hisoblamasdan ko‘chirish tartibi.",
        en: "How to align active students, tariffs, branches, and schedules without losing balances or double-counting payments.",
      },
      problem: {
        ru: "При переходе из таблиц или старой системы возникают расхождения: у части учеников не указан тариф, платёж учтён и в терминале, и в выписке, а расписание в таблице отстаёт от фактических групп.",
        uz: "Jadvallar yoki eski tizimdan o‘tishda tafovutlar chiqadi: ayrim o‘quvchilarda tarif ko‘rsatilmagan, to‘lov ikki joyda qayd etilgan, jadval esa real guruhlardan orqada qolgan.",
        en: "Switching from spreadsheets or legacy tools surfaces mismatches: missing tariffs, payments logged twice across POS and bank statements, and outdated group schedules.",
      },
      actions: {
        ru: [
          "Фиксирую единую контрольную дату сверки для всех филиалов до запуска рабочего учёта.",
          "Разделяю проверку на 4 независимых блока: активные ученики, тарифы и подтверждённые остатки, актуальное расписание, ответственные роли.",
          "Рекомендую короткую параллельную проверку на одном реальном дне занятий перед полным переключением.",
        ],
        uz: [
          "Ishchi hisobni boshlashdan oldin barcha filiallar uchun yagona nazorat sanasini belgilayman.",
          "Tekshiruvni 4 mustaqil blokka ajrataman: faol o‘quvchilar, tariflar va qoldiqlar, amaldagi jadval, mas’ul rollar.",
          "To‘liq o‘tishdan oldin bitta real dars kunida parallel tekshiruv o‘tkazishni tavsiya qilaman.",
        ],
        en: [
          "Establish a single cutoff reconciliation date across branches before switching live accounting.",
          "Split verification into 4 independent checklists: active students, tariffs & verified balances, live schedules, and role ownership.",
          "Recommend a one-day parallel verification run against real classes before full cutover.",
        ],
      },
      evidence: [
        {
          label: {
            ru: "Качественный чек-лист миграции в Lab 03",
            uz: "Lab 03’dagi sifatli migratsiya tekshiruv ro‘yxati",
            en: "Qualitative migration checklist in Lab 03",
          },
          href: "labs/operations/",
          public: true,
          date: "2027-01",
        },
        {
          label: {
            ru: "Заметка «Как сверить расписание с живой работой центра»",
            uz: "«Jadvalni markazning jonli ishi bilan qanday solishtirish» eslatmasi",
            en: "Note: “Reconciling a new schedule with live center operations”",
          },
          href: "insights/schedule-reconciliation/",
          public: true,
          date: "2027-01",
        },
      ],
      outcome: {
        ru: "Методический стандарт подготовки к пилоту: решение о готовности принимается по заполненному чек-листу, а не по ощущениям.",
        uz: "Pilotga tayyorlik standarti: o‘tish qarori taxmin bilan emas, to‘ldirilgan tekshiruv ro‘yxati bilan qabul qilinadi.",
        en: "Pilot readiness framework: cutover decisions rely on verified checklist completion rather than assumptions.",
      },
      limitation: {
        ru: "Это методический сценарий без публикации частных реестров клиентов. Сарвар не выполняет разработку и не заменяет бухгалтерский аудит — задача состоит в корректной постановке процесса и сверке требований.",
        uz: "Bu mijozlarning shaxsiy reyestrlarisiz metodik ssenariydir. Sarvar dasturlash yoki buxgalteriya auditini bajarmaydi — vazifa jarayon va talablarni to‘g‘ri yo‘lga qo‘yishdir.",
        en: "This is a methodological scenario without private client ledgers. Sarvar does not perform software engineering or statutory accounting audits; the role covers workflow alignment and pre-launch scoping.",
      },
      nextStep: {
        ru: "Отметить готовность 4 блоков миграции в Lab 03, чтобы увидеть узкие места до переноса базы.",
        uz: "Bazani ko‘chirishdan oldin zaif joylarni ko‘rish uchun Lab 03’da 4 migratsiya blokini belgilab chiqing.",
        en: "Mark the 4 migration checklist blocks in Lab 03 to spot blind spots before moving data.",
      },
    },

    {
      id: "attendance-control",
      slug: "attendance-control",
      category: "discipline",
      featured: false,
      artType: "attendance",
      image: "assets/place-ttpu-ai.jpg",
      status: "demo",
      asOf: "2027-01",
      publishCompany: false,
      publishLogo: false,
      publishMetric: false,
      tag: {
        ru: "Учебный сценарий",
        uz: "O‘quv ssenariysi",
        en: "Educational scenario",
      },
      publicTitle: {
        ru: "Контроль посещаемости и операционная дисциплина",
        uz: "Davomat nazorati va operatsion intizom",
        en: "Attendance Control & Operational Discipline",
      },
      period: { ru: "Операционная модель", uz: "Operatsion model", en: "Operational model" },
      role: {
        ru: "Разделение рисков данных и работы сотрудников, настройка правил проверки",
        uz: "Ma’lumot xavfi va xodim ishini ajratish, tekshiruv qoidalarini belgilash",
        en: "Separating data-entry gaps from attendance facts, defining review rules",
      },
      summary: {
        ru: "Почему отсутствие отметки в журнале не равно пропуску ученика и как проверять полноту данных без ложных штрафов.",
        uz: "Jurnalda belgi yo‘qligi nega o‘quvchi dars qoldirdi degani emas va ma’lumot to‘liqligini noto‘g‘ri jarimalarsiz qanday tekshirish kerak.",
        en: "Why a missing attendance mark does not mean an absent student, and how to audit entry completeness without false penalties.",
      },
      problem: {
        ru: "Когда преподаватель или администратор не успел отметить занятие, система может показать пустой статус. Если интерпретировать его как пропуск или списание, возникают конфликты с родителями и недоверие к отчётам.",
        uz: "O‘qituvchi yoki administrator darsni belgilashga ulgurmasa, bo‘sh holat qoladi. Uni dars qoldirish deb talqin qilish ota-onalar bilan kelishmovchilik keltirib chiqaradi.",
        en: "When a teacher or admin misses marking a session, an empty status remains. Treating blank marks as absences creates parent friction and erodes trust in financial reports.",
      },
      actions: {
        ru: [
          "Разграничиваю два отдельных показателя: фактическое посещение и полноту заполнения журналов после прошедших занятий.",
          "Определяю роль проверяющего и конкретное окно сверки (например, до конца дня или следующего утра).",
          "Исключаю автоматические рассылки и санкции до тех пор, пока данные не подтверждены ответственным.",
        ],
        uz: [
          "Ikki alohida ko‘rsatkichni ajrataman: real davomat va o‘tgan darslardan keyin jurnal to‘ldirilish darajasi.",
          "Tekshiruvchi rolini va aniq vaqt oynasini (masalan, kun oxirigacha) belgilayman.",
          "Ma’lumotlar mas’ul shaxs tomonidan tasdiqlanmaguncha avtomatik xabarnoma va jarimalarni istisno qilaman.",
        ],
        en: [
          "Separate two distinct metrics: actual student attendance vs. attendance-log completion after completed classes.",
          "Define one reviewer role and a clear verification window (e.g., end of day or next morning).",
          "Prevent automated parent alerts or staff penalties until underlying marks are verified.",
        ],
      },
      evidence: [
        {
          label: {
            ru: "Диагностика доли незаполненных занятий в Lab 03",
            uz: "Lab 03’da belgilanmagan darslar ulushi diagnostikasi",
            en: "Unmarked session rate diagnostics in Lab 03",
          },
          href: "labs/operations/",
          public: true,
          date: "2027-01",
        },
        {
          label: {
            ru: "Заметка «Чем посещаемость отличается от контроля заполнения»",
            uz: "«Davomat va jurnal to‘ldirish nazoratining farqi» eslatmasi",
            en: "Note: “Attendance vs. entry completeness control”",
          },
          href: "insights/attendance-vs-entry/",
          public: true,
          date: "2027-01",
        },
      ],
      outcome: {
        ru: "Прозрачное правило для директора: красный сигнал по отметкам означает «проверить процесс заполнения», а не «наказать сотрудника».",
        uz: "Rahbar uchun aniq qoida: belgi bo‘yicha qizil signal «xodimni jazolash» emas, «to‘ldirish jarayonini tekshirish» degani.",
        en: "A clear rule for directors: a red flag on entry completeness triggers a workflow check, never an automatic accusation.",
      },
      limitation: {
        ru: "Учебный операционный сценарий. Пороговые проценты настраиваются индивидуально под размер и режим работы конкретного центра.",
        uz: "O‘quv operatsion ssenariysi. Chegara foizlari har bir markaz hajmi va ish tartibiga qarab alohida sozlanadi.",
        en: "Educational operational scenario. Acceptable thresholds are configurable per branch size and schedule.",
      },
      nextStep: {
        ru: "Проверить долю прошедших занятий без отметки за последнюю неделю в Lab 03.",
        uz: "Lab 03’da o‘tgan haftadagi belgilanmagan darslar ulushini tekshirib ko‘ring.",
        en: "Enter last week’s unmarked session count into Lab 03 to test your own threshold.",
      },
    },
  ];
})(typeof globalThis !== "undefined" ? globalThis : window);
