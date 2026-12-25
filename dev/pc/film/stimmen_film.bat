@echo off
rem Filmstimmen: richtet beim ersten Mal eine eigene Python-Umgebung ein (laedt rund 20 GB), danach werden nur die Aufnahmen gemacht.
cd /d "%~dp0"
set PYTHONUTF8=1
if not exist film_venv\ok.txt (
  py -3.11 -m venv film_venv || python -m venv film_venv
  call film_venv\Scripts\activate.bat
  python -m pip install -U pip
  pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124
  pip install "transformers>=5.0,<6" accelerate bitsandbytes safetensors soundfile huggingface_hub
  if errorlevel 1 (echo Einrichtung fehlgeschlagen & pause & exit /b 1)
  echo ok> film_venv\ok.txt
)
call film_venv\Scripts\activate.bat
python stimmen_film.py proben.json ausgabe 3 > film.log 2>&1
type film.log
pause
