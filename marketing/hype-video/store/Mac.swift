import ScreenCaptureKit

// Compiled into a disposable TinyClipsMAS build. Only the fixture's own windows are shareable.
@main @MainActor
struct StoreCapture: App {
    fileprivate static weak var trim: TrimmerViewModel?
    private static var started = false
    @StateObject private var manager = CaptureManager()
    @StateObject private var lifecycle = ScreenshotEditorLifecycle(deleteSourceAfterSave: false)

    private static let input = URL(fileURLWithPath: ProcessInfo.processInfo.environment["TC_DEMO"]!, isDirectory: true)
    private static let output = URL(fileURLWithPath: ProcessInfo.processInfo.environment["TC_SHOTS"]!, isDirectory: true)

    init() {
        setbuf(stdout, nil)
        print("Preparing editor on \(NSScreen.main?.frame.size ?? .zero)")
    }

    var body: some Scene {
        WindowGroup("Edit Screenshot") {
            let png = Self.input.appendingPathComponent("Sunrise.png")
            ScreenshotEditorView(imageURL: png, initialSaveURL: png, deleteSourceAfterSave: false,
                                 lifecycle: lifecycle, onDone: { _ in })
                .environmentObject(manager)
                .onAppear {
                    guard !Self.started else { return }
                    Self.started = true
                    Task { @MainActor in
                        do {
                            try await Self.shoot(lifecycle)
                            exit(EXIT_SUCCESS)
                        } catch {
                            print("Store capture failed: \(error)")
                            exit(EXIT_FAILURE)
                        }
                    }
                }
        }
        .defaultSize(width: 1200, height: 720)
    }

    struct Fault: Error { let message: String }

    private static func wait(_ state: String, for test: () -> Bool) async throws {
        for _ in 0..<400 {
            if test() { return }
            try await Task.sleep(for: .milliseconds(100))
        }
        throw Fault(message: "Timed out waiting for \(state)")
    }

    private static func show(_ window: NSWindow, resize: Bool = true) async throws {
        window.appearance = NSAppearance(named: .darkAqua)
        // Picker panels already join all spaces, incompatible with moveToActiveSpace.
        if window is NSPanel {
            window.makeKeyAndOrderFront(nil)
        } else {
            WindowPresenter.shared.present(window)
        }
        if resize {
            let trim = window is GifTrimmerWindow || window is VideoTrimmerWindow
            window.setFrame(NSRect(x: 12, y: 16, width: trim ? 982 : 1220, height: trim ? 800 : 744), display: true)
        }
        window.center()
        try await Task.sleep(for: .seconds(1))
        print("Window: \(window.title) \(window.frame.size) at \(window.backingScaleFactor)x")
    }

    private static func source(_ window: NSWindow) async throws -> (SCContentFilter, SCStreamConfiguration) {
        let available: SCShareableContent = try await withCheckedThrowingContinuation { cont in
            SCShareableContent.getCurrentProcessShareableContent { content, error in
                if let content { cont.resume(returning: content) }
                else { cont.resume(throwing: error ?? Fault(message: "No shareable content")) }
            }
        }
        guard let native = available.windows.first(where: { Int($0.windowID) == window.windowNumber }) else {
            throw Fault(message: "Window is not shareable: \(window.title)")
        }
        let filter = SCContentFilter(desktopIndependentWindow: native)
        let config = SCStreamConfiguration()
        config.width = Int(window.frame.width * window.backingScaleFactor)
        config.height = Int(window.frame.height * window.backingScaleFactor)
        config.ignoreShadowsSingleWindow = true
        config.ignoreGlobalClipSingleWindow = true
        config.captureResolution = .best
        config.showsCursor = false
        config.capturesAudio = false
        config.minimumFrameInterval = CMTime(value: 1, timescale: 30)
        return (filter, config)
    }

    private static func still(_ window: NSWindow, _ name: String) async throws {
        try await Task.sleep(for: .milliseconds(800))
        let (filter, config) = try await source(window)
        let image = try await SCScreenshotManager.captureImage(contentFilter: filter, configuration: config)
        let bitmap = NSBitmapImageRep(cgImage: image)
        guard let data = bitmap.representation(using: .png, properties: [:]) else {
            throw Fault(message: "Could not encode \(name)")
        }
        try data.write(to: output.appendingPathComponent(name + ".png"))
        print("\(name): \(image.width) x \(image.height), \(data.count) bytes")
    }

    @MainActor private final class Take: NSObject, SCRecordingOutputDelegate {
        var started = false
        var finished = false
        var failure: Error?
        nonisolated func recordingOutputDidStartRecording(_ recordingOutput: SCRecordingOutput) {
            Task { @MainActor in self.started = true }
        }
        nonisolated func recordingOutputDidFinishRecording(_ recordingOutput: SCRecordingOutput) {
            Task { @MainActor in self.finished = true }
        }
        nonisolated func recordingOutput(_ recordingOutput: SCRecordingOutput, didFailWithError error: Error) {
            Task { @MainActor in self.failure = error }
        }
    }

