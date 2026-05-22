$ErrorActionPreference = "Stop"
. "$PSScriptRoot\node-path.ps1"

$node = Get-ProjectNode
$vitest = Join-Path (Get-Location) "node_modules\vitest\vitest.mjs"
$unitTests = @(
  Get-ChildItem -Path "tests" -Filter "*.test.js" -File | ForEach-Object { $_.FullName }
  Get-ChildItem -Path "tests\api" -Filter "*.test.js" -File | ForEach-Object { $_.FullName }
)

Write-Host "Using Node: $node"
& $node "--test" @unitTests
& $node $vitest "run" "tests/App.test.jsx"
