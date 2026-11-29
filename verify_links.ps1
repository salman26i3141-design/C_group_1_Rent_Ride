$base = 'C:\Users\Dell\Desktop\IICT Final Project\GitHub\C_group_1_Rent_Ride'
$pages = @('pages\\faq.html','pages\\safety.html','pages\\support.html','pages\\locations.html')
$missing = @()
foreach ($p in $pages) {
  $fullPath = Join-Path $base $p
  if (-not (Test-Path $fullPath)) { continue }
  $content = Get-Content $fullPath -Raw
  $matches = [regex]::Matches($content, '(?i)(?:href|src)=(["\'])([^"\']+)\1')
  foreach ($m in $matches) {
    $url = $m.Groups[2].Value
    if ($url -match '^https?://') { continue }
    $resolved = Resolve-Path -Path (Join-Path (Split-Path $fullPath) $url) -ErrorAction SilentlyContinue
    if (-not $resolved) {
      $missing += "Missing: $url in $p"
    }
  }
}
if ($missing.Count -gt 0) { $missing | Write-Output } else { Write-Output 'All asset paths valid.' }