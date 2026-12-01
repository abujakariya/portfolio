# ============================================================
#  JAKARIYA PORTFOLIO — ZERO-DEPENDENCY WINDOWS BACKEND SERVER
#  Mirrors server.js REST API + database/db.json natively
# ============================================================
param(
  [int]$Port = 5500,
  [string]$AdminKey = "cyberhaxorjk"
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DbPath  = Join-Path $RootDir "database\db.json"

function Read-DB {
  if (-not (Test-Path $DbPath)) {
    $init = @{ profile = @{}; projects = @(); messages = @(); analytics = @{ views = 0; lastVisited = $null } }
    $init | ConvertTo-Json -Depth 10 | Set-Content $DbPath -Encoding UTF8
  }
  return (Get-Content $DbPath -Raw -Encoding UTF8 | ConvertFrom-Json)
}

function Write-DB($obj) {
  $obj | ConvertTo-Json -Depth 10 | Set-Content $DbPath -Encoding UTF8
}

function Send-Json($res, $statusCode, $data) {
  $res.StatusCode = $statusCode
  $res.ContentType = "application/json; charset=utf-8"
  $res.Headers.Add("Access-Control-Allow-Origin", "*")
  $res.Headers.Add("Access-Control-Allow-Headers", "Content-Type, x-admin-key")
  $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
  $json = ($data | ConvertTo-Json -Depth 10 -Compress)
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.Close()
}

function Get-MimeType($ext) {
  switch ($ext.ToLower()) {
    ".html" { "text/html; charset=utf-8" }
    ".css"  { "text/css; charset=utf-8" }
    ".js"   { "application/javascript; charset=utf-8" }
    ".json" { "application/json; charset=utf-8" }
    ".png"  { "image/png" }
    ".jpg"  { "image/jpeg" }
    ".jpeg" { "image/jpeg" }
    ".svg"  { "image/svg+xml" }
    ".webp" { "image/webp" }
    ".pdf"  { "application/pdf" }
    default { "application/octet-stream" }
  }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

Write-Host "[SERVER] Portfolio Backend running at http://localhost:$Port"
Write-Host "[ADMIN]  Admin Dashboard at http://localhost:$Port/admin.html"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $path = $req.Url.AbsolutePath
    $method = $req.HttpMethod

    if ($method -eq "OPTIONS") {
      Send-Json $res 200 @{ ok = $true }
      continue
    }

    # ---- API ROUTES ----
    if ($path -eq "/api/health" -and $method -eq "GET") {
      Send-Json $res 200 @{
        success = $true
        status = "online"
        database = "Local JSON (database/db.json)"
        runtime = "PowerShell HttpListener"
        timestamp = (Get-Date).ToString("o")
      }
      continue
    }

    if ($path -eq "/api/portfolio" -and $method -eq "GET") {
      $db = Read-DB
      Send-Json $res 200 @{ success = $true; profile = $db.profile; projects = $db.projects; analytics = $db.analytics }
      continue
    }

    if ($path -eq "/api/analytics/visit" -and $method -eq "POST") {
      $db = Read-DB
      $views = [int]$db.analytics.views + 1
      $db.analytics.views = $views
      $db.analytics.lastVisited = (Get-Date).ToString("o")

      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $bodyRaw = $reader.ReadToEnd()
      try { $body = $bodyRaw | ConvertFrom-Json } catch { $body = $null }

      $fwd = $req.Headers["x-forwarded-for"]
      $ip = if ($fwd) { ($fwd -split ",")[0].Trim() } elseif ($req.RemoteEndPoint) { $req.RemoteEndPoint.Address.ToString() } else { "Unknown" }
      $ip = $ip -replace "^::ffff:", ""
      if ($ip -eq "::1") { $ip = "127.0.0.1" }

      $ua = "$($req.UserAgent)"
      $os = "Unknown OS"; $device = "Desktop / Unknown"; $browser = "Unknown Browser"
      if ($ua -match "Android") {
        $os = "Android"
        if ($ua -match "Android[^;)]*;\s*([^;)]+)" -and $Matches[1] -notmatch "wv|build") { $device = $Matches[1].Trim() } else { $device = "Android Phone" }
      } elseif ($ua -match "iPhone") { $os = "iOS"; $device = "iPhone" }
      elseif ($ua -match "iPad") { $os = "iPadOS"; $device = "iPad" }
      elseif ($ua -match "Windows NT 10\.0") { $os = "Windows 10/11"; $device = "Windows PC" }
      elseif ($ua -match "Windows") { $os = "Windows"; $device = "Windows PC" }
      elseif ($ua -match "Macintosh|Mac OS X") { $os = "macOS"; $device = "Mac" }
      elseif ($ua -match "Linux") { $os = "Linux"; $device = "Linux PC" }

      if ($ua -match "Edg/") { $browser = "Edge" }
      elseif ($ua -match "OPR/|Opera") { $browser = "Opera" }
      elseif ($ua -match "Chrome/") { $browser = "Chrome" }
      elseif ($ua -match "Firefox/") { $browser = "Firefox" }
      elseif ($ua -match "Safari/") { $browser = "Safari" }

      $visitor = [PSCustomObject]@{
        id        = "vis-" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        ip        = $ip
        device    = $device
        os        = $os
        browser   = $browser
        screen    = if ($body -and $body.screen) { "$($body.screen)" } else { "-" }
        page      = if ($body -and $body.page) { "$($body.page)" } else { "/" }
        userAgent = if ($ua.Length -gt 250) { $ua.Substring(0, 250) } else { $ua }
        visitedAt = (Get-Date).ToString("o")
      }
      $existing = if ($db.visitors) { @($db.visitors) } else { @() }
      $visitors = @($visitor) + $existing
      if ($visitors.Count -gt 200) { $visitors = $visitors[0..199] }
      $db | Add-Member -NotePropertyName "visitors" -NotePropertyValue $visitors -Force

      Write-DB $db
      Send-Json $res 200 @{ success = $true; views = $views }
      continue
    }

    if ($path -eq "/api/contact" -and $method -eq "POST") {
      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $bodyRaw = $reader.ReadToEnd()
      try { $body = $bodyRaw | ConvertFrom-Json } catch { $body = $null }
      if (-not $body -or -not $body.name -or -not $body.email -or -not $body.subject -or -not $body.message) {
        Send-Json $res 400 @{ success = $false; error = "All fields are required." }
        continue
      }
      $db = Read-DB
      $msg = [PSCustomObject]@{
        id        = "msg-" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        name      = "$($body.name)".Trim()
        email     = "$($body.email)".Trim()
        subject   = "$($body.subject)".Trim()
        message   = "$($body.message)".Trim()
        read      = $false
        createdAt = (Get-Date).ToString("o")
      }
      $msgs = @($msg) + @($db.messages)
      $db.messages = $msgs
      Write-DB $db
      Send-Json $res 201 @{ success = $true; message = "Message saved to database!"; data = $msg }
      continue
    }

    # Admin auth check for /api/messages, /api/visitors and /api/projects (POST/DELETE)
    $isAdminRoute = ($path -like "/api/messages*") -or ($path -like "/api/visitors*") -or ($path -like "/api/projects*" -and $method -ne "GET")
    if ($isAdminRoute) {
      $key = $req.Headers["x-admin-key"]
      if ($key -ne $AdminKey) {
        Send-Json $res 401 @{ success = $false; error = "Unauthorized: Invalid admin key" }
        continue
      }
    }

    if ($path -eq "/api/visitors" -and $method -eq "GET") {
      $db = Read-DB
      $vis = if ($db.visitors) { @($db.visitors) } else { @() }
      Send-Json $res 200 @{ success = $true; visitors = $vis; totalViews = $db.analytics.views }
      continue
    }

    if ($path -eq "/api/visitors" -and $method -eq "DELETE") {
      $db = Read-DB
      $db | Add-Member -NotePropertyName "visitors" -NotePropertyValue @() -Force
      Write-DB $db
      Send-Json $res 200 @{ success = $true }
      continue
    }

    if ($path -eq "/api/messages" -and $method -eq "GET") {
      $db = Read-DB
      Send-Json $res 200 @{ success = $true; messages = @($db.messages); analytics = $db.analytics }
      continue
    }

    if ($path -match "^/api/messages/([^/]+)/read$" -and $method -eq "PATCH") {
      $id = $Matches[1]
      $db = Read-DB
      $found = $false
      foreach ($m in $db.messages) {
        if ($m.id -eq $id) { $m.read = $true; $found = $true }
      }
      if (-not $found) { Send-Json $res 404 @{ success = $false; error = "Message not found" }; continue }
      Write-DB $db
      Send-Json $res 200 @{ success = $true }
      continue
    }

    if ($path -match "^/api/messages/([^/]+)$" -and $method -eq "DELETE") {
      $id = $Matches[1]
      $db = Read-DB
      $db.messages = @($db.messages | Where-Object { $_.id -ne $id })
      Write-DB $db
      Send-Json $res 200 @{ success = $true }
      continue
    }

    if ($path -eq "/api/projects" -and $method -eq "POST") {
      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $body = $reader.ReadToEnd() | ConvertFrom-Json
      if (-not $body.title -or -not $body.description) {
        Send-Json $res 400 @{ success = $false; error = "Title and description are required." }
        continue
      }
      $db = Read-DB
      $proj = [PSCustomObject]@{
        id          = "proj-" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        title       = "$($body.title)".Trim()
        period      = if ($body.period) { "$($body.period)".Trim() } else { "2026" }
        stack       = @($body.stack)
        description = "$($body.description)".Trim()
        url         = if ($body.url) { "$($body.url)".Trim() } else { "#" }
      }
      $db.projects = @($db.projects) + @($proj)
      Write-DB $db
      Send-Json $res 201 @{ success = $true; data = $proj }
      continue
    }

    if ($path -match "^/api/projects/([^/]+)$" -and $method -eq "DELETE") {
      $id = $Matches[1]
      $db = Read-DB
      $db.projects = @($db.projects | Where-Object { $_.id -ne $id })
      Write-DB $db
      Send-Json $res 200 @{ success = $true }
      continue
    }

    # ---- STATIC FILE SERVING ----
    $relPath = if ($path -eq "/") { "index.html" } else { $path.TrimStart("/").Replace("/", "\") }
    $relPath = [System.Uri]::UnescapeDataString($relPath)
    $filePath = Join-Path $RootDir $relPath
    if ((Test-Path $filePath) -and -not (Get-Item $filePath).PSIsContainer) {
      $ext = [System.IO.Path]::GetExtension($filePath)
      $res.ContentType = Get-MimeType $ext
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $res.StatusCode = 200
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
    } else {
      $res.StatusCode = 404
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
    }
  }
} finally {
  $listener.Stop()
}
