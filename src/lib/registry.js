// ===== Categories =====
export const categories = {
  images: { label: 'Images' },
  text: { label: 'Text' },
  developer: { label: 'Developer' },
  security: { label: 'Security' },
  converters: { label: 'Converters' },
  utilities: { label: 'Utilities' },
  pdf: { label: 'PDF' }
}

import { toolIcons } from './icons.js'

// ===== Images =====
import { renderImageCompress } from '../tools/images/image-compress.js'
import { renderImageResize } from '../tools/images/image-resize.js'
import { renderImageCrop } from '../tools/images/image-crop.js'
import { renderImageConvert } from '../tools/images/image-convert.js'
import { renderImageRotate } from '../tools/images/image-rotate.js'
import { renderImageFilters } from '../tools/images/image-filters.js'
import { renderImageExifStrip } from '../tools/images/image-exif-strip.js'
import { renderFaviconGenerator } from '../tools/images/favicon-generator.js'
import { renderImageWatermark } from '../tools/images/image-watermark.js'
import { renderImagePixelate } from '../tools/images/image-pixelate.js'
import { renderImagePalette } from '../tools/images/image-palette.js'
import { renderImageBorder } from '../tools/images/image-border.js'
import { renderImageSplit } from '../tools/images/image-split.js'
import { renderSvgToPng } from '../tools/images/svg-to-png.js'
import { renderImageToBase64 } from '../tools/images/image-to-base64.js'
import { renderBase64ToImage } from '../tools/images/base64-to-image.js'

// ===== Developer =====
import { renderJsonFormatter } from '../tools/developer/json-formatter.js'
import { renderJsonDiff } from '../tools/developer/json-diff.js'
import { renderJsonToCsv } from '../tools/developer/json-to-csv.js'
import { renderCsvToJson } from '../tools/developer/csv-to-json.js'
import { renderJsonToTs } from '../tools/developer/json-to-ts.js'
import { renderSqlFormatter } from '../tools/developer/sql-formatter.js'
import { renderCronParser } from '../tools/developer/cron-parser.js'
import { renderUrlParser } from '../tools/developer/url-parser.js'
import { renderHttpStatus } from '../tools/developer/http-status.js'
import { renderCidrCalculator } from '../tools/developer/cidr-calculator.js'
import { renderCssGradient } from '../tools/developer/css-gradient.js'
import { renderCssShadow } from '../tools/developer/css-shadow.js'
import { renderCssGlass } from '../tools/developer/css-glass.js'
import { renderCssBorderRadius } from '../tools/developer/css-border-radius.js'
import { renderMetaTags } from '../tools/developer/meta-tags.js'
import { renderRobotsTxt } from '../tools/developer/robots-txt.js'
import { renderCurlToFetch } from '../tools/developer/curl-to-fetch.js'
import { renderChmodCalculator } from '../tools/developer/chmod-calculator.js'
import { renderKeycodeInfo } from '../tools/developer/keycode-info.js'
import { renderSvgOptimizer } from '../tools/developer/svg-optimizer.js'
import { renderSemverChecker } from '../tools/developer/semver-checker.js'
import { renderUuidGenerator } from '../tools/developer/uuid-generator.js'
import { renderColorPicker } from '../tools/developer/color-picker.js'
import { renderRegexTester } from '../tools/developer/regex-tester.js'
import { renderJwtDecoder } from '../tools/developer/jwt-decoder.js'

// ===== Security =====
import { renderPasswordGenerator } from '../tools/security/password-generator.js'
import { renderPassphraseGen } from '../tools/security/passphrase-gen.js'
import { renderTokenGenerator } from '../tools/security/token-generator.js'
import { renderTotpGenerator } from '../tools/security/totp-generator.js'
import { renderHashGenerator } from '../tools/security/hash-generator.js'
import { renderHmacGenerator } from '../tools/security/hmac-generator.js'
import { renderAesEncrypt } from '../tools/security/aes-encrypt.js'

