let pdfJsConfigured = false

/**
 * Lazily load the local PDF editing engine (@cantoo/pdf-lib).
 */
export async function loadPdfLib() {
  const mod = await import('@cantoo/pdf-lib')
  const PDFLib = mod.default || mod
  if (!PDFLib?.PDFDocument) {
    throw new Error('PDF engine failed to initialize.')
  }
  return PDFLib
}

/**
 * Lazily load pdfjs-dist and configure its local worker bundle.
 */
export async function loadPdfJs() {
  const [pdfjsLib, workerMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ])
  if (!pdfjsLib?.getDocument) {
    throw new Error('PDF text engine failed to initialize.')
  }
  if (!pdfJsConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default
    pdfJsConfigured = true
  }
  return pdfjsLib
}

