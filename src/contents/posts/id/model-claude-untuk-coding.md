---
title: 'Opus Max Bukan Pilihan Terbaik untuk Coding Sehari-hari'
slug: {
  en: 'claude-models-for-coding',
  id: 'model-claude-untuk-coding'
}
date: 2026-12-17
description: 'Fable 5.2 dengan effort medium hampir sebagus Opus 5.5 xhigh untuk coding, 2,3x lebih cepat dan lebih murah per tugas yang lulus. Contekan dan setup Claude Code, berdasarkan tes dari Artificial Analysis.'
keywords: 'claude, claude code, fable 5.2, opus 5.5, sonnet 5.5, haiku 5.5, effort level, terminal-bench, artificial analysis'
tags: ['ai', 'coding']
---

Apakah kamu memakai Opus di max untuk setiap tugas coding? Kamu bisa dapat hasil lebih baik dalam waktu lebih singkat.

Kami membandingkan model Claude dengan tes independen dari [Artificial Analysis](https://artificialanalysis.ai). Pilihan terbaik untuk coding sehari-hari bukan yang paling mahal.

> **Effort** adalah seberapa lama model berpikir sebelum menjawab. Effort yang lebih tinggi lebih lambat dan memakai lebih banyak limit kamu.

## Contekan

| Kapan | Model | Effort |
|---|---|---|
| Kerja sehari-hari | Fable 5.2 | medium |
| Tanpa tes, atau berisiko untuk production | Opus 5.5 | xhigh |
| Buntu di bug yang sulit | Fable 5.2 | high |
| Helper yang hanya mencari dan membaca | Haiku 5.5 | low |

**Lewati:** Opus 5.5 max, Fable 5.2 xhigh dan Sonnet 5.5.

## Lima hal yang mengejutkan kami

Tiga yang pertama memakai Terminal-Bench, tes coding, dan membandingkan Fable 5.2 medium dengan Opus 5.5 xhigh. Dua yang terakhir memakai skor dari Intelligence Index, tes umum, jadi angkanya bukan tingkat lulus.

| | Fable 5.2 medium | Opus 5.5 xhigh |
|---|---|---|
| Tingkat lulus | 54,5% | 59,6% |
| Waktu per tugas | 6,6 menit | 15,4 menit |
| Biaya per tugas yang lulus | \$6,97 | \$10,15 |

### 1. Fable medium hampir sebagus Opus xhigh untuk coding

Di Terminal-Bench, skor Fable 54,5% dan skor Opus 59,6%. Opus menyelesaikan kira-kira 1 tugas lebih banyak dari 20.

### 2. Fable medium 2,3x lebih cepat

Fable butuh 6,6 menit per tugas, dan Opus butuh 15,4 menit. Opus tidak mengetik lebih lambat. Opus berpikir 2,4x lebih lama sebelum menjawab.

### 3. Dua kali coba Fable lebih cepat dari sekali coba Opus

Dua kali coba Fable butuh 13,2 menit, dan sekali coba Opus butuh 15,4 menit. Satu tugas yang lulus biayanya \$6,97 dengan Fable dan \$10,15 dengan Opus (ini hitungan kami).

### 4. "Max" bukan berarti terbaik

Di Intelligence Index, skor Fable high 62, dan skor Opus max 59. Fable high juga lebih murah (\$9,08 vs \$10,04) dan selesai 9 menit lebih cepat.

### 5. Beberapa pilihan adalah jebakan

Di Intelligence Index, skor Fable xhigh 62, sama dengan Fable high, tapi biayanya 63% lebih mahal. Sonnet xhigh dapat skor 50 dalam 14,7 menit, dan Fable medium dapat skor 56 dalam 6,6 menit.

## Kapan perlu bayar lebih

### Opus xhigh, saat tidak ada tes yang akan menangkap kesalahan

Opus xhigh gagal di sedikit lebih sedikit tugas. Opus xhigh gagal di 40% tugas Terminal-Bench, dan Fable medium gagal di 45%. Saat tidak ada tes yang akan menangkap kesalahan, pakai Opus xhigh.

### Fable max, saat kesalahan sangat mahal

Fable max mendapat skor Intelligence Index tertinggi (65). Tapi biayanya \$26,54 dan 41 menit per tugas, hampir 3x Fable high, hanya untuk 3 poin lebih. Pakai hanya saat kesalahan sangat mahal.

### Haiku, sebagai helper murah

Bahkan di max, Haiku hanya \$0,41 per tugas, kira-kira 9x lebih murah dari Fable medium. Haiku juga menulis 2x lebih cepat. Skor Intelligence Index-nya hanya 37, jadi beri dia pekerjaan mencari dan membaca, bukan keputusan.

## Setup di Claude Code

Butuh sekitar 2 menit.

1. Tambahkan key `model` dan `modelSettings` ke `~/.claude/settings.json`, di samping key yang sudah ada di file. Jangan tempel `{ }` terluar untuk kedua kalinya. File yang hanya berisi dua key ini terlihat seperti ini:

   ```json:~/.claude/settings.json
   {
     "model": "claude-fable-5-2",
     "modelSettings": {
       "claude-fable-5-2": { "effortLevel": "medium" },
       "claude-opus-5-5": { "effortLevel": "xhigh" }
     }
   }
   ```

   - `"model"`: setiap session baru dimulai dengan Fable 5.2.
   - `"modelSettings"`: Fable jalan di medium. Saat kamu memilih Opus lewat `/model`, Opus otomatis jalan di xhigh.

2. Kalau file punya key `"effortLevel"` di level atas, hapus. Key itu memberi satu effort ke semua model.
3. Mulai session baru, lalu ketik `/model`. Pastikan yang muncul Fable 5.2.

### Opsional: helper Haiku untuk pencarian

Buat `~/.claude/agents/scout.md` dengan isi ini:

```markdown:~/.claude/agents/scout.md
---
name: scout
description: Use proactively for read-only lookups - find files, find where code is defined or called, read logs, collect grep or git output. Not for decisions, reviews, or edits.
model: claude-haiku-5-5
effort: low
tools: Read, Grep, Glob, Bash
---

Find facts and report them with file:line. Do not edit files and do not judge whether something is a bug.
```

Setelah itu Claude bisa memberi pekerjaan pencarian ke scout, yang jalan di Haiku. Session utama kamu tetap di Fable. Untuk memaksanya, tulis "use scout to find ...".

Satu catatan: Bash membuat scout bisa menjalankan perintah apa pun, jadi "do not edit files" hanya permintaan, bukan kunci. Kalau kamu mau scout benar-benar read-only, hapus Bash dari `tools`.

### Coba selama satu minggu

Pakai perubahan ini selama satu minggu di tiket kamu sendiri. Kalau Fable lebih sering gagal daripada Opus, kembalikan baris `"model"` ke semula.

## Sumber

Semua angka dari [Artificial Analysis](https://artificialanalysis.ai). Skor dan biaya dari tes umum (Intelligence Index v5.0.2). Angka Terminal-Bench dari tes coding. Biaya per tugas yang lulus = biaya per tugas ÷ tingkat lulus Terminal-Bench.

- [Fable medium vs Opus xhigh, tes coding (Terminal-Bench, tingkat gagal)](https://artificialanalysis.ai/models/comparisons/claude-fable-5-2-medium-vs-claude-opus-5-5-xhigh)
- [Fable 5.2, semua level effort (medium, high, xhigh, max)](https://artificialanalysis.ai/models/claude-fable-5-2)
- [Opus 5.5 xhigh dan max](https://artificialanalysis.ai/models/claude-opus-5-5-xhigh)
- [Sonnet 5.5](https://artificialanalysis.ai/models/claude-sonnet-5-5)
- [Haiku 5.5](https://artificialanalysis.ai/models/claude-haiku-5-5)
