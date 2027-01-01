# Lentera

Aplikasi pendamping belajar (tim PROMPT ZERO). React + Vite, dengan Supabase sebagai backend.

## Menjalankan

```bash
npm install
npm run dev     # tanpa .env: mode demo (data di browser, AI berupa balasan contoh)
npm test        # tes database, fungsi AI, dan logika aplikasi
npm run build
```

Mode demo hanya ada di `npm run dev`. Build produksi wajib punya konfigurasi Supabase.

## Memasang backend Supabase

1. **Cadangkan database** bila sudah berisi data.
2. SQL Editor: jalankan `supabase/schema.sql` (lewati bila sudah pernah), lalu `supabase/migrations/002_secure_backend.sql`, `supabase/migrations/003_api_grants.sql`, `supabase/migrations/004_device_push_notifications.sql`, dan `supabase/migrations/005_upload_limit_15mb.sql` (batas upload foto 15 MB).
3. Salin `.env.example` menjadi `.env`, isi URL dan anon key.
4. Pasang fungsi AI dan **token AI**:

   ```bash
   npx supabase login
   npx supabase link --project-ref ID_PROYEK
   npx supabase secrets set THIRTY_API_KEY=token_kamu
   npx supabase functions deploy ai
   ```

   Token juga bisa diisi lewat Dashboard -> Edge Functions -> Secrets, dengan nama `THIRTY_API_KEY`.

5. Authentication -> URL Configuration: masukkan alamat aplikasi ke Site URL / Redirect URLs (dipakai reset password dan login Google).

### Secret fungsi AI

| Nama | Wajib | Bawaan |
| --- | --- | --- |
| `THIRTY_API_KEY` | ya | - |
| `AI_BASE_URL` | tidak | `https://api.thirtystore.com/v1` |
| `AI_MODEL` | tidak | `deepseek-v4.1-flash` |
| `ALLOWED_ORIGIN` | tidak | `*` (isi domain aplikasi untuk produksi) |

## Catatan

- Token AI tidak boleh ditaruh di `.env` frontend, kode, atau chat. Bila pernah tersebar, ganti.
- Poin AI: 200 per akun, 5 per permintaan, belum ada isi ulang otomatis. Isi manual di SQL Editor:
  `update public.profiles set ai_points = 200 where email = 'email@pelajar';`
- Pengingat terjadwal memakai `pg_cron`. Bila tidak aktif, pengingat dibuat saat aplikasi dibuka.
