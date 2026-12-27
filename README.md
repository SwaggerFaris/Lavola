# Lavola PWA

واجهة تطبيق **Lavola** (المرحلة 3) — تصميم **Midnight Purple + Wine Red / Burgundy** مع واجهة عربية (`RTL`) وأسماء أعمال إنجليزية (`LTR`).

## الملفات المطلوبة للرفع إلى GitHub Pages
ارفع هذه الملفات السبعة مباشرة في المجلد الرئيسي للمستودع (Repository root):
- `index.html`
- `manifest.json`
- `sw.js`
- `icon-180.png`
- `icon-192.png`
- `icon-512.png`
- `icon-maskable-512.png`

> ملاحظة أمنية: لا توجد أي مفاتيح API أو كلمات مرور أو روابط `/exec` داخل هذه الملفات. كل مستخدم يُدخل بيانات الاتصال مرة واحدة عند أول فتح، وتُحفظ محلياً داخل جهازه فقط.

## تفعيل GitHub Pages
1. أنشئ مستودعاً جديداً في GitHub (مثلاً `lavola`).
2. ارفع الملفات السبعة عبر **Add file → Upload files** ثم اضغط **Commit changes**.
3. ادخل **Settings → Pages**.
4. تحت **Build and deployment** اختر:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)`
5. اضغط **Save**، وانتظر دقيقة حتى يظهر رابط الموقع:
   `https://<username>.github.io/lavola/`

## تثبيت التطبيق
- **Samsung / Android (Chrome):** افتح الرابط ← القائمة (⋮) ← **تثبيت التطبيق / إضافة إلى الشاشة الرئيسية**.
- **iPhone (Safari):** افتح الرابط ← زر المشاركة ← **إضافة إلى الصفحة الرئيسية**، ثم افتح التطبيق من الأيقونة وسجّل الدخول.
