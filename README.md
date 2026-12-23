# NoteKeeper
Aplikasi catatan dan daftar tugas persisten (*persistent app*) yang dibangun menggunakan **React Native** dan **Expo**. Aplikasi ini menerapkan operasi **CRUD** lengkap yang datanya disimpan secara lokal menggunakan **AsyncStorage**, sehingga seluruh catatan, statistik, serta preferensi tema *Dark Mode* tetap tersimpan meskipun aplikasi ditutup sepenuhnya.

## Identitas Pembuat
- Nama : Bryan Stevenson Leonardo
- Nim : 253303620006
- Program Studi : Sistem Informasi

## Fitur Utama

### Level 1 — Fitur Wajib (Core)
- **CREATE:** Menambahkan catatan baru melalui `TextInput` dengan validasi penolakan input kosong (`Alert`).
- **READ:** Memuat data catatan tersimpan secara otomatis saat aplikasi dibuka menggunakan `useEffect` dan `JSON.parse`.
- **DELETE:** Menghapus catatan dari daftar (`filter`) dan langsung menyinkronkan perubahan ke `AsyncStorage`.
- **Persistensi AsyncStorage:** Seluruh data disimpan menggunakan `JSON.stringify` setiap kali terjadi perubahan state, sehingga terbukti bertahan setelah aplikasi ditutup paksa (*force close*).
- **Daftar Catatan (`FlatList`):** Menampilkan daftar catatan secara efisien dilengkapi `keyExtractor`.
- **Empty State:** Menampilkan pesan ramah (`ListEmptyComponent`) ketika belum ada catatan atau saat hasil pencarian kosong.

### Level 2 — Fitur Pengembangan
- **UPDATE / Edit:** Mengetuk catatan untuk menandai status selesai (dicoret) serta tombol edit (`✏️`) yang membuka `Modal` untuk mengubah teks catatan.
- **Dark Mode Tersimpan:** Tombol *toggle* tema gelap/terang (`☀️ Light` / `🌙 Dark`) yang disimpan pada key terpisah di `AsyncStorage`.
- **Search / Filter:** Kolom pencarian untuk memfilter catatan berdasarkan teks secara *real-time*.
- **Statistik Tersimpan:** Menampilkan penghitung catatan **Aktif**, **Selesai**, dan **Total Dibuat** yang ikut tersimpan di `AsyncStorage`.
- **Konfirmasi Hapus:** Menampilkan dialog `Alert` konfirmasi sebelum menghapus catatan.
- **Hapus Semua:** Tombol sapu (`🧹`) untuk membersihkan seluruh catatan tanpa menghapus pengaturan tema *Dark Mode*.

### Level 3 — Fitur Bonus
- **Kategori / Tag:** Mengelompokkan catatan berdasarkan kategori (*Umum*, *Kuliah*, *Kerja*, *Pribadi*) lengkap dengan chip filter tampilan.
- **Timestamp:** Menyimpan dan menampilkan tanggal serta waktu pembuatan secara otomatis pada setiap catatan.

## Teknologi yang Digunakan
- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- JavaScript

## Struktur Folder
```text
notekeeper/
├── .expo/
├── assets/
├── .gitignore
├── App.js
├── app.json
├── package-lock.json
├── package.json
└── README.md
```

## Cara Menjalankan Proyek
1. **Clone repositori ini**
   ```bash
   git clone [https://github.com/BryanSL32/notekeeper.git]
   ```

2. **Masuk ke direktori proyek**
   ```bash
   cd notekeeper
   ```

3. **Instal dependensi**
   ```bash
   npm install
   ```

4. **Jalankan server Expo**
   ```bash
   npx expo start
   ```

5. **Buka aplikasi**
   - Pindai kode QR menggunakan aplikasi **Expo Go** di perangkat Android atau iOS.
   - Atau tekan `a` untuk membuka di emulator Android, `i` untuk simulator iOS, dan `w` untuk menjalankan di browser web.

## Screenshot dari Handphone
<img width="280" alt="tp24 3" src="https://github.com/user-attachments/assets/02fce598-baa3-419b-ac61-f1bac870ea25" />
<img width="280" alt="tp24 2" src="https://github.com/user-attachments/assets/673bd5b8-1aa9-47aa-b3f2-81b26c5ffc25" />
<img width="280" alt="tp24 1" src="https://github.com/user-attachments/assets/3bc5e473-8d19-4f41-aedb-33a2dff90239" />
<img width="280" alt="tp24" src="https://github.com/user-attachments/assets/296de187-901f-405a-b14e-a803174a651b" />