    private static func record(_ window: NSWindow, _ name: String, _ action: () async throws -> Void) async throws {
        let (filter, config) = try await source(window)
        config.width -= config.width % 2
        config.height -= config.height % 2
        let stream = SCStream(filter: filter, configuration: config, delegate: nil)
        let file = SCRecordingOutputConfiguration()
        file.outputURL = output.appendingPathComponent(name + ".mp4")
        file.outputFileType = .mp4
        file.videoCodecType = .h264
        let take = Take()
        let recorder = SCRecordingOutput(configuration: file, delegate: take)
        try stream.addRecordingOutput(recorder)
        try await stream.startCapture()
        try await wait(name + " start") { take.started || take.failure != nil }
        if let failure = take.failure { throw failure }
        try await action()
        try await stream.stopCapture()
        try await wait(name + " finish") { take.finished || take.failure != nil }
        if let failure = take.failure { throw failure }
        print("Recorded \(name)")
    }

    private static func shoot(_ lifecycle: ScreenshotEditorLifecycle) async throws {
        let activity = ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep,
                                                             reason: "Record app preview")
        defer { ProcessInfo.processInfo.endActivity(activity) }
        NSApp.setActivationPolicy(.regular)
        NSApp.appearance = NSAppearance(named: .darkAqua)
        NSApp.activate()
        // A runner can order the window on screen without granting keyboard focus.
        func editorWindow() -> NSWindow? {
            NSApp.windows.first { $0.styleMask.contains(.titled) && $0.frame.width > 500 }
        }
        try await wait("screenshot window") { editorWindow() != nil }
        guard let screenshot = editorWindow() else { throw Fault(message: "Screenshot window unavailable") }
        try await show(screenshot)
        try await wait("screenshot view model") { lifecycle.viewModel != nil }
        guard let editor = lifecycle.viewModel, editor.originalImage != nil else {
            throw Fault(message: "Could not load Sunrise.png")
        }
        editor.selectedTool = .magnify
        editor.updateLens(MagnifyLens(zoom: 1.40), sizePercent: 64)
        let accent = Color(red: 0.98, green: 0.13, blue: 0.34)
        try await record(screenshot, "editor") {
            try await Task.sleep(for: .milliseconds(500))
            editor.placeLens(at: CGPoint(x: 0.34, y: 0.37))
            try await Task.sleep(for: .milliseconds(900))
            editor.selectedTool = .arrow
            editor.selectedColor = accent
            editor.outlineColor = .white
            editor.outlineWidth = 6
            editor.lineWidth = 24
            editor.arrowShape = .tapered
            editor.arrowShape.bend = 0.17
            let from = CGPoint(x: 0.75, y: 0.71)
            let to = CGPoint(x: 0.53, y: 0.44)
            for i in 1...25 {
                let p = CGFloat(i) / 25
                editor.handleDrag(start: from, current: CGPoint(x: from.x + p * (to.x - from.x), y: from.y + p * (to.y - from.y)))
                try await Task.sleep(for: .milliseconds(35))
            }
            editor.handleDragEnd(start: from, end: to)
            try await Task.sleep(for: .milliseconds(600))
            editor.selectedTool = .number
            editor.selectedColor = accent
            editor.numberSizeMultiplier = 1.65
            editor.placeNumberAnnotation(at: CGPoint(x: 0.77, y: 0.76))
            try await Task.sleep(for: .milliseconds(500))
            editor.selectedAnnotationIndex = nil
            editor.selectedTool = .magnify
            try await Task.sleep(for: .seconds(2))
        }
        guard editor.annotations.count == 3 else { throw Fault(message: "Expected three marks") }
        try await still(screenshot, "editor")
        screenshot.orderOut(nil)

        let movie = input.appendingPathComponent("Alpine.mp4")
        let trimmer = VideoTrimmerWindow(videoURL: movie, recordingMoments: [4], onComplete: { _ in })
        try await show(trimmer)
        try await wait("video") { trim?.isReady == true }
        guard let trim else { throw Fault(message: "Video not loaded") }
        try await record(trimmer, "trim") {
            try await Task.sleep(for: .milliseconds(400))
            for i in 1...20 {
                trim.adjustStart(to: Double(i) / 10)
                trim.seek(to: trim.trimStart)
                try await Task.sleep(for: .milliseconds(32))
            }
            try await Task.sleep(for: .milliseconds(300))
            for i in 1...20 {
                trim.adjustEnd(to: 8 - Double(i) / 10)
                trim.seek(to: trim.trimEnd)
                try await Task.sleep(for: .milliseconds(32))
            }
            try await Task.sleep(for: .milliseconds(320))
            trim.playSelection()
            try await Task.sleep(for: .seconds(4.1))
        }
        trim.stopPlayback()
        trim.seek(to: 5.72)
        try await still(trimmer, "trim")
        trimmer.orderOut(nil)

