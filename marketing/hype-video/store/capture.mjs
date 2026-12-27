// Build only in a disposable checkout. The marketing fixture never belongs in an app build.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { projectDir } from '../scripts/static-server.mjs';

const revision = '12f8215157608bed4c360d7fb1461ec61a003f3c';
const output = join(projectDir, 'out', 'store');
const driver = join(projectDir, 'store');
const mac = process.platform === 'darwin';
if (mac && process.env.RUNNER_ENVIRONMENT !== 'github-hosted') throw new Error('Use the hosted Mac capture workflow.');
if (!mac && process.platform !== 'win32') throw new Error('Use a Windows desktop or the hosted Mac capture workflow.');
const native = join(output, 'native', mac ? 'mac' : 'windows');
mkdirSync(join(output, 'native'), { recursive: true });
// Never mix two takes after a failed run or overwrite supplied release-package footage.
mkdirSync(native);
const build = mkdtempSync(join(tmpdir(), 'lift-'));
const env = { ...process.env, TC_DEMO: join(build, 'Videos', 'Tiny Clips'), TC_SHOTS: native, TC_DATA: join(build, 'data') };
function run(cmd, args, timeout) {
  execFileSync(cmd, args, { env, cwd: build, stdio: 'inherit', timeout });
}
function replace(file, needle, patch, expected = 1) {
  const text = readFileSync(file, 'utf8');
  if (text.split(needle).length !== 1 + expected) throw new Error(`Check fixture access point in ${file}`);
  writeFileSync(file, text.replaceAll(needle, patch));
}

// A separate v4 demo project, not a flat file with invented recoverable pointer edits.
// Supply a click at the Alpine night switch and two editable source subtitle cues.
function stageProject() {
  const id = randomUUID();
  const dir = join(env.TC_DATA, 'TinyClips', 'Projects', id);
  mkdirSync(dir, { recursive: true });
  env.TC_PROJECT = dir;
  copyFileSync(join(env.TC_DEMO, 'Alpine.mp4'), join(dir, 'screen.mp4'));
  const sources = {
    screen: {
      file: 'screen.mp4',
      width: 1920,
      height: 1080,
      frameRate: 30,
      duration: 8,
      audioTracks: ['system'],
      moments: [4],
    },
    events: 'events.json',
  };
  const click = { t: 4, x: 1757 / 1920, y: 130 / 1080 };
  const events = {
    schemaVersion: 1,
    capture: { width: 1920, height: 1080, scale: 1, kind: 'window', cursorInVideo: true },
    clicks: [{ ...click, button: 'left' }],
    cursor: [{ t: 2.4, x: 1417 / 1920, y: 367 / 1080 }, click],
  };
  const overlays = {
    clicks: { style: 'confetti', color: '#53DCFF', size: 102, opacity: 1, duration: 0.82 },
    captions: { enabled: false, size: 'large', appearance: 'contrastPanel' },
  };
  const captions = {
    language: 'en',
    cues: [
      { id: randomUUID(), start: 2.4, end: 5.6, text: 'Switch to night mode.' },
      { id: randomUUID(), start: 5.8, end: 8, text: 'See the valley after dark.' },
    ],
  };
  const project = {
    schemaVersion: 4,
    id,
    name: 'Alpine',
    sources,
    overlays,
    captions,
    mediaSources: [{ id: 'screen', kind: 'nativeRecording', sources }],
    timeline: {
      clips: [
        { id: 'take', sourceId: 'screen', name: 'Alpine', sourceStart: 0, sourceEnd: 8, edits: {}, overlays, captions },
      ],
    },
  };
  writeFileSync(join(dir, 'events.json'), JSON.stringify(events));
  writeFileSync(join(dir, 'project.json'), JSON.stringify(project));
}

function captureMac() {
  const app = join(build, 'mac', 'TinyClips');
  const views = join(app, 'Views');
  const trimmer = join(views, 'VideoTrimmerWindow.swift');
  replace(join(app, 'TinyClipsApp.swift'), '@main', '');
  replace(
    join(app, 'CaptureManager.swift'),
    'guard !TinyClipsRuntime.isRunningUnitTests else',
    'guard ProcessInfo.processInfo.environment["TC_SHOTS"] == nil else'
  );
  replace(
    join(views, 'ScreenshotEditorScene.swift'),
    'private weak var viewModel: ScreenshotEditorViewModel?',
    'private(set) weak var viewModel: ScreenshotEditorViewModel?'
  );
  replace(
    join(views, 'GifTrimmerWindow.swift'),
    'private var model: GifTrimmerViewModel?',
    'private(set) var model: GifTrimmerViewModel?'
  );
  replace(
    trimmer,
    'private func configureMenuActions() {',
    'private func configureMenuActions() {\n        StoreCapture.trim = viewModel'
  );
  appendFileSync(trimmer, '\n' + readFileSync(join(driver, 'Mac.swift'), 'utf8'));
  run('xcodebuild', [
    '-quiet',
    'build',
    '-project',
    'mac/TinyClips.xcodeproj',
    '-scheme',
    'TinyClipsMAS',
    '-destination',
    'platform=macOS,arch=arm64',
    '-configuration',
    'Debug',
    '-derivedDataPath',
    'derived',
    'CODE_SIGN_IDENTITY=',
    'CODE_SIGNING_REQUIRED=NO',
    'CODE_SIGNING_ALLOWED=NO',
  ]);
  run(join(build, 'derived', 'Build', 'Products', 'Debug', 'Tiny Clips.app', 'Contents', 'MacOS', 'Tiny Clips'), [], 210000);
}
function captureWindows() {
  const app = join(build, 'windows', 'src', 'TinyClips.App');
  const core = join(build, 'windows', 'src', 'TinyClips.Core');
  copyFileSync(join(driver, 'Windows.cs'), join(app, 'StoreShoot.cs'));
  // No forwarding to an installed copy, user settings, tray registration, cleanup or Agent Control.
  replace(
    join(app, 'Program.cs'),
    'SingleInstance.TryRedirectToRunningInstance()',
    'Environment.GetEnvironmentVariable("TC_DATA") is null'
  );
  const boot = join(app, 'App.xaml.cs');
  replace(boot, '.AddTinyClipsCore();', '.AddTinyClipsCore().AddSingleton<ISettingsService, DemoSettings>();');
  replace(
    boot,
    'RunStartupStep(nameof(WireRecordingEvents), WireRecordingEvents);',
    'if (Services.GetRequiredService<ISettingsService>() is DemoSettings) { _ = ShootStoreAsync(); return; }'
  );
  const privateRoot = 'Environment.GetEnvironmentVariable("TC_DATA")!';
  replace(
    join(core, 'Services', 'ClipsLibrary', 'ClipsLibraryPaths.cs'),
    'public static string LocalDataDirectory()',
    `public static string LocalDataDirectory() => ${privateRoot};\n    private static string DefaultDataDirectory()`
  );
  for (const file of [
    'Services/TinyClipsTemporaryFiles.cs',
    'Services/CrashDiagnostics.cs',
    'Studio/StudioPlanTemplateStore.cs',
  ]) {
    replace(join(core, file), 'Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)', privateRoot);
  }
  replace(
    join(core, 'Capture', 'VideoRecordingService.cs'),
    'includeCursor: !_activeOptions.RecordForStudio',
    'includeCursor: false',
    2
  );
  const bin = join(build, 'bin');
  const project = join(app, 'TinyClips.App.csproj');
  // Keep the Store UI and WinUI resources, without attempting to install the Store package.
  replace(project, '<AppxManifest Include="Package.Store.appxmanifest" />', '');
  run('dotnet', [
    'build',
    project,
    '-c',
    'Release',
    '-p:Platform=x64',
    '-p:TinyClipsStoreBuild=true',
    '-p:WindowsPackageType=None',
    '-p:GenerateAppxPackageOnBuild=false',
    '-p:WindowsAppSDKSelfContained=true',
    '-p:PublishAot=false',
    '-o',
    bin,
  ]);
  run(join(bin, 'TinyClips.App.exe'), [], 210000);
}

try {
  run('git', ['init', '-q']);
  run('git', ['fetch', '-q', '--depth=1', 'https://github.com/jamesmontemagno/tiny-clips.git', revision]);
  run('git', ['switch', '--detach', 'FETCH_HEAD']);
  mkdirSync(env.TC_DEMO, { recursive: true });
  mkdirSync(env.TC_DATA);
  for (const file of ['Alpine.mp4', 'Nightfall.gif', 'Sunrise.png', 'Aurora.png']) {
    copyFileSync(join(output, 'demo', file), join(env.TC_DEMO, file));
  }
  stageProject();
  if (mac) captureMac();
  else captureWindows();
  console.log(`Store windows: ${native}`);
} finally {
  rmSync(build, { recursive: true, maxRetries: 3 });
}
