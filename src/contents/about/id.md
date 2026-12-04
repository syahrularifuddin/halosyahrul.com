---
title: "About"
date: 2026-11-23
description: "Tentang website ini, halosyahrul.com."
keywords: "halosyahrul, tentang website ini, situs pribadi, blog"
---

**halosyahrul.com** adalah halaman pribadi dan blog saya: sudut kecil di internet untuk tulisan, proyek, dan hal yang sedang saya kerjakan.

## Yang ada di sini
- [Blog](/blog) — catatan dan tulisan, bisa difilter berdasarkan tag.
- [Portfolio](/portfolio) — proyek pilihan beserta tautan ke source code-nya.
- [Now](/now) — ringkasan singkat hal yang sedang saya fokuskan sekarang.
- [Resume](/resume) — latar belakang saya dalam format yang bisa dicetak.
- [Docs](/docs) — design system dan content pipeline yang dipakai situs ini.

## Cara situs ini dibangun
- **SvelteKit** dan **Svelte 5**, dengan setiap halaman di-prerender menjadi HTML statis.
- **TypeScript** dan **CSS** biasa: design token sebagai custom property, style per komponen, tanpa UI framework.
- Konten **Markdown** yang diubah menjadi HTML saat build, lengkap dengan code highlighting dan rumus matematika.
- Konten dua bahasa, **Inggris** dan **Indonesia**.
- Siap PWA dengan dukungan offline, command palette, serta pencarian artikel berdasarkan judul dan deskripsi, plus filter tag.
- Dijalankan sebagai image **Docker** di belakang **Caddy**.

Source code-nya terbuka di [GitHub](https://github.com/syahrularifuddin/halosyahrul.com).
