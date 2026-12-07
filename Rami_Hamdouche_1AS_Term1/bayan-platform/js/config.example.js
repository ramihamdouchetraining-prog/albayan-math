/* مثال: انسخ القيم إلى js/config.js · Example: copy your own values into js/config.js */
/* إعدادات منصة البيان (نسخة التطوير)
   القيم الفارغة = «الوضع المحلي»: لا اتصال بأي قاعدة بيانات، والنتائج على جهازك فقط.
   لربط خادمك الخاص انظر js/config.example.js. لا تضع مفتاح service_role أبداً.
   Empty values = local mode: no database is contacted. See js/config.example.js. */
window.BAYAN = window.BAYAN || {};
BAYAN.config = {
  supabaseUrl: 'https://YOUR-PROJECT-REF.supabase.co',
  supabaseKey: 'YOUR-PUBLIC-ANON-KEY',
  siteName: 'منصة البيان',
  turnstileSiteKey: 'YOUR-TURNSTILE-SITE-KEY',
};
