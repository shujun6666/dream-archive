$ErrorActionPreference = "Stop"
. "$PSScriptRoot\node-path.ps1"

$node = Get-ProjectNode
$env:SQLITE_PATH = if ($env:SQLITE_PATH) { $env:SQLITE_PATH } else { "data\unconscious-theatre.sqlite" }
$env:PORT = if ($env:PORT) { $env:PORT } else { "8787" }

Write-Host "Using Node: $node"
Write-Host "API: http://127.0.0.1:$env:PORT"
& $node "server\api\server.js"
