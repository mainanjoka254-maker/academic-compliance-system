@echo off
setlocal
REM Self-elevate: if not running as Administrator, restart this script elevated
net session >nul 2>&1
if %errorLevel% == 0 (
  goto :installed
) else (
  echo Requesting Administrator elevation...
  powershell -NoProfile -Command "Start-Process '%~f0' -Verb runAs"
  exit /b
)

:installed
cd /d "C:\Users\user\Documents\GitHub\academic compliance system"
echo === ADCS autostart install (Administrator) ===
powershell -NoProfile -ExecutionPolicy Bypass -File ".\deploy\windows\install-adcs-autostart.ps1"
if errorlevel 1 (
  echo.
  echo Install failed. Review the error above.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File ".\deploy\windows\start-adcs-now.ps1"
echo.
echo === Verifying tasks ===
powershell -NoProfile -Command "Get-ScheduledTask -TaskName ADCS-MySQL,ADCS-Backend,ADCS-Frontend -ErrorAction SilentlyContinue | Select-Object TaskName,State,LastRunTime,NextRunTime | Format-Table -AutoSize"
echo.
echo If tasks are listed as Ready/Running, setup is complete.
pause
