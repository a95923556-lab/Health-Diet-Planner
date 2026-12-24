import type { LanguageCode } from '../types/schema';

export type TranslationKey =
  | 'app.name'
  | 'app.tagline'
  | 'nav.home'
  | 'nav.features'
  | 'nav.recipes'
  | 'nav.nutritionists'
  | 'nav.faq'
  | 'nav.signIn'
  | 'nav.getStarted'
  | 'nav.dashboard'
  | 'nav.dietPlan'
  | 'nav.mealPlanner'
  | 'nav.aiRecipes'
  | 'nav.foodDatabase'
  | 'nav.foodScanner'
  | 'nav.diary'
  | 'nav.progress'
  | 'nav.hydration'
  | 'nav.groceryList'
  | 'nav.assistant'
  | 'nav.settings'
  | 'nav.membership'
  | 'nav.help'
  | 'nav.pwa'
  | 'nav.more'
  | 'nav.workspace'
  | 'nav.overview'
  | 'nav.usersRoles'
  | 'nav.catalog'
  | 'nav.aiAnalytics'
  | 'nav.systemSettings'
  | 'nav.exitAdmin'
  | 'nav.exitWorkspace'
  | 'common.save'
  | 'common.cancel'
  | 'common.confirm'
  | 'common.back'
  | 'common.next'
  | 'common.search'
  | 'common.estimateBadge'
  | 'common.demoData'
  | 'common.hideCalories'
  | 'common.showCalories'
  | 'common.offlineBanner'
  | 'common.updateAvailable'
  | 'common.updateNow'
  | 'common.later'
  | 'common.installApp'
  | 'common.loading'
  | 'hero.title'
  | 'hero.subtitle'
  | 'hero.ctaPrimary'
  | 'hero.ctaSecondary'
  | 'dashboard.greeting'
  | 'dashboard.todayMeals'
  | 'dashboard.hydrationTitle'
  | 'dashboard.habitsTitle'
  | 'dashboard.nutritionSummary'
  | 'dashboard.habitFocusNotice'
  | 'footer.disclaimer';

