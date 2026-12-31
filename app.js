const $ = id => document.getElementById(id);
const say = t => { $("status").textContent = t; };
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

if (isIOS && !installed) {
  $("ios").hidden = false;
  $("on").disabled = true;
  say("ต้องเปิดจากไอคอนบนหน้าจอโฮมก่อน");
} else if (!FIREBASE_CONFIG.apiKey || !FIREBASE_CONFIG.appId || !VAPID_KEY) {
  $("on").disabled = true;
  say("ยังไม่ได้ใส่ค่าใน config.js");
} else if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
  $("on").disabled = true;
  say("เบราว์เซอร์นี้ไม่รองรับแจ้งเตือน ลองเปิดด้วย Chrome");
}

$("on").onclick = async () => {
  $("on").disabled = true;
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") throw new Error("ยังไม่ได้อนุญาตแจ้งเตือน (" + perm + ")");
    say("กำลังลงทะเบียน...");
    await navigator.serviceWorker.register("firebase-messaging-sw.js");
    const reg = await navigator.serviceWorker.ready;
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    const messaging = firebase.messaging();
    const token = await messaging.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) throw new Error("ไม่ได้รับ token");
    messaging.onMessage(m => {
      const n = m.notification || {};
      say("ได้รับตอนเปิดหน้าเว็บ " + new Date().toLocaleTimeString("th-TH") + "\n" + (n.title || "") + " " + (n.body || ""));
      reg.showNotification(n.title || "ทดสอบ", { body: n.body || "", icon: "icon-192.png" });
    });
    $("token").value = token;
    $("out").hidden = false;
    $("share").hidden = !navigator.share;
    say("พร้อมแล้ว คัดลอก token ไปวางใน Firebase");
  } catch (e) {
    say("ไม่สำเร็จ: " + e.message);
    $("on").disabled = false;
  }
};
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("token").value); say("คัดลอกแล้ว"); }
  catch { $("token").select(); say("กดค้างที่ช่องข้อความเพื่อคัดลอก"); }
};
$("share").onclick = () => navigator.share({ text: $("token").value }).catch(() => {});
