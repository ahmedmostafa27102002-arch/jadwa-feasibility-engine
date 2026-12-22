# جدوى — أداة إعداد الجداول المالية لدراسات الجدوى (Jadwa Feasibility Engine)

[![CI](https://github.com/ahmedmostafa27102002-arch/jadwa-feasibility-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmedmostafa27102002-arch/jadwa-feasibility-engine/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black.svg)](https://jadwa-feasibility-engine.vercel.app)

أداة ويب عربية احترافية لإعداد الجداول المالية الكاملة لدراسات الجدوى الاقتصادية والمالية، مع حساب تلقائي للقوائم المالية الثلاث، نقطة التعادل، فترة الاسترداد، معدل العائد الداخلي (`IRR`)، صافي القيمة الحالية (`NPV`)، وجدول خدمة القرض البنكي، مع تصدير مباشر إلى **Word (`.docx`)** و **Excel (`.xlsx`)** و **PDF**.

> **Arabic-first Feasibility Study Financial Engine (React 19 + TypeScript + Vite):** Generates 5-year pro forma financial statements (Income Statement, Cash Flow, and balanced Balance Sheet), loan amortization schedules, break-even analysis, Payback Period, IRR, and NPV — with a real-time What-If simulator, multi-currency support, side-by-side study comparison, Egyptian market templates (ceramics, cafe, nursery, pharmacy, clinic, and more), and one-click export to RTL **Word (`.docx`)**, multi-sheet **Excel (`.xlsx`)**, and **PDF**.
>
> 🔗 **Live Demo:** https://jadwa-feasibility-engine.vercel.app

## أبرز المميزات (Key Features)
- **نماذج جاهزة قابلة للتخصيص:** تشمل 5 قوالب للسوق المصري (معرض سيراميك، كافيه، حضانة، صيدلية، عيادة)، بالإضافة إلى نموذج مشروع التخرج (مركز التخاطب وتنمية المهارات وتعديل السلوك بالزقازيق — `BUS-37`)، ونموذج ورشة تصنيع هياكل معدنية، ونموذج مشروع عام.
- **مكتبة الدراسات والمقارنة:** حفظ وإدارة أكثر من دراسة جدوى مع جدول مقارنة جنباً إلى جنب (`side-by-side comparison`).
- **دعم العملات المتعددة:** اختيار العملة المناسبة لدراستك مع تحديث فوري لكل الجداول والتقارير.
- **القوائم المالية الأكاديمية (5 سنوات):** قائمة الدخل التقديرية، قائمة التدفقات النقدية، والميزانية العمومية التقديرية المتوازنة محاسبياً.
- **هيكل التمويل والقرض البنكي:** حساب تلقائي لجدول الأقساط والفوائد المتناقصة وأثر الرفع المالي على `Equity IRR`.
- **محاكي السيناريوهات الفوري (What-If Simulator):** اختبار تأثير تغيير الأسعار أو المصروفات أو نسبة التشغيل لحظياً.
- **تصدير احترافي:** توليد تقرير **Word (`.docx`)** عربي كامل من اليمين لليسار مع صفحة غلاف وهوية بصرية، وتصدير **Excel (`.xlsx`)** متعدد الشيتات، وطباعة **PDF**.

## التشغيل المحلي (Local Setup)
```bash
npm install
npm run dev
```

## التقنيات المستخدمة (Tech Stack)
- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **Exports:** `docx` (تقارير Word) + `xlsx` (ملفات Excel)

## الرخصة (License)
هذا المشروع مرخص تحت رخصة **[MIT License](LICENSE)** — راجع ملف `LICENSE` للتفاصيل.

---
إعداد: **أحمد مصطفى (Ahmed Mostafa)** — [Portfolio](https://ahmedmostafa27102002-arch.github.io) · [GitHub](https://github.com/ahmedmostafa27102002-arch)
