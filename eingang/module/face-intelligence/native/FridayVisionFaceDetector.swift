import Foundation
import Vision
import CoreVideo

/// Uses Apple's on-device Vision framework. No network request or model download is made.
/// This detects face regions only; it does not identify a person or infer attributes.
public final class FridayVisionFaceDetector {
    public struct Detection {
        public let confidence: Float
        /// Normalized Vision coordinates (origin at lower-left).
        public let x: CGFloat
        public let y: CGFloat
        public let width: CGFloat
        public let height: CGFloat
    }

    public init() {}

    public func detect(in pixelBuffer: CVPixelBuffer) throws -> [Detection] {
        let request = VNDetectFaceRectanglesRequest()
        request.usesCPUOnly = false
        let handler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, options: [:])
        try handler.perform([request])
        return (request.results ?? []).map { observation in
            let box = observation.boundingBox
            return Detection(
                confidence: observation.confidence,
                x: box.origin.x,
                y: box.origin.y,
                width: box.size.width,
                height: box.size.height
            )
        }
    }
}
