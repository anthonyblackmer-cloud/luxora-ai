@echo off
cd /d "%~dp0.."
if not exist "backend\house_api\node_modules" (
  echo Installing luxora-house-api deps...
  pushd backend\house_api
  call npm install
  popd
)
node scripts\start_luxora_house_api.mjs
