@echo off

:: Function to check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Docker is not installed, installing...
    call :install_docker
) else (
    echo Docker is installed.
)

:: Function to install Docker on Windows
@REM :install_docker
@REM powershell -Command "Start-Process 'https://desktop.docker.com/win/stable/Docker%20Desktop%20Installer.exe' -Wait"
@REM if %ERRORLEVEL% NEQ 0 (
@REM     echo Docker installation failed.
@REM     goto end
@REM ) else (
@REM     echo Docker installed successfully.
@REM )

:: Function to run Docker Compose
:run_docker_compose
docker-compose up --build
if %ERRORLEVEL% NEQ 0 (
    echo An error occurred while starting Docker containers.
    goto end
) else (
    echo Docker containers are running.
    start http://localhost:3001
)

:end
:: Prevent the script from closing
pause