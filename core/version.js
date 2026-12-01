// App version and the «وش الجديد» list shown to users. Newest first; RELEASES[0].v is the
// current version. Keep descriptions simple and non-technical (the user reads them).
export const RELEASES = [
  {
    v: '1.11', date: '2026-12-01',
    ar: ['زر «المصاريف» في الشريط السفلي صار يرجعك للمصاريف بدل ما يبقى على التقارير', 'على الجوال: «سجّل صرف» ينفتح بدون ما يطلع الكيبورد، تختار البند أول وبعدين تضغط على المبلغ'],
    en: ['“Expenses” in the bottom bar now takes you back to Expenses instead of staying on Reports', 'Phone: “Log spending” opens without the keyboard, so you pick the category first and then tap the amount'],
  },
  {
    v: '1.10', date: '2026-12-01',
    ar: ['الجوال: صفوف الميزانية صارت مرتبة، والاسم ما يتقطّع، والمتوسط تحته في سطر لحاله', 'الجوال: نافذة أرقام التقرير تبقى داخل الشاشة، والصفحة ما تنزاح للجنب', '«تقدر تصرفها يومياً» صار يحجز الأقساط والمصاريف الثابتة الباقية في الشهر', 'المصروف الثابت ما يتسجّل مرتين إذا غيّرت يوم بداية الشهر', 'ما تقدر تحذف بنداً عليه مصروف ثابت، حتى ما يضيع المصروف'],
    en: ['Phone: budget rows are tidy, names no longer break, and the average sits on its own line', 'Phone: the report figures stay on screen and the page no longer slides sideways', '“You can spend per day” now holds back installments and fixed expenses still due this month', 'A fixed expense is not logged twice when you change the day your month starts', 'A category with a fixed expense cannot be deleted, so the fixed expense is not lost'],
  },
  {
    v: '1.9', date: '2026-12-01',
    ar: ['نافذة «سجّل صرف» أبسط: البنود الأكثر استعمالاً أولاً، والباقي خلف «أخرى»', 'تحت كل بند كم باقي منه هذا الشهر، أو كم صرفت فيه إذا ما له ميزانية', 'الملاحظة تنفتح لما تحتاجها، وزر الحفظ يذكر البند المختار'],
    en: ['A simpler “Log spending”: your most used categories first, the rest under “more”', 'Each category shows what is left of it this month, or what you spent if it has no budget', 'The note opens when you need it, and the save button names the chosen category'],
  },
  {
    v: '1.8', date: '2026-11-27',
    ar: ['عند البداية يسألك: متى ينزل راتبك؟ ويبدأ شهرك من يومه، ومنها «آخر يوم في الشهر»', 'حساب جديد: «ابدأ في 3 خطوات» مع اقتراح لتوزيع دخلك على البنود', 'في الميزانية: اقتراح من متوسط صرفك في آخر 3 أشهر، ولون لكل بند', 'عند إضافة قسط بدأ من قبل: يسألك كم دفعة دفعت', 'الجوال: زر + صار في وسط الشريط السفلي ومعه «التقارير»، وآخر 10 حركات مع «عرض الكل»'],
    en: ['On first run: when is your salary paid? Your month starts that day, including “Last day of the month”', 'A new account gets “Get started in 3 steps” with a suggested split of your income', 'Budget: suggestions from your last 3 months of spending, and a colour per category', 'Adding an installment that already started asks how many payments you made', 'Phone: + sits in the middle of the bottom bar with “Reports”; the latest 10 transactions with “Show all”'],
  },
  {
    v: '1.7', date: '2026-11-27',
    ar: ['علامة السالب صارت قبل الرقم، والرقم يصير أحمر إذا تجاوزت دخلك', '«أقرب قسط» يعرض الدفعة القادمة، ويعلّم الدفعات السابقة كمدفوعة بضغطة', 'إصلاحات في العرض: الأسماء الطويلة، ورأس الصفحة على اللابتوب، والشهر الحالي في شريط الأشهر'],
    en: ['The minus sign sits before the number, and it turns red when you are over your income', '“Next installment” shows the coming payment and ticks earlier ones as paid in one go', 'Display fixes: long names, the page header on laptops, and the current month in the month strip'],
  },
  {
    v: '1.6', date: '2026-11-20',
    ar: ['«مصروفك اليومي»: كم تقدر تصرف كل يوم لين آخر الشهر', 'مصاريف ثابتة تُسجَّل تلقائياً كل شهر، وتقدر تخلي الشهر يبدأ يوم الراتب', 'تقارير آخر 6 أشهر وتصدير الحركات إلى Excel', 'زر «تراجع» بعد الحذف، والحركات مجمّعة باليوم مع بحث وفلتر', 'على الكمبيوتر: نافذة التسجيل في الوسط، واختيار الشهر من شبكة، واختصار N، والرئيسية صارت ملخصاً'],
    en: ['“Daily allowance”: how much you can spend each day until the month ends', 'Fixed expenses logged automatically every month, and months that can start on payday', 'Reports for the last 6 months and export of your transactions to Excel', '“Undo” after deleting, and transactions grouped by day with search and filters', 'On computers: a centred log dialog, a month grid, the N shortcut, and a summary on the home page'],
  },
  {
    v: '1.5', date: '2026-11-19',
    ar: ['على الكمبيوتر: المصاريف كلها في لوحة واحدة بدون تبويبات (الباقي، البنود، الحركات، الأقساط)', 'شريط يوضح كم صرفت من دخلك وكم مضى من الشهر', 'زرّا «سجّل صرف» و«عدّل الميزانية» في أعلى الصفحة، وقائمة جانبية أنحف'],
    en: ['On computers: all of Expenses on one board, no tabs (remaining, categories, transactions, installments)', 'A bar showing how much of your income you’ve spent and how much of the month has passed', '“Log spending” and “Edit budget” at the top, and a slimmer side menu'],
  },
  {
    v: '1.4', date: '2026-11-15',
    ar: ['كلام النماذج صار أوضح وأسهل في القراءة', 'خانة للاسم وخانة لطريقة التواصل في «راسلنا»', 'تقدر تشوف وش الجديد في كل تحديث'],
    en: ['Form text is clearer and easier to read', 'Separate name and contact fields in “Contact us”', 'See what’s new after every update'],
  },
  {
    v: '1.3', date: '2026-11-15',
    ar: ['تقدر ترسل لنا طلب أداة أو بلاغ عن مشكلة أو اقتراح من الصفحة الرئيسية'],
    en: ['Send us a tool request, a bug report or a suggestion from the home screen'],
  },
  {
    v: '1.2', date: '2026-11-15',
    ar: ['في الأقساط: اكتب القسط الشهري وعدد الأشهر، والتطبيق يحسب المجموع'],
    en: ['Installments: enter the monthly payment and the months — the total is worked out for you'],
  },
  {
    v: '1.1', date: '2026-11-15',
    ar: ['زر «المبلغ كامل» يعبي لك الباقي من البند بضغطة'],
    en: ['“Full amount” fills in what’s left of a category in one tap'],
  },
  {
    v: '1.0', date: '2026-11-15',
    ar: ['أول إصدار: المصاريف الشهرية، الأقساط، والمزامنة بين أجهزتك'],
    en: ['First release: monthly expenses, installments and sync across your devices'],
  },
];

export const APP_VERSION = RELEASES[0].v;
