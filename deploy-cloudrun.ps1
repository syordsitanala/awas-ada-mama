<#
.SYNOPSIS
  Releases the game: checks, website, Android app, then Google Cloud Run.
.PARAMETER ProjectId
  Google Cloud project to deploy to.
.PARAMETER Domain
  Your own domain, for example game.example.com. It goes into the canonical and share links of the pages. Without it
  they use the run.app address. Connecting the domain to Cloud Run is a separate, one-time step: see README.md.
.PARAMETER BuildOnly
  Stops after step 4, before anything reaches Google Cloud.
.EXAMPLE
  .\deploy-cloudrun.ps1 -ProjectId my-project -Domain game.example.com
#>
param(
    [string]$ProjectId,
    [string]$Domain,
    [switch]$BuildOnly
)

$ErrorActionPreference = "Stop"
if (-not $ProjectId -and -not $BuildOnly) { throw "Pass -ProjectId, or -BuildOnly to stop before the deploy." }

$Web = Join-Path $PSScriptRoot "web"
$Brand = Get-Content (Join-Path $Web "brand.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$Version = (Get-Content (Join-Path $Web "package.json") -Raw -Encoding UTF8 | ConvertFrom-Json).version
$ApkName = "$($Brand.slug).apk"

function Write-Step([string]$Text) {
    Write-Host "`n=== $Text ===" -ForegroundColor Cyan
}

function Invoke-NpmScript([string]$Name) {
    Push-Location $Web
    try {
        npm run $Name
        if ($LASTEXITCODE -ne 0) { throw "npm run $Name failed." }
    }
    finally {
        Pop-Location
    }
}

$SiteUrl = ""
if (-not $BuildOnly) {
    # Cloud Run derives this address from the project number, so the pages can use it before the first deploy.
    $ProjectNumber = gcloud projects describe $ProjectId --format="value(projectNumber)"
    if ($LASTEXITCODE -ne 0) { throw "Cannot read project $ProjectId. Check the id, or run: gcloud auth login" }
    $SiteUrl = "https://$($Brand.service)-$ProjectNumber.$($Brand.region).run.app"
}
if ($Domain) { $SiteUrl = "https://" + ($Domain -replace "^https?://", "").TrimEnd("/") }

Write-Step "[1/6] Lint, typecheck, tests"
foreach ($Name in "lint", "typecheck", "test") { Invoke-NpmScript $Name }

Write-Step "[2/6] Website"
$env:SITE_URL = $SiteUrl
try { Invoke-NpmScript "build" }
finally { $env:SITE_URL = $null }

Write-Step "[3/6] Android app"
& (Join-Path $PSScriptRoot "build-apk.ps1")

Write-Step "[4/6] Adding the APK to the website"
# After the web build, because Vite empties dist.
$Download = Join-Path $Web "dist\download"
New-Item -ItemType Directory -Force $Download | Out-Null
$Apk = Copy-Item (Join-Path $Web "android\app\build\outputs\$ApkName") $Download -Force -PassThru
# ASCII, because Windows PowerShell puts a byte order mark in front of UTF-8.
[ordered]@{ version = $Version; file = $ApkName; size = $Apk.Length } | ConvertTo-Json |
    Set-Content (Join-Path $Download "latest.json") -Encoding Ascii
Write-Host "Version $Version, $([math]::Round($Apk.Length / 1MB, 1)) MB"

if ($BuildOnly) {
    Write-Host "`nBuilt web/dist. Nothing was deployed." -ForegroundColor Green
    return
}

Write-Step "[5/6] Deploying to Cloud Run ($($Brand.region))"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project $ProjectId
if ($LASTEXITCODE -ne 0) { throw "Could not enable the Google Cloud APIs. Is billing linked to $ProjectId?" }
Push-Location $PSScriptRoot
try {
    # Public without an "allUsers" rule, because an organization may forbid that one.
    gcloud run deploy $Brand.service --source . --project $ProjectId --region $Brand.region --platform managed `
        --no-invoker-iam-check --memory 256Mi --cpu 1 --min-instances 0 --max-instances 2 --quiet
    if ($LASTEXITCODE -ne 0) { throw "The deploy failed." }
}
finally {
    Pop-Location
}

Write-Step "[6/6] Checking the live site"
$LiveUrl = gcloud run services describe $Brand.service --project $ProjectId --region $Brand.region --format="value(status.url)"
if ($LASTEXITCODE -ne 0) { throw "Could not read the address of the service." }
foreach ($Path in "/", "/en", "/play", "/download/$ApkName") {
    try { $Status = (Invoke-WebRequest "$LiveUrl$Path" -Method Head -UseBasicParsing).StatusCode }
    catch { $Status = $_.Exception.Message }
    if ($Status -ne 200) { throw "$LiveUrl$Path does not work: $Status" }
}

Write-Host "`nLive, version $Version" -ForegroundColor Green
Write-Host "Landing page  $LiveUrl/ and in English $LiveUrl/en"
Write-Host "Game          $LiveUrl/play"
Write-Host "APK           $LiveUrl/download/$ApkName"
if ($Domain) { Write-Host "The pages name $SiteUrl as their address. Make sure that domain points at this service." }
if (-not (Test-Path (Join-Path $Web "android\keystore.properties"))) {
    Write-Warning "The APK on the site is a DEBUG build. A later signed release cannot update it."
}
