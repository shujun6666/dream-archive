$ErrorActionPreference = "Stop"
. "$PSScriptRoot\node-path.ps1"

$node = Get-ProjectNode
$npmCli = Get-ProjectNpmCli

Write-Host "Using Node: $node"
Write-Host "Using npm: $npmCli"
& $node $npmCli "install"
