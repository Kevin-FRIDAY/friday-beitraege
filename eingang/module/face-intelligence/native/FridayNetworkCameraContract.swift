import Foundation

/// Contract for a separately implemented, locally hosted RTSP/ONVIF transport.
/// The browser UI must receive opaque camera IDs only, never camera URLs or passwords.
/// A concrete transport (for example a vetted FFmpeg/GStreamer package) must be selected,
/// licensed, sandbox-tested, and implemented by the FRIDAY host before network cameras work.
public protocol FridayNetworkCameraTransport: AnyObject {
    func discoverONVIFDevices() async throws -> [FridayNetworkCamera]
    func connect(cameraID: String, credentialReference: String) async throws
    func disconnect(cameraID: String) async
}

public struct FridayNetworkCamera: Identifiable, Codable {
    public let id: String
    public let displayName: String
    public let transport: Transport

    public enum Transport: String, Codable {
        case rtsp
        case onvif
    }

    public init(id: String, displayName: String, transport: Transport) {
        self.id = id
        self.displayName = displayName
        self.transport = transport
    }
}
