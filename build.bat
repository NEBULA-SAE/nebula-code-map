@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "ENTRY="
if exist "app.py" set "ENTRY=app.py"
if exist "app.pyw" set "ENTRY=app.pyw"

if "%ENTRY%"=="" (
    echo [ОШИБКА] В папке "%cd%" не найден ни app.py, ни app.pyw!
    echo Положите build.bat рядом с app.py / app.pyw и запустите снова.
    pause
    exit /b 1
)

echo [NEBULA] Найден входной файл: %ENTRY%
echo [NEBULA] Завершение старых процессов NEBULA_Code_Map.exe (если висят)...
taskkill /F /IM "NEBULA_Code_Map.exe" >nul 2>&1
echo [NEBULA] Установка/проверка зависимостей...
pip install --quiet eel pywebview pyinstaller

echo [NEBULA] Генерация качественной иконки web\app.ico (256/64/48/32px)...
if exist "web\titlebar-logo.png" (
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.Drawing; $src = [System.Drawing.Image]::FromFile((Resolve-Path 'web\titlebar-logo.png').Path); $sizes = @(256, 64, 48, 32); $pngs = @(); foreach ($s in $sizes) { $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality; $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality; $g.Clear([System.Drawing.Color]::Transparent); $g.DrawImage($src, 0, 0, $s, $s); $g.Dispose(); $ms = New-Object System.IO.MemoryStream; $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $pngs += ,$ms.ToArray(); $ms.Dispose(); $bmp.Dispose() }; $src.Dispose(); $fs = [System.IO.File]::Open((Join-Path (Get-Location) 'web\app.ico'), [System.IO.FileMode]::Create); $bw = New-Object System.IO.BinaryWriter($fs); $bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count); $offset = 6 + (16 * $sizes.Count); for ($i = 0; $i -lt $sizes.Count; $i++) { $sz = if ($sizes[$i] -ge 256) { 0 } else { $sizes[$i] }; $bw.Write([byte]$sz); $bw.Write([byte]$sz); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$pngs[$i].Length); $bw.Write([uint32]$offset); $offset += $pngs[$i].Length }; foreach ($p in $pngs) { $bw.Write($p) }; $bw.Close(); $fs.Close()"
)

echo [NEBULA] Сборка NEBULA_Code_Map.exe...
pyinstaller --noconfirm --onefile --noconsole --clean ^
  --name "NEBULA_Code_Map" ^
  --icon "web\app.ico" ^
  --add-data "web;web" ^
  --collect-data eel ^
  --collect-data webview ^
  --hidden-import bottle_websocket ^
  --hidden-import webview ^
  --hidden-import tkinter ^
  --hidden-import tkinter.filedialog ^
  "%ENTRY%"

if errorlevel 1 (
    echo.
    echo [ОШИБКА] Сборка не удалась. Проверьте текст ошибки выше.
    pause
    exit /b 1
)

echo.
echo [ГОТОВО] Файл собран: dist\NEBULA_Code_Map.exe
pause