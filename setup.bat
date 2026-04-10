@echo off
REM AgroSeva Connect - Windows Quick Start Script
REM This script sets up and runs the complete application

echo ========================================
echo  AgroSeva Connect - Setup & Run Script
echo ========================================
echo.

REM Check if Java is installed
echo [1/4] Checking Java installation...
java -version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Java 17+ not found. Please install Java from https://adoptium.net/
    pause
    exit /b 1
)
echo OK - Java is installed
echo.

REM Check if Maven is installed
echo [2/4] Checking Maven installation...
mvn -version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Maven not found. Please install Maven from https://maven.apache.org/
    pause
    exit /b 1
)
echo OK - Maven is installed
echo.

REM Check if MySQL is installed
echo [3/4] Checking MySQL installation...
mysql --version >nul 2>&1
if errorlevel 1 (
    echo WARNING: MySQL not found. You'll need to set up the database manually.
    echo Download MySQL from https://dev.mysql.com/downloads/mysql/
) else (
    echo OK - MySQL is installed
    echo.
    echo Setting up database...
    REM Create database - update password if needed
    mysql -u root -proot < backend\src\main\resources\schema.sql
    if errorlevel 1 (
        echo ERROR: Database setup failed. Please verify MySQL credentials in application.properties
        echo Default credentials: username=root, password=root
        pause
        exit /b 1
    )
    echo OK - Database created successfully
)
echo.

REM Build backend
echo [4/4] Building backend...
cd backend
call mvn clean install
if errorlevel 1 (
    echo ERROR: Maven build failed. Please check the error messages above.
    pause
    exit /b 1
)
echo OK - Build successful
echo.

REM Inform user about running the application
echo ========================================
echo  SETUP COMPLETE - Next Steps:
echo ========================================
echo.
echo [Terminal 1] Run Backend:
echo   cd backend
echo   mvn spring-boot:run
echo   Backend will run on: http://localhost:8080
echo.
echo [Terminal 2] Run Frontend:
echo   cd frontend
echo   python -m http.server 5500
echo   Frontend will run on: http://localhost:5500
echo.
echo Once both are running, open http://localhost:5500 in your browser.
echo.
pause
