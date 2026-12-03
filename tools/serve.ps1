# May chu cuc bo de KIEM THU phan mem (khong can cai dat gi them).
# Cach dung:
#   powershell -ExecutionPolicy Bypass -File tools\serve.ps1 -SampleDir "D:\duong\dan\thu muc file Excel mau"
# Sau do mo http://localhost:8765
#   /                -> index.html cua phan mem
#   /samples-list    -> danh sach file .xls/.xlsx trong SampleDir
#   /samples/<ten>   -> tai 1 file mau
# Luu y: file nay chi dung ky tu ASCII de PowerShell 5.1 doc dung.
param(
  [int]$Port = 8765,
  [string]$SampleDir = ''
)
$app = Split-Path -Parent $PSScriptRoot
if ($SampleDir -eq '' -or -not (Test-Path -LiteralPath $SampleDir)) {
  $SampleDir = Join-Path $app 'samples'
}
$l = [System.Net.HttpListener]::new()
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Output "Dang chay tai http://localhost:$Port  (thu muc mau: $SampleDir)"
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath)
  $b = [byte[]]@()
  if ($p -eq '/') { $p = '/index.html' }
  if ($p -eq '/samples-list') {
    $names = @()
    if (Test-Path -LiteralPath $SampleDir) {
      $names = Get-ChildItem -LiteralPath $SampleDir -File | Where-Object { $_.Extension -match '^\.(xls|xlsx|csv)$' } | ForEach-Object { $_.Name }
    }
    $b = [Text.Encoding]::UTF8.GetBytes(($names -join "`n"))
    $c.Response.ContentType = 'text/plain; charset=utf-8'
  } else {
    if ($p.StartsWith('/samples/')) { $root = $SampleDir; $rel = $p.Substring(9) } else { $root = $app; $rel = $p.TrimStart('/') }
    $f = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($f.StartsWith([IO.Path]::GetFullPath($root)) -and (Test-Path -LiteralPath $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      if ($f -like '*.html') { $c.Response.ContentType = 'text/html; charset=utf-8' }
      elseif ($f -like '*.js') { $c.Response.ContentType = 'application/javascript; charset=utf-8' }
    } else { $c.Response.StatusCode = 404 }
  }
  $c.Response.OutputStream.Write($b, 0, $b.Length)
  $c.Response.Close()
}
