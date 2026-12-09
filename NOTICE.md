# اطلاعیه حقوقی، انتساب و مجوزها (NOTICE)

این مخزن تحت مجوز **GNU General Public License Version 3.0 (GPL-3.0)** منتشر می‌شود و از مخزن بالادستی [`CVL-UT/Tehran-Thesis-FNST`](https://github.com/CVL-UT/Tehran-Thesis-FNST) منشعب و مدرن‌سازی شده است.

---

## ۱. تفکیک کدها و آثار

### الف) کدهای اصلی بالادستی (بدون تغییر یا حفظ‌شده با مرجع)
- فایل‌های اولیه شاخه اصلی (`main.tex`، پوشه `tex/`، `build.sh`، `latexmkrc`، `code/MatlabExample.m` و دارایی‌های پوشه `img/`).
- نویسندگان و مشارکت‌کنندگان پیشین که حق نشر آن‌ها به‌طور کامل حفظ می‌شود:
  - **Vafa Khalighi** (`xepersian-thesis.cls`, 2008–2011)
  - **Vahid Damanafshan** (`Tabriz_thesis`, 2011–2012)
  - **Mahmood Amintoosi** (`IUST-Thesis`, 2012)
  - **Sina Momken** (`tehran-thesis`, 2017–)
  - **Hadi Safari** (`tehran-thesis`, 2019–)
  - **Matin Moradi** (`CVL-UT/Tehran-Thesis-FNST`, 2026)

### ب) کدهای تغییریافته از بالادست (تحت GPL-3.0)
- `templates/core/tehran-thesis.cls`: ارتقا برای پشتیبانی کامل از هر سه مقطع کارشناسی، کارشناسی ارشد و دکتری، نمایش اساتید مشاور در صفحه عنوان داخلی، عنوان احترام قابل تنظیم، نام داینامیک دانشکدگان/دانشکده، داوران متعدد دکتری، صفحه مقالات مستخرج و حالت انگلیسی‌زبان (`enmain`).
- `templates/core/glossaries-settings.tex`، `templates/core/build.sh` و `templates/core/latexmkrc`: مستندسازی و بهبود اجراپذیری چندسکویی.

### ج) کدهای جدید اضافه‌شده در نسخهٔ مدرن‌سازی ۲۰۲۶ (تحت GPL-3.0)
- `config/`: پروفیل‌های پیکربندی ساختاریافته دانشگاه تهران، سه مقطع و دانشکده‌ها.
- `generator/`: موتور تولید پروژه LaTeX، ایمن‌سازی ورودی، دستیار اعتبارسنجی و بسته‌بندی ZIP در سمت کاربر.
- `web/`: اپلیکیشن وب مدرن فارسی RTL مبتنی بر React + Vite + TypeScript.
- `tests/` و `scripts/`: تست‌های خودکار، بررسی یکپارچگی ZIP و اسکریپت‌های کامپایل و نمونه‌سازی.
- `docs/`: مستندات پژوهشی مقررات، معماری فنی و راهنماهای فارسی/انگلیسی.

---

## ۲. مجوز فونت‌ها و بسته‌های واسط

| مجموعه / بسته | وضعیت مجوز | توضیحات |
| :--- | :--- | :--- |
| **Vazirmatn** (`@fontsource/vazirmatn`) | **SIL OFL 1.1** | استفاده در رابط کاربری وب (بسته‌بندی محلی بدون نیاز به CDN خارجی). |
| **XB Niloofar** (`font/XB Niloofar*.ttf`) | **SIL OFL 1.1** | مجموعه X Series 2 (Irmug, 2008) — تائیدشده از متادیتای فونت. |
| **XB Titre** (`font/XB Titre*.ttf`) | **GNU GPL** | مجموعه X Series 2 (Irmug.org, 2007) — تائیدشده از متادیتای فونت. |
| **Liberation Serif / Sans / Mono** | **SIL OFL 1.1** | Google / Red Hat — معادل آزاد Times New Roman. |
| **Junicode** (`font/Junicode*.ttf`) | **SIL OFL 1.1** | Peter S. Baker (1998–2018). |
| **IRLotusICEE / IRTitr** (`font/IR*.ttf`) | **برگرفته از IRFonts (SCICT / ITO)** | موجود در مخزن بالادستی `CVL-UT/Tehran-Thesis-FNST`؛ مجموعه IRFonts در سال ۲۰۲۲ توسط سازمان فناوری اطلاعات ایران (ITO) تحت مجوز SIL OFL آزادسازی شده است. |

---

## ۳. سلب‌مسئولیت برندینگ دانشگاه تهران

نام تجاری پروژه **«تهران تز — نسخهٔ جامعه کاربری (Tehran Thesis — Community Edition)»** است. این وب‌سایت و موتور تولید پروژه، **تأییدیه رسمی دانشگاه تهران را ندارد**. فایل‌های آرم دانشگاه (`img/logo.png` و `img/logo-en.png`) صرفاً برای قالب‌بندی استاندارد فایل‌های پایان‌نامه دانشجویان از مخزن دانشگاهی بالادستی حفظ شده‌اند و در رابط کاربری وب‌سایت برای جلوگیری از القای تأییدیه رسمی استفاده نشده‌اند.
