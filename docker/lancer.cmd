@echo off
rem Double-clic : construit et lance toute l'app, puis l'ouvre dans le navigateur.
cd /d "%~dp0.."
docker info >nul 2>&1
if errorlevel 1 (
  echo Docker n'est pas demarre. Ouvrez Docker Desktop, attendez qu'il soit pret, puis relancez ce fichier.
  pause
  exit /b 1
)
docker compose up --build --detach --wait
if errorlevel 1 (
  echo Le lancement a echoue. Le detail est au-dessus.
  pause
  exit /b 1
)
start "" http://localhost:8080
echo L'app est ouverte sur http://localhost:8080. Pour l'arreter : docker\arreter.cmd
timeout /t 8 >nul