// ===== Converters =====
import { renderBase64Encoder } from '../tools/converters/base64-encoder.js'
import { renderUrlEncoder } from '../tools/converters/url-encoder.js'
import { renderHtmlEncoder } from '../tools/converters/html-encoder.js'
import { renderNumberBase } from '../tools/converters/number-base.js'
import { renderYamlJson } from '../tools/converters/yaml-json.js'
import { renderCsvToSql } from '../tools/converters/csv-to-sql.js'
import { renderJsonToEnv } from '../tools/converters/json-to-env.js'
import { renderHexText } from '../tools/converters/hex-text.js'
import { renderBinaryText } from '../tools/converters/binary-text.js'
import { renderMorseCode } from '../tools/converters/morse-code.js'
import { renderRomanNumeral } from '../tools/converters/roman-numeral.js'

// ===== Text =====
import { renderWordCounter } from '../tools/text/word-counter.js'
import { renderCaseConverter } from '../tools/text/case-converter.js'
import { renderSlugGenerator } from '../tools/text/slug-generator.js'
import { renderListCleaner } from '../tools/text/list-cleaner.js'
import { renderTextExtractor } from '../tools/text/text-extractor.js'
import { renderHtmlStripper } from '../tools/text/html-stripper.js'
import { renderFindReplace } from '../tools/text/find-replace.js'
import { renderLineNumbers } from '../tools/text/line-numbers.js'
import { renderTextRepeater } from '../tools/text/text-repeater.js'
import { renderReverseText } from '../tools/text/reverse-text.js'
import { renderCaesarCipher } from '../tools/text/caesar-cipher.js'
import { renderPiiRedactor } from '../tools/text/pii-redactor.js'
import { renderMarkdownTable } from '../tools/text/markdown-table.js'
import { renderLoremIpsum } from '../tools/text/lorem-ipsum.js'
import { renderTextDiff } from '../tools/text/text-diff.js'
import { renderMarkdownPreview } from '../tools/text/markdown-preview.js'

// ===== Utilities =====
import { renderUnitConverter } from '../tools/utilities/unit-converter.js'
import { renderQrGenerator } from '../tools/utilities/qr-generator.js'
import { renderTimestampConverter } from '../tools/utilities/timestamp-converter.js'
import { renderContrastChecker } from '../tools/utilities/contrast-checker.js'
import { renderZipCreator } from '../tools/utilities/zip-creator.js'
import { renderFileHash } from '../tools/utilities/file-hash.js'
import { renderPercentageCalc } from '../tools/utilities/percentage-calc.js'
import { renderAspectRatio } from '../tools/utilities/aspect-ratio.js'
import { renderDateDiff } from '../tools/utilities/date-diff.js'
import { renderPomodoroTimer } from '../tools/utilities/pomodoro-timer.js'
import { renderLoanCalculator } from '../tools/utilities/loan-calculator.js'

// ===== PDF =====
import { renderPdfMerge } from '../tools/pdf/pdf-merge.js'
import { renderPdfSplit } from '../tools/pdf/pdf-split.js'
import { renderPdfCompress } from '../tools/pdf/pdf-compress.js'
import { renderPdfToText } from '../tools/pdf/pdf-to-text.js'
import { renderPdfToImages } from '../tools/pdf/pdf-to-images.js'
import { renderPdfProtect } from '../tools/pdf/pdf-protect.js'
import { renderPdfWatermark } from '../tools/pdf/pdf-watermark.js'
import { renderPdfPageNumbers } from '../tools/pdf/pdf-page-numbers.js'
import { renderImagesToPdf } from '../tools/pdf/images-to-pdf.js'
import { renderPdfRotate } from '../tools/pdf/pdf-rotate.js'
import { renderPdfMetadata } from '../tools/pdf/pdf-metadata.js'
import { renderPdfRemovePages } from '../tools/pdf/pdf-remove-pages.js'
import { renderPdfReorder } from '../tools/pdf/pdf-reorder.js'
import { renderTextToPdf } from '../tools/pdf/text-to-pdf.js'
import { renderPdfInfo } from '../tools/pdf/pdf-info.js'

