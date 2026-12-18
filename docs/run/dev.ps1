$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
python -c 'import fastapi, uvicorn'
if ($LASTEXITCODE -ne 0) {
    throw '백엔드 의존성을 먼저 설치해 주세요. docs/run/README.md를 참고하세요.'
}
$backend = Start-Process -FilePath 'python' -ArgumentList '-m', 'uvicorn', 'app.main:app', '--app-dir', 'docs/back', '--host', '127.0.0.1', '--port', '8000' -WorkingDirectory $repoRoot -NoNewWindow -PassThru
try {
    $ready = $false
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        if ($backend.HasExited) { break }
        try {
            $null = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health' -TimeoutSec 1
            $ready = $true
            break
        } catch {
            Start-Sleep -Seconds 1
        }
    }
    if (-not $ready) {
        throw '백엔드가 시작되지 않았습니다. 위 서버 오류를 확인해 주세요.'
    }
    Set-Location (Join-Path $repoRoot 'docs/front')
    npm run dev
} finally {
    if (-not $backend.HasExited) {
        Stop-Process -Id $backend.Id
    }
}
