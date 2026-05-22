$ErrorActionPreference = "Stop"

function Get-ProjectNode {
  $pathNode = Get-Command node -ErrorAction SilentlyContinue
  if ($pathNode) {
    return $pathNode.Source
  }

  $candidates = @(
    (Join-Path $env:LOCALAPPDATA "OpenAI\Codex\bin\node.exe"),
    (Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe")
  )

  foreach ($candidate in $candidates) {
    if (Test-Path -LiteralPath $candidate) {
      return $candidate
    }
  }

  throw "node.exe was not found. Install Node.js 20+ or check the bundled Codex Node path."
}

function Get-ProjectNpmCli {
  $npmCli = Join-Path (Get-Location) ".tools\npm\bin\npm-cli.js"
  if (Test-Path -LiteralPath $npmCli) {
    return $npmCli
  }

  throw "Local npm-cli.js was not found. Please run scripts/install.ps1 after npm is available."
}
