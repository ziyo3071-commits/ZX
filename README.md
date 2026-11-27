# Muzey

Mahalliy ishga tushirish:
  npm install
  ADMIN_PASSWORD="parol" node server.js
Sayt: http://localhost:3000   Admin: /admin

Muhit o'zgaruvchilari:
  ADMIN_PASSWORD  admin paroli (majburiy o'zgartiring)
  PORT            port (standart 3000)
  DATA_DIR        rasm va data.json saqlanadigan papka (hostingdagi doimiy disk yo'li, masalan /data)

Suga uchun: Dockerfile tayyor. Port 3000, DATA_DIR=/data, /data ga volume ulang.
