require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development'
  },
  
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4'
  },
  
  browser: {
    type: process.env.BROWSER_TYPE || 'chromium',
    headless: process.env.HEADLESS === 'true',
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH) || 1920,
      height: parseInt(process.env.VIEWPORT_HEIGHT) || 1080
    }
  },
  
  storage: {
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
    reportsDir: process.env.REPORTS_DIR || 'reports',
    screenshotsDir: process.env.SCREENSHOTS_DIR || 'screenshots'
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log'
  }
};
