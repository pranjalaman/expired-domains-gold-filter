Add-Type -AssemblyName System.Drawing

function Make-Icon {
    param([int]$size, [string]$path)

    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g   = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    # Background — dark navy #0f172a
    $bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(15, 23, 42))
    $g.FillRectangle($bgBrush, 0, 0, $size, $size)

    # Gold color #f59e0b
    $gold      = [System.Drawing.Color]::FromArgb(245, 158, 11)
    $goldBrush = New-Object System.Drawing.SolidBrush($gold)
    $penWidth  = [float]([math]::Max(1, $size * 0.09))
    $goldPen   = New-Object System.Drawing.Pen($gold, $penWidth)
    $goldPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $goldPen.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round

    $darkGold  = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(217, 119, 6))

    $cx = [float]($size / 2)

    # Cup bowl
    $bowlW = [int]($size * 0.62)
    $bowlH = [int]($size * 0.46)
    $bowlX = [int](($size - $bowlW) / 2)
    $bowlY = [int]($size * 0.08)
    $g.FillEllipse($goldBrush, $bowlX, $bowlY, $bowlW, $bowlH)

    # Stem
    $stemW = [int]($size * 0.13)
    $stemH = [int]($size * 0.16)
    $stemX = [int]($cx - $stemW / 2)
    $stemY = [int]($bowlY + $bowlH - 1)
    $g.FillRectangle($darkGold, $stemX, $stemY, $stemW, $stemH)

    # Base
    $baseW = [int]($size * 0.60)
    $baseH = [int]($size * 0.10)
    $baseX = [int]($cx - $baseW / 2)
    $baseY = $stemY + $stemH
    $g.FillRectangle($darkGold, $baseX, $baseY, $baseW, $baseH)

    # Left handle arc
    $handleR = [int]($size * 0.12)
    $handleY = [int]($bowlY + $bowlH * 0.15)
    $g.DrawArc($goldPen, ($bowlX - $handleR), $handleY, ($handleR * 2), ($handleR * 2), 90, 180)

    # Right handle arc
    $g.DrawArc($goldPen, ($bowlX + $bowlW - $handleR), $handleY, ($handleR * 2), ($handleR * 2), 270, 180)

    $g.Dispose()
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()

    Write-Host "Created: $path"
}

$dir = "D:\5 RENT CARS SITES FRONTEND\Power Filter Extension\expired-domains-extension\icons\"

Make-Icon -size 16  -path ($dir + "icon16.png")
Make-Icon -size 48  -path ($dir + "icon48.png")
Make-Icon -size 128 -path ($dir + "icon128.png")

Write-Host "All 3 icons created successfully!"
