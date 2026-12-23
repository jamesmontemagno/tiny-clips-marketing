using System.Collections.Concurrent;
using System.Diagnostics;
using System.Runtime.InteropServices.WindowsRuntime;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media.Imaging;
using TinyClips.App.Services.Studio;
using TinyClips.App.Settings;
using TinyClips.App.Views.ClipsLibrary;
using TinyClips.App.Views.Studio;
using TinyClips.Core.Capture;
using TinyClips.Core.Editing;
using TinyClips.Core.Models;
using TinyClips.Core.Services;
using TinyClips.Core.Studio.Editing;
using Windows.Foundation;
using Windows.Graphics;
using Windows.UI;
using WinRT.Interop;

namespace TinyClips.App;

// Registered in the temporary build instead of the package's settings provider.
internal sealed class DemoSettings : ISettingsService
{
    private readonly ConcurrentDictionary<string, object?> _values = new();
    public T Get<T>(string key, T defaultValue) => _values.TryGetValue(key, out var v) && v is T typed ? typed : defaultValue;
    public void Set<T>(string key, T value) => _values[key] = value;
    public AppTheme Theme { get; set; } = AppTheme.Dark;
    public string SaveDirectory { get; set; } = StoreShoot.Demo;
}

public partial class App
{
    private async Task ShootStoreAsync()
    {
        try
        {
            var settings = Services.GetRequiredService<ICaptureSettings>();
            settings.UseDefaultSaveDirectories = false;
            settings.ScreenshotSaveDirectory = settings.VideoSaveDirectory = settings.GifSaveDirectory = StoreShoot.Demo;
            settings.ImageFormat = ImageFormat.Png;
            settings.ShowBrandingOverlay = settings.ShowMouseClickVisualsInVideo = false;
            settings.SaveImmediatelyVideo = true;
            settings.KeepDisplayAwakeWhileRecording = false;
            settings.VideoFrameRate = 30;
            settings.IncludeTinyClipsInCapture = true;
            WindowCaptureVisibility.Policy.BeginCapture(true, false);

            _trayLayout = BuildTrayPopupContent(Services.GetRequiredService<IHotKeyService>());
            _trayLayout.RequestedTheme = ElementTheme.Dark;
            RefreshTrayTiles();
            var tray = new TrayPopupWindow(_trayLayout);
            tray.Resize(_trayPopupWidth, _trayPopupHeight);
            tray.AppWindow.Show(false);
            await Task.Delay(400);
            tray.Resize(_trayPopupWidth, MeasureTrayPopupHeight(_trayPopupWidth));
            await StoreShoot.Panel(tray, "tray");
            await CapturePickerWindow.ShootPicker();

            var bar = new RecordingIndicatorWindow(Services.GetRequiredService<IHotKeyService>().StopRecordingDisplayString);
            bar.SetRestartVisible(true);
            if (!bar.SetMarkMomentVisible(true)) throw new InvalidOperationException("Missing Mark moment button.");
            bar.ShowMomentCount(1);
            bar.UpdateElapsed(TimeSpan.FromSeconds(4));
            bar.ShowNear();
            await StoreShoot.Panel(bar, "record");

            await new ScreenshotEditorWindow(Path.Combine(StoreShoot.Demo, "Sunrise.png")).ShootEditor();
            var movie = Path.Combine(StoreShoot.Demo, "Alpine.mp4");
            await new VideoTrimmerWindow(movie, new[] { 4.0 }).ShootTrim();
            await new GifTrimmerWindow(Path.Combine(StoreShoot.Demo, "Nightfall.gif")).ShootGif();
            await StoreShoot.Studio();

            var library = new ClipsLibraryWindow();
            await StoreShoot.Show(library);
            await StoreShoot.Wait("library", () => library.ViewModel.Clips.Count >= 4);
            var clips = library.ViewModel.Clips;
            if (clips.Any(item => Path.GetDirectoryName(item.Path) != StoreShoot.Demo))
                throw new InvalidOperationException("The library must only contain fixture captures.");
            library.ViewModel.SetSelection(new[] { clips.First(item => item.Path.EndsWith("Aurora.png", StringComparison.Ordinal)) });
            await StoreShoot.Still(library, "library");
            library.AppWindow.Hide();

            var preferences = new SettingsWindow();
            await StoreShoot.Show(preferences);
            preferences.NavigateTo(SettingsSectionKind.Screenshot);
            await StoreShoot.Still(preferences, "settings");
            preferences.AppWindow.Hide();

            var color = new PrecisionResultWindow(new SampledColor(252, 197, 85));
            await StoreShoot.Show(color, resize: false);
            await StoreShoot.Still(color, "color");
            color.AppWindow.Hide();
            var measure = new PrecisionResultWindow(PrecisionMeasurement.Create(new PixelRect(0, 0, 1920, 1080), 1.5));
            await StoreShoot.Show(measure, resize: false);
            await StoreShoot.Still(measure, "measure");
            measure.AppWindow.Hide();
            Environment.Exit(0);
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error);
            Environment.Exit(1);
        }
    }
}

