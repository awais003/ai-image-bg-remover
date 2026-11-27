@echo off
start "ClearCut Backend" /D "%~dp0backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"
start "ClearCut Frontend" /D "%~dp0frontend" cmd /k "call npm run dev"
