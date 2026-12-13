import type { Locale } from "../../config";
const labels: Record<Locale, Record<string,string>> = {
 en:{title:"Notification center",loading:"Loading notifications…",empty:"No notifications yet.",unavailable:"Could not load notifications.",open:"Open center",notifications:"Notifications"},
 fr:{title:"Centre de notifications",loading:"Chargement des notifications…",empty:"Aucune notification pour le moment.",unavailable:"Impossible de charger les notifications.",open:"Ouvrir le centre",notifications:"Notifications"},
 ar:{title:"مركز الإشعارات",loading:"جارٍ تحميل الإشعارات…",empty:"لا توجد إشعارات بعد.",unavailable:"تعذر تحميل الإشعارات.",open:"فتح المركز",notifications:"الإشعارات"}
}; export default labels;
