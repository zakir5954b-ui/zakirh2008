@echo off
cd /d "%~dp0"
title Fojcik local preview - keep this window open
if exist "%LocalAppData%\Programs\Python\Python312\python.exe" (
  "%LocalAppData%\Programs\Python\Python312\python.exe" -u serve.py --port 4173 --open
) else (
  python -u serve.py --port 4173 --open
)
if errorlevel 1 echo Preview failed. Read the error above and preview-error.log in this folder.
pause
