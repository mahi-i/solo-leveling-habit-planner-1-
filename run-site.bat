@echo off
REM run-site.bat
REM Place this file in the same folder as your project directory (or inside the project root)
REM Double-click this file to install prerequisites (if possible) and start the backend & frontend.
REM NOTE: This must be run by a user; USB autorun is disabled by modern Windows for security.

setlocal

:: Directory where the batch file lives (ends with backslash)
set "PROJECT_DIR=%~dp0"
:: You may want to change PROJECT_SUBDIR if your project is inside a subfolder on the USB
set "PROJECT_SUBDIR=."

powershell -NoProfile -ExecutionPolicy Bypass -Command "& {
  param($projectDir)
  $ErrorActionPreference = 'Stop'

  Write-Host 'Project directory:' $projectDir

  function Info($s){ Write-Host '[INFO] ' $s }
  function Warn($s){ Write-Warning $s }
  function Run-Quiet($cmd){
    Write-Host ('> ' + $cmd)
    iex $cmd
  }

  # Expand and normalize path
  $project = (Get-Item -LiteralPath $projectDir).FullName
  $project = Join-Path $project '$env:PROJECT_SUBDIR' 2>$null
  if (-not $project) { $project = (Get-Item -LiteralPath $projectDir).FullName }

  Info \"Working in: $project\"

  # Helper: detect commands
  $has = { param($name) (Get-Command $name -ErrorAction SilentlyContinue) -ne $null }

  # 1) Ensure Node is installed
  if (& $has 'node') {
    Info \"Node found: \" + (node -v)
  } else {
    Info 'Node is not found. Attempting to install...'
    if (& $has 'winget') {
      Info 'Installing Node (LTS) via winget (requires administrative rights)...'
      winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    } elseif (& $has 'choco') {
      Info 'Installing Node (LTS) via Chocolatey (requires admin)...'
      choco install nodejs-lts -y
    } else {
      Warn 'No package manager (winget or choco) detected. Please install Node.js manually from https://nodejs.org/ and re-run this script.'
      exit 1
    }
  }

  # 2) Ensure Python is installed
  if (& $has 'python') {
    Info \"Python found: \" + (& python --version)
  } else {
    Info 'Python is not found. Attempting to install...'
    if (& $has 'winget') {
      Info 'Installing latest Python 3 via winget...'
      winget install --id Python.Python.3 -e --accept-source-agreements --accept-package-agreements
    } elseif (& $has 'choco') {
      Info 'Installing Python via Chocolatey...'
      choco install python -y
    } else {
      Warn 'No package manager (winget or choco) detected. Please install Python 3.10+ manually and re-run this script.'
      exit 1
    }
  }

  # 3) Ensure pip is usable and upgrade pip
  try {
    python -m ensurepip -q 2>$null
  } catch { }
  Run-Quiet 'python -m pip install --upgrade pip'

  # 4) Install Python requirements if backend/requirements.txt exists
  $req = Join-Path $project 'backend/requirements.txt'
  if (Test-Path $req) {
    Info 'Installing Python requirements...'
    Run-Quiet \"python -m pip install -r `"$req`"\"
  } else {
    Warn 'backend/requirements.txt not found - skipping Python dependency installation.'
  }

  # 5) Ensure pnpm (or fallback to npm) and install frontend deps
  if (& $has 'pnpm') {
    Info 'pnpm found: ' + (pnpm -v)
  } else {
    Info 'pnpm not found. Installing pnpm via npm...'
    Run-Quiet 'npm i -g pnpm'
  }

  $pkg = Join-Path $project 'package.json'
  if (Test-Path $pkg) {
    Info 'Installing frontend packages (pnpm install)...'
    Push-Location $project
    try {
      Run-Quiet 'pnpm install'
    } catch {
      Warn 'pnpm install failed; attempting npm install as fallback...'
      Run-Quiet 'npm install'
    }
    Pop-Location
  } else {
    Warn 'package.json not found - skipping frontend dependency installation.'
  }

  # 6) Start backend and frontend in new PowerShell windows so logs are visible
  # Backend
  $backendCmd = \"cd `"$project`"; python -m uvicorn backend.main:app --reload --port 8000\"
  Info 'Starting backend in a new PowerShell window...'
  Start-Process -FilePath 'powershell' -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-NoExit','-Command',$backendCmd

  # Frontend
  $frontendCmd = \"cd `"$project`"; pnpm dev\"
  Info 'Starting frontend in a new PowerShell window...'
  Start-Process -FilePath 'powershell' -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-NoExit','-Command',$frontendCmd

  Info 'Done. Two new PowerShell windows were opened for backend and frontend. Check them for logs or errors.'
}" "%PROJECT_DIR%"

endlocal
