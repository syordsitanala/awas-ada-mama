# Builds the Android app: web bundle, Capacitor sync, Gradle.
# The result is web/android/app/build/outputs/<slug>.apk. It is a signed release when web/android/keystore.properties
# exists, and a debug build when it does not.

$ErrorActionPreference = "Stop"

$Web = Join-Path $PSScriptRoot "web"
$Android = Join-Path $Web "android"
$Brand = Get-Content (Join-Path $Web "brand.json") -Raw -Encoding UTF8 | ConvertFrom-Json

$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA "Android\Sdk"
foreach ($Path in $env:JAVA_HOME, $env:ANDROID_HOME) {
    if (-not (Test-Path $Path)) { throw "Not found: $Path. Install Android Studio and its SDK first." }
}

$Variant = "release"
if (-not (Test-Path (Join-Path $Android "keystore.properties"))) { $Variant = "debug" }

Push-Location $Web
try {
    npm run cap:sync
    if ($LASTEXITCODE -ne 0) { throw "The app bundle failed to build." }
    Set-Location $Android
    .\gradlew.bat "assemble$Variant" --no-daemon --console=plain
    if ($LASTEXITCODE -ne 0) { throw "Gradle failed." }
}
finally {
    Pop-Location
}

$Apk = Join-Path $Android "app\build\outputs\$($Brand.slug).apk"
Copy-Item (Join-Path $Android "app\build\outputs\apk\$Variant\app-$Variant.apk") $Apk -Force
$Size = [math]::Round((Get-Item $Apk).Length / 1MB, 1)
Write-Host "$Variant APK: $Apk ($Size MB)" -ForegroundColor Green
if ($Variant -eq "debug") {
    Write-Warning "web/android/keystore.properties is missing, so this is a DEBUG build."
    Write-Warning "It installs and runs, but the Play Store rejects it and a later signed release cannot update it."
    Write-Warning "Copy keystore.properties.example to keystore.properties and fill it in to build a signed release."
}
