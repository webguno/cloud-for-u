# 🗂️ MS Point — File Manager PWA v2.0

A modern Android-style cloud file manager. React 18 + TypeScript + Vite + Tailwind + Supabase + PWA.

---

## ✅ Step 1 — Supabase Setup

### 1.1 Create Project
Go to [supabase.com](https://supabase.com) → New Project → copy **Project URL** and **anon key** from Settings → API.

### 1.2 Enable Email Auth
Authentication → Providers → Email (enable). Optionally disable "Confirm email" for testing.

### 1.3 Create Storage Bucket (run in SQL Editor)
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-files', 'user-files', false);

CREATE POLICY "Users upload own files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'user-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users read own files" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'user-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users delete own files" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'user-files' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## ✅ Step 2 — Local Dev

```bash
npm install
cp .env.example .env
# Edit .env with your Supabase URL and anon key
npm run dev
```

## ✅ Step 3 — Build & Deploy

```bash
npm run build
# Deploy /dist to Vercel, Netlify, or GitHub Pages
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as env vars
```

---

## Features
- Login, Register, Logout (Supabase Auth)
- Multi-file upload with drag & drop
- Image/Video/Audio inline preview
- Download, Delete with confirmation
- Search + filter by file type
- Grid & List view toggle
- PWA — installable on mobile & desktop
- Framer Motion animations throughout
- Toast notifications
- Fully responsive (mobile-first, desktop-friendly)

Built by Web.Guno · MS Point v2.0
