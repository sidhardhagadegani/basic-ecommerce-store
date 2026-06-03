#!/bin/bash

# NexusShop Automation Launcher for Unix / macOS

echo -e "\033[0;32m=============================================\033[0m"
echo -e "\033[0;36m    NexusShop Service Orchestrator (Unix)    \033[0m"
echo -e "\033[0;32m=============================================\033[0m"

# 1. Install dependencies
echo -e "\033[0;33m[*] Installing Python backend dependencies...\033[0m"
python3 -m pip install -r backend/requirements.txt

# 2. Database seeding
echo -e "\033[0;33m[*] Checking database node initialization...\033[0m"
python3 database/init_db.py

# 3. Spin up servers
echo ""
echo -e "\033[0;32m[+] Launching FastAPI API Server (Port: 8000)\033[0m"
python3 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 > backend.log 2>&1 &
BACKEND_PID=$!

echo -e "\033[0;32m[+] Launching Frontend HTTP Static Server (Port: 3000)\033[0m"
python3 -m http.server 3000 --directory frontend > frontend.log 2>&1 &
FRONTEND_PID=$!

# 4. Wait for boot
echo -e "\033[0;33m[*] Initializing nodes. Preparing browser node link...\033[0m"
sleep 3

# 5. Open browser
URL="http://localhost:3000"
echo -e "\033[0;32m[+] Opening NexusShop local client link: $URL\033[0m"
if command -v xdg-open > /dev/null; then
    xdg-open "$URL"
elif command -v open > /dev/null; then
    open "$URL"
else
    echo "Please open $URL in your web browser."
fi

echo ""
echo -e "\033[0;32m=============================================\033[0m"
echo -e "\033[0;32m NexusShop is running successfully!\033[0m"
echo -e "   - Backend API: http://localhost:8000/api"
echo -e "   - Frontend UI: http://localhost:3000"
echo -e "   - API Docs:    http://localhost:8000/docs"
echo -e " To stop servers, run: kill $BACKEND_PID $FRONTEND_PID"
echo -e "\033[0;32m=============================================\033[0m"

# Wait to keep script open, allowing easy shutdown
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM
wait
