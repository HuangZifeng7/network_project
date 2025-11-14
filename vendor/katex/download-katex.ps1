#!/usr/bin/env pwsh
<#
Download KaTeX assets into vendor/katex directory.
运行方法（在项目根目录 PowerShell）:
    .\vendor\katex\download-katex.ps1
#>

$outdir = Join-Path -Path $PSScriptRoot -ChildPath "."
Write-Host "Downloading KaTeX files to: $outdir"

$files = @(
    @{ url = 'https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.css'; out = 'katex.min.css' },
    @{ url = 'https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.js'; out = 'katex.min.js' },
    @{ url = 'https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/contrib/auto-render.min.js'; out = 'auto-render.min.js' }
)

foreach ($f in $files) {
    $target = Join-Path $outdir $($f.out)
    Write-Host "Downloading $($f.url) -> $target"
    try {
        Invoke-WebRequest -Uri $f.url -OutFile $target -UseBasicParsing -ErrorAction Stop
    } catch {
        Write-Error "Failed to download $($f.url): $_"
        exit 1
    }
}

Write-Host "Done. Now open index-simple.html via a local server (e.g. python -m http.server) and the page will use local KaTeX files."
