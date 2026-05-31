$files = @('guru.html','ujian.html','login.html')
foreach($f in $files) {
    $path = "e:\Smart Quiz System\$f"
    $content = [System.IO.File]::ReadAllText($path)
    $content = $content.Replace(",background:'#1a1a2e',color:'#fff'", "")
    $content = $content.Replace("background:'#1a1a2e',color:'#fff',", "")
    $content = $content.Replace("background:'#1a1a2e',color:'#fff'", "")
    [System.IO.File]::WriteAllText($path, $content)
    Write-Host "Fixed $f"
}
