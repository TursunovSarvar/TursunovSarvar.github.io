/**
 * ASTRA Content — 5 Practical Notes / Insights (Standalone URLs, RU / UZ / EN)
 * Each note includes: thesis, practical table/checklist, tomorrow-morning action, and Lab link.
 */
(function (root) {
  "use strict";

  root.ASTRA_INSIGHTS = [
    {
      slug: "five-questions",
      date: "2027-01-01",
      readTime: { ru: "3 мин", uz: "3 daq", en: "3 min" },
      labLink: "labs/operations/",
      labLabel: { ru: "Открыть Red Flag Audit →", uz: "Red Flag Audit’ni ochish →", en: "Open Red Flag Audit →" },
      title: {
        ru: "5 вопросов, которые я задаю директору перед CRM",
        uz: "CRM’dan oldin rahbarga beradigan 5 savolim",
        en: "5 Questions I Ask a School Director Before Any CRM Demo",
      },
      thesis: {
        ru: "Выбор интерфейса — последний шаг. До демонстрации важно понять, где сегодня рвутся заявки, расписание и сверка оплат.",
        uz: "Interfeys tanlash — eng oxirgi qadam. Taqdimotdan oldin arizalar, jadval va to‘lovlar qayerda uzilayotganini tushunish muhim.",
        en: "Picking an interface comes last. Before any demo, map where inquiries, schedules, and payment checks currently break.",
      },
      body: {
        ru: [
          "Большинство демонстраций CRM проваливаются не из-за нехватки кнопок, а потому что команда смотрит на «идеальную картинку», не сверив её со своим реальным днём.",
          "Перед тем как показывать TheCRM, я прошу руководителя ответить на пять коротких вопросов. Ответы сразу показывают, какую задачу нужно решать первой."
        ],
        uz: [
          "Ko‘pgina CRM taqdimotlari tugmalar yetishmagani uchun emas, jamoa real ish kunini solishtirmasdan umumiy ko‘rinishni tomosha qilgani uchun natija bermaydi.",
          "TheCRM’ni ko‘rsatishdan oldin rahbardan beshta qisqa savolga javob berishini so‘rayman — bu birinchi navbatda qaysi bo‘g‘inni tartibga solishni ko‘rsatadi."
        ],
        en: [
          "Most CRM demos fail not because features are missing, but because teams watch a generic tour disconnected from their actual daily shift.",
          "Before showing TheCRM, I ask the director five concrete questions. The answers immediately identify which bottleneck matters first."
        ],
      },
      tableHead: {
        ru: ["Вопрос", "Что показывает ответ"],
        uz: ["Savol", "Javob nimani ko‘rsatadi"],
        en: ["Question", "What the answer reveals"],
      },
      tableRows: {
        ru: [
          ["1. Где сегодня фиксируются звонки и переписки?", "Есть ли единый вход или заявки распылены по личным телефонам."],
          ["2. Что происходит после фразы «перезвоните завтра»?", "Работает ли система задач со сроком или всё держится на памяти."],
          ["3. Кто и когда проверяет отметки посещаемости?", "Отделяется ли реальный пропуск от незаполненного журнала."],
          ["4. Сколько минут нужно, чтобы увидеть список должников на сегодня?", "Насколько прозрачны тарифы и сверка фактических оплат."],
          ["5. Сколько свободных мест осталось в вечерних группах?", "Упрётся ли рост набора в потолок вместимости уже через 2–3 месяца."],
        ],
        uz: [
          ["1. Bugun qo‘ng‘iroq va yozishmalar qayerga yoziladi?", "Yagona kirish bormi yoki arizalar shaxsiy telefonlarda tarqalganmi."],
          ["2. «Ertaga qo‘ng‘iroq qiling»dan keyin nima bo‘ladi?", "Muddatli vazifa tizimi ishlaydimi yoki hammasi xotiraga bog‘liqmi."],
          ["3. Davomat belgilarini kim va qachon tekshiradi?", "Real qoldirish va to‘ldirilmagan jurnal bir-biridan ajratiladimi."],
          ["4. Bugungi qarzdorlar ro‘yxatini ko‘rishga necha daqiqa ketadi?", "Tariflar va real to‘lovlar solishtiruvi qay darajada shaffof."],
          ["5. Kechki guruhlarda nechta bo‘sh joy qoldi?", "Yangi o‘quvchilar oqimi 2–3 oyda sig‘im chegarasiga taqaladimi."],
        ],
        en: [
          ["1. Where are calls and messages logged today?", "Whether inquiries enter one queue or scatter across personal phones."],
          ["2. What happens after “call me back tomorrow”?", "Whether dated tasks exist or follow-ups rely on memory."],
          ["3. Who verifies attendance marks and when?", "Whether actual absences are separated from blank logs."],
          ["4. How long does it take to list confirmed debtors today?", "How reliable tariffs and actual payment reconciliation are."],
          ["5. How many seats remain in peak evening groups?", "Whether new enrollment will hit capacity within 2–3 months."],
        ],
      },
      tomorrow: {
        ru: "Завтра утром: попросите администратора за 5 минут показать список всех заявок за последние 3 дня без назначенной даты следующего контакта.",
        uz: "Ertaga ertalab: administratordan oxirgi 3 kundagi keyingi aloqa sanasi belgilanmagan barcha arizalarni 5 daqiqada ko‘rsatishini so‘rang.",
        en: "Tomorrow morning: ask your admin to pull every inquiry from the past 3 days that has no scheduled follow-up date.",
      },
    },

    {
      slug: "callback-not-a-task",
      date: "2027-01-01",
      readTime: { ru: "3 мин", uz: "3 daq", en: "3 min" },
      labLink: "labs/pipeline/",
      labLabel: { ru: "Посчитать потери в Lab 01 →", uz: "Lab 01’da yo‘qotishlarni hisoblash →", en: "Model losses in Lab 01 →" },
      title: {
        ru: "Почему «перезвонить завтра» — не задача без срока",
        uz: "Nega muddatsiz «ertaga qo‘ng‘iroq qilish» vazifa hisoblanmaydi",
        en: "Why “Call Back Tomorrow” Is Not a Task Without a Deadline",
      },
      thesis: {
        ru: "Запись в комментариях без ответственного и времени звонка создаёт иллюзию работы, но не появляется в рабочей очереди смены.",
        uz: "Mas’ul va aniq vaqtsiz izoh yozish ish qilingandek taassurot beradi, lekin smenaning ishchi navbatida ko‘rinmaydi.",
        en: "A free-text note with no owner or due timestamp creates an illusion of follow-up while disappearing from the shift queue.",
      },
      body: {
        ru: [
          "Работая в отделе продаж учебного центра, я видел это каждый день: родитель говорит в дороге «сейчас неудобно, перезвоните завтра в шесть». Администратор обещает перезвонить и переключается на следующего посетителя у стойки.",
          "На следующий день в 18:00 начинается пик занятий. Если в карточке нет задачи с конкретным временем и ответственным, звонок либо не происходит, либо делается через два дня, когда семья уже записалась в другой центр."
        ],
        uz: [
          "O‘quv markazi savdo bo‘limida ishlaganimda buni har kuni ko‘rardim: ota-ona yo‘lda «hozir noqulay, ertaga oltida qo‘ng‘iroq qiling» deydi. Administrator va’da berib, keyingi mehmonga o‘tib ketadi.",
          "Ertasi kuni 18:00 da darslarning eng tig‘iz vaqti boshlanadi. Kartochkada mas’ul va aniq vaqtli vazifa bo‘lmasa, qo‘ng‘iroq unutiladi yoki ikki kun kech qilinadi."
        ],
        en: [
          "Working inside an educational center sales team, I saw this daily: a parent in transit says “call me tomorrow at six.” The admin agrees and immediately turns to a walk-in visitor.",
          "At 18:00 the next day, evening classes peak. Without an assigned task carrying an explicit timestamp, the call slips—or happens two days late after the family chose another school."
        ],
      },
      tableHead: {
        ru: ["Элемент", "Слабая заметка", "Рабочая задача"],
        uz: ["Element", "Zaif izoh", "Ishchi vazifa"],
        en: ["Element", "Weak note", "Working task"],
      },
      tableRows: {
        ru: [
          ["Время", "«Завтра вечером»", "«Завтра, 18:00»"],
          ["Ответственный", "Не назначен («кто свободен»)", "Конкретный администратор смены"],
          ["Цель звонка", "«Поговорить»", "«Подобрать вечернюю группу и назначить пробное»"],
          ["Итог контакта", "Не зафиксирован", "Новое действие («Подтвердить визит») или причина отказа"],
        ],
        uz: [
          ["Vaqt", "«Ertaga kechqurun»", "«Ertaga, 18:00»"],
          ["Mas’ul", "Tayinlanmagan", "Smenadagi aniq administrator"],
          ["Maqsad", "«Gaplashish»", "«Kechki guruh tanlash va sinov darsini belgilash»"],
          ["Natija", "Yozilmagan", "Yangi vazifa («Tashrifni tasdiqlash») yoki rad sababi"],
        ],
        en: [
          ["Due time", "“Tomorrow evening”", "“Tomorrow, 18:00”"],
          ["Owner", "Unassigned (“whoever is free”)", "Named shift administrator"],
          ["Topic", "“Follow up”", "“Match evening group and book trial class”"],
          ["Outcome", "Blank", "Next task (“Confirm attendance”) or explicit close reason"],
        ],
      },
      tomorrow: {
        ru: "Завтра утром: введите одно правило — ни одна активная заявка не закрывается после разговора без назначенной даты и времени следующего шага.",
        uz: "Ertaga ertalab: bitta qoida kiriting — hech bir faol ariza suhbatdan so‘ng keyingi qadam sanasi va vaqtisiz yopilmasin.",
        en: "Tomorrow morning: enforce one rule—no active lead can be closed after a call without a dated next task.",
      },
    },

    {
      slug: "schedule-reconciliation",
      date: "2027-01-01",
      readTime: { ru: "3 мин", uz: "3 daq", en: "3 min" },
      labLink: "labs/operations/",
      labLabel: { ru: "Открыть чек-лист миграции →", uz: "Migratsiya ro‘yxatini ochish →", en: "Open migration checklist →" },
      title: {
        ru: "Как сверить новое расписание с живой работой центра",
        uz: "Yangi dars jadvalini markazning jonli ishi bilan qanday solishtirish",
        en: "How to Reconcile a New Schedule with Live Center Operations",
      },
      thesis: {
        ru: "Расписание на бумаге почти всегда отличается от фактических перестановок кабинетов и групп. Проверять его нужно на одном реальном дне.",
        uz: "Qog‘ozdagi jadval deyarli har doim xona va guruhlardagi real o‘zgarishlardan farq qiladi. Uni bitta jonli ish kunida tekshirish kerak.",
        en: "Schedules on paper almost always lag behind real room swaps and group merges. Verify them against one live operating day.",
      },
      body: {
        ru: [
          "Когда центр переносит расписание в CRM, самая частая ошибка — загрузить таблицу прошлого месяца целиком и сразу включить начисления.",
          "Надёжнее пройти одну контрольную проверку: сравнить каждый филиал, кабинет, преподавателя и состав группы с тем, кто фактически зашёл на урок в обычный вторник или четверг."
        ],
        uz: [
          "Markaz dars jadvalini CRM’ga ko‘chirganda eng ko‘p uchraydigan xato — o‘tgan oyning jadvalini tekshirmasdan yuklab, darhol hisob-kitobni yoqishdir.",
          "Ishonchli usul — bitta nazorat tekshiruvi: har bir filial, xona, o‘qituvchi va guruh tarkibini oddiy ish kunida darsga real kirganlar bilan solishtirish."
        ],
        en: [
          "The most common mistake during CRM rollout is importing last month’s spreadsheet wholesale and turning on automated billing immediately.",
          "Instead, run a single-day live audit: match every branch, room, teacher, and roster against who physically walks into class on a regular Tuesday or Thursday."
        ],
      },
      tableHead: {
        ru: ["Что сверяем", "Типичное расхождение", "Критерий готовности"],
        uz: ["Nimani tekshiramiz", "Odatiy tafovut", "Tayyorlik mezoni"],
        en: ["Item to verify", "Typical mismatch", "Ready criterion"],
      },
      tableRows: {
        ru: [
          ["Кабинеты и слоты", "Две группы записаны на одно время после переноса", "Ноль наложений на тестовой неделе"],
          ["Состав групп", "Ученик перешёл в другую группу устно, но числится в старой", "Списки сверены с преподавателями"],
          ["Тарифы и скидки", "Индивидуальная скидка не перенесена в карточку", "У 100% активных заполнен действующий тариф"],
          ["Роли и доступы", "Непонятно, кто имеет право менять расписание", "Назначен ответственный за правки"],
        ],
        uz: [
          ["Xonalar va vaqtlar", "Ko‘chirishdan keyin ikki guruh bitta vaqtga tushgan", "Test haftasida birorta ustma-ust tushish yo‘q"],
          ["Guruh tarkibi", "O‘quvchi og‘zaki boshqa guruhga o‘tgan, bazada eskida", "Ro‘yxatlar o‘qituvchilar bilan solishtirilgan"],
          ["Tarif va chegirmalar", "Shaxsiy chegirma kartochkaga o‘tmagan", "Faol o‘quvchilarning 100% da amaldagi tarif bor"],
          ["Rollar va ruxsatlar", "Jadvalni kim o‘zgartirishi noaniq", "O‘zgartirishlar uchun mas’ul tayinlangan"],
        ],
        en: [
          ["Rooms & time slots", "Two groups double-booked after an informal swap", "Zero overlaps across a test week"],
          ["Group rosters", "Student moved groups verbally but remains on old roster", "Rosters signed off by teachers"],
          ["Tariffs & discounts", "Custom sibling/early discount missing on profile", "100% of active students carry verified tariffs"],
          ["Editing ownership", "Unclear who is authorized to change live slots", "Single owner named per branch"],
        ],
      },
      tomorrow: {
        ru: "Завтра утром: выберите один филиал и сверьте списки всех вечерних групп за один день с преподавателями до начала занятий.",
        uz: "Ertaga ertalab: bitta filialni tanlab, bir kunlik barcha kechki guruhlar ro‘yxatini darsdan oldin o‘qituvchilar bilan solishtiring.",
        en: "Tomorrow morning: pick one branch and reconcile every evening group roster with teachers before classes begin.",
      },
    },

    {
      slug: "attendance-vs-entry",
      date: "2027-01-01",
      readTime: { ru: "3 мин", uz: "3 daq", en: "3 min" },
      labLink: "labs/operations/",
      labLabel: { ru: "Проверить полноту данных →", uz: "Ma’lumot to‘liqligini tekshirish →", en: "Audit data completeness →" },
      title: {
        ru: "Чем посещаемость отличается от контроля заполнения",
        uz: "Davomat va jurnal to‘ldirish nazorati nimasi bilan farq qiladi",
        en: "Attendance vs. Entry Completeness Control",
      },
      thesis: {
        ru: "Отсутствие отметки в журнале — это пробел в данных, а не доказанный пропуск ученика. Эти два статуса нельзя смешивать.",
        uz: "Jurnalda belgi yo‘qligi — o‘quvchi kelmadi degani emas, bu ma’lumot bo‘shlig‘i. Bu ikki holatni aralashtirib bo‘lmaydi.",
        en: "A blank mark in the log is a data gap, not proof of absence. Never merge those two states.",
      },
      body: {
        ru: [
          "Если в отчёте рядом с фамилией ученика пусто, у руководителя нет факта — был ученик на уроке или нет. Единственный достоверный вывод: журнал по этому занятию не закрыт.",
          "Разделение на два простых контура снимает конфликты: сначала проверяется процент закрытых журналов после уроков, и только затем анализируется реальная посещаемость и риск оттока."
        ],
        uz: [
          "Hisobotda o‘quvchi ism-familiyasi yonida bo‘sh joy tursa, rahbarda aniq fakt yo‘q — u darsda bo‘ldimi yoki yo‘q. Yagona aniq xulosa: bu dars jurnali yopilmagan.",
          "Ikki alohida nazorat nizolarni yo‘qotadi: avval yopilgan jurnallar ulushi tekshiriladi, faqat shundan keyin real davomat va ketish xavfi tahlil qilinadi."
        ],
        en: [
          "When a student’s row is blank, leadership does not know whether the student attended. The only verified fact is that the session log was not closed.",
          "Splitting review into two layers prevents friction: verify log-closure completeness first, then measure true attendance and churn risk."
        ],
      },
      tableHead: {
        ru: ["Статус в журнале", "Что означает", "Корректное действие"],
        uz: ["Jurnaldagi holat", "Nimani anglatadi", "To‘g‘ri harakat"],
        en: ["Log status", "What it means", "Correct action"],
      },
      tableRows: {
        ru: [
          ["Присутствовал", "Подтверждённый факт визита", "Стандартный учёт по тарифу"],
          ["Пропуск (подтверждён)", "Ученик не был на занятии", "Уточнить причину при повторении пропусков"],
          ["Не отмечено", "Данных нет (журнал не закрыт)", "Уточнить у преподавателя/администратора; не слать авто-уведомления"],
        ],
        uz: [
          ["Keldi", "Tasdiqlangan tashrif fakti", "Tarif bo‘yicha standart hisob"],
          ["Kelmadi (tasdiqlangan)", "O‘quvchi darsda qatnashmagan", "Takrorlansa sababini aniqlash"],
          ["Belgilanmagan", "Ma’lumot yo‘q (jurnal yopilmagan)", "O‘qituvchi/administratordan aniqlash; avto-xabar yubormaslik"],
        ],
        en: [
          ["Present", "Verified attendance", "Standard tariff accounting"],
          ["Absent (confirmed)", "Student missed class", "Follow up if absences repeat"],
          ["Not marked", "Unknown (log unclosed)", "Check with teacher/admin; withhold automated alerts"],
        ],
      },
      tomorrow: {
        ru: "Завтра утром: посчитайте число прошедших занятий за вчера, в которых остались пустые отметки, и введите в Lab 03.",
        uz: "Ertaga ertalab: kechagi o‘tgan darslardan nechta jurnal bo‘sh qolganini sanab, Lab 03’ga kiriting.",
        en: "Tomorrow morning: count yesterday’s completed sessions with blank marks and enter the ratio in Lab 03.",
      },
    },

    {
      slug: "leads-to-cashflow",
      date: "2027-01-01",
      readTime: { ru: "4 мин", uz: "4 daq", en: "4 min" },
      labLink: "labs/forecast/",
      labLabel: { ru: "Построить прогноз в Lab 02 →", uz: "Lab 02’da prognoz tuzish →", en: "Build forecast in Lab 02 →" },
      title: {
        ru: "От базы заявок до прогноза денежных поступлений",
        uz: "Arizalar bazasidan pul tushumlari prognozigacha",
        en: "From Lead Pipeline to Monthly Cashflow Forecast",
      },
      thesis: {
        ru: "Начисления, реальные поступления в кассу и предельная вместимость филиала — три разные величины. Смешивать их опасно перед расширением.",
        uz: "Hisoblangan summa, kassaga tushgan real pul va filial sig‘imi — uchta alohida ko‘rsatkich. Kengayishdan oldin ularni aralashtirmaslik kerak.",
        en: "Billed revenue, actual cash collected, and branch seat capacity are three separate numbers. Mixing them hides risk before expansion.",
      },
      body: {
        ru: [
          "Рост рекламного бюджета и числа новых записей может не дать ожидаемого прироста кассы по двум причинам: высокий ежемесячный отток активных учеников или достижение потолка вместимости аудиторий.",
          "В Lab 02 модель намеренно разделяет начисления (активные × средний чек) и ожидаемые поступления в том же месяце (с учётом собираемости), а также показывает месяц, когда новые заявки перестают помещаться в свободные места."
        ],
        uz: [
          "Reklama byudjeti va yangi yozilishlar o‘sishi ikki sababga ko‘ra kutilgan kassa o‘sishini bermasligi mumkin: faol o‘quvchilarning oylik ketishi yuqori bo‘lishi yoki xonalar sig‘imi to‘lib qolishi.",
          "Lab 02 modeli hisoblangan summani va shu oyda kutilayotgan real tushumni ataylab ajratadi hamda yangi o‘quvchilar bo‘sh joyga sig‘may qoladigan oyni ko‘rsatadi."
        ],
        en: [
          "Increasing ad spend and new sign-ups can fail to lift cashflow for two structural reasons: elevated monthly churn or hitting physical classroom capacity.",
          "Lab 02 intentionally separates monthly billings (active students × monthly fee) from cash collected in the same month, and flags the exact month new demand starts going unserved."
        ],
      },
      tableHead: {
        ru: ["Величина", "Формула модели", "Зачем следить отдельно"],
        uz: ["Ko‘rsatkich", "Model formulasi", "Nega alohida kuzatish kerak"],
        en: ["Metric", "Model formula", "Why track separately"],
      },
      tableRows: {
        ru: [
          ["Удержанные ученики", "Активные_(t−1) × (1 − отток)", "Показывает, сколько базы сохраняется без рекламы"],
          ["Непринятый набор", "max(0, новые − свободные места)", "Сигнал к открытию новых групп до роста расходов на лиды"],
          ["Поступления (Cash In)", "Начисления × доля сбора в месяц", "Показывает реальные деньги на покрытие фиксированных затрат"],
          ["Точка покрытия", "ceil(Фикс. затраты / (Чек×сбор − перем.))", "Минимальное число активных для покрытия модели расходов"],
        ],
        uz: [
          ["Saqlangan o‘quvchilar", "Faol_(t−1) × (1 − ketish)", "Reklamasiz bazaning qanchasi qolishini ko‘rsatadi"],
          ["Qabul qilinmagan talab", "max(0, yangilar − bo‘sh joylar)", "Reklama oshirishdan oldin yangi guruh ochish signali"],
          ["Tushum (Cash In)", "Hisoblangan × oylik yig‘im ulushi", "Doimiy xarajatlarni yopish uchun real pulni ko‘rsatadi"],
          ["Qoplash nuqtasi", "ceil(Doimiy xarajat / (Chek×yig‘im − o‘zgaruv.))", "Xarajatlarni qoplash uchun minimal faol o‘quvchilar soni"],
        ],
        en: [
          ["Retained students", "Active_(t−1) × (1 − churn)", "Shows how much of the base stays without new ad spend"],
          ["Unserved demand", "max(0, new − free seats)", "Early signal to open groups before raising lead budget"],
          ["Cash collected", "Billing × collection rate", "Shows actual cash available to cover fixed overhead"],
          ["Break-even active", "ceil(Fixed / (Fee×collection − variable))", "Minimum active base required to cover modeled costs"],
        ],
      },
      tomorrow: {
        ru: "Завтра утром: соберите 4 числа (активные, новые за месяц, ушедшие за месяц, вместимость) и прогоните 6-месячный сценарий в Lab 02.",
        uz: "Ertaga ertalab: 4 raqamni yig‘ing (faol, oylik yangilar, ketganlar, sig‘im) va Lab 02’da 6 oylik ssenariyni hisoblang.",
        en: "Tomorrow morning: pull 4 numbers (active students, monthly new, monthly churned, capacity) and run a 6-month forecast in Lab 02.",
      },
    },
  ];
})(typeof globalThis !== "undefined" ? globalThis : window);
