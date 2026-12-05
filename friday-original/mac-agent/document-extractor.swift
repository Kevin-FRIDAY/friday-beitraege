import AppKit
import Foundation
import PDFKit
import Vision

struct PageResult: Encodable {
    let seite: Int
    let text: String
    let methode: String
}

struct Output: Encodable {
    let ok: Bool
    let dokument: String
    let seiten: [PageResult]
    let seitenGeprueft: Int
    let zeichenGeprueft: Int
    let hinweis: String
}

func fail(_ message: String) -> Never {
    let data = try? JSONSerialization.data(withJSONObject: ["ok": false, "error": message], options: [.sortedKeys])
    if let data, let line = String(data: data, encoding: .utf8) { print(line) }
    exit(2)
}

guard CommandLine.arguments.count == 2 else {
    fail("Aufruf: swift document-extractor.swift /vollstaendiger/pfad/zur/datei.pdf")
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1]).standardizedFileURL
guard inputURL.pathExtension.lowercased() == "pdf" else { fail("Es werden nur PDF-Dateien verarbeitet.") }
guard FileManager.default.fileExists(atPath: inputURL.path) else { fail("PDF-Datei nicht gefunden.") }

do {
    let attrs = try FileManager.default.attributesOfItem(atPath: inputURL.path)
    let size = (attrs[.size] as? NSNumber)?.intValue ?? 0
    guard size > 0 && size <= 50 * 1024 * 1024 else { fail("PDF muss zwischen 1 Byte und 50 MB groß sein.") }
} catch {
    fail("Dateigröße konnte nicht geprüft werden.")
}

guard let pdf = PDFDocument(url: inputURL) else { fail("PDF konnte nicht geöffnet werden oder ist beschädigt.") }
guard pdf.pageCount > 0 else { fail("Das PDF enthält keine Seiten.") }
guard pdf.pageCount <= 80 else { fail("Das PDF hat mehr als 80 Seiten. Bitte in kleinere Teile aufteilen.") }

func ocrText(for page: PDFPage) throws -> String {
    let image = page.thumbnail(of: NSSize(width: 1800, height: 2400), for: .mediaBox)
    var rect = CGRect(origin: .zero, size: image.size)
    guard let cgImage = image.cgImage(forProposedRect: &rect, context: nil, hints: nil) else {
        throw NSError(domain: "FridayPDF", code: 1, userInfo: [NSLocalizedDescriptionKey: "Seite konnte nicht für OCR gerendert werden."])
    }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["de-DE", "en-US"]
    try VNImageRequestHandler(cgImage: cgImage).perform([request])
    return (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
}

var results: [PageResult] = []
var totalChars = 0

for index in 0..<pdf.pageCount {
    guard let page = pdf.page(at: index) else { fail("Seite \(index + 1) konnte nicht gelesen werden.") }
    let nativeText = (page.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    let extracted: String
    let method: String

    if nativeText.count >= 40 {
        extracted = nativeText
        method = "PDF-Text"
    } else {
        do {
            let recognized = try ocrText(for: page).trimmingCharacters(in: .whitespacesAndNewlines)
            extracted = recognized.isEmpty ? nativeText : recognized
            method = recognized.isEmpty ? "kein Text erkannt" : "Vision-OCR lokal"
        } catch {
            fail("OCR auf Seite \(index + 1) fehlgeschlagen: \(error.localizedDescription)")
        }
    }

    guard extracted.count <= 5000 else { fail("Seite \(index + 1) enthält mehr als 5.000 Zeichen. Bitte das PDF aufteilen.") }
    totalChars += extracted.count
    guard totalChars <= 80000 else { fail("Das PDF enthält insgesamt mehr als 80.000 Zeichen. Bitte in kleinere Teile aufteilen.") }
    results.append(PageResult(seite: index + 1, text: extracted, methode: method))
}

let output = Output(
    ok: true,
    dokument: inputURL.lastPathComponent,
    seiten: results,
    seitenGeprueft: pdf.pageCount,
    zeichenGeprueft: totalChars,
    hinweis: "Lokal auf diesem Mac mit PDFKit und bei Bedarf Vision-OCR verarbeitet. Es wurde nichts hochgeladen. OCR-Texte können Fehler enthalten und müssen anhand des Originals geprüft werden."
)

do {
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.sortedKeys]
    let data = try encoder.encode(output)
    guard let line = String(data: data, encoding: .utf8) else { fail("Ergebnis konnte nicht als UTF-8 ausgegeben werden.") }
    print(line)
} catch {
    fail("Ergebnis konnte nicht serialisiert werden.")
}
