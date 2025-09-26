param(
  [int]$IntervalSeconds = 2
)

Write-Host "[diag] Starting connection watcher (every $IntervalSeconds s)" -ForegroundColor Cyan
Write-Host "[diag] Watching ports: 8081 (Metro), 8088 (LAN), 8090-8096 (tunnel), 19000-19006 (Expo)" -ForegroundColor Cyan

$ports = @(8081,8088,8090,8091,8092,8093,8094,8095,8096,19000,19001,19002,19003,19004,19005,19006)
$seen = @{}

function Get-Listening {
  Get-NetTCPConnection -State Listen | Where-Object { $ports -contains $_.LocalPort } |
    Select-Object LocalAddress,LocalPort,State,OwningProcess
}

function Get-Established {
  Get-NetTCPConnection -State Established | Where-Object { $ports -contains $_.LocalPort } |
    Select-Object LocalAddress,LocalPort,RemoteAddress,RemotePort,State,OwningProcess
}

function Print-Listening {
  $listens = Get-Listening
  $byPort = $listens | Group-Object LocalPort | Sort-Object Name
  foreach ($g in $byPort) {
    Write-Host ("[listen] {0} -> PIDs: {1}" -f $g.Name, (($g.Group | Select-Object -ExpandProperty OwningProcess) -join ',')) -ForegroundColor Green
  }
}

function Print-NewEstablished {
  $now = Get-Established
  foreach ($c in $now) {
    $key = "{0}:{1}->{2}:{3}" -f $c.LocalAddress,$c.LocalPort,$c.RemoteAddress,$c.RemotePort
    if (-not $seen.ContainsKey($key)) {
      $seen[$key] = 1
      Write-Host ("[conn] {0} {1}:{2} <= {3}:{4} (PID {5})" -f (Get-Date).ToString('HH:mm:ss'), $c.LocalAddress,$c.LocalPort,$c.RemoteAddress,$c.RemotePort,$c.OwningProcess) -ForegroundColor Yellow
    }
  }
}

function Print-PackagerStatus {
  try {
    $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8081/status" -UseBasicParsing -TimeoutSec 2
    Write-Host ("[metro] {0} {1}" -f $resp.StatusCode, $resp.Content.Trim()) -ForegroundColor Magenta
  } catch {
    Write-Host ("[metro] unreachable: {0}" -f $_.Exception.Message) -ForegroundColor DarkMagenta
  }
}

Write-Host "[diag] Local IPv4 addresses:" -ForegroundColor Cyan
Get-NetIPConfiguration | Where-Object { $_.IPv4Address } |
  ForEach-Object { $_.IPv4Address.IPAddress } |
  ForEach-Object { Write-Host (" - $_") }

while ($true) {
  Print-Listening
  Print-NewEstablished
  Print-PackagerStatus
  Start-Sleep -Seconds $IntervalSeconds
}


