@echo off
cd /d "%~dp0"
echo TERRA VOYAGE - http://127.0.0.1:8740/ - Ctrl+C to stop
runtime\python.exe -I server.py
if errorlevel 1 pause

