importScripts("config.js");
importScripts("firebase-app-compat.js");
importScripts("firebase-messaging-compat.js");
firebase.initializeApp(self.FIREBASE_CONFIG);
// ข้อความจากหน้า Firebase จะถูกแสดงให้อัตโนมัติเมื่อหน้าเว็บปิดหรืออยู่เบื้องหลัง
firebase.messaging();
