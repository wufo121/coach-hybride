@echo off
rem Double-clic : arrete l'app. Les comptes et les seances sont gardes.
cd /d "%~dp0.."
docker compose down
timeout /t 4 >nul
