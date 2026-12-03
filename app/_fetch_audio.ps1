param(
  [Parameter(Mandatory = $true)][string]$Url,
  [Parameter(Mandatory = $true)][string]$Name,
  [Parameter(Mandatory = $true)][string]$Lesson
)
$ff = "C:\Users\User\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin"
$root = Split-Path $PSScriptRoot -Parent
$wav = Join-Path $root "app/audio/$Lesson/$Name.wav"
$mp3 = Join-Path $root "web/audio/$Name.mp3"
curl.exe -sL $Url -o $wav
$sec = &"$ff\ffprobe.exe" -v error -show_entries format=duration -of csv=p=0 $wav
&"$ff\ffmpeg.exe" -y -i $wav -codec:a libmp3lame -b:a 96k -ac 1 -ar 44100 $mp3 2>$null
Write-Output "$Name sec=$sec mp3=$((Get-Item $mp3).Length)"
