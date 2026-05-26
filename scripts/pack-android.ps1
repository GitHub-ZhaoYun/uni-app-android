# Sync uni-app resource pack into HBuilder-Integrate-AS and build signed release APK.
# Requires: Node/npm, Android SDK (ANDROID_HOME), JDK; keystore configured in simpleDemo/build.gradle.
# JDK resolution order: -JavaHome, PACK_ANDROID_JAVA_HOME, scripts\pack-android.java.home (gitignored),
#   org.gradle.java.home in HBuilder-Integrate-AS or %USERPROFILE%\.gradle\gradle.properties,
#   JAVA_HOME, then auto-discover (AS jdk.table.xml, JavaSoft JDK registry, jbr/jre, Toolbox, .jdks,
#   common installs, PATH java including javapath via java -XshowSettings:properties).
# -BuildMode: Vite/uni mode (development|test|preproduction|production); drives npm run build:app-plus -- --mode (ignored with -SkipBuild).
param(
    [string] $AppId = "",
    [ValidateSet("cli", "hbuilder")]
    [string] $Source = "cli",
    [switch] $SkipBuild,
    [ValidateSet("development", "test", "preproduction", "production")]
    [string] $BuildMode = "production",
    [string] $JavaHome = "",
    [string] $AndroidSdk = ""
)

$ErrorActionPreference = "Stop"

# Android Gradle Plugin / Gradle 8.x require JVM 11+ (often 17 in practice).
$PackAndroidGradleMinJavaMajor = 11

function Test-ValidJavaHome([string] $Path) {
    return $Path -and (Test-Path -LiteralPath (Join-Path $Path "bin\java.exe"))
}

function Resolve-JavaHomeFromJavaExe([string] $JavaExe) {
    try {
        $full = [System.IO.Path]::GetFullPath($JavaExe.Trim())
    } catch { return $null }
    if ($full -notmatch '[\\/]bin[\\/]java\.exe$') { return $null }
    $jdkRoot = Split-Path (Split-Path $full -Parent) -Parent
    if (Test-ValidJavaHome $jdkRoot) { return $jdkRoot }
    return $null
}

# Gradle local.properties uses escaped paths on Windows, e.g. sdk.dir=C\:\\Users\\...\\Sdk
function Normalize-GradleSdkDir([string] $Raw) {
    if (-not $Raw) { return $null }
    $s = $Raw.Trim().Trim('"')
    $s = $s -replace '\\:', ':'
    $s = $s -replace '\\\\', '\'
    try {
        return [System.IO.Path]::GetFullPath($s)
    } catch {
        return $s
    }
}

function Test-ValidAndroidSdk([string] $Path) {
    if (-not $Path) { return $false }
    return (Test-Path -LiteralPath (Join-Path $Path "platform-tools\adb.exe"))
}

function Read-LocalPropertiesSdkDir([string] $PropsPath) {
    if (-not (Test-Path -LiteralPath $PropsPath)) { return $null }
    foreach ($line in Get-Content -LiteralPath $PropsPath) {
        $t = $line.Trim()
        if (-not $t -or $t.StartsWith("#")) { continue }
        if ($t -match '^\s*sdk\.dir\s*=\s*(.+)$') {
            return (Normalize-GradleSdkDir $Matches[1].Trim())
        }
    }
    return $null
}

function Read-GradleJavaHome([string] $PropsPath) {
    if (-not (Test-Path -LiteralPath $PropsPath)) { return $null }
    foreach ($line in Get-Content -LiteralPath $PropsPath) {
        $t = $line.Trim()
        if (-not $t -or $t.StartsWith("#")) { continue }
        if ($t -match '^\s*org\.gradle\.java\.home\s*=\s*(.+)$') {
            $v = $Matches[1].Trim().Trim('"')
            if ($v) { return $v }
        }
    }
    return $null
}

