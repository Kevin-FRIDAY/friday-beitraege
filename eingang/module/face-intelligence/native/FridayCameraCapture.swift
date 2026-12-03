import Foundation
import AVFoundation

/// Native camera capture for macOS/iOS. The host UI must request permission
/// visibly before calling start(). No recording or disk persistence is performed.
public final class FridayCameraCapture: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate {
    public let session = AVCaptureSession()
    private let queue = DispatchQueue(label: "com.friday.face-intelligence.camera")
    private let output = AVCaptureVideoDataOutput()
    private var onFrame: ((CMSampleBuffer) -> Void)?

    public func requestAccess() async -> Bool {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized: return true
        case .notDetermined:
            return await AVCaptureDevice.requestAccess(for: .video)
        default: return false
        }
    }

    public func availableCameras() -> [AVCaptureDevice] {
        let discovery = AVCaptureDevice.DiscoverySession(
            deviceTypes: [.builtInWideAngleCamera, .externalUnknown],
            mediaType: .video,
            position: .unspecified
        )
        return discovery.devices
    }

    public func start(deviceID: String, onFrame: @escaping (CMSampleBuffer) -> Void) throws {
        guard AVCaptureDevice.authorizationStatus(for: .video) == .authorized else {
            throw CameraError.permissionNotGranted
        }
        guard let device = AVCaptureDevice(uniqueID: deviceID) else {
            throw CameraError.deviceNotFound
        }
        stop()
        self.onFrame = onFrame
        session.beginConfiguration()
        session.sessionPreset = .high
        defer { session.commitConfiguration() }

        let input = try AVCaptureDeviceInput(device: device)
        guard session.canAddInput(input) else { throw CameraError.cannotAddInput }
        session.addInput(input)

        output.alwaysDiscardsLateVideoFrames = true
        output.videoSettings = [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA
        ]
        output.setSampleBufferDelegate(self, queue: queue)
        guard session.canAddOutput(output) else { throw CameraError.cannotAddOutput }
        session.addOutput(output)
        session.startRunning()
    }

    public func stop() {
        if session.isRunning { session.stopRunning() }
        session.inputs.forEach(session.removeInput)
        session.outputs.forEach(session.removeOutput)
        onFrame = nil
    }

    public func captureOutput(
        _ output: AVCaptureOutput,
        didOutput sampleBuffer: CMSampleBuffer,
        from connection: AVCaptureConnection
    ) {
        onFrame?(sampleBuffer)
    }

    public enum CameraError: Error {
        case permissionNotGranted
        case deviceNotFound
        case cannotAddInput
        case cannotAddOutput
    }
}
