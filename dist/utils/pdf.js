"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPdfWithWatermark = void 0;
const pdf_lib_1 = require("pdf-lib");
/**
 * createPdfWithWatermark: Create a PDF bytes buffer with watermark and optional signature text.
 */
async function createPdfWithWatermark(text, isDemo = true, signature) {
    const pdfDoc = await pdf_lib_1.PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const helvetica = await pdfDoc.embedFont(pdf_lib_1.StandardFonts.Helvetica);
    const fontSize = 12;
    const header = isDemo ? 'DEMO / SAMPLE — NOT FOR DECEPTIVE USE' : '';
    if (header) {
        page.drawText(header, {
            x: 40,
            y: 740,
            size: 10,
            font: helvetica,
            color: (0, pdf_lib_1.rgb)(1, 0, 0)
        });
    }
    // body
    const lines = text.split('\n');
    let y = 700;
    for (const line of lines) {
        page.drawText(line, { x: 40, y, size: fontSize, font: helvetica, color: (0, pdf_lib_1.rgb)(0.08, 0.08, 0.08) });
        y -= fontSize + 6;
        if (y < 60)
            break;
    }
    if (signature) {
        page.drawText(`Signature (base64): ${signature}`, { x: 40, y: 40, size: 8, font: helvetica });
    }
    const bytes = await pdfDoc.save();
    return bytes;
}
exports.createPdfWithWatermark = createPdfWithWatermark;