function Get-AndroidStudioInstallLocations {
    $set = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($pattern in @(
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKCU:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
    )) {
        Get-ItemProperty -Path $pattern -ErrorAction SilentlyContinue |
            Where-Object { $_.DisplayName -and $_.DisplayName -match 'Android Studio' } |
            ForEach-Object {
                $loc = $_.InstallLocation
                if ([string]::IsNullOrWhiteSpace($loc)) { return }
                $loc = $loc.Trim().TrimEnd('\', '/')
                if ($loc) { [void]$set.Add($loc) }
            }
    }
    return [string[]]$set
}

# Paths Android Studio actually uses for Gradle (newest IDE config folder wins).
function Get-JavaHomeCandidatesFromAndroidStudioJdkTable {
    $out = [System.Collections.Generic.List[string]]::new()
    foreach ($base in @(
        (Join-Path $env:APPDATA "Google"),
        (Join-Path $env:LOCALAPPDATA "Google")
    )) {
        if (-not (Test-Path -LiteralPath $base)) { continue }
        Get-ChildItem -LiteralPath $base -Directory -Filter "AndroidStudio*" -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending |
            ForEach-Object {
                $xmlPath = Join-Path $_.FullName "options\jdk.table.xml"
                if (-not (Test-Path -LiteralPath $xmlPath)) { return }
                $raw = Get-Content -LiteralPath $xmlPath -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
                if (-not $raw) { return }
                foreach ($m in [regex]::Matches($raw, 'homePath\s+value="([^"]+)"')) {
                    $p = $m.Groups[1].Value -replace '/', '\'
                    try { $p = [System.IO.Path]::GetFullPath($p) } catch { continue }
                    if ($p) { [void]$out.Add($p) }
                }
            }
    }
    return [string[]]$out
}

# Oracle/OpenJDK installer registry (JavaHome).
function Get-JavaHomesFromRegistryJavaSoft {
    $list = [System.Collections.Generic.List[string]]::new()
    foreach ($hive in @('HKLM:\SOFTWARE\JavaSoft\JDK', 'HKLM:\SOFTWARE\JavaSoft\Java Development Kit')) {
        if (-not (Test-Path -LiteralPath $hive)) { continue }
        Get-ChildItem -LiteralPath $hive -ErrorAction SilentlyContinue | ForEach-Object {
            try {
                $jh = (Get-ItemProperty -LiteralPath $_.PSPath -ErrorAction SilentlyContinue).JavaHome
            } catch { $jh = $null }
            if ($jh) { [void]$list.Add($jh.TrimEnd('\', '/')) }
        }
    }
    return [string[]]$list
}

# Works even when `java` is Windows "javapath" shim — resolves real JDK root.
function Resolve-JavaHomeFromJavaShowSettings {
    $javaExe = $null
    $cmd = Get-Command java -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($cmd) { $javaExe = $cmd.Source }
    if (-not $javaExe) {
        $whereLine = & where.exe java 2>$null | Select-Object -First 1
        if ($whereLine) { $javaExe = $whereLine.Trim() }
    }
    if (-not $javaExe -or -not (Test-Path -LiteralPath $javaExe)) { return $null }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $javaExe
    $psi.Arguments = "-XshowSettings:properties -version"
    $psi.UseShellExecute = $false
    $psi.RedirectStandardError = $true
    $psi.RedirectStandardOutput = $true
    $psi.CreateNoWindow = $true
    try {
        $p = [System.Diagnostics.Process]::Start($psi)
        if (-not $p) { return $null }
        $stderr = $p.StandardError.ReadToEnd()
        $stdout = $p.StandardOutput.ReadToEnd()
        $p.WaitForExit()
        $all = $stderr + "`n" + $stdout
    } catch {
        return $null
    }

    foreach ($line in $all -split "`r?`n") {
        if ($line -match '^\s*java\.home\s*=\s*(.+)\s*$') {
            $jdkRoot = $Matches[1].Trim()
            try { $jdkRoot = [System.IO.Path]::GetFullPath($jdkRoot) } catch { }
            if (Test-ValidJavaHome $jdkRoot) { return $jdkRoot }
        }
    }
    return $null
}

# Returns 0 if unknown; 8 for 1.8; 11, 17, etc. for modern releases.
function Get-JavaMajorVersionFromHome([string] $JavaHome) {
    if (-not (Test-ValidJavaHome $JavaHome)) { return 0 }
    $javaExe = Join-Path $JavaHome "bin\java.exe"
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $javaExe
    $psi.Arguments = "-version"
    $psi.UseShellExecute = $false
    $psi.RedirectStandardError = $true
    $psi.RedirectStandardOutput = $true
    $psi.CreateNoWindow = $true
    try {
        $p = [System.Diagnostics.Process]::Start($psi)
        if (-not $p) { return 0 }
        $err = $p.StandardError.ReadToEnd()
        $out = $p.StandardOutput.ReadToEnd()
        $p.WaitForExit()
        $t = $err + "`n" + $out
    } catch {
        return 0
    }
    if ($t -match 'version "1\.(\d+)\.') { return [int]$Matches[1] }
    if ($t -match 'version "(\d+)') { return [int]$Matches[1] }
    return 0
}

function Select-BestJavaHomeAtLeast([System.Collections.Generic.IEnumerable[string]] $Homes, [int] $MinMajor) {
    $bestPath = $null
    $bestM = 0
    foreach ($h in $Homes) {
        if (-not $h) { continue }
        if (-not (Test-ValidJavaHome $h)) { continue }
        $m = Get-JavaMajorVersionFromHome $h
        if ($m -ge $MinMajor -and $m -gt $bestM) {
            $bestM = $m
            $bestPath = $h
        }
    }
    return $bestPath
}

# Gradle needs JDK: explicit param / env / local file / gradle.properties, then JAVA_HOME, then auto-discover.
$RootEarly = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$explicit = $JavaHome
if (-not $explicit) { $explicit = $env:PACK_ANDROID_JAVA_HOME }
if (-not $explicit) {
    $localJavaFile = Join-Path $PSScriptRoot "pack-android.java.home"
    if (Test-Path -LiteralPath $localJavaFile) {
        foreach ($line in Get-Content -LiteralPath $localJavaFile) {
            $t = $line.Trim()
            if (-not $t -or $t.StartsWith("#")) { continue }
            $explicit = $t
            break
        }
    }
}
if (-not $explicit) {
    $gpAs = Join-Path $RootEarly "HBuilder-Integrate-AS\gradle.properties"
    $gpUser = Join-Path $env:USERPROFILE ".gradle\gradle.properties"
    foreach ($gp in @($gpAs, $gpUser)) {
        $fromGradle = Read-GradleJavaHome $gp
        if ($fromGradle) { $explicit = $fromGradle; break }
    }
}

$envJavaMj = if (Test-ValidJavaHome $env:JAVA_HOME) { Get-JavaMajorVersionFromHome $env:JAVA_HOME } else { 0 }

if ($explicit -and (Test-ValidJavaHome $explicit)) {
    $mj = Get-JavaMajorVersionFromHome $explicit
    if ($mj -gt 0 -and $mj -lt $PackAndroidGradleMinJavaMajor) {
        throw "The configured JDK is Java $mj, but Gradle / Android Gradle Plugin for this project need Java $PackAndroidGradleMinJavaMajor or newer. Point -JavaHome / PACK_ANDROID_JAVA_HOME / scripts\pack-android.java.home / org.gradle.java.home to JDK 11+ (recommended: Android Studio's jbr folder or Eclipse Temurin 17)."
    }
    $env:JAVA_HOME = $explicit.TrimEnd('\', '/')
    Write-Host "Using JAVA_HOME from config (-JavaHome / PACK_ANDROID_JAVA_HOME / pack-android.java.home / org.gradle.java.home): $($env:JAVA_HOME)"
}
elseif ((-not (Test-ValidJavaHome $env:JAVA_HOME)) -or ($envJavaMj -gt 0 -and $envJavaMj -lt $PackAndroidGradleMinJavaMajor)) {
    if ((Test-ValidJavaHome $env:JAVA_HOME) -and $envJavaMj -gt 0 -and $envJavaMj -lt $PackAndroidGradleMinJavaMajor) {
        Write-Warning "JAVA_HOME is Java $envJavaMj; Gradle needs Java $PackAndroidGradleMinJavaMajor+. Searching for a newer JDK..."
    }
    $pf86 = [Environment]::GetEnvironmentVariable("ProgramFiles(x86)")
    $roots = @(
        $env:ProgramFiles,
        $pf86,
        (Join-Path $env:LOCALAPPDATA "Programs")
    ) | Where-Object { $_ }

    $candidates = [System.Collections.Generic.List[string]]::new()
    foreach ($jh in Get-JavaHomeCandidatesFromAndroidStudioJdkTable) {
        if ($jh) { [void]$candidates.Add($jh) }
    }
    foreach ($jh in Get-JavaHomesFromRegistryJavaSoft) {
        if ($jh) { [void]$candidates.Add($jh) }
    }
    foreach ($r in $roots) {
        foreach ($vendor in @(
            (Join-Path $r 'Eclipse Adoptium'),
            (Join-Path $r 'Microsoft'),
            (Join-Path $r 'Amazon Corretto'),
            (Join-Path $r 'Zulu'),
            (Join-Path $r 'Java'),
            (Join-Path $r 'Android\Android Studio')
        )) {
            if (-not $vendor -or -not (Test-Path -LiteralPath $vendor)) { continue }
            Get-ChildItem -LiteralPath $vendor -Directory -ErrorAction SilentlyContinue | ForEach-Object {
                if (Test-ValidJavaHome $_.FullName) { [void]$candidates.Add($_.FullName) }
            }
        }
    }
    foreach ($r in $roots) {
        foreach ($sub in @('jbr', 'jre')) {
            [void]$candidates.Add((Join-Path $r "Android\Android Studio\$sub"))
        }
    }
    foreach ($d in @('C', 'D', 'E', 'F', 'G', 'H')) {
        if (Test-Path "${d}:\") {
            foreach ($sub in @('jbr', 'jre')) {
                [void]$candidates.Add("${d}:\Program Files\Android\Android Studio\$sub")
            }
        }
    }
    foreach ($studioRoot in Get-AndroidStudioInstallLocations) {
        foreach ($sub in @('jbr', 'jre')) {
            [void]$candidates.Add((Join-Path $studioRoot $sub))
        }
    }
    foreach ($di in [System.IO.DriveInfo]::GetDrives()) {
        if ($di.DriveType -ne [System.IO.DriveType]::Fixed) { continue }
        $root = $di.RootDirectory.FullName.TrimEnd('\')
        if (-not (Test-Path -LiteralPath $root)) { continue }
        foreach ($sub in @('jbr', 'jre')) {
            [void]$candidates.Add((Join-Path $root "Android\Android Studio\$sub"))
        }
    }

    $tb = Join-Path $env:LOCALAPPDATA "JetBrains\Toolbox\apps\AndroidStudio"
    if (Test-Path -LiteralPath $tb) {
        Get-ChildItem -LiteralPath $tb -Recurse -Filter java.exe -Depth 10 -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match '[\\/](jbr|jre)[\\/]bin[\\/]java\.exe$' } |
            ForEach-Object {
                $jdkRoot = Split-Path (Split-Path $_.FullName -Parent) -Parent
                if (Test-ValidJavaHome $jdkRoot) { [void]$candidates.Add($jdkRoot) }
            }
    }

    $jdks = Join-Path $env:USERPROFILE ".jdks"
    if (Test-Path -LiteralPath $jdks) {
        Get-ChildItem -LiteralPath $jdks -Directory -ErrorAction SilentlyContinue | ForEach-Object {
            if (Test-ValidJavaHome $_.FullName) { [void]$candidates.Add($_.FullName) }
        }
    }

    # HBuilderX ships a JRE under plugins\jre (no Android Studio required).
    foreach ($r in $roots) {
        foreach ($leaf in @('HBuilderX\plugins\jre', 'HBuilderX\plugins\jre\bin\java.exe')) {
            $p = Join-Path $r $leaf
            if ($leaf -match 'java\.exe$') {
                if (Test-Path -LiteralPath $p) {
                    $jh = Resolve-JavaHomeFromJavaExe $p
                    if ($jh) { [void]$candidates.Add($jh) }
                }
            }
            elseif (Test-ValidJavaHome $p) { [void]$candidates.Add($p) }
        }
    }

    $uniq = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($c in $candidates) { if ($c) { [void]$uniq.Add($c) } }
    $picked = Select-BestJavaHomeAtLeast $uniq $PackAndroidGradleMinJavaMajor
    if (-not $picked) {
        $fromShow = Resolve-JavaHomeFromJavaShowSettings
        if ($fromShow -and (Get-JavaMajorVersionFromHome $fromShow) -ge $PackAndroidGradleMinJavaMajor) {
            $picked = $fromShow
        }
    }
    if (-not $picked) {
        $cmd = Get-Command java -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($cmd) {
            $try = Resolve-JavaHomeFromJavaExe $cmd.Source
            if ($try -and (Get-JavaMajorVersionFromHome $try) -ge $PackAndroidGradleMinJavaMajor) { $picked = $try }
        }
    }
    if (-not $picked) {
        $whereLine = & where.exe java 2>$null | Select-Object -First 1
        if ($whereLine) {
            $try = Resolve-JavaHomeFromJavaExe $whereLine.Trim()
            if ($try -and (Get-JavaMajorVersionFromHome $try) -ge $PackAndroidGradleMinJavaMajor) { $picked = $try }
        }
    }

    if ($picked) {
        $env:JAVA_HOME = $picked
        $v = Get-JavaMajorVersionFromHome $picked
        Write-Host "Using JAVA_HOME=$($env:JAVA_HOME) (Java $v)"
    }
    elseif ($envJavaMj -gt 0 -and $envJavaMj -lt $PackAndroidGradleMinJavaMajor) {
        throw "This PC only has Java $envJavaMj available under JAVA_HOME / PATH; Gradle needs Java $PackAndroidGradleMinJavaMajor+. Install JDK 17 (e.g. Eclipse Temurin) or Android Studio, then set JAVA_HOME or scripts\pack-android.java.home to that JDK."
    }
}
else {
    $v = $envJavaMj
    Write-Host "Using JAVA_HOME=$($env:JAVA_HOME)$(if ($v -gt 0) { " (Java $v)" })"
}

if (-not (Test-ValidJavaHome $env:JAVA_HOME)) {
    throw @"
JAVA_HOME is not set or invalid, and no usable JDK was found on this PC.

Do this once (recommended):
  Android Studio -> Settings -> Build, Execution, Deployment -> Build Tools -> Gradle -> Gradle JDK
  Copy the JDK path shown there, then set user environment variable JAVA_HOME to that folder
  (the folder that directly contains subfolder `bin` with `java.exe` inside).

Or pass the path when running the script:
  powershell -File ./scripts/pack-android.ps1 -JavaHome `"D:\YOUR\PATH\jbr`" -Source hbuilder -SkipBuild

Or set env PACK_ANDROID_JAVA_HOME to the same path (no quotes in System env dialog).

Or create scripts\pack-android.java.home (one line: JDK root with bin\java.exe; lines starting with # are comments).
  This file is gitignored so each developer can keep a different path.

Or in Android Studio: Settings -> Build ... -> Gradle -> Gradle JDK -> copy that path into one of the above.

If this PC has no JDK at all: install Android Studio, or install a JDK 17 (e.g. Eclipse Temurin) and ensure `java -version` works in a new terminal.
"@
}

$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if (-not $AppId) {
    $manifestPath = Join-Path $Root "manifest.json"
    if (-not (Test-Path -LiteralPath $manifestPath)) {
        throw "manifest.json not found: $manifestPath. Pass -AppId explicitly or add manifest.json at project root."
    }
    $manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    if (-not $manifest.appid) {
        throw "manifest.json has no `"appid`" field: $manifestPath"
    }
    $AppId = [string] $manifest.appid
}
$DestWww = Join-Path $Root "HBuilder-Integrate-AS\simpleDemo\src\main\assets\apps\$AppId\www"
$SrcCli = Join-Path $Root "dist\build\app"
$SrcHbuilder = Join-Path $Root "unpackage\resources\$AppId\www"

if (-not $SkipBuild -and $Source -eq "cli") {
    Set-Location $Root

    $buildScript = switch ($BuildMode) {
        "test" { "build:app-plus:test" }
        "preproduction" { "build:app-plus:preproduction" }
        default { "build:app-plus" }
    }

    Write-Host "npm run $buildScript"
    & npm run $buildScript
    if ($LASTEXITCODE -ne 0) {
        throw "npm run $buildScript failed with exit code $LASTEXITCODE"
    }
    if (-not (Test-Path $SrcCli)) {
        throw "Expected CLI output not found: $SrcCli"
    }
}

$Src = if ($Source -eq "cli") { $SrcCli } else { $SrcHbuilder }
if (-not (Test-Path $Src)) {
    throw "Resource source not found: $Src`n  cli: run without -SkipBuild or run: npm run build:app-plus`n  hbuilder: 先在 HBuilder 中生成本地打包资源，路径应为 unpackage\resources\$AppId\www"
}

$AppsRoot = Join-Path $Root "HBuilder-Integrate-AS\simpleDemo\src\main\assets\apps"
if (Test-Path -LiteralPath $AppsRoot) {
    Get-ChildItem -LiteralPath $AppsRoot -Force | Remove-Item -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $DestWww | Out-Null
Copy-Item -Path (Join-Path $Src "*") -Destination $DestWww -Recurse -Force

$AsRoot = Join-Path $Root "HBuilder-Integrate-AS"

# Android SDK: env / -AndroidSdk / local.properties (parse Gradle escapes) / default install dir.
$sdkCandidates = [System.Collections.Generic.List[string]]::new()
foreach ($p in @($AndroidSdk, $env:PACK_ANDROID_SDK_HOME, $env:ANDROID_HOME, $env:ANDROID_SDK_ROOT)) {
    if ($p) { [void]$sdkCandidates.Add($p.TrimEnd('\', '/')) }
}
$fromProps = Read-LocalPropertiesSdkDir (Join-Path $AsRoot "local.properties")
if ($fromProps) { [void]$sdkCandidates.Add($fromProps) }
[void]$sdkCandidates.Add((Join-Path $env:LOCALAPPDATA "Android\Sdk"))
[void]$sdkCandidates.Add((Join-Path $env:USERPROFILE "AppData\Local\Android\Sdk"))

$sdkPicked = $sdkCandidates | Where-Object { $_ -and (Test-ValidAndroidSdk $_) } | Select-Object -First 1
if (-not $sdkPicked) {
    throw @"
Android SDK not found (need platform-tools\adb.exe).

Do one of:
  1) Set user env ANDROID_HOME to your SDK folder (e.g. %LOCALAPPDATA%\Android\Sdk).
  2) Or: powershell -File ./scripts/pack-android.ps1 -AndroidSdk `"D:\path\to\Android\Sdk`"
  3) Or set PACK_ANDROID_SDK_HOME to the same path.
  4) Open this project in Android Studio once; it creates HBuilder-Integrate-AS\local.properties with sdk.dir=...
     (that file is machine-specific — do not commit it; add HBuilder-Integrate-AS/local.properties to .gitignore.)
"@
}
$env:ANDROID_HOME = $sdkPicked
$env:ANDROID_SDK_ROOT = $sdkPicked
Write-Host "Using ANDROID_HOME=$($env:ANDROID_HOME)"

Set-Location $AsRoot
& .\gradlew.bat :simpleDemo:assembleRelease --no-daemon
if ($LASTEXITCODE -ne 0) {
    throw @"
Gradle failed (exit code $LASTEXITCODE). Read the Gradle output above for the real cause.

Common cases:
  - KeytoolException / keystore password: fix simpleDemo\build.gradle (storePassword, keyPassword) and build.jks, or keyAlias must match the alias inside the jks.
  - JAVA_HOME / SDK: use -JavaHome, set ANDROID_HOME, or PACK_ANDROID_* env vars as documented at the top of this script.
  - "Dependency requires at least JVM runtime version 11" / "Java 8 JVM": Gradle is using JDK 8. Set JAVA_HOME (or -JavaHome) to JDK 11+ (Android Studio jbr, or Temurin 17). Run: java -version
"@
}

$Apk = Join-Path $AsRoot "simpleDemo\build\outputs\apk\release\beefbreeding.apk"
$ApkMirror = Join-Path $AsRoot "simpleDemo\release\beefbreeding.apk"
if (Test-Path $Apk) {
    Write-Host "APK (Gradle output): $Apk"
    New-Item -ItemType Directory -Force -Path (Split-Path $ApkMirror) | Out-Null
    Copy-Item -LiteralPath $Apk -Destination $ApkMirror -Force
    Write-Host "APK (copy for convenience): $ApkMirror"
} else {
    Write-Warning "APK not at expected path: $Apk. Check simpleDemo\build\outputs\apk\"
}