        let loop = GifTrimmerWindow(outputURL: input.appendingPathComponent("Nightfall.gif"), onComplete: { _ in })
        try await show(loop)
        try await wait("GIF editor") { loop.model?.currentFrameCGImage != nil }
        guard let gif = loop.model else { throw Fault(message: "Missing GIF") }
        gif.trimStartFrame = 18
        gif.trimEndFrame = 77
        gif.finalHold = 50
        gif.preset = 5
        try await wait("GIF fit") { gif.canSave }
        // Loading the GIF replaces the hosting view and invalidates the first window size.
        try await show(loop)
        try await record(loop, "loop") {
            gif.togglePlayback()
            try await Task.sleep(for: .seconds(8))
        }
        gif.stopPlayback()
        gif.seekTo(frame: 30)
        try await still(loop, "loop")
        loop.orderOut(nil)
        try await studio()

        let picker = CapturePickerPanel(countdownEnabled: false, countdownDuration: 3,
                                        onCapture: { _, _, _, _ in }, onCancel: {})
        try await show(picker, resize: false)
        try await still(picker, "picker")
        picker.orderOut(nil)

        let color = SampledColor(red: 252, green: 197, blue: 85)
        let measured = PrecisionMeasurement(x: 0, y: 0, width: 1920, height: 1080, scale: 2)
        let tools: [(String, PrecisionResultWindow.Result)] = [("color", .color(color)), ("measure", .measurement(measured))]
        for (name, result) in tools {
            let tool = PrecisionResultWindow(result: result, onClose: { _ in })
            try await show(tool, resize: false)
            try await still(tool, name)
            tool.orderOut(nil)
        }
    }

    private static func studio() async throws {
        let project = URL(fileURLWithPath: ProcessInfo.processInfo.environment["TC_PROJECT"]!, isDirectory: true)
        let root = StudioProjectStore.defaultRootURL()
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        try FileManager.default.copyItem(at: project, to: root.appendingPathComponent(project.lastPathComponent))
        print("Opening the native Alpine project")
        _ = try StudioProjectStore.shared.load(id: project.lastPathComponent)
        StudioWindowRegistry.shared.open(projectID: project.lastPathComponent)
        try await wait("Studio") { NSApp.windows.contains { $0 is StudioWindow } }
        guard let window = NSApp.windows.compactMap({ $0 as? StudioWindow }).first else {
            throw Fault(message: "Missing Studio window")
        }
        try await show(window)
        let model = window.automationViewModel
        try await wait("Studio preview") { model.isEditable }
        model.showInspectorPanel(.background)
        model.setCanvasPadding(0.07)
        model.setScreenCornerRadius(0.05)
        model.setScreenShadow(0.55)
        let art = try BackgroundGalleryItem.catalog.get()
        func backdrop(_ id: String) async throws {
            guard let item = art.first(where: { $0.id == id }) else { throw Fault(message: "Missing \(id)") }
            model.applyGalleryBackground(item)
            try await wait(id) { model.isEditable && model.project?.canvas.background.style == .image }
        }
        model.scrub(to: 2.4)
        model.addZoomAtPlayhead()
        model.setZoomEnd(at: 0, to: 5.8)
        model.setSelectedZoomScale(2.7)
        model.setSelectedZoomFocusMode(.point)
        model.setSelectedZoomFocusOnPad(x: 0.9, y: 0.12)
        model.setSelectedZoomEaseIn(0.72)
        model.setSelectedZoomEaseOut(0.72)
        model.scrub(to: 0)
        model.showInspectorPanel(.background)
        for id in ["apricot-dunes", "arctic-tide", "prism-bloom"] {
            try await backdrop(id)
            try await still(window, id)
        }
        model.showInspectorPanel(.zoom)
        try await Task.sleep(for: .seconds(1))
        try await record(window, "studio") {
            model.togglePlayback()
            try await Task.sleep(for: .seconds(8))
        }
        model.pause()
        model.scrub(to: 4.42)
        try await still(window, "zoom")
        model.scrub(to: 7.68)
        model.showInspectorPanel(.background)
        try await still(window, "studio")
        model.setCaptionsDrawn(true)
        model.showInspectorPanel(.captions)
        model.scrub(to: 7.4)
        try await still(window, "captions")
        window.orderOut(nil)
    }
}
