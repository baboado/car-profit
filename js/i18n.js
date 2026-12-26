const words = {
  // Iraqi Arabic, the way he talks.
  ar: {
    app: 'ربح السيارات', otherLang: 'English', back: 'رجوع',
    cars: 'السيارات', contacts: 'التلفونات', money: 'الفلوس',
    addCar: 'ضيف سيارة', noCars: 'بعد ماكو سيارات',
    carName: 'اسم السيارة', link: 'رابط IAAI', addPhoto: 'ضيف صورة', changePhoto: 'غيّر الصورة',
    removePhoto: 'امسح الصورة', done: 'تمام', edit: 'عدّل', del: 'امسح', openIaai: 'افتح IAAI',
    needName: 'اكتب اسم السيارة', badLink: 'الرابط مو صحيح', badPhoto: 'الصورة ما انفتحت. جرّب غير صورة.',
    sure: 'أكيد؟', yesDelete: 'إي، امسح', no: 'لا', leave: 'السيارة ما انحفظت. تريد تطلع؟',
    yesLeave: 'إي، اطلع', saveFailed: 'ما انحفظ!', openFailed: 'المعلومات ما انفتحت',
    watching: 'أراقبها', won: 'أخذتها', lost: 'ما أخذتها', fixing: 'بالتصليح', forSale: 'للبيع',
    editCar: 'عدّل الاسم والصورة', safeBid: 'المزايدة الآمنة', highestBid: 'أعلى مزايدة', dontBuy: 'لا تشتريها',
    salePrice: 'سعر البيع', low: 'أقل سعر', high: 'أعلى سعر', allCosts: 'المصاريف',
    repair: 'التصليح', auction: 'رسوم المزاد', transport: 'النقل', selling: 'رسوم البيع', profit: 'الربح اللي تريده',
    notFilled: 'بعد ما كتبت:', comma: '، ', numbersOnly: 'اكتب رقم بس', highBelowLow: 'أعلى سعر طلع أقل من أقل سعر',
    wonIt: 'أخذتها', lostIt: 'ما أخذتها', paid: 'سعر الشراء', needPaid: 'اكتب سعر الشراء', totalSpent: 'مجموع المصروف',
    startFixing: 'ابدأ التصليح', putForSale: 'اعرضها للبيع', stepBack: 'رجّعها خطوة',
    undoWon: 'أكيد؟ راح ينمسح سعر الشراء.', yesUndo: 'إي، رجّعها',
    parts: 'القطع', tapDamaged: 'اضغط على القطع المتضررة', otherPart: 'قطعة ثانية', add: 'ضيف',
    checkNumber: 'تأكد من رقم القطعة قبل ما تشتري', findEbay: 'دوّر بـ eBay', bought: 'انشرت', iBought: 'اشتريتها', editPrice: 'عدّل السعر',
    addCost: 'ضيف مصروف', amount: 'المبلغ', whatFor: 'على شنو؟', needAmount: 'اكتب المبلغ', needType: 'اختار على شنو',
    c_parts: 'قطع', c_labor: 'أجرة الشغل', c_paint: 'صبغ', c_transport: 'نقل', c_fees: 'رسوم', c_other: 'غيرها',
    sellIt: 'بعتها', soldFor: 'سعر البيع', needSalePrice: 'اكتب سعر البيع', date: 'التاريخ', needDate: 'التاريخ مو صحيح',
    profitWord: 'الربح', lossWord: 'خسارة', yourGuess: 'السعر اللي توقعته', editSale: 'عدّل البيع', sold: 'انباعت',
    undoSold: 'أكيد؟ راح ينمسح سعر البيع.',
    addContact: 'ضيف رقم', noContacts: 'بعد ماكو أرقام', name: 'الاسم', phone: 'رقم التلفون', needContact: 'اكتب الاسم',
    needCode: 'للواتساب اكتب الرقم ويا رمز البلد، مثل +1', call: 'اتصل', whatsapp: 'واتساب',
    k_transport: 'نقل', k_body: 'سمكري', k_paint: 'صباغ', k_parts: 'قطع غيار', k_other: 'غيرها',
    yearProfit: 'ربح سنة', yearLoss: 'خسارة سنة', inCars: 'فلوس بسيارات بعدها ما انباعت', olderYears: 'السنين القديمة',
    backupTitle: 'نسخة احتياطية', backup: 'احفظ نسخة', restore: 'رجّع نسخة', lastBackup: 'آخر نسخة:', backupTime: 'صار وقت تحفظ نسخة',
    backupDone: 'تمام، النسخة جاهزة', badBackup: 'هذا الملف مو نسخة صحيحة', restored: 'رجعت كل المعلومات',
    restoreAsk: 'سيارات بالنسخة: {new}. راح تنمسح السيارات الموجودة هسه: {now}. أكيد؟', yesRestore: 'إي، رجّعها',
    findCars: 'دوّر سيارات', openOnIaai: 'افتح بـ IAAI', rentalCars: 'سيارات إيجار', clearCars: 'تايتل نظيف', allCars: 'كل السيارات',
    wants: 'شنو أدوّر', wantsDefault: 'موديل 2022 إلى 2026\nأقل من 90,000 ميل\nتايتل نظيف\nمو من شركات تأمين\nكل أمريكا',
    saveSearchTip: 'بـ IAAI: سجّل دخول، اختار الفلاتر، واحفظ البحث. بعدها يبقى محفوظ إلك.', foundOne: 'لكيت سيارة',
    pasteLink: 'الصق الرابط', noLink: 'ماكو رابط. انسخ رابط السيارة أول.', haveIt: 'هاي السيارة موجودة عندك',
    auctionDay: 'يوم المزاد', today: 'اليوم', tomorrow: 'باجر', auctionOver: 'خلص', search: 'دوّر بالاسم',
    boughtOn: 'يوم الشراء', paidTooMuch: 'هذا أكثر من أعلى مزايدة إلك', dontSellBelow: 'لا تبيعها بأقل من',
    repairGuess: 'توقعت للتصليح', repairSpent: 'صرفت على التصليح', daysOwned: 'صار لها عندك (أيام)',
    installFirst: 'أول شي حط البرنامج على شاشة التلفون', install: 'حطه على الشاشة',
    installIphone: 'اضغط زر المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».', installAndroid: 'افتح قائمة المتصفح ⋮ واضغط «إضافة إلى الشاشة الرئيسية».',
  },
  en: {
    app: 'Car Profit', otherLang: 'العربية', back: 'Back',
    cars: 'Cars', contacts: 'Contacts', money: 'Money',
    addCar: 'Add car', noCars: 'No cars yet',
    carName: 'Car name', link: 'IAAI link', addPhoto: 'Add photo', changePhoto: 'Change photo',
    removePhoto: 'Delete photo', done: 'Done', edit: 'Edit', del: 'Delete', openIaai: 'Open IAAI',
    needName: 'Type the car name', badLink: 'This link is not right', badPhoto: 'The photo did not open. Try another one.',
    sure: 'Are you sure?', yesDelete: 'Yes, delete', no: 'No', leave: 'The car is not saved. Leave?',
    yesLeave: 'Yes, leave', saveFailed: 'Not saved!', openFailed: 'Could not open the saved data',
    watching: 'Watching', won: 'Won', lost: 'Lost', fixing: 'Fixing', forSale: 'For sale',
    editCar: 'Edit name and photo', safeBid: 'Safe bid', highestBid: 'Highest bid', dontBuy: "Don't buy",
    salePrice: 'Sale price', low: 'Lowest', high: 'Highest', allCosts: 'Costs',
    repair: 'Repair', auction: 'Auction fees', transport: 'Transport', selling: 'Selling fees', profit: 'Profit you want',
    notFilled: 'Not filled in:', comma: ', ', numbersOnly: 'Numbers only', highBelowLow: 'Highest is less than lowest',
    wonIt: 'I won it', lostIt: 'I lost it', paid: 'Price paid', needPaid: 'Type the price paid', totalSpent: 'Total spent',
    startFixing: 'Start fixing', putForSale: 'Put it for sale', stepBack: 'Go back one step',
    undoWon: 'Are you sure? The price paid will be deleted.', yesUndo: 'Yes, go back',
    parts: 'Parts', tapDamaged: 'Tap the damaged parts', otherPart: 'Another part', add: 'Add',
    checkNumber: 'Check the part number before you buy', findEbay: 'Find on eBay', bought: 'Bought', iBought: 'Bought', editPrice: 'Edit price',
    addCost: 'Add cost', amount: 'Amount', whatFor: 'What for?', needAmount: 'Type the amount', needType: 'Choose what it is for',
    c_parts: 'Parts', c_labor: 'Labor', c_paint: 'Paint', c_transport: 'Transport', c_fees: 'Fees', c_other: 'Other',
    sellIt: 'Sell it', soldFor: 'Sale price', needSalePrice: 'Type the sale price', date: 'Date', needDate: 'The date is not right',
    profitWord: 'Profit', lossWord: 'Loss', yourGuess: 'Your price guess', editSale: 'Edit sale', sold: 'Sold',
    undoSold: 'Are you sure? The sale price will be deleted.',
    addContact: 'Add contact', noContacts: 'No contacts yet', name: 'Name', phone: 'Phone', needContact: 'Type the name',
    needCode: 'For WhatsApp, start with the country code, like +1', call: 'Call', whatsapp: 'WhatsApp',
    k_transport: 'Transport', k_body: 'Body shop', k_paint: 'Paint', k_parts: 'Parts', k_other: 'Other',
    yearProfit: 'Profit in', yearLoss: 'Loss in', inCars: 'Money in cars not sold yet', olderYears: 'Older years',
    backupTitle: 'Backup', backup: 'Backup', restore: 'Restore', lastBackup: 'Last backup:', backupTime: 'Time to back up',
    backupDone: 'Backup is ready', badBackup: 'This is not a good backup file', restored: 'Everything is back',
    restoreAsk: 'Cars in this backup: {new}. Cars on the phone now, which will be deleted: {now}. Are you sure?', yesRestore: 'Yes, restore',
    findCars: 'Find cars', openOnIaai: 'Open on IAAI', rentalCars: 'Rental cars', clearCars: 'Clear title', allCars: 'All cars',
    wants: 'What I look for', wantsDefault: '2022 to 2026\nUnder 90,000 miles\nClear title\nNot from insurance companies\nWhole US',
    saveSearchTip: 'On IAAI: log in, choose the filters, and save the search. It stays there for next time.', foundOne: 'I found one',
    pasteLink: 'Paste link', noLink: 'No link there. Copy the car link first.', haveIt: 'You already have this car',
    auctionDay: 'Auction day', today: 'Today', tomorrow: 'Tomorrow', auctionOver: 'Over', search: 'Search by name',
    boughtOn: 'Bought on', paidTooMuch: 'This is more than your highest bid', dontSellBelow: "Don't sell below",
    repairGuess: 'Repair guess', repairSpent: 'Spent on repair', daysOwned: 'Days you had it',
    installFirst: 'First, put the app on your home screen', install: 'Put it on the home screen',
    installIphone: 'Tap the Share button, then "Add to Home Screen".', installAndroid: 'Open the browser menu ⋮ and tap "Add to Home screen".',
  },
};

const partWords = {
  bumper: ['الدعامية الأمامية', 'front bumper'], headlight: ['اللايت الأمامي', 'headlight'], hood: ['البنيد', 'hood'],
  fender: ['الچاملغ', 'fender'], grille: ['الشبك', 'grille'], radiator: ['الراديتر', 'radiator'],
  door: ['الباب', 'door'], mirror: ['المراية', 'mirror'],
};

let lang = localStorage.getItem('lang') === 'en' ? 'en' : 'ar';

export const t = (key) => words[lang][key];
// eBay searches always use the English word.
export const partWord = (key, inLang = lang) => partWords[key]?.[inLang === 'ar' ? 0 : 1] ?? key;
export const missingWords = () =>
  [...new Set([...Object.keys(words.ar), ...Object.keys(words.en)])].filter((k) => !words.ar[k] || !words.en[k]);

export function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('app');
}

export function switchLang() {
  lang = lang === 'ar' ? 'en' : 'ar';
  localStorage.setItem('lang', lang);
  applyLang();
}