// ===== Tool Registry (101 Tools) =====
export const tools = [
  // Images (16)
  { id: 'image-compress', name: 'Image Compressor', desc: 'Reduce image file size with adjustable quality.', cat: 'images', icon: toolIcons['image-compress'], render: renderImageCompress },
  { id: 'image-resize', name: 'Image Resizer', desc: 'Resize images to exact width and height.', cat: 'images', icon: toolIcons['image-resize'], render: renderImageResize },
  { id: 'image-crop', name: 'Image Cropper', desc: 'Interactive visual cropper with aspect ratio presets.', cat: 'images', icon: toolIcons['image-crop'], render: renderImageCrop },
  { id: 'image-convert', name: 'Image Converter', desc: 'Batch convert PNG, JPEG, and WebP images (ZIP for batches).', cat: 'images', icon: toolIcons['image-convert'], render: renderImageConvert },
  { id: 'image-rotate', name: 'Image Rotate & Flip', desc: 'Rotate 90°/180°/270° and flip images horizontally or vertically.', cat: 'images', icon: toolIcons['image-rotate'], render: renderImageRotate },
  { id: 'image-filters', name: 'Image Filters', desc: 'Adjust brightness, contrast, saturation, blur, and sepia.', cat: 'images', icon: toolIcons['image-filters'], render: renderImageFilters },
  { id: 'image-watermark', name: 'Image Watermark', desc: 'Stamp custom text watermarks onto images locally.', cat: 'images', icon: toolIcons['image-watermark'], render: renderImageWatermark },
  { id: 'image-pixelate', name: 'Image Pixelate', desc: 'Pixelate images with adjustable block size for privacy.', cat: 'images', icon: toolIcons['image-pixelate'], render: renderImagePixelate },
  { id: 'image-palette', name: 'Image Color Extractor', desc: 'Extract dominant color palette swatches from any image.', cat: 'images', icon: toolIcons['image-palette'], render: renderImagePalette },
  { id: 'image-border', name: 'Screenshot Framer', desc: 'Add rounded corners, padding, background, and shadow.', cat: 'images', icon: toolIcons['image-border'], render: renderImageBorder },
  { id: 'image-split', name: 'Image Grid Splitter', desc: 'Slice an image into rows × cols tiles and export as ZIP.', cat: 'images', icon: toolIcons['image-split'], render: renderImageSplit },
  { id: 'image-exif-strip', name: 'Strip Image Metadata', desc: 'Remove EXIF, GPS, and camera metadata for privacy.', cat: 'images', icon: toolIcons['image-exif-strip'], render: renderImageExifStrip },
  { id: 'favicon-generator', name: 'Favicon Generator', desc: 'Generate a full favicon & Apple Touch PNG pack as a ZIP.', cat: 'images', icon: toolIcons['favicon-generator'], render: renderFaviconGenerator },
  { id: 'svg-to-png', name: 'SVG to PNG', desc: 'Render SVG files or markup to crisp retina PNG images.', cat: 'images', icon: toolIcons['svg-to-png'], render: renderSvgToPng },
  { id: 'image-to-base64', name: 'Image to Base64', desc: 'Convert images to base64 data URLs.', cat: 'images', icon: toolIcons['image-to-base64'], render: renderImageToBase64 },
  { id: 'base64-to-image', name: 'Base64 to Image', desc: 'Decode base64 strings back to images.', cat: 'images', icon: toolIcons['base64-to-image'], render: renderBase64ToImage },

  // Developer (25)
  { id: 'json-formatter', name: 'JSON Formatter', desc: 'Pretty print, validate, and minify JSON.', cat: 'developer', icon: toolIcons['json-formatter'], render: renderJsonFormatter },
  { id: 'json-diff', name: 'JSON Diff', desc: 'Compare two JSON payloads with sorted-key diffing.', cat: 'developer', icon: toolIcons['json-diff'], render: renderJsonDiff },
  { id: 'json-to-ts', name: 'JSON to TypeScript', desc: 'Generate TypeScript interfaces from any JSON payload.', cat: 'developer', icon: toolIcons['json-to-ts'], render: renderJsonToTs },
  { id: 'json-to-csv', name: 'JSON to CSV', desc: 'Convert JSON arrays to CSV format.', cat: 'developer', icon: toolIcons['json-to-csv'], render: renderJsonToCsv },
  { id: 'csv-to-json', name: 'CSV to JSON', desc: 'Convert CSV rows to JSON objects.', cat: 'developer', icon: toolIcons['csv-to-json'], render: renderCsvToJson },
  { id: 'sql-formatter', name: 'SQL Formatter', desc: 'Format and minify SQL queries cleanly.', cat: 'developer', icon: toolIcons['sql-formatter'], render: renderSqlFormatter },
  { id: 'cron-parser', name: 'Cron Parser', desc: 'Explain cron schedules and preview upcoming run times.', cat: 'developer', icon: toolIcons['cron-parser'], render: renderCronParser },
  { id: 'curl-to-fetch', name: 'cURL to Fetch', desc: 'Convert cURL commands into browser fetch() JavaScript.', cat: 'developer', icon: toolIcons['curl-to-fetch'], render: renderCurlToFetch },
  { id: 'url-parser', name: 'URL & Query Parser', desc: 'Inspect URL parts and query parameters.', cat: 'developer', icon: toolIcons['url-parser'], render: renderUrlParser },
  { id: 'http-status', name: 'HTTP Status Codes', desc: 'Searchable reference of standard HTTP response codes.', cat: 'developer', icon: toolIcons['http-status'], render: renderHttpStatus },
  { id: 'cidr-calculator', name: 'CIDR Subnet Calculator', desc: 'Calculate IPv4 network, broadcast, mask, and host ranges.', cat: 'developer', icon: toolIcons['cidr-calculator'], render: renderCidrCalculator },
  { id: 'chmod-calculator', name: 'Chmod Calculator', desc: 'Convert Unix file permissions between octal and symbolic.', cat: 'developer', icon: toolIcons['chmod-calculator'], render: renderChmodCalculator },
  { id: 'css-gradient', name: 'CSS Gradient Generator', desc: 'Build linear, radial, and conic CSS gradients visually.', cat: 'developer', icon: toolIcons['css-gradient'], render: renderCssGradient },
  { id: 'css-shadow', name: 'CSS Box Shadow', desc: 'Craft smooth box shadows with live preview and copyable CSS.', cat: 'developer', icon: toolIcons['css-shadow'], render: renderCssShadow },
  { id: 'css-glass', name: 'Glassmorphism CSS', desc: 'Design frosted-glass cards with blur and opacity sliders.', cat: 'developer', icon: toolIcons['css-glass'], render: renderCssGlass },
  { id: 'css-border-radius', name: 'Border Radius CSS', desc: 'Interactive CSS border-radius builder with corner linking.', cat: 'developer', icon: toolIcons['css-border-radius'], render: renderCssBorderRadius },
  { id: 'meta-tags', name: 'Meta & OG Tag Builder', desc: 'Generate SEO, Open Graph, and Twitter Card HTML tags.', cat: 'developer', icon: toolIcons['meta-tags'], render: renderMetaTags },
  { id: 'robots-txt', name: 'Robots.txt Generator', desc: 'Create and download clean crawler rules for your site.', cat: 'developer', icon: toolIcons['robots-txt'], render: renderRobotsTxt },
  { id: 'svg-optimizer', name: 'SVG Minifier', desc: 'Strip comments and whitespace from SVG markup.', cat: 'developer', icon: toolIcons['svg-optimizer'], render: renderSvgOptimizer },
  { id: 'keycode-info', name: 'Keycode Inspector', desc: 'Inspect JavaScript keyboard event.key, code, and modifiers.', cat: 'developer', icon: toolIcons['keycode-info'], render: renderKeycodeInfo },
  { id: 'semver-checker', name: 'SemVer Comparator', desc: 'Compare semantic versions and preview next releases.', cat: 'developer', icon: toolIcons['semver-checker'], render: renderSemverChecker },
  { id: 'uuid-generator', name: 'UUID Generator', desc: 'Generate random UUIDs (v4).', cat: 'developer', icon: toolIcons['uuid-generator'], render: renderUuidGenerator },
  { id: 'color-picker', name: 'Color Picker', desc: 'Pick, convert, and preview colors.', cat: 'developer', icon: toolIcons['color-picker'], render: renderColorPicker },
  { id: 'regex-tester', name: 'Regex Tester', desc: 'Test regular expressions with live matches.', cat: 'developer', icon: toolIcons['regex-tester'], render: renderRegexTester },
  { id: 'jwt-decoder', name: 'JWT Decoder', desc: 'Decode JWT payload without verification.', cat: 'developer', icon: toolIcons['jwt-decoder'], render: renderJwtDecoder },

  // Security (7)
  { id: 'password-generator', name: 'Password Generator', desc: 'Create strong, customizable passwords.', cat: 'security', icon: toolIcons['password-generator'], render: renderPasswordGenerator },
  { id: 'passphrase-gen', name: 'Passphrase Generator', desc: 'Generate memorable random word passphrases.', cat: 'security', icon: toolIcons['passphrase-gen'], render: renderPassphraseGen },
  { id: 'token-generator', name: 'API Token Generator', desc: 'Generate high-entropy hex, base64url, or alphanumeric keys.', cat: 'security', icon: toolIcons['token-generator'], render: renderTokenGenerator },
  { id: 'totp-generator', name: '2FA TOTP Generator', desc: 'Compute live 6-digit TOTP codes from a Base32 secret.', cat: 'security', icon: toolIcons['totp-generator'], render: renderTotpGenerator },
  { id: 'hash-generator', name: 'Hash Generator', desc: 'Generate SHA-1, SHA-256, SHA-384, SHA-512 hashes.', cat: 'security', icon: toolIcons['hash-generator'], render: renderHashGenerator },
  { id: 'hmac-generator', name: 'HMAC Generator', desc: 'Sign messages with HMAC-SHA256/384/512 using Web Crypto.', cat: 'security', icon: toolIcons['hmac-generator'], render: renderHmacGenerator },
  { id: 'aes-encrypt', name: 'AES-256 Encrypt / Decrypt', desc: 'Encrypt and decrypt sensitive text locally with AES-256-GCM.', cat: 'security', icon: toolIcons['aes-encrypt'], render: renderAesEncrypt },

  // Converters (11)
  { id: 'base64-encoder', name: 'Base64 Encoder', desc: 'Encode and decode text with Base64.', cat: 'converters', icon: toolIcons['base64-encoder'], render: renderBase64Encoder },
  { id: 'url-encoder', name: 'URL Encoder', desc: 'Encode and decode URL components.', cat: 'converters', icon: toolIcons['url-encoder'], render: renderUrlEncoder },
  { id: 'html-encoder', name: 'HTML Entities', desc: 'Encode and decode HTML entities.', cat: 'converters', icon: toolIcons['html-encoder'], render: renderHtmlEncoder },
  { id: 'number-base', name: 'Number Base Converter', desc: 'Convert between Binary, Octal, Decimal, and Hex.', cat: 'converters', icon: toolIcons['number-base'], render: renderNumberBase },
  { id: 'yaml-json', name: 'JSON ↔ YAML', desc: 'Convert configs cleanly between JSON and YAML.', cat: 'converters', icon: toolIcons['yaml-json'], render: renderYamlJson },
  { id: 'csv-to-sql', name: 'CSV to SQL Insert', desc: 'Turn CSV rows into SQL INSERT INTO statements.', cat: 'converters', icon: toolIcons['csv-to-sql'], render: renderCsvToSql },
  { id: 'json-to-env', name: 'JSON ↔ .env', desc: 'Flatten JSON into .env variables or parse .env back.', cat: 'converters', icon: toolIcons['json-to-env'], render: renderJsonToEnv },
  { id: 'hex-text', name: 'Hex ↔ Text', desc: 'Encode UTF-8 text to hex bytes and decode back.', cat: 'converters', icon: toolIcons['hex-text'], render: renderHexText },
  { id: 'binary-text', name: 'Binary ↔ Text', desc: 'Convert text to 8-bit binary bytes and decode back.', cat: 'converters', icon: toolIcons['binary-text'], render: renderBinaryText },
  { id: 'morse-code', name: 'Morse Code Translator', desc: 'Translate text to Morse dots & dashes and back.', cat: 'converters', icon: toolIcons['morse-code'], render: renderMorseCode },
  { id: 'roman-numeral', name: 'Roman Numerals', desc: 'Convert integers (1–3999) to Roman numerals and back.', cat: 'converters', icon: toolIcons['roman-numeral'], render: renderRomanNumeral },

  // Text (16)
  { id: 'word-counter', name: 'Word Counter', desc: 'Count words, characters, lines, and reading time.', cat: 'text', icon: toolIcons['word-counter'], render: renderWordCounter },
  { id: 'case-converter', name: 'Case Converter', desc: 'Convert text between cases.', cat: 'text', icon: toolIcons['case-converter'], render: renderCaseConverter },
  { id: 'slug-generator', name: 'Slug Generator', desc: 'Generate clean URL-friendly slugs from any title.', cat: 'text', icon: toolIcons['slug-generator'], render: renderSlugGenerator },
  { id: 'list-cleaner', name: 'List Cleaner', desc: 'Deduplicate, trim, and sort text lines.', cat: 'text', icon: toolIcons['list-cleaner'], render: renderListCleaner },
  { id: 'find-replace', name: 'Find & Replace', desc: 'Bulk text or RegExp find-and-replace with match count.', cat: 'text', icon: toolIcons['find-replace'], render: renderFindReplace },
  { id: 'text-extractor', name: 'Email & URL Extractor', desc: 'Extract emails, URLs, IPv4 addresses, and hashtags from text.', cat: 'text', icon: toolIcons['text-extractor'], render: renderTextExtractor },
  { id: 'pii-redactor', name: 'PII Text Redactor', desc: 'Mask emails, phone numbers, IPs, and card numbers locally.', cat: 'text', icon: toolIcons['pii-redactor'], render: renderPiiRedactor },
  { id: 'html-stripper', name: 'Strip HTML Tags', desc: 'Convert HTML markup cleanly to plain text.', cat: 'text', icon: toolIcons['html-stripper'], render: renderHtmlStripper },
  { id: 'line-numbers', name: 'Line Numbering', desc: 'Add or strip line numbers with optional zero-padding.', cat: 'text', icon: toolIcons['line-numbers'], render: renderLineNumbers },
  { id: 'markdown-table', name: 'Markdown Table Builder', desc: 'Convert CSV or TSV rows into aligned Markdown tables.', cat: 'text', icon: toolIcons['markdown-table'], render: renderMarkdownTable },
  { id: 'text-repeater', name: 'Text Repeater', desc: 'Repeat any text snippet N times with custom separator.', cat: 'text', icon: toolIcons['text-repeater'], render: renderTextRepeater },
  { id: 'reverse-text', name: 'Reverse Text & Lines', desc: 'Reverse characters, words per line, or line order.', cat: 'text', icon: toolIcons['reverse-text'], render: renderReverseText },
  { id: 'caesar-cipher', name: 'ROT13 / Caesar Cipher', desc: 'Shift letters with ROT13 or any custom Caesar offset.', cat: 'text', icon: toolIcons['caesar-cipher'], render: renderCaesarCipher },
  { id: 'lorem-ipsum', name: 'Lorem Ipsum', desc: 'Generate placeholder text instantly.', cat: 'text', icon: toolIcons['lorem-ipsum'], render: renderLoremIpsum },
  { id: 'text-diff', name: 'Text Diff', desc: 'Compare two blocks of text.', cat: 'text', icon: toolIcons['text-diff'], render: renderTextDiff },
  { id: 'markdown-preview', name: 'Markdown Preview', desc: 'Live preview of Markdown rendering.', cat: 'text', icon: toolIcons['markdown-preview'], render: renderMarkdownPreview },

  // Utilities (11)
  { id: 'unit-converter', name: 'Unit Converter', desc: 'Convert length, weight, temperature, and more.', cat: 'utilities', icon: toolIcons['unit-converter'], render: renderUnitConverter },
  { id: 'qr-generator', name: 'QR Code Generator', desc: 'Generate QR codes from text or URLs.', cat: 'utilities', icon: toolIcons['qr-generator'], render: renderQrGenerator },
  { id: 'timestamp-converter', name: 'Timestamp Converter', desc: 'Convert between Unix and readable dates.', cat: 'utilities', icon: toolIcons['timestamp-converter'], render: renderTimestampConverter },
  { id: 'contrast-checker', name: 'Contrast Checker', desc: 'Test foreground/background WCAG AA & AAA contrast ratios.', cat: 'utilities', icon: toolIcons['contrast-checker'], render: renderContrastChecker },
  { id: 'zip-creator', name: 'ZIP Archive Creator', desc: 'Bundle multiple files into a standard .zip archive locally.', cat: 'utilities', icon: toolIcons['zip-creator'], render: renderZipCreator },
  { id: 'file-hash', name: 'File Checksum', desc: 'Compute and verify SHA-256, SHA-512, SHA-384, SHA-1 hashes.', cat: 'utilities', icon: toolIcons['file-hash'], render: renderFileHash },
  { id: 'percentage-calc', name: 'Percentage Calculator', desc: 'Calculate X% of Y, ratios, and percentage change.', cat: 'utilities', icon: toolIcons['percentage-calc'], render: renderPercentageCalc },
  { id: 'aspect-ratio', name: 'Aspect Ratio Calculator', desc: 'Scale dimensions proportionally and simplify ratios.', cat: 'utilities', icon: toolIcons['aspect-ratio'], render: renderAspectRatio },
  { id: 'date-diff', name: 'Date & Weekday Diff', desc: 'Count total days, weeks, hours, and weekdays between dates.', cat: 'utilities', icon: toolIcons['date-diff'], render: renderDateDiff },
  { id: 'pomodoro-timer', name: 'Pomodoro Focus Timer', desc: 'Focus & break timer with gentle Web Audio chime.', cat: 'utilities', icon: toolIcons['pomodoro-timer'], render: renderPomodoroTimer },
  { id: 'loan-calculator', name: 'Loan / EMI Calculator', desc: 'Estimate monthly payments, interest, and total loan cost.', cat: 'utilities', icon: toolIcons['loan-calculator'], render: renderLoanCalculator },

  // PDF (15)
  { id: 'pdf-merge', name: 'PDF Merger', desc: 'Merge and reorder multiple PDF files into one.', cat: 'pdf', icon: toolIcons['pdf-merge'], render: renderPdfMerge },
  { id: 'pdf-split', name: 'PDF Splitter', desc: 'Split pages or ranges and download as PDF or ZIP.', cat: 'pdf', icon: toolIcons['pdf-split'], render: renderPdfSplit },
  { id: 'pdf-compress', name: 'PDF Compressor', desc: 'Optimize PDF structure or re-encode scanned pages.', cat: 'pdf', icon: toolIcons['pdf-compress'], render: renderPdfCompress },
  { id: 'pdf-to-text', name: 'PDF to Text', desc: 'Extract text content from PDF files.', cat: 'pdf', icon: toolIcons['pdf-to-text'], render: renderPdfToText },
  { id: 'pdf-to-images', name: 'PDF to Images', desc: 'Render PDF pages as PNG or JPEG images (ZIP for multi-page).', cat: 'pdf', icon: toolIcons['pdf-to-images'], render: renderPdfToImages },
  { id: 'pdf-protect', name: 'PDF Protect', desc: 'Encrypt PDF files with AES-256 password & permissions.', cat: 'pdf', icon: toolIcons['pdf-protect'], render: renderPdfProtect },
  { id: 'pdf-watermark', name: 'PDF Watermark', desc: 'Stamp custom diagonal or centered text watermarks on PDFs.', cat: 'pdf', icon: toolIcons['pdf-watermark'], render: renderPdfWatermark },
  { id: 'pdf-page-numbers', name: 'PDF Page Numbers', desc: 'Add customizable page numbering to PDF documents.', cat: 'pdf', icon: toolIcons['pdf-page-numbers'], render: renderPdfPageNumbers },
  { id: 'images-to-pdf', name: 'Images to PDF', desc: 'Combine PNG, JPG, and WebP images into a PDF.', cat: 'pdf', icon: toolIcons['images-to-pdf'], render: renderImagesToPdf },
  { id: 'pdf-rotate', name: 'PDF Rotator', desc: 'Rotate all or selected PDF pages by 90°, 180°, or 270°.', cat: 'pdf', icon: toolIcons['pdf-rotate'], render: renderPdfRotate },
  { id: 'pdf-metadata', name: 'PDF Metadata Editor', desc: 'Edit or strip PDF title, author, subject, and keywords.', cat: 'pdf', icon: toolIcons['pdf-metadata'], render: renderPdfMetadata },
  { id: 'pdf-remove-pages', name: 'Remove PDF Pages', desc: 'Delete unwanted pages or ranges from a PDF.', cat: 'pdf', icon: toolIcons['pdf-remove-pages'], render: renderPdfRemovePages },
  { id: 'pdf-reorder', name: 'Reorder / Reverse PDF', desc: 'Rearrange or reverse page order in any PDF.', cat: 'pdf', icon: toolIcons['pdf-reorder'], render: renderPdfReorder },
  { id: 'text-to-pdf', name: 'Text to PDF', desc: 'Convert plain text into a paginated A4 or Letter PDF.', cat: 'pdf', icon: toolIcons['text-to-pdf'], render: renderTextToPdf },
  { id: 'pdf-info', name: 'PDF Page Inspector', desc: 'Inspect PDF dimensions, orientation, and encryption.', cat: 'pdf', icon: toolIcons['pdf-info'], render: renderPdfInfo }
]

