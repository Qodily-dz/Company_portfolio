import type { Locale } from "../../config";
const labels: Record<Locale, Record<string,string>> = {
 en:{workspace:"Workspace search",placeholder:"Search workspace…",results:"Search results",minimum:"Enter at least two characters.",searching:"Searching…",none:"No results found.",unavailable:"Search unavailable. Try again.",go:"Go to search page ↗",previous:"Previous",next:"Next"},
 fr:{workspace:"Recherche espace",placeholder:"Rechercher dans l’espace…",results:"Résultats de recherche",minimum:"Saisissez au moins deux caractères.",searching:"Recherche…",none:"Aucun résultat.",unavailable:"Recherche indisponible. Réessayez.",go:"Ouvrir la page de recherche ↗",previous:"Précédent",next:"Suivant"},
 ar:{workspace:"بحث مساحة العمل",placeholder:"البحث في مساحة العمل…",results:"نتائج البحث",minimum:"أدخل حرفين على الأقل.",searching:"جارٍ البحث…",none:"لا توجد نتائج.",unavailable:"البحث غير متاح. حاول مرة أخرى.",go:"فتح صفحة البحث ↗",previous:"السابق",next:"التالي"}
}; export default labels;
