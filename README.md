# IT Support Akademi Garuda (PWA)

Aplikasi helpdesk untuk Customer Service (CS01 sampai CS09) dan Staff IT (SIT01 sampai SIT04), dibangun dari mockup Figma dan Revisi Laporan.

## Cara menjalankan
Tidak perlu build. Sajikan folder ini lewat web server apa saja, misalnya:

    python3 -m http.server 8080

lalu buka http://localhost:8080. Browser akan menawarkan "Install app" (PWA) dan aplikasi tetap bisa dibuka offline.

## Akun demo
- Dzakiyah (Customer Service)
- Raka Pratama, S.Kom. (Staff IT)
- Nadia Kusuma, S.T. (Staff IT, penerima tiket yang dioper)

Klik nama di sidebar atau top bar untuk ganti akun. Data tersimpan di localStorage browser; tombol "Reset data demo" di halaman masuk mengembalikannya ke kondisi awal.
Navigasi Staff IT bisa dipilih di halaman masuk: Top bar (sesuai Revisi Laporan dan halaman hi-fi) atau Sidebar (sesuai wireframe PDF).

## Struktur
- index.html, styles.css (design token dari halaman design system)
- data.js (data awal dari isi mockup), app.js (semua layar dan alur)
- manifest.webmanifest, sw.js, icons/, fonts/ (Inter, disertakan agar offline)
