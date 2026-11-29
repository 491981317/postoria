# Generates Postoria icons with System.Drawing (no extra packages).
# Usage (from the repo root, in Windows PowerShell):
#   powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot

function New-RoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function Color([string]$hex, [int]$a = 255) {
  $c = [System.Drawing.ColorTranslator]::FromHtml($hex)
  return [System.Drawing.Color]::FromArgb($a, $c.R, $c.G, $c.B)
}

# Draws the mark (two stacked business cards, the front one with avatar, lines and a QR corner)
# centred at (cx, cy) with card width w. $mono draws everything in one colour.
function Draw-Mark($g, [float]$cx, [float]$cy, [float]$w, [bool]$mono = $false, [string]$monoColor = '#FFFFFF') {
  $h = $w / 1.75
  $r = $w * 0.09

  # Back card (amber), rotated +8 degrees.
  $state = $g.Save()
  $g.TranslateTransform($cx + $w * 0.06, $cy - $h * 0.10)
  $g.RotateTransform(8)
  $back = New-RoundRect (-$w / 2) (-$h / 2) $w $h $r
  $backBrush = if ($mono) { New-Object System.Drawing.SolidBrush (Color $monoColor 110) } else { New-Object System.Drawing.SolidBrush (Color '#FBBF24') }
  $g.FillPath($backBrush, $back)
  $g.Restore($state)

  # Front card (white), rotated -6 degrees.
  $state = $g.Save()
  $g.TranslateTransform($cx - $w * 0.03, $cy + $h * 0.10)
  $g.RotateTransform(-6)
  $front = New-RoundRect (-$w / 2) (-$h / 2) $w $h $r
  $frontBrush = New-Object System.Drawing.SolidBrush (Color $(if ($mono) { $monoColor } else { '#FFFFFF' }))
  $g.FillPath($frontBrush, $front)

  $ink = if ($mono) { New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::Transparent) } else { New-Object System.Drawing.SolidBrush (Color '#2563EB') }
  $soft = if ($mono) { $ink } else { New-Object System.Drawing.SolidBrush (Color '#CBD5E1') }
  if (-not $mono) {
    $left = -$w / 2 + $w * 0.09
    $top = -$h / 2 + $h * 0.16
    $av = $h * 0.30
    $g.FillEllipse($ink, $left, $top, $av, $av)
    $lineH = $h * 0.075
    $lx = $left + $av + $w * 0.05
    $g.FillPath($soft, (New-RoundRect $lx ($top + $av * 0.12) ($w * 0.34) $lineH ($lineH / 2)))
    $g.FillPath($soft, (New-RoundRect $lx ($top + $av * 0.55) ($w * 0.22) $lineH ($lineH / 2)))
    $g.FillPath($soft, (New-RoundRect $left ($h / 2 - $h * 0.26) ($w * 0.30) $lineH ($lineH / 2)))

    # QR-style finder squares in the bottom-right corner.
    $q = $h * 0.15
    $qx = $w / 2 - $w * 0.09 - $q * 2.3
    $qy = $h / 2 - $h * 0.14 - $q * 2.3
    foreach ($pos in @(@(0, 0), @(1.3, 0), @(0, 1.3))) {
      $x = $qx + $pos[0] * $q
      $y = $qy + $pos[1] * $q
      $g.FillRectangle($ink, $x, $y, $q, $q)
      $g.FillRectangle($frontBrush, $x + $q * 0.2, $y + $q * 0.2, $q * 0.6, $q * 0.6)
      $g.FillRectangle($ink, $x + $q * 0.35, $y + $q * 0.35, $q * 0.3, $q * 0.3)
    }
    $g.FillRectangle($ink, $qx + 1.3 * $q + $q * 0.2, $qy + 1.3 * $q + $q * 0.2, $q * 0.6, $q * 0.6)
  }
  $g.Restore($state)
}

function New-Canvas([int]$w, [int]$h) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.PixelOffsetMode = 'HighQuality'
  $g.TextRenderingHint = 'AntiAliasGridFit'
  return @($bmp, $g)
}

function Fill-Background($g, [int]$w, [int]$h) {
  $rect = New-Object System.Drawing.Rectangle 0, 0, $w, $h
  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, (Color '#3B82F6'), (Color '#1E3A8A'), 45
  $g.FillRectangle($grad, $rect)
}

function Save-Png($bmp, [string]$path) {
  $dir = Split-Path -Parent $path
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "wrote $path"
}

# Opaque app icon (iOS masks the corners itself).
function Make-Icon([int]$size, [string]$path) {
  $bmp, $g = New-Canvas $size $size
  Fill-Background $g $size $size
  Draw-Mark $g ($size / 2) ($size / 2) ($size * 0.62)
  $g.Dispose()
  Save-Png $bmp $path
}

# Transparent mark only.
function Make-Mark([int]$size, [string]$path, [float]$scale = 0.62, [bool]$mono = $false) {
  $bmp, $g = New-Canvas $size $size
  $g.Clear([System.Drawing.Color]::Transparent)
  Draw-Mark $g ($size / 2) ($size / 2) ($size * $scale) $mono
  $g.Dispose()
  Save-Png $bmp $path
}

$mobile = Join-Path $root 'apps/mobile/assets'
$web = Join-Path $root 'apps/web'

Make-Icon 1024 (Join-Path $mobile 'icon.png')
Make-Mark 1024 (Join-Path $mobile 'splash-icon.png') 0.7
Make-Mark 1024 (Join-Path $mobile 'android-icon-foreground.png') 0.5
Make-Mark 1024 (Join-Path $mobile 'android-icon-monochrome.png') 0.5 $true
$bmp, $g = New-Canvas 1024 1024; Fill-Background $g 1024 1024; $g.Dispose(); Save-Png $bmp (Join-Path $mobile 'android-icon-background.png')
Make-Icon 48 (Join-Path $mobile 'favicon.png')

Make-Icon 512 (Join-Path $web 'app/icon.png')
Make-Icon 180 (Join-Path $web 'app/apple-icon.png')

# Apple Wallet pass images (icon is required; logo appears top-left of the pass).
Make-Icon 29 (Join-Path $web 'lib/pass-assets/icon.png')
Make-Icon 58 (Join-Path $web 'lib/pass-assets/icon@2x.png')
Make-Icon 87 (Join-Path $web 'lib/pass-assets/icon@3x.png')
foreach ($s in @(1, 2, 3)) {
  $w = 160 * $s; $h = 50 * $s
  $bmp, $g = New-Canvas $w $h
  $g.Clear([System.Drawing.Color]::Transparent)
  Draw-Mark $g ($h * 0.55) ($h / 2) ($h * 0.95) $true '#FFFFFF'
  $font = New-Object System.Drawing.Font 'Segoe UI', ($h * 0.42), ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('Postoria', $font, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), ($h * 1.15), ($h * 0.2))
  $g.Dispose()
  $name = if ($s -eq 1) { 'logo.png' } else { "logo@${s}x.png" }
  Save-Png $bmp (Join-Path $web "lib/pass-assets/$name")
}
