<div dir="rtl">

# ChatGPT RTL Support — پشتیبانی هوشمند راست‌به‌چپ برای ChatGPT

![Version](https://img.shields.io/badge/version-2.0.1-ea580c?style=flat-square)
![Manifest](https://img.shields.io/badge/Manifest-V3-0f172a?style=flat-square)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local%20%7C%20Zero%20Tracking-059669?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-334155?style=flat-square)

افزونه‌ی متن‌باز، فوق‌سریع و امن برای مرورگرهای مبتنی بر Chromium (Chrome، Edge، Brave، Arc، Opera) که تجربه‌ی خواندن و نوشتن به زبان‌های راست‌به‌چپ (**فارسی، عربی و عبری**) را در محیط **ChatGPT** (`chatgpt.com` و `chat.openai.com`) به‌صورت کاملاً هوشمند، دقیق و استاندارد بهینه می‌کند.

> **نسخه ۲.۰.۰** با بازنویسی کامل موتور پردازش برای حداکثر سرعت و مصرف حداقلی حافظه، سخت‌سازی امنیتی و حذف مجوزهای اضافی، و طراحی کاملاً جدید پنجره‌ی تنظیمات بر پایه‌ی **دیزاین سیستم سی‌آرام روا (Rava CRM)** منتشر شده است.

---

## فهرست مطالب

- [معرفی](#معرفی)
- [کاربردها و مخاطبان](#کاربردها-و-مخاطبان)
- [ویژگی‌ها و امکانات کلیدی](#ویژگیها-و-امکانات-کلیدی)
- [راهنمای نصب](#راهنمای-نصب)
- [راهنمای استفاده و تنظیمات](#راهنمای-استفاده-و-تنظیمات)
- [معماری فنی و بهینه‌سازی عملکرد](#معماری-فنی-و-بهینهسازی-عملکرد)
- [امنیت و حریم خصوصی](#امنیت-و-حریم-خصوصی)
- [عیب‌یابی و اجرای تست‌ها](#عیبیابی-و-اجرای-تستها)
- [تاریخچه تغییرات (Changelog)](#تاریخچه-تغییرات-changelog)
- [مشارکت، پشتیبانی و مجوز](#مشارکت-پشتیبانی-و-مجوز)
- [English Documentation](#english-documentation)

---

## معرفی

محیط پیش‌فرض ChatGPT برای زبان‌های چپ‌به‌راست (LTR) طراحی شده است. هنگام گفتگو به زبان فارسی یا عربی — به‌ویژه در متن‌های ترکیبی شامل اصطلاحات انگلیسی، علامت‌های نگارشی، فهرست‌ها، جدول‌ها و قطعه کدها — جهت متن و چینش پاراگراف‌ها به‌هم می‌ریزد و خوانایی به‌شدت کاهش می‌یابد.

**ChatGPT RTL Support** بدون تغییر در رابط کاربری اصلی ChatGPT و بدون ارسال هیچ داده‌ای به سرور خارجی، محتوای هر بلوک متنی (پاراگراف، عنوان، فهرست، نقل‌قول، جدول و کادر تایپ) را به‌صورت محلی تحلیل می‌کند و جهت دقیق آن را در لحظه (حتی حین استریم شدن پاسخ‌ها) تنظیم می‌نماید.

---

## کاربردها و مخاطبان

| گروه کاربری | کاربرد و مزیت کلیدی |
| --- | --- |
| **برنامه‌نویسان و مهندسان نرم‌افزار** | توضیحات فارسی کاملاً راست‌چین می‌شوند، در حالی که بلوک‌های کد (`pre`) و کدهای درون‌خطی (`code`) همیشه چپ‌چین و خوانا باقی می‌مانند؛ حتی اگر داخل کد رشته فارسی باشد. |
| **پژوهشگران، دانشجویان و اساتید** | متون علمی فارسی به‌درستی چیده می‌شوند و فرمول‌های ریاضی (`KaTeX` / `MathJax` / `MathML`) به‌صورت ایزوله و چپ‌چین حفظ می‌شوند. |
| **نویسندگان، مترجمان و تولیدکنندگان محتوا** | امکان انتخاب فونت‌های استاندارد فارسی نصب‌شده روی سیستم (مانند Vazirmatn، IRANSans، B Nazanin و...) و تنظیم اندازه فونت متن برای مطالعه طولانی‌مدت بدون خستگی چشم. |
| **کاربران روزمره و تیم‌های کسب‌وکار** | هماهنگی کامل در گفتگوهای ترکیبی فارسی و انگلیسی، راست‌چین کردن عنوان گفتگوهای سایدبار در صورت نیاز، و کارکرد خودکار بدون نیاز به باز کردن مجدد پاپ‌آپ. |

---

## ویژگی‌ها و امکانات کلیدی

- **تشخیص خودکار و دقیق در سطح بلوک:** تحلیل مجزای هر پاراگراف، تیتر (`h1`–`h6`)، آیتم لیست (`ul`/`ol`/`li`)، نقل‌قول (`blockquote`)، سلول جدول (`th`/`td`) و کادر نوشتن پیام.
- **حفظ کامل محتوای فنی (Code & Math Safe):** بلوک‌های کد، کدهای درون‌خطی، کلیدهای میانبر (`kbd`) و فرمول‌های ریاضی همواره `LTR` و ایزوله (`unicode-bidi: isolate`) باقی می‌مانند و رشته‌های فارسی درون `<code>` باعث اشتباه در تشخیص جهت پاراگراف انگلیسی نمی‌شوند.
- **پشتیبانی زنده از استریم و ناوبری SPA:** کارکرد پیوسته روی پاسخ‌های در حال تایپ، جابه‌جایی بین چت‌ها و حتی بازسازی ریشه DOM صفحه بدون نیاز به باز کردن پاپ‌آپ.
- **فونت پیش‌فرض وزیرمتن (Vazirmatn) در سراسر سایت:** فونت استاندارد و محلی **وزیرمتن** به‌صورت پیش‌فرض و داخلی (بدون نیاز به نصب روی سیستم) در کل محیط ChatGPT — شامل **گفتگوها، سایدبار، پنجره تنظیمات، منوها، هدر و کادر تایپ** — اعمال می‌شود، در حالی که کدها و فرمول‌ها بدون تغییر باقی می‌مانند. همچنین می‌توانید هر فونت نصب‌شده روی سیستم یا فونت اصلی ChatGPT را با پیش‌نمایش زنده انتخاب کنید.
- **تنظیم اندازه فونت (12 تا 28 پیکسل):** تغییر اندازه فونت صرفاً روی متن‌های راست‌به‌چپ گفتگوها، بدون برهم زدن ظاهر سایدبار و منوهای ChatGPT.
- **کنترل چینش سایدبار:** امکان تنظیم تراز عنوان گفتگوهای سایدبار در سه حالت **خودکار**، **راست‌چین** و **چپ‌چین**.
- **رابط کاربری استاندارد (دیزاین سیستم سی‌آرام روا):** طراحی مدرن با فونت محلی `Vazirmatn`، پالت رنگی نارنجی روا و اسلیت، پشتیبانی کامل از حالت روشن و تاریک (**Light / Dark Mode**)، پشتیبانی دوزبانه (**فارسی / انگلیسی**)، ناوبری صفحه‌کلید و دسترس‌پذیری استاندارد (ARIA).
- **موتور فوق‌سریع و کم‌مصرف:** استفاده از اسکنر کد کاراکتری بدون Regex، حذف پردازش‌های تکراری در هر چرخه، همگام‌سازی با `requestAnimationFrame` و توقف کامل تایمر پس‌زمینه در تب‌های غیرفعال (`visibilityState === 'hidden'`).

---

## راهنمای نصب

### روش اول: نصب از طریق Chrome Web Store (توصیه‌شده)

در صورت انتشار نسخه رسمی در فروشگاه کروم، کافی است صفحه افزونه را باز کرده و روی **Add to Chrome** کلیک کنید.

### روش دوم: نصب دستی از سورس GitHub (حالت توسعه‌دهنده)

1. مخزن را کلون کنید یا فایل ZIP آن را دانلود و استخراج نمایید:
   ```bash
   git clone https://github.com/inforastegar/ChatGPT-RTL-Support.git
   ```
2. در مرورگر Chrome (یا Edge / Brave) آدرس زیر را باز کنید:
   ```text
   chrome://extensions
   ```
3. از گوشه‌ی بالا، گزینه‌ی **Developer mode** (حالت توسعه‌دهنده) را فعال کنید.
4. روی دکمه‌ی **Load unpacked** (بارگذاری اکستنشن بازشده) کلیک کرده و پوشه‌ی اصلی `ChatGPT-RTL-Support` (شامل فایل `manifest.json`) را انتخاب کنید.
5. اگر قبلاً افزونه‌ی RTL دیگری برای ChatGPT نصب کرده‌اید، آن را غیرفعال کنید تا تداخلی ایجاد نشود.
6. تب‌های باز `chatgpt.com` را یک‌بار بازخوانی (Reload) کنید.

---

## راهنمای استفاده و تنظیمات

پس از نصب، افزونه به‌صورت پیش‌فرض **فعال** است و روی تمام تب‌های `chatgpt.com` و `chat.openai.com` به‌صورت خودکار کار می‌کند. برای شخصی‌سازی تنظیمات، روی آیکون افزونه در نوار ابزار مرورگر کلیک کنید:

| بخش در پاپ‌آپ | عملکرد |
| --- | --- |
| **نوار وضعیت اتصال** | نشان می‌دهد آیا تب فعال شما ChatGPT است یا خیر؛ در حالت فعال، تعداد بلوک‌های پردازش‌شده را به‌صورت زنده نمایش می‌دهد و در تب‌های دیگر لینک سریع باز کردن ChatGPT را در اختیار می‌گذارد. |
| **کلید اصلی (راست‌چین هوشمند گفتگوها)** | فعال یا غیرفعال کردن کامل موتور RTL. با خاموش کردن، تمام استایل‌ها، صفت‌های DOM، Observer و تایمرها به‌طور کامل پاکسازی می‌شوند. |
| **فونت سراسر سایت** | به‌صورت پیش‌فرض روی **وزیرمتن (Vazirmatn داخلی)** تنظیم است و روی کل سایت (چت، سایدبار، تنظیمات و منوها) اعمال می‌شود. امکان بازگشت به فونت اصلی ChatGPT یا انتخاب هر فونت نصب‌شده روی سیستم با پیش‌نمایش زنده فراهم است. |
| **اندازه فونت متن** | اسلایدر تنظیم اندازه فونت بین `12px` تا `28px` با دکمه بازگشت سریع به حالت **پیش‌فرض**. تغییرات به‌صورت لحظه‌ای در صفحه اعمال می‌شوند. |
| **تراز عنوان گفتگوهای سایدبار** | کنترل سه‌حالته (**خودکار**، **راست‌چین**، **چپ‌چین**) فقط برای چینش عنوان‌های سایدبار، بدون تغییر در فونت یا سایز سایدبار. |
| **دکمه بازنشانی** | بازگرداندن سریع فونت، اندازه فونت و تراز سایدبار به مقادیر پیش‌فرض. |
| **دکمه‌های هدر (پوسته و زبان)** | تغییر آنی بین پوسته **روشن/تاریک** و تغییر زبان رابط پاپ‌آپ بین **فارسی (`فا`)** و **انگلیسی (`EN`)**. |

> تمام تنظیمات به‌صورت محلی در `chrome.storage.local` ذخیره شده و به‌طور خودکار بین همه‌ی تب‌های باز ChatGPT همگام‌سازی می‌شوند.

---

## معماری فنی و بهینه‌سازی عملکرد

### ساختار پروژه

```text
ChatGPT-RTL-Support/
├── manifest.json              # پیکربندی Manifest V3، مجوزهای حداقلی و CSP سخت‌گیرانه
├── background.js              # Service Worker سبک برای مقداردهی اولیه و مهاجرت تنظیمات
├── content.js                 # موتور اصلی و فوق‌سریع تشخیص و اعمال RTL در صفحات ChatGPT
├── popup.html                 # ساختار معنایی و دسترس‌پذیر پاپ‌آپ (دیزاین سیستم روا)
├── popup.css                  # توکن‌های طراحی Rava CRM، پوسته روشن/تاریک و فونت محلی
├── popup.js                   # کنترلر پاپ‌آپ، دسته‌بندی هوشمند فونت‌ها و i18n
├── assets/
│   ├── fonts/                 # فایل‌های محلی Vazirmatn (Medium / Bold / Black)
│   └── img/logo.png           # آیکون افزونه
├── diagnostics/
│   ├── live_dom_probe.js      # ابزار تشخیصی امن DOM (بدون ثبت متن گفتگو)
│   └── README_FA.md           # راهنمای استفاده از ابزار تشخیصی
├── tests/
│   ├── test_mock_browser.py   # تست رگرسیون موتور RTL و پاپ‌آپ در Chromium
│   ├── test_dom_probe_v162.py # تست ساختار DOM بدون wrapper و استریم
│   ├── test_auto_reconcile.py # تست بازیابی خودکار و بازسازی ریشه DOM
│   └── requirements.txt       # وابستگی‌های تست (Playwright)
├── docs/
│   └── MAINTENANCE_FA.md      # راهنمای نگهداری و توسعه
└── .github/workflows/
    └── rtl-regression.yml     # پایپ‌لاین CI برای بررسی سینتکس، مانیفست و تست‌های Chromium
```

### بهینه‌سازی‌های عملکردی در نسخه ۲.۰.۰

1. **اسکنر کد کاراکتری `O(1)` در بهترین حالت:** جایگزینی Regexها با حلقه‌ی سبک بررسی `charCodeAt` که با دیدن نخستین کاراکتر فارسی/عربی/عبری فوراً متوقف می‌شود و با سقف امن اسکن (`4096` کاراکتر) از کندی روی بلوک‌های غول‌پیکر جلوگیری می‌کند.
2. **حذف پردازش‌های تکراری (Single-Pass Deduplication):** استفاده از `Set` عناصر دیده‌شده در هر چرخه و حذف فرزندان تودرتو از صف `pending` پیش از اجرا، به‌طوری که هیچ گره‌ای دوبار پردازش نمی‌شود.
3. **مسیر سریع استریم (Streaming Fast Path):** هنگام تغییر متن در یک پاراگراف در حال استریم، فقط همان بلوک هدف به‌روزرسانی می‌شود و از اسکن مجدد کل تاریخچه گفتگو جلوگیری می‌گردد.
4. **فیلتر گره‌های غیرمتنی در `MutationObserver`:** نادیده‌گرفتن فوری تغییرات `SVG`، انیمیشن آیکون‌ها، `script`، `style` و `canvas` در همان لحظه‌ی ورود رویداد.
5. **همگام‌سازی با فریم رندر (`requestAnimationFrame`):** دسته‌بندی تغییرات DOM و اعمال آن‌ها همگام با فریم نقاشی مرورگر برای جلوگیری از Layout Thrashing و لرزش صفحه؛ همچنین Throttle کردن اسلایدر اندازه فونت با `rAF`.
6. **توقف کامل در پس‌زمینه:** خاموش شدن خودکار تایمر بازبینی دوره‌ای هنگام غیرفعال بودن تب (`document.visibilityState === 'hidden'`) و بازیابی آنی هنگام بازگشت کاربر به تب.
7. **بهینه‌سازی CSS:** حذف سلکتورهای پرهزینه مانند `main pre *` و جایگزینی با قواعد دقیق‌تر و سازگار با فهرست‌ها، جدول‌ها و نقل‌قول‌های RTL.

---

## امنیت و حریم خصوصی

### اصول امنیتی پیاده‌سازی‌شده

- **اصل کمترین دسترسی (Least Privilege):** مجوز گسترده و غیرضروری `tabs` حذف و با `activeTab` جایگزین شده است تا افزونه هیچ دسترسی‌ای به تاریخچه مرور یا آدرس سایر تب‌های شما نداشته باشد.
- **سیاست امنیتی محتوای سخت‌گیرانه (CSP):** اعمال `script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none';` در صفحات افزونه.
- **ضدعفونی نام فونت (CSS Sanitization):** اعتبارسنجی دقیق نام فونت‌ها برای جلوگیری از تزریق کاراکترهای کنترلی یا دستورهای CSS مخرب.
- **اعتبارسنجی فرستنده پیام‌ها:** بررسی `sender.id === chrome.runtime.id` در شنونده پیام‌های `content.js`.
- **بدون منابع خارجی و بدون ردیابی:** تمام فونت‌ها و آیکون‌های پاپ‌آپ به‌صورت کاملاً محلی بسته‌بندی شده‌اند، هیچ درخواست شبکه‌ای ارسال نمی‌شود، و در نصب یا به‌روزرسانی هیچ تب تبلیغاتی یا لینک ردیابی باز نمی‌گردد.

### جدول شفافیت مجوزها (Permissions)

| مجوز | دلیل استفاده | دسترسی به داده شخصی |
| --- | --- | --- |
| `storage` | ذخیره محلی تنظیمات کاربر (روشن/خاموش، فونت، اندازه، سایدبار، پوسته و زبان) | خیر — فقط ذخیره محلی در مرورگر خودتان |
| `activeTab` | تشخیص اینکه آیا تب فعلی هنگام باز کردن پاپ‌آپ مربوط به ChatGPT است یا خیر | خیر — بدون دسترسی به تاریخچه یا سایر تب‌ها |
| `scripting` | تزریق `content.js` در تب‌های ChatGPT که پیش از نصب افزونه باز بوده‌اند | خیر — محدود به دامنه‌های مجاز ChatGPT |
| `fontSettings` | خواندن فهرست نام فونت‌های نصب‌شده روی سیستم شما برای انتخابگر فونت | خیر — فقط در حافظه محلی مرورگر |
| `host_permissions` (`chatgpt.com`, `chat.openai.com`) | اجرای اسکریپت اصلاح جهت متن صرفاً روی سایت ChatGPT | خیر — هیچ متنی ذخیره یا به خارج ارسال نمی‌شود |

### سیاست حفظ حریم خصوصی (Privacy Policy)

افزونه **ChatGPT RTL Support** هیچ‌گونه اطلاعات شخصی، متن گفتگوها، تاریخچه مرور، کوکی یا داده‌ی تحلیلی (Analytics/Telemetry) را جمع‌آوری، ذخیره یا به هیچ سروری ارسال نمی‌کند. تمامی تحلیل‌های تشخیص جهت متن به‌صورت ۱۰۰٪ محلی داخل مرورگر شما انجام می‌شود.

---

## عیب‌یابی و اجرای تست‌ها

### رفع مشکلات رایج

| مشکل | راه‌حل |
| --- | --- |
| پس از نصب یا به‌روزرسانی تغییری روی تب باز نمی‌بینید | تب `chatgpt.com` را یک‌بار Reload کنید و در `chrome://extensions` از فعال بودن فقط یک نسخه از افزونه مطمئن شوید. |
| فونت انتخاب‌شده تغییر نکرده است | مطمئن شوید کلید اصلی افزونه روی حالت **فعال** است و فونت مورد نظر از حروف فارسی پشتیبانی می‌کند (فونت‌های فارسی نصب‌شده در گروه اول لیست نمایش داده می‌شوند). |
| در ساختار جدید ChatGPT بخشی از متن چپ‌چین مانده است | از ابزار تشخیصی امن `diagnostics/live_dom_probe.js` (طبق [راهنمای تشخیصی](diagnostics/README_FA.md)) استفاده کنید و فقط خروجی ساختاری (بدون متن چت) را در [Issues](https://github.com/inforastegar/ChatGPT-RTL-Support/issues) ثبت نمایید. |

### اجرای تست‌های خودکار (Playwright + Chromium)

```bash
# بررسی سینتکس جاوااسکریپت
for f in content.js popup.js background.js diagnostics/live_dom_probe.js; do
  node --check "$f"
done

# نصب وابستگی‌ها و اجرای تست‌های رگرسیون مرورگر
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
python3 tests/test_mock_browser.py
python3 tests/test_dom_probe_v162.py
python3 tests/test_auto_reconcile.py
```

---

## تاریخچه تغییرات (Changelog)

- **v2.0.1**
  - تنظیم **وزیرمتن (Vazirmatn)** داخلی به عنوان فونت پیش‌فرض افزونه از طریق `web_accessible_resources` (بدون نیاز به نصب جداگانه روی سیستم).
  - اعمال یکپارچه فونت در **سراسر سایت ChatGPT** (چت، سایدبار، تنظیمات، دیالوگ‌ها، منوها، هدر و کادر تایپ) با بازنویسی متغیرهای CSS رسمی ChatGPT (`--font-sans`، `--font-content`، `--font-ui-family` و...) و حفظ کامل فونت کدها و فرمول‌ها.
  - افزودن گزینه «فونت اصلی ChatGPT (بدون تغییر)» در انتخابگر فونت پاپ‌آپ.
- **v2.0.0**
  - بازطراحی کامل پاپ‌آپ بر پایه‌ی **دیزاین سیستم سی‌آرام روا (Rava CRM)** با فونت محلی `Vazirmatn`، پشتیبانی از Dark Mode، رابط دوزبانه (`FA`/`EN`) و پیش‌نمایش زنده فونت.
  - حذف لینک `Buy Me a Coffee` و پاکسازی فایل‌های منسوخ و غیرضروری.
  - سخت‌سازی امنیتی: جایگزینی `tabs` با `activeTab`، افزودن CSP سخت‌گیرانه، اعتبارسنجی فرستنده پیام‌ها، ضدعفونی نام فونت و حذف باز شدن خودکار تب خارجی در نصب/آپدیت.
  - بازنویسی موتور عملکردی `content.js`: اسکنر سریع بدون Regex، حذف پردازش تکراری، مسیر سریع استریم، توقف تایمر در تب‌های پس‌زمینه، پشتیبانی RTL از لیست‌ها/جدول‌ها/نقل‌قول‌ها، حفظ فونت و سایز هنگام بازسازی ریشه DOM و عدم تاثیر متن داخل `<code>` روی جهت پاراگراف.
  - بازنویسی کامل مستندات و توسعه تست‌های خودکار.
- **v1.6.3** — بازبینی خودکار و مستقل از پاپ‌آپ، افزودن تست‌های CI با Chromium و مستندات نگهداری.
- **v1.6.2** — پشتیبانی از DOM بدون wrapper پیام در نسخه‌های جدید ChatGPT.
- **v1.6.1** — اصلاح ذخیره حالت On/Off، انتخاب فونت سیستم، اندازه فونت و تراز سایدبار.
- **v1.4.5** — افزودن پشتیبانی فونت Vazirmatn.

---

## مشارکت، پشتیبانی و مجوز

- **گزارش باگ یا پیشنهاد ویژگی:** [GitHub Issues](https://github.com/inforastegar/ChatGPT-RTL-Support/issues)
- **راهنمای نگهداری و توسعه:** [docs/MAINTENANCE_FA.md](docs/MAINTENANCE_FA.md)
- **تماس:** `business.rezarastegar@gmail.com`
- **مجوز انتشار:** منتشرشده تحت مجوز متن‌باز [MIT License](LICENSE.txt).

</div>

---

## English Documentation

### Overview

**ChatGPT RTL Support** is an open-source, privacy-first, high-performance Manifest V3 Chrome extension that brings seamless Right-to-Left (**Persian, Arabic, Hebrew**) formatting to **ChatGPT** (`chatgpt.com` and `chat.openai.com`).

### Key Features

- **Smart Per-Block Direction Detection:** Automatically detects RTL/LTR per paragraph, heading, list, blockquote, table cell, and composer input—even during live streaming and SPA navigation without opening the popup.
- **Code & Math Isolation:** Keeps code blocks (`<pre>`), inline code (`<code>`), `<kbd>`, and math (`KaTeX`, `MathJax`, `<math>`) strictly LTR and isolated, preventing Persian/Arabic strings inside inline code from flipping English paragraphs.
- **Site-Wide Bundled Vazirmatn Font (Default):** Ships with locally bundled **Vazirmatn** as the default font and applies it consistently across the **entire ChatGPT interface** (chat messages, sidebar, settings modals, menus, header, and composer) while keeping code blocks and math formulas untouched. Users can also pick ChatGPT's native font or any locally installed system font with a live preview.
- **Sidebar Alignment Control:** Align ChatGPT sidebar conversation titles (`Auto`, `Right`, or `Left`) without altering native sidebar typography or layout.
- **Modern Accessible Popup UI:** Built with the **Rava CRM Design System** (locally bundled `Vazirmatn` font, Light/Dark themes, FA/EN UI language toggle, full keyboard & ARIA accessibility).
- **High Performance:** Zero-regex char-code direction scanner, single-pass DOM deduplication, streaming fast path, `requestAnimationFrame` batching, and automatic background heartbeat pause when tabs are hidden.

### Installation (Developer Mode)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/inforastegar/ChatGPT-RTL-Support.git
   ```
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the repository directory containing `manifest.json`.
4. Reload any open `chatgpt.com` tabs.

### Security & Privacy Policy

- **Zero Data Collection:** No personal data, prompts, chat content, browsing history, or telemetry is ever collected or transmitted. All processing happens 100% locally in your browser.
- **Least-Privilege Permissions:** Uses only `storage`, `activeTab`, `scripting`, `fontSettings`, and host permissions strictly scoped to `https://chatgpt.com/*` and `https://chat.openai.com/*`.
- **Hardened MV3 Setup:** Strict extension CSP, CSS font-name sanitization, message sender verification, and zero third-party CDNs or unsolicited external tabs.
- **Contact:** `business.rezarastegar@gmail.com` · Licensed under [MIT](LICENSE.txt).
