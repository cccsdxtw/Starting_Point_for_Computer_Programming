@echo off
cd /d "%~dp0"
where py >nul 2>nul && py -3 host.py && exit /b 0
python host.py