export const quickIds = ['image-compress', 'image-crop', 'json-formatter', 'pdf-merge', 'pdf-split', 'pdf-to-images', 'password-generator', 'zip-creator']

const IMG_EXT_TOOLS = ['image-compress', 'image-resize', 'image-crop', 'image-convert', 'image-rotate', 'image-filters', 'image-watermark', 'image-pixelate', 'image-palette', 'image-border', 'image-split', 'image-exif-strip', 'favicon-generator', 'image-to-base64', 'images-to-pdf', 'file-hash', 'zip-creator']
const PDF_EXT_TOOLS = ['pdf-merge', 'pdf-split', 'pdf-compress', 'pdf-to-text', 'pdf-to-images', 'pdf-protect', 'pdf-watermark', 'pdf-page-numbers', 'pdf-rotate', 'pdf-metadata', 'pdf-remove-pages', 'pdf-reorder', 'pdf-info', 'file-hash', 'zip-creator']

// ===== File Extension → Tool Mapping =====
export const fileExtensionTools = {
  '.jpg': IMG_EXT_TOOLS,
  '.jpeg': IMG_EXT_TOOLS,
  '.png': IMG_EXT_TOOLS,
  '.webp': IMG_EXT_TOOLS,
  '.gif': ['image-compress', 'image-resize', 'image-crop', 'image-convert', 'image-rotate', 'image-to-base64', 'file-hash', 'zip-creator'],
  '.svg': ['svg-optimizer', 'svg-to-png', 'favicon-generator', 'image-to-base64', 'file-hash', 'zip-creator'],
  '.bmp': IMG_EXT_TOOLS,
  '.pdf': PDF_EXT_TOOLS,
  '.json': ['json-formatter', 'json-diff', 'json-to-ts', 'json-to-csv', 'yaml-json', 'json-to-env', 'file-hash', 'zip-creator'],
  '.yaml': ['yaml-json', 'file-hash', 'zip-creator'],
  '.yml': ['yaml-json', 'file-hash', 'zip-creator'],
  '.sql': ['sql-formatter', 'file-hash', 'zip-creator'],
  '.env': ['json-to-env', 'pii-redactor', 'file-hash', 'zip-creator'],
  '.csv': ['csv-to-json', 'csv-to-sql', 'markdown-table', 'list-cleaner', 'file-hash', 'zip-creator'],
  '.txt': ['word-counter', 'list-cleaner', 'find-replace', 'text-extractor', 'pii-redactor', 'text-to-pdf', 'text-diff', 'markdown-preview', 'hash-generator', 'base64-encoder', 'file-hash', 'zip-creator'],
  '.html': ['html-stripper', 'html-encoder', 'markdown-preview', 'file-hash', 'zip-creator'],
  '.xml': ['json-formatter', 'html-stripper', 'file-hash', 'zip-creator'],
  '.md': ['markdown-preview', 'word-counter', 'text-to-pdf', 'file-hash', 'zip-creator'],
  '.js': ['json-formatter', 'pii-redactor', 'file-hash', 'zip-creator'],
  '.ts': ['json-formatter', 'pii-redactor', 'file-hash', 'zip-creator']
}

// ===== MIME type → Tool mapping =====
export const mimeToolMap = {
  'image/': 'image-compress',
  'application/pdf': 'pdf-merge',
  'application/json': 'json-formatter',
  'text/csv': 'csv-to-json',
  'text/plain': 'word-counter',
  'text/html': 'html-stripper',
  'text/markdown': 'markdown-preview'
}

/**
 * Find tools that can handle a given file.
 * Falls back to universal file utilities (checksum & ZIP) for any file type.
 */
export function findToolsForFile(file) {
  const ext = '.' + file.name.split('.').pop().toLowerCase()
  const ids = new Set()
  if (fileExtensionTools[ext]) {
    fileExtensionTools[ext].forEach(id => ids.add(id))
  }
  for (const [key, id] of Object.entries(mimeToolMap)) {
    if (file.type.startsWith(key)) ids.add(id)
  }
  if (!ids.size) {
    ids.add('file-hash')
    ids.add('zip-creator')
  }
  return tools.filter(t => ids.has(t.id))
}
