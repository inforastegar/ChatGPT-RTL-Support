# راهنمای نگهداری و توسعه ChatGPT RTL Support — نسخه 2.0.1

این سند راهنمای فنی نگهداری، تست و بررسی امنیتی مخزن رسمی [inforastegar/ChatGPT-RTL-Support](https://github.com/inforastegar/ChatGPT-RTL-Support) است.

## تاریخچه اصلاحات کلیدی

| نسخه | تغییر و بهبود | توضیح |
| --- | --- | --- |
| 1.6.1 | اصلاح حفظ حالت On/Off، انتخاب فونت سیستم و اندازه فونت | افزودن Content Script پویا و خواندن فونت‌های محلی از `fontSettings` |
| 1.6.2 | پردازش بلوک‌های داخل `main` بدون وابستگی به wrapper پیام | پوشش کامل ساختار جدید DOM در ChatGPT |
| 1.6.3 | بازبینی خودکار مستقل از پاپ‌آپ | بازیابی اتصال `MutationObserver` هنگام بازگشت به تب یا بازسازی ریشه DOM |
| 2.0.0 | بازنویسی عملکردی، سخت‌سازی امنیتی و دیزاین سیستم روا | حذف مجوز `tabs` و جایگزینی با `activeTab`، افزودن CSP، اسکنر بدون Regex، حذف پردازش تکراری، توقف تایمر در تب‌های مخفی، حذف لینک Buy Me a Coffee و طراحی پاپ‌آپ بر اساس Rava CRM |
| 2.0.1 | فونت پیش‌فرض وزیرمتن در سراسر سایت | ارائه فونت محلی `Vazirmatn` با `web_accessible_resources` و اعمال فونت در چت، سایدبار، تنظیمات و منوها از طریق متغیرهای CSS و سلکتورهای واقعی DOM |

## معماری اجرایی

- `background.js`: در نصب اولیه مقادیر پیش‌فرض را در `chrome.storage.local` ثبت می‌کند و هنگام آپدیت مقادیر ذخیره‌شده را نرمال‌سازی می‌نماید؛ هیچ تب خارجی ناخواسته‌ای باز نمی‌کند.
- `content.js`:
  - وضعیت و تنظیمات را از `chrome.storage.local` می‌خواند و از طریق `chrome.storage.onChanged` همگام می‌ماند.
  - تشخیص جهت با اسکن کد کاراکتر (`charCodeAt`) و نادیده‌گرفتن `code`/`math`/`.katex` انجام می‌شود.
  - تغییرات استریم در مسیر سریع بلوک (Fast Path) و بدون اسکن مجدد کل صفحه پردازش می‌شوند.
  - در حالت `visibilityState === 'hidden'` تایمر بازبینی متوقف می‌شود و با بازگشت به تب، بازبینی فوری اجرا می‌گردد.
  - در حالت `Off` تمام استایل‌ها، صفت‌ها، متغیرهای CSS ریشه، Observer و شنونده‌ها به‌طور کامل پاکسازی می‌شوند.
- `popup.html` / `popup.css` / `popup.js`:
  - بر پایه توکن‌های طراحی سی‌آرام روا (`Vazirmatn` محلی، رنگ اصلی نارنجی `--p-500`/`--p-600`، خنثی‌های Slate، پشتیبانی Light/Dark و دوزبانه FA/EN).

## مجوزها و چک‌لیست امنیتی پیش از انتشار

1. مجوزهای `manifest.json` باید به `storage`، `scripting`، `activeTab`، `fontSettings` و دامنه‌های `chatgpt.com` و `chat.openai.com` محدود بماند.
2. وجود `content_security_policy` سخت‌گیرانه در `manifest.json` بررسی شود.
3. نام فونت‌ها در `content.js` پیش از ثبت در متغیر CSS اعتبارسنجی و پاکسازی شوند.
4. هیچ منبع CDN خارجی، اسکریپت راه دور یا لینک کوتاه‌شده‌ای در فایل‌های افزونه وجود نداشته باشد.

## آزمون محلی و CI

```bash
for file in content.js popup.js background.js diagnostics/live_dom_probe.js; do
  node --check "$file"
done

python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
python3 tests/test_mock_browser.py
python3 tests/test_dom_probe_v162.py
python3 tests/test_auto_reconcile.py
```

Workflow در `.github/workflows/rtl-regression.yml` روی هر Push و Pull Request بررسی سینتکس جاوااسکریپت، ساختار و امنیت Manifest V3 و تمامی تست‌های رگرسیون Chromium را اجرا می‌کند.

## گزارش مشکل آینده

در DevTools و پس از انتخاب پاراگراف مسئله‌دار، فایل `diagnostics/live_dom_probe.js` را اجرا کنید و فقط خروجی JSON ساختاری را در Issues گزارش دهید. متن خصوصی چت یا HTML خام را منتشر نکنید.
