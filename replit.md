# EduSearch Portal

## Overview
Static HTML website untuk portal pencarian sekolah dengan 3 halaman. Menggunakan Tailwind CSS via CDN dan GSAP untuk animasi smooth. Mendukung dark mode dan light mode dengan transisi yang halus.

## Project Structure
```
/
├── index.html          # Hero page dengan background image
├── index-white.html    # Clean white background version
├── results.html        # Search results page
├── scripts.js          # JavaScript untuk search, suggestions, dan theme
├── replit.md           # Project documentation
└── attached_assets/    # Attached files
```

## Features

### Core Features
- **3 Halaman HTML Static**: index.html (hero), index-white.html (clean), results.html (search results)
- **Dark/Light Mode**: Toggle dengan transisi smooth, tersimpan di localStorage
- **Search Functionality**: Autocomplete suggestions dengan keyboard navigation
- **GSAP Animations**: Page load animations, hover effects, transitions
- **Responsive Design**: Mobile-first dengan Tailwind CSS
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation

### Pages
1. **index.html**: Full-screen hero dengan background image, search bar, quick access buttons
2. **index-white.html**: Clean white design dengan card centered, recent searches
3. **results.html**: Search results dengan keyword highlighting, pagination

## How to Test

### Search Functionality
1. Buka `index.html` atau `index-white.html`
2. Ketik kata kunci di search bar (contoh: "admission")
3. Gunakan Arrow Up/Down untuk navigasi suggestions
4. Tekan Enter atau klik untuk search
5. Lihat hasil di `results.html` dengan keyword yang di-highlight

### Dark/Light Mode
1. Klik icon sun/moon di pojok kanan atas
2. Theme akan berubah dengan animasi smooth
3. Pilihan tersimpan di browser (localStorage)

### Quick Access Buttons
- Klik tombol shortcut (Staff Directory, Contact, dll)
- Langsung menuju hasil pencarian

## Technical Details

### Dependencies (via CDN)
- Tailwind CSS 3.x
- GSAP 3.12.2

### Browser Support
- Chrome, Firefox, Safari, Edge (modern versions)
- Mobile responsive

### Theme Persistence
Theme disimpan di `localStorage` dengan key `theme`. Nilai: `'light'` atau `'dark'`.

## Recent Changes
- **Dec 2, 2025**: Initial project setup dengan GSAP animations dan dark/light mode support

## User Preferences
- Menggunakan bahasa Indonesia untuk konten
- GSAP untuk animasi UI/UX yang smooth
- Support dark mode dan light mode
