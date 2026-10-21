# Panduan Setup Firebase & Firestore untuk Portofolio

Sistem panel admin telah disiapkan dengan Firebase Authentication & Cloud Firestore.
Website Anda **100% siap dideploy ke Vercel** tanpa memerlukan server backend tambahan!

---

## Langkah 1: Buat Proyek Firebase (Gratis)
1. Buka [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Klik **"Add Project"** (atau Buat Proyek), beri nama misalnya `yohan-portofolio`.
3. Matikan Google Analytics (opsional) lalu klik **Create Project**.

---

## Langkah 2: Aktifkan Email/Password Login
1. Di menu sidebar kiri Firebase Console, klik **Build** -> **Authentication**.
2. Klik **Get Started**.
3. Di tab **Sign-in method**, pilih **Email/Password** -> Aktifkan toggle **Enable** -> Klik **Save**.
4. Di tab **Users**, klik **Add User** untuk membuat akun admin Anda:
   - **Email**: Email Anda (misal `admin@portofolio.com` atau email pribadi Anda).
   - **Password**: Password rahasia Anda.

---

## Langkah 3: Aktifkan Cloud Firestore Database
1. Di menu sidebar kiri, klik **Build** -> **Firestore Database**.
2. Klik **Create Database**.
3. Pilih lokasi server (misal `asia-southeast2` Jakarta atau `asia-southeast1` Singapore).
4. Pilih **Start in production mode** -> Klik **Create**.

---

## Langkah 4: Pasang Security Rules (Kunci Keamanan)
Buka tab **Rules** pada Firestore Database Anda, lalu tempel kode keamanan berikut:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Koleksi Proyek Portofolio
    match /projects/{projectId} {
      // Pengunjung web hanya boleh membaca
      allow read: if true;
      // Hanya admin yang sudah login yang boleh menambah, mengedit, atau menghapus
      allow write: if request.auth != null;
    }

    // Koleksi Pesan dari Formulir Kontak
    match /messages/{messageId} {
      // Pengunjung web boleh mengirim pesan
      allow create: if true;
      // Hanya admin yang sudah login yang boleh membaca atau menghapus pesan
      allow read, delete: if request.auth != null;
    }

    // Koleksi Pengaturan Profil / Biodata Developer
    match /settings/{settingId} {
      // Pengunjung web boleh membaca data profil
      allow read: if true;
      // Hanya admin yang boleh memperbarui profil
      allow write: if request.auth != null;
    }
  }
}
```
Klik **Publish**.

---

## Langkah 5: Salin Kunci Konfigurasi ke Proyek Anda
1. Di Firebase Console, klik ikon gear ⚙️ (**Project settings**) di pojok kiri atas.
2. Scroll ke bawah ke bagian **Your apps** -> Klik ikon Web `</>` -> Beri nama app (misal `Web Porto`).
3. Anda akan melihat blok konfigurasi JavaScript:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
4. Buka file [firebase-config.js](file:///c:/Users/Leunn/Web_portofolio/firebase-config.js) di proyek Anda dan ganti nilainya dengan milik Anda.

---

## Cara Menggunakan Panel Admin
1. Buka file `admin.html` di browser Anda (atau buka URL `https://your-domain.vercel.app/admin.html` setelah dideploy).
2. Tautan ke halaman admin juga tersedia di footer website (`index.html`) bertanda gembok 🔒.
3. Masukkan email & password yang sudah Anda buat di Langkah 2.
4. Di dashboard admin, Anda dapat:
   - **Menambah, mengedit, dan menghapus proyek**: Proyek yang ditambahkan akan langsung otomatis muncul di website utama secara *real-time*.
   - **Melihat Pesan Masuk**: Setiap pesan yang dikirim pengunjung melalui formulir kontak akan langsung masuk ke tab *Inbox Pesan Masuk*.
