$ErrorActionPreference = "Stop"
. "$PSScriptRoot\node-path.ps1"

$node = Get-ProjectNode
$vite = Join-Path (Get-Location) "node_modules\vite\bin\vite.js"
if (!(Test-Path -LiteralPath $vite)) {
  throw "Vite was not found. Run scripts/install.ps1 first."
}

Write-Host "Using Node: $node"
& $node $vite "build"