internal static class StoreShoot
{
    internal static readonly string Demo = Environment.GetEnvironmentVariable("TC_DEMO") ?? throw new InvalidOperationException("Missing demo folder.");
    private static readonly string Shots = Environment.GetEnvironmentVariable("TC_SHOTS") ?? throw new InvalidOperationException("Missing output folder.");

    internal static async Task Wait(string state, Func<bool> ready)
    {
        var elapsed = Stopwatch.StartNew();
        while (!ready())
        {
            if (elapsed.Elapsed >= TimeSpan.FromSeconds(40)) throw new TimeoutException($"Waiting for {state}.");
            await Task.Delay(80);
        }
    }

    internal static async Task Show(Window window, bool resize = true)
    {
        window.Activate();
        await Task.Delay(300);
        if (resize)
        {
            double scale = window.Content.XamlRoot.RasterizationScale;
            window.AppWindow.ResizeClient(new SizeInt32((int)(1240 * scale), (int)(740 * scale)));
        }
        await Task.Delay(600);
        Console.WriteLine($"Window: {window.Title} {window.AppWindow.Size.Width}x{window.AppWindow.Size.Height}");
    }

    private static CaptureTarget Target(Window window)
    {
        var handle = WindowNative.GetWindowHandle(window);
        if (handle == 0 || !window.AppWindow.IsVisible) throw new InvalidOperationException("Missing capture window.");
        return CaptureTarget.Window(handle);
    }

    private static async Task Save(CapturedFrame frame, string name)
    {
        using var png = File.Create(Path.Combine(Shots, name + ".png"));
        await App.Services.GetRequiredService<IScreenshotService>().WriteFrameAsync(frame, png, ImageFormat.Png, applyBranding: false);
        Console.WriteLine($"{name}: {frame.Width} x {frame.Height}, {png.Length} bytes");
    }

    // Acrylic panels are rendered from their own XAML tree, never the desktop behind them.
    internal static async Task Panel(Window window, string name)
    {
        await Task.Delay(480);
        var root = (FrameworkElement)window.Content;
        var bitmap = new RenderTargetBitmap();
        await bitmap.RenderAsync(root, (int)root.ActualWidth * 4, (int)root.ActualHeight * 4);
        var bgra = (await bitmap.GetPixelsAsync()).ToArray();
        var mica = new byte[] { 46, 36, 33 };
        for (int i = 0; i < bgra.Length; i += 4)
        {
            for (int k = 0; k < 3; k++) bgra[i + k] += (byte)(mica[k] * (255 - bgra[i + 3]) / 255);
            bgra[i + 3] = 255;
        }
        await Save(new CapturedFrame(bgra, bitmap.PixelWidth, bitmap.PixelHeight), name);
        window.AppWindow.Hide();
    }

    internal static async Task Still(Window window, string name)
    {
        await Task.Delay(850);
        var frame = await App.Services.GetRequiredService<IScreenCaptureService>().CaptureAsync(Target(window), includeCursor: false);
        await Save(frame, name);
    }

    internal static async Task Record(Window window, string name, Func<Task> action)
    {
        var recorder = App.Services.GetRequiredService<IVideoRecordingService>();
        await recorder.StartAsync(Target(window), null, 1, new VideoRecordingOptions
        {
            RecordMicrophone = false, RecordSystemAudio = false, WebcamEnabled = false,
        });
        try
        {
            await Wait(name + " first frame", () => recorder.PlayableRecordingTime is not null);
            await action();
        }
        finally
        {
            string? movie = await recorder.StopAsync();
            if (movie is null || Path.GetDirectoryName(movie) != Demo) throw new InvalidOperationException($"No {name} take.");
            File.Move(movie, Path.Combine(Shots, name + ".mp4"), overwrite: true);
        }
        Console.WriteLine($"Recorded {name}");
    }

