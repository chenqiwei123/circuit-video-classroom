$ErrorActionPreference = "Continue"
$root = Split-Path $PSScriptRoot -Parent
$ff = "C:\Users\User\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin"
$seg = Get-Content "$PSScriptRoot\audio\_segments.json" -Raw -Encoding UTF8 | ConvertFrom-Json

Add-Type -AssemblyName System.Speech
$sp = New-Object System.Speech.Synthesis.SpeechSynthesizer
$sp.SelectVoice("Microsoft Huihui Desktop")
$sp.Rate = 1

$dur = @()
foreach ($s in $seg) {
  $wav = Join-Path $root "app/audio/$($s.lesson)/$($s.name).wav"
  $mp3 = Join-Path $root "web/audio/$($s.name).mp3"
  $sp.SetOutputToWaveFile($wav)
  $sp.Speak($s.text)
  $sec = (&"$ff\ffprobe.exe" -v error -show_entries format=duration -of csv=p=0 $wav 2>$null)
  &"$ff\ffmpeg.exe" -y -i $wav -codec:a libmp3lame -b:a 96k -ac 1 -ar 44100 $mp3 2>&1 | Out-Null
  $secR = [math]::Round([double]$sec, 2)
  $dur += [pscustomobject]@{ name = $s.name; sec = $secR }
  Write-Output "$($s.name) sec=$secR"
}
$sp.Dispose()
$dur | ConvertTo-Json | Set-Content "$PSScriptRoot\audio\_durations.json" -Encoding UTF8
Write-Output "DONE segments=$($dur.Count)"
