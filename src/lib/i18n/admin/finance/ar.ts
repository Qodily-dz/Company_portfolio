import type { AdminCopy } from "../types";
const copy: AdminCopy = { title: "المالية", description: "تتبع حركة الأموال وحافظ على سجل مالي واضح.", labels: { record: "تسجيل معاملة", export: "تصدير", income: "الإيرادات", expenses: "المصروفات", net: "صافي الحركة", pending: "قيد الانتظار", history: "سجل المعاملات", csv: "تنزيل CSV", pdf: "طباعة / حفظ PDF" }, statuses: { PLANNED: "مخططة", PENDING: "قيد الانتظار", SETTLED: "مسددة", VOIDED: "ملغاة" }, errors: { load: "تعذر تحميل البيانات المالية." } };
export default copy;