export const TRANSLATIONS: Record<LanguageCode, Record<TranslationKey, string>> = {
  en: {
    'app.name': 'Health Diet Planner',
    'app.tagline': 'Calm, evidence-minded nutrition planning',
    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.recipes': 'Recipes',
    'nav.nutritionists': 'Nutritionists',
    'nav.faq': 'FAQ',
    'nav.signIn': 'Sign In',
    'nav.getStarted': 'Get Started',
    'nav.dashboard': 'Dashboard',
    'nav.dietPlan': 'Diet Plan',
    'nav.mealPlanner': 'Meal Planner',
    'nav.aiRecipes': 'AI Recipes',
    'nav.foodDatabase': 'Food Database',
    'nav.foodScanner': 'Food Scanner',
    'nav.diary': 'Food Diary',
    'nav.progress': 'Progress',
    'nav.hydration': 'Hydration',
    'nav.groceryList': 'Grocery List',
    'nav.assistant': 'AI Assistant',
    'nav.settings': 'Settings',
    'nav.membership': 'Membership',
    'nav.help': 'Help & Alerts',
    'nav.pwa': 'Install & Offline',
    'nav.more': 'More',
    'nav.workspace': 'Nutritionist Workspace',
    'nav.overview': 'Overview',
    'nav.usersRoles': 'Users & Roles',
    'nav.catalog': 'Content & Catalog',
    'nav.aiAnalytics': 'AI & Analytics',
    'nav.systemSettings': 'System Settings',
    'nav.exitAdmin': 'Exit Admin',
    'nav.exitWorkspace': 'Back to App',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.search': 'Search',
    'common.estimateBadge': 'Nutrition values are estimates',
    'common.demoData': 'Sample Demo Data',
    'common.hideCalories': 'Hide Calories',
    'common.showCalories': 'Show Calories',
    'common.offlineBanner': 'Offline mode — private health logs are not cached. Edits stay Pending until online.',
    'common.updateAvailable': 'Update Available',
    'common.updateNow': 'Update now',
    'common.later': 'Later',
    'common.installApp': 'Install App',
    'common.loading': 'Loading...',
    'hero.title': 'Personalized nutrition planning built for real daily life',
    'hero.subtitle':
      'Plan balanced meals around your allergens, cuisine preferences, and schedule—with transparent estimates, simple habit tracking, and optional review by qualified nutritionists.',
    'hero.ctaPrimary': 'Create your plan',
    'hero.ctaSecondary': 'Explore recipes',
    'dashboard.greeting': 'Good morning',
    'dashboard.todayMeals': "Today's Meals",
    'dashboard.hydrationTitle': 'Hydration',
    'dashboard.habitsTitle': 'Daily Habits',
    'dashboard.nutritionSummary': 'Daily Nutrition Estimate',
    'dashboard.habitFocusNotice': 'Calorie numbers are hidden. Focusing on meal variety, fiber, and steady hydration habits.',
    'footer.disclaimer':
      'Educational wellness guidance only. Not medical advice, diagnosis, or treatment. Always check ingredient labels for allergens and cross-contact.',
  },
  ur: {
    'app.name': 'ہیلتھ ڈائٹ پلانر',
    'app.tagline': 'پرسکون اور مستند غذائی منصوبہ بندی',
    'nav.home': 'ہوم',
    'nav.features': 'خصوصیات',
    'nav.recipes': 'ترکیبیں',
    'nav.nutritionists': 'ماہرین غذائیت',
    'nav.faq': 'عمومی سوالات',
    'nav.signIn': 'سائن ان',
    'nav.getStarted': 'شروع کریں',
    'nav.dashboard': 'ڈیش بورڈ',
    'nav.dietPlan': 'غذائی منصوبہ',
    'nav.mealPlanner': 'میل پلانر',
    'nav.aiRecipes': 'اے آئی ترکیبیں',
    'nav.foodDatabase': 'فوڈ ڈیٹابیس',
    'nav.foodScanner': 'فوڈ اسکینر',
    'nav.diary': 'فوڈ ڈائری',
    'nav.progress': 'پیش رفت',
    'nav.hydration': 'پانی کی مقدار',
    'nav.groceryList': 'گروسری لسٹ',
    'nav.assistant': 'اے آئی اسسٹنٹ',
    'nav.settings': 'ترتیبات',
    'nav.membership': 'رکنیت',
    'nav.help': 'مدد اور اطلاعات',
    'nav.pwa': 'ایپ انسٹال اور آف لائن',
    'nav.more': 'مزید',
    'nav.workspace': 'ماہر غذائیت ورک اسپیس',
    'nav.overview': 'جائزہ',
    'nav.usersRoles': 'صارفین اور کردار',
    'nav.catalog': 'مواد اور کیٹلاگ',
    'nav.aiAnalytics': 'اے آئی اور تجزیات',
    'nav.systemSettings': 'سسٹم ترتیبات',
    'nav.exitAdmin': 'ایڈمن سے باہر نکلیں',
    'nav.exitWorkspace': 'ایپ پر واپس جائیں',
    'common.save': 'محفوظ کریں',
    'common.cancel': 'منسوخ کریں',
    'common.confirm': 'تصدیق کریں',
    'common.back': 'واپس',
    'common.next': 'آگے',
    'common.search': 'تلاش کریں',
    'common.estimateBadge': 'غذائی اقدار اندازاً ہیں',
    'common.demoData': 'نمونہ ڈیمو ڈیٹا',
    'common.hideCalories': 'کیلوریز چھپائیں',
    'common.showCalories': 'کیلوریز دکھائیں',
    'common.offlineBanner': 'آف لائن موڈ — نجی ہیلتھ لاگز محفوظ نہیں کیے جاتے۔ آن لائن ہونے تک تبدیلیاں زیر التواء رہیں گی۔',
    'common.updateAvailable': 'اپ ڈیٹ دستیاب ہے',
    'common.updateNow': 'ابھی اپ ڈیٹ کریں',
    'common.later': 'بعد میں',
    'common.installApp': 'ایپ انسٹال کریں',
    'common.loading': 'لوڈ ہو رہا ہے...',
    'hero.title': 'روزمرہ زندگی کے لیے ذاتی غذائی منصوبہ بندی',
    'hero.subtitle':
      'اپنی الرجی، پسندیدہ کھانوں اور وقت کے مطابق متوازن کھانوں کا منصوبہ بنائیں — واضح اندازوں، آسان عادات ٹریکنگ اور ماہر غذائیت کے جائزے کے ساتھ۔',
    'hero.ctaPrimary': 'اپنا منصوبہ بنائیں',
    'hero.ctaSecondary': 'ترکیبیں دیکھیں',
    'dashboard.greeting': 'صبح بخیر',
    'dashboard.todayMeals': 'آج کے کھانے',
    'dashboard.hydrationTitle': 'پانی کی مقدار',
    'dashboard.habitsTitle': 'روزمرہ عادات',
    'dashboard.nutritionSummary': 'روزانہ غذائیت کا اندازہ',
    'dashboard.habitFocusNotice': 'کیلوری نمبرز چھپے ہوئے ہیں۔ توجہ خوراک کے تنوع، فائبر اور پانی کی عادات پر ہے۔',
    'footer.disclaimer':
      'یہ صرف تعلیمی رہنمائی ہے۔ طبی مشورہ، تشخیص یا علاج نہیں ہے۔ الرجی کے لیے ہمیشہ اجزاء کا لیبل چیک کریں۔',
  },
};
