import type { Locale } from "../../config";
const labels: Record<Locale, Record<string,string>> = {
 en:{title:"Notification center",loading:"Loading notifications…",empty:"No notifications yet.",unavailable:"Could not load notifications.",open:"Open center",notifications:"Notifications",messages:"Messages",newMessage:"New message",unreadMessages:"unread message(s) — open Messages",noNewMessages:"No new messages"},
 fr:{title:"Centre de notifications",loading:"Chargement des notifications…",empty:"Aucune notification pour le moment.",unavailable:"Impossible de charger les notifications.",open:"Ouvrir le centre",notifications:"Notifications",messages:"Messages",newMessage:"Nouveau message",unreadMessages:"message(s) non lu(s) — ouvrir les messages",noNewMessages:"Aucun nouveau message"},
 ar:{title:"مركز الإشعارات",loading:"جارٍ تحميل الإشعارات…",empty:"لا توجد إشعارات بعد.",unavailable:"تعذر تحميل الإشعارات.",open:"فتح المركز",notifications:"الإشعارات",messages:"الرسائل",newMessage:"رسالة جديدة",unreadMessages:"رسالة غير مقروءة — افتح الرسائل",noNewMessages:"لا توجد رسائل جديدة"}
}; export default labels;
