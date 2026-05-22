$ErrorActionPreference = "Stop"
. "$PSScriptRoot\node-path.ps1"

$node = Get-ProjectNode
$vite = Join-Path (Get-Location) "node_modules\vite\bin\vite.js"
if (!(Test-Path -LiteralPath $vite)) {
  throw "Vite was not found. Run scripts/install.ps1 first."
}

Write-Host "Using Node: $node"
Write-Host "Web: http://127.0.0.1:5173"
& $node $vite "--host" "127.0.0.1" "--port" "5173"
