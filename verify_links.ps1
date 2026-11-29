$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$officialPages = @(
  'index.html',
  'pages\fleet.html',
  'pages\vehicle-details.html',
  'pages\faq.html',
  'pages\safety.html',
  'pages\support.html',
  'pages\locations.html',
  'pages\booking.html',
  'pages\addons.html',
  'pages\confirmation.html',
  'pages\saved-trips.html',
  'pages\account.html',
  'pages\deals.html',
  'pages\trip-planner.html',
  'pages\calculator.html'
)
$attributePattern = '(?is)<(?:a|link|script|img)\b[^>]*?\b(?:href|src)\s*=\s*["'']([^"'']+)["'']'
$broken = [System.Collections.Generic.List[string]]::new()

foreach ($relativePage in $officialPages) {
  $source = Join-Path $root $relativePage
  if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
    $broken.Add("Missing official page: $relativePage")
    continue
  }

  $html = Get-Content -LiteralPath $source -Raw
  foreach ($match in [regex]::Matches($html, $attributePattern)) {
    $reference = $match.Groups[1].Value.Trim()
    if (-not $reference -or $reference.StartsWith('#') -or $reference -match '^(?i)([a-z][a-z0-9+.-]*:|//)') {
      continue
    }
    if ($reference.Contains('${')) { continue }

    $targetPath = ($reference -split '[?#]', 2)[0]
    if (-not $targetPath) { continue }
    $targetPath = [uri]::UnescapeDataString($targetPath)
    $sourceDirectory = Split-Path -Parent $source
    $target = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($sourceDirectory, $targetPath))
    if (-not (Test-Path -LiteralPath $target)) {
      $broken.Add("$relativePage -> $reference")
    }
  }
}

Write-Output "Checked $($officialPages.Count) official HTML pages."
if ($broken.Count -gt 0) {
  Write-Output 'Broken references:'
  $broken | ForEach-Object { Write-Output "  $_" }
  exit 1
}

Write-Output 'All local anchor, stylesheet, script, and image references resolve.'