    internal static async Task Studio()
    {
        var project = Environment.GetEnvironmentVariable("TC_PROJECT") ?? throw new InvalidOperationException("Missing project.");
        if (App.Services.GetRequiredService<StudioWindowService>().Open(Path.GetFileName(project)) is not StudioWindow window)
            throw new InvalidOperationException("Could not open the demo project.");
        await Show(window);
        var model = window.ViewModel;
        await Wait("Studio", () => model.IsEditable);
        model.Volume = 0;
        model.ShowInspectorPanel(StudioInspectorPanel.Background);
        model.CanvasPadding = 0.07;
        model.ScreenCornerRadius = 0.05;
        model.ScreenShadow = 0.55;
        model.Scrub(2.4);
        model.AddZoomAtPlayhead();
        model.DragZoomEnd(0, 5.8);
        model.ZoomScale = 2.7;
        model.ZoomFocusModeIndex = 0;
        model.SetZoomFocusOnPad(0.9, 0.12);
        model.ZoomEaseIn = model.ZoomEaseOut = 0.72;
        model.Scrub(0);
        model.ShowInspectorPanel(StudioInspectorPanel.Background);
        foreach (string id in new[] { "apricot-dunes", "arctic-tide", "prism-bloom" })
        {
            await model.ImportBackgroundImageAsync(Path.Combine(AppContext.BaseDirectory, "Backgrounds", "images", id + ".jpg"));
            if (!model.HasBackgroundImage) throw new InvalidOperationException("Failed to apply " + id);
            await Still(window, id);
        }
        model.ShowInspectorPanel(StudioInspectorPanel.Zoom);
        await Task.Delay(650);
        await Record(window, "studio", async () =>
        {
            model.TogglePlayback();
            await Task.Delay(8200);
        });
        model.Pause();
        model.Scrub(4.42);
        await Still(window, "zoom");
        model.Scrub(7.68);
        model.ShowInspectorPanel(StudioInspectorPanel.Background);
        await Still(window, "studio");
        model.AreCaptionsDrawn = true;
        model.ShowInspectorPanel(StudioInspectorPanel.Captions);
        model.Scrub(7.4);
        await Still(window, "captions");
        window.AppWindow.Hide();
    }
}

public sealed partial class CapturePickerWindow
{
    internal static async Task ShootPicker()
    {
        var picker = new CapturePickerWindow();
        picker.Configure(CapturePickerIntent.Screenshot, false, 3, 0, false);
        picker.PositionNearTopOfPrimaryDisplay();
        picker.AppWindow.Show(false);
        await StoreShoot.Panel(picker, "picker");
    }
}

public sealed partial class ScreenshotEditorWindow
{
    internal async Task ShootEditor()
    {
        await StoreShoot.Show(this);
        var edit = _controller;
        await StoreShoot.Wait("screenshot", () => edit.CanExport);
        edit.SetTool(EditTool.Magnify);
        edit.UpdateLens(new MagnifyLens(1.4, true), 64);
        var accent = Color.FromArgb(255, 250, 33, 87);
        await StoreShoot.Record(this, "editor", async () =>
        {
            await Task.Delay(500);
            edit.PlaceLens(new Point(653, 405));
            await Task.Delay(900);
            edit.SetTool(EditTool.Arrow);
            edit.SetStrokeColor(accent);
            edit.SetStrokeThickness(24);
            edit.SetOutlineColor(Microsoft.UI.Colors.White);
            edit.SetOutlineWidth(6);
            edit.SetArrowShape(ArrowShapeOptions.Tapered with { Bend = 0.17 });
            var start = new Point(1440, 767);
            edit.BeginAnnotation(EditTool.Arrow, start);
            for (int i = 1; i <= 25; i++)
            {
                edit.UpdateActiveAnnotationDrag(start, new Point(1440 - i * 16.88, 767 - i * 11.68), false);
                await Task.Delay(32);
            }
            if (!edit.CommitActiveAnnotation()) throw new InvalidOperationException("Arrow did not commit.");
            await Task.Delay(600);
            edit.SetTool(EditTool.Counter);
            edit.SetStrokeColor(accent);
            edit.SetNumberSize(2);
            edit.AddCounterAnnotation(new Point(1478, 821));
            await Task.Delay(500);
            edit.SetTool(EditTool.Magnify);
            await Task.Delay(2000);
        });
        await StoreShoot.Still(this, "editor");
        AppWindow.Hide();
    }
}

public sealed partial class VideoTrimmerWindow
{
    internal async Task ShootTrim()
    {
        await StoreShoot.Show(this, resize: false);
        await StoreShoot.Wait("video", () => _ready);
        Player.MediaPlayer.Volume = 0;
        await StoreShoot.Record(this, "trim", async () =>
        {
            await Task.Delay(400);
            for (int i = 1; i <= 20; i++)
            {
                OnTrimStartChanged(this, i / 80.0);
                await Task.Delay(30);
            }
            await Task.Delay(300);
            for (int i = 1; i <= 20; i++)
            {
                OnTrimEndChanged(this, 1 - i / 80.0);
                await Task.Delay(30);
            }
            await Task.Delay(320);
            StartPlayback();
            await Task.Delay(4200);
        });
        StopPlayback();
        SeekFromUser(5.72);
        await StoreShoot.Still(this, "trim");
        AppWindow.Hide();
    }
}

public sealed partial class GifTrimmerWindow
{
    internal async Task ShootGif()
    {
        await StoreShoot.Show(this, resize: false);
        await StoreShoot.Wait("GIF", () => _session != null && _frame != null);
        SetRange(18, 77, false);
        FinalHoldCombo.SelectedIndex = 1;
        LimitCombo.SelectedIndex = 3;
        await StoreShoot.Wait("GIF fit", () => _session is { ShowingFit: true, CanSave: true });
        await StoreShoot.Record(this, "loop", async () =>
        {
            Show(0, play: true);
            await Task.Delay(6000);
        });
        StopPlayback();
        Show(100);
        await StoreShoot.Still(this, "loop");
        AppWindow.Hide();
    }
}
