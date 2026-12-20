// Instala el driver UiAutomator2 dentro de e2e/.appium (no toca ~/.appium).
const { execSync } = require('node:child_process');
const path = require('node:path');

execSync('npx appium driver install uiautomator2@8.7.3', {
  stdio: 'inherit',
  env: { ...process.env, APPIUM_HOME: path.resolve(__dirname, '..', '.appium') },
});
