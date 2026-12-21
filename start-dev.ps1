# Starts the dev server: landing page on http://localhost:5173, game on http://localhost:5173/play.
# Phones on the same Wi-Fi can open the "Network" address it prints.

$ErrorActionPreference = "Stop"

Push-Location (Join-Path $PSScriptRoot "web")
try {
    if (-not (Test-Path "node_modules")) {
        npm ci
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }
    }
    npm run dev
}
finally {
    Pop-Location
}
