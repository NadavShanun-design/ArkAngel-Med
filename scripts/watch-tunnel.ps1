$ErrorActionPreference = 'SilentlyContinue'

Write-Host "[watch] Starting watchdog..."

$metroUrl = "http://127.0.0.1:8081/status"
$attempts = 0

function Test-Url($url) {
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
    return $r.StatusCode
  } catch {
    return 0
  }
}

# Wait for Metro
while ($attempts -lt 40) { # ~200s max
  $status = Test-Url $metroUrl
  if ($status -eq 200) {
    Write-Host "[watch] Metro OK ($metroUrl)"
    break
  }
  Start-Sleep -Seconds 5
  $attempts++
}
if ($attempts -ge 40) {
  Write-Host "[watch][fail] Metro not reachable at $metroUrl. Check firewall or server status."
  exit 2
}

# Watch stdout for exp.direct URL
$found = $false
$deadline = (Get-Date).AddSeconds(30)
while ((Get-Date) -lt $deadline) {
  # Read last 200 lines of .expo logs if present
  $logFile = Join-Path (Get-Location) ".expo\server\logs.txt"
  if (Test-Path $logFile) {
    $tail = Get-Content $logFile -Tail 200 -ErrorAction SilentlyContinue | Out-String
    if ($tail -match "https?://[\w\-]+\.exp\.direct") {
      $url = ([Regex]::Match($tail, "https?://[\w\-]+\.exp\.direct")).Value
      Write-Host "[watch] Tunnel URL: $url"
      $found = $true
      break
    }
  }
  Start-Sleep -Seconds 2
}

if (-not $found) {
  Write-Host "[watch][warn] Tunnel URL not detected within 30s. The tunnel may be blocked or still starting."
  Write-Host "[watch] If on public Wi‑Fi, try a hotspot or rerun with --lan on private network."
  exit 1
}

Write-Host "[watch] Success. Scan the QR or open the tunnel URL in Safari with /_expo/debug."
exit 0


