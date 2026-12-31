param(
  [int]$Port = 4173
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootFull = [System.IO.Path]::GetFullPath($Root)

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".md"   = "text/markdown; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
}

$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()

Write-Host "Serving $RootFull at http://localhost:$Port/ (Press Ctrl+C to stop)"

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    try {
      $Stream = $Client.GetStream()
      $Reader = [System.IO.StreamReader]::new($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $RequestLine = $Reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($RequestLine)) {
        continue
      }

      while ($true) {
        $HeaderLine = $Reader.ReadLine()
        if ([string]::IsNullOrEmpty($HeaderLine)) { break }
      }

      $Parts = $RequestLine.Split(" ")
      $RawTarget = if ($Parts.Length -ge 2) { $Parts[1] } else { "/" }
      $UrlPath = ($RawTarget.Split("?")[0]).TrimStart("/")
      $RelativePath = [System.Uri]::UnescapeDataString($UrlPath)
      if ([string]::IsNullOrWhiteSpace($RelativePath)) {
        $RelativePath = "index.html"
      }

      $CandidatePath = [System.IO.Path]::GetFullPath((Join-Path $RootFull $RelativePath))
      $IsSafe = $CandidatePath.StartsWith($RootFull, [System.StringComparison]::OrdinalIgnoreCase)

      if (-not $IsSafe -or -not (Test-Path $CandidatePath -PathType Leaf)) {
        $Body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
        $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        $Stream.Write($Body, 0, $Body.Length)
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($CandidatePath).ToLowerInvariant()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $FileBytes = [System.IO.File]::ReadAllBytes($CandidatePath)
      $Header = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($FileBytes.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
      $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
      $Stream.Write($FileBytes, 0, $FileBytes.Length)
    }
    finally {
      $Client.Close()
    }
  }
}
finally {
  $Listener.Stop()
}
