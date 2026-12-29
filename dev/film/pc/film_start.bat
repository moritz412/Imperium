@echo off
title Imperium Filmrechner - bitte offen lassen
cd /d "%~dp0"
"..\venv\Scripts\python.exe" server.py
pause
