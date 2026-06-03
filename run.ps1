# NexusShop Automation Launcher for Windows

Write-Host "=============================================" -ForegroundColor Emerald
Write-Host "   NexusShop Service Orchestrator (Windows)   " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Emerald

# 1. Install dependencies
Write-Host "[*] Installing Python backend dependencies..." -ForegroundColor Yellow
python -m pip install -r backend/requirements.txt

# 2. Database seeding
Write-Host "[*] Checking database node initialization..." -ForegroundColor Yellow
python database/init_db.py

# 3. Spin up servers
Write-Host ""
Write-Host "[+] Launching FastAPI API Server (Port: 8000)" -ForegroundColor Green
# Start in background without blocking current console
Start-Process python -ArgumentList "-m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000" -NoNewWindow

Write-Host "[+] Launching Frontend HTTP Static Server (Port: 3000)" -ForegroundColor Green
Start-Process python -ArgumentList "-m http.server 3000 --directory frontend" -NoNewWindow

# 4. Give the servers a couple seconds to boot
Write-Host "[*] Initializing nodes. Preparing browser node link..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# 5. Open index page
Write-Host "[+] Opening NexusShop local client link: http://localhost:3000" -ForegroundColor Green
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "=============================================" -ForegroundColor Emerald
Write-Host " NexusShop is running successfully!" -ForegroundColor Green
Write-Host "   - Backend API: http://localhost:8000/api" -ForegroundColor Slate
Write-Host "   - Frontend UI: http://localhost:3000" -ForegroundColor Slate
Write-Host "   - API Docs:    http://localhost:8000/docs" -ForegroundColor Slate
Write-Host " To stop servers, close this terminal or run:" -ForegroundColor Yellow
Write-Host "   Stop-Process -Name python" -ForegroundColor Red
Write-Host "=============================================" -ForegroundColor Emerald
