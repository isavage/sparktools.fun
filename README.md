# sparktools.fun

> A collection of 100+ free, open-source browser utilities — all running locally on your device. Nothing leaves your browser.

**🌐 Live site:** [sparktools.fun](https://sparktools.fun)  
**📦 Repo:** [github.com/isavage/sparktools.fun](https://github.com/isavage/sparktools.fun)

<img width="1683" height="883" alt="image" src="https://github.com/user-attachments/assets/4235aea2-cd84-44b2-bbd4-175a163043d4" />

---

## ✨ Features

- **100% client-side** — all processing happens in your browser. Zero uploads, zero servers, zero tracking.
- **No sign-ups, no ads, no nonsense** — just tools that work.
- **Works offline** — once loaded, most tools don't need a network connection.
- **Privacy first** — your files and data never touch a server.
- **Self-hostable** — deploy via Docker or any static file server.

---

## 🛠️ Tools

### 🖼️ Images (16)
Image Compressor, Image Resizer, Image Cropper, Image Converter, Image Rotate & Flip, Image Filters, Image Watermark, Image Pixelate, Image Color Extractor, Screenshot Framer, Image Grid Splitter, Strip Image Metadata, Favicon Generator, SVG to PNG, Image to Base64, Base64 to Image

### 💻 Developer (25)
JSON Formatter, JSON Diff, JSON to TypeScript, JSON to CSV, CSV to JSON, SQL Formatter, Cron Parser, cURL to Fetch, URL & Query Parser, HTTP Status Codes, CIDR Subnet Calculator, CSS Gradient Generator, CSS Shadow Generator, CSS Glass Generator, CSS Border Radius Generator, Meta Tags Generator, robots.txt Generator, Chmod Calculator, Keycode Info, SVG Optimizer, Semver Checker, UUID Generator, Color Picker, Regex Tester, JWT Decoder

### 🔐 Security (7)
Password Generator, Passphrase Generator, Token Generator, TOTP Generator, Hash Generator, HMAC Generator, AES Encrypt/Decrypt

### 🔄 Converters (11)
Base64 Encoder, URL Encoder, HTML Encoder, Number Base Converter, YAML ↔ JSON, CSV to SQL, JSON to .env, Hex ↔ Text, Binary ↔ Text, Morse Code, Roman Numeral

### 📝 Text (16)
Word Counter, Case Converter, Slug Generator, List Cleaner, Text Extractor, HTML Stripper, Find & Replace, Line Numbers, Text Repeater, Reverse Text, Caesar Cipher, PII Redactor, Markdown Table Generator, Lorem Ipsum Generator, Text Diff, Markdown Preview

### 🧰 Utilities (11)
Unit Converter, QR Code Generator, Timestamp Converter, Contrast Checker, ZIP Creator, File Hash, Percentage Calculator, Aspect Ratio Calculator, Date Difference Calculator, Pomodoro Timer, Loan Calculator

### 📄 PDF (15)
PDF Merge, PDF Split, PDF Compress, PDF to Text, PDF to Images, PDF Protect, PDF Watermark, PDF Page Numbers, Images to PDF, PDF Rotate, PDF Metadata Editor, PDF Remove Pages, PDF Reorder, Text to PDF, PDF Info

---

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- npm

### Install & Run (Development)

```bash
npm ci
npm run dev
```

The dev server starts at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

Static files are output to `dist/`.

### Docker (Self-Host)

```bash
docker compose up -d
```

The container serves the app on port 8080 internally. To expose it, update `docker-compose.yml` with a host port mapping:

```yaml
ports:
  - "8080:8080"
```

---

## 🐳 Docker Deployment

The included `Dockerfile` uses a multi-stage build:
1. **Build stage** — installs dependencies and builds the static site with Vite.
2. **Serve stage** — serves the built site via `nginx:stable-alpine`.

The `docker-compose.yml` attaches to a shared `sparktools.net` Docker network, making it easy to reverse-proxy behind another nginx container:

```nginx
upstream_endpoint "sparktools.fun:8080";
```

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

### Development Setup

```bash
# Clone the repo
git clone https://github.com/isavage/sparktools.fun.git
cd sparktools.fun

# Install dependencies
npm ci

# Start the dev server
npm run dev
```

### Adding a New Tool

1. Create a new file in the appropriate `src/tools/<category>/` directory.
2. Each tool module exports a `render(containerId)` function that renders the tool's UI into the given container element.
3. Import and register your tool in `src/lib/registry.js` — add it to the `tools` array with its `id`, `name`, `desc`, `cat`, `icon`, and `render` function.
4. If your tool needs a custom SVG icon, add it to `src/lib/icons.js`.

### Guidelines

- **Keep it client-side** — no external API calls, no server-side processing. Everything must run in the browser.
- **No external dependencies** unless absolutely necessary. Prefer self-contained implementations.
- **Privacy by design** — never send user data anywhere. No analytics, no telemetry, no tracking.
- **Accessibility** — use semantic HTML, proper ARIA labels, and keyboard-navigable controls.
- **File size matters** — keep the build lean. Avoid heavy libraries when a few lines of JS will do.

### Code Style

- Vanilla JavaScript (no frameworks).
- Modern ES features are fine (the build target is modern browsers).
- Follow the existing patterns in the codebase for consistency.

### Pull Request Process

1. Fork the repo and create a feature branch.
2. Test your changes thoroughly.
3. Submit a PR with a clear description of what your tool does and why it fits.
4. Keep PRs focused — one tool or fix per PR, please.

---

## ☕ Support

If you find this project useful, consider buying me a coffee!

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-sparktools.fun-yellow?style=flat&logo=buymeacoffee)](https://www.buymeacoffee.com/varunrs101h)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
