const { chromium } = require("playwright");
const puppeteer = require("puppeteer");
const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const logger = require("../utils/logger");

class BrowserService {
  constructor() {
    this.browserType = process.env.BROWSER_TYPE || "chromium";
    this.headless = process.env.HEADLESS === "true";
    this.viewport = {
      width: parseInt(process.env.VIEWPORT_WIDTH) || 1920,
      height: parseInt(process.env.VIEWPORT_HEIGHT) || 1080
    };
  }

  async executeTestScript(script, url, testId) {
    let browser = null;
    let screenshots = [];
    let logs = [];

    try {
      logger.info(`Executing test script for URL: ${url}`);
      
      // Create test directory
      const testDir = path.join(__dirname, `../../screenshots/${testId}`);
      await fs.ensureDir(testDir);

      // Launch browser
      browser = await this.launchBrowser();
      const context = await browser.newContext({
        viewport: this.viewport,
        recordVideo: {
          dir: testDir,
          size: this.viewport
        }
      });

      const page = await context.newPage();

      // Enhanced page object for logging
      const enhancedPage = this.enhancePage(page, testId, testDir);

      // Execute the test script
      const result = await this.runScript(enhancedPage, script, url);

      // Collect screenshots and logs
      screenshots = await this.collectScreenshots(testDir);
      logs = result.logs || [];

      // Close browser
      await browser.close();

      return {
        success: result.success,
        screenshots,
        logs,
        video: await this.getVideoPath(testDir),
        error: result.error,
        executionTime: result.executionTime
      };

    } catch (error) {
      logger.error("Error executing test script:", error);
      
      if (browser) {
        await browser.close();
      }

      return {
        success: false,
        screenshots: [],
        logs: [`Error: ${error.message}`],
        video: null,
        error: error.message,
        executionTime: 0
      };
    }
  }

  async launchBrowser() {
    if (this.browserType === "playwright") {
      return await chromium.launch({
        headless: this.headless,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--single-process",
          "--disable-gpu"
        ]
      });
    } else {
      return await puppeteer.launch({
        headless: this.headless,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--single-process",
          "--disable-gpu"
        ]
      });
    }
  }

  enhancePage(page, testId, testDir) {
    const logs = [];
    let screenshotCounter = 0;

    // Override console methods to capture logs
    page.on("console", (msg) => {
      const logEntry = {
        timestamp: new Date().toISOString(),
        level: msg.type(),
        message: msg.text()
      };
      logs.push(logEntry);
      logger.info(`Browser console [${msg.type()}]: ${msg.text()}`);
    });

    // Capture page errors
    page.on("pageerror", (error) => {
      const logEntry = {
        timestamp: new Date().toISOString(),
        level: "error",
        message: `Page error: ${error.message}`,
        stack: error.stack
      };
      logs.push(logEntry);
      logger.error("Page error:", error);
    });

    // Enhanced page object with additional methods
    const enhancedPage = {
      ...page,
      async takeScreenshot(name = "screenshot") {
        screenshotCounter++;
        const filename = `${screenshotCounter.toString().padStart(3, "0")}_${name}.png`;
        const filepath = path.join(testDir, filename);
        await page.screenshot({ path: filepath, fullPage: true });
        
        const logEntry = {
          timestamp: new Date().toISOString(),
          level: "info",
          message: `Screenshot taken: ${filename}`,
          screenshot: filename
        };
        logs.push(logEntry);
        
        return filepath;
      },
      
      async log(message, level = "info") {
        const logEntry = {
          timestamp: new Date().toISOString(),
          level,
          message: String(message)
        };
        logs.push(logEntry);
        logger.info(`Test log [${level}]: ${message}`);
      },

      getLogs() {
        return logs;
      }
    };

    return enhancedPage;
  }

  async runScript(page, script, url) {
    const startTime = Date.now();
    
    try {
      // Create a safe execution environment
      const safeScript = `
        (async () => {
          const logs = [];
          const screenshots = [];
          
          // Helper functions
          const log = (message, level = 'info') => {
            logs.push({
              timestamp: new Date().toISOString(),
              level,
              message: String(message)
            });
            console.log(\`[\${level.toUpperCase()}] \${message}\`);
          };
          
          const takeScreenshot = async (name) => {
            try {
              const result = await page.takeScreenshot(name);
              screenshots.push(result);
              log(\`Screenshot taken: \${name}\`);
              return result;
            } catch (error) {
              log(\`Failed to take screenshot: \${error.message}\`, 'error');
              return null;
            }
          };
          
          try {
            // Set up page
            await page.goto('${url}', { waitUntil: 'networkidle' });
            log('Page loaded successfully');
            await takeScreenshot('initial_page');
            
            // Execute the main script
            ${script}
            
            log('Test execution completed successfully');
            return { success: true, logs, screenshots };
            
          } catch (error) {
            log(\`Test execution failed: \${error.message}\`, 'error');
            await takeScreenshot('error_state');
            return { success: false, error: error.message, logs, screenshots };
          }
        })()
      `;

      const result = await page.evaluate(safeScript);
      const executionTime = Date.now() - startTime;

      return {
        ...result,
        executionTime
      };

    } catch (error) {
      logger.error("Script execution error:", error);
      return {
        success: false,
        error: error.message,
        logs: [{ timestamp: new Date().toISOString(), level: "error", message: error.message }],
        executionTime: Date.now() - startTime
      };
    }
  }

  async collectScreenshots(testDir) {
    try {
      const files = await fs.readdir(testDir);
      const screenshots = files
        .filter(file => file.endsWith('.png'))
        .sort()
        .map(file => ({
          filename: file,
          path: path.join(testDir, file),
          url: `/screenshots/${path.basename(testDir)}/${file}`
        }));

      return screenshots;
    } catch (error) {
      logger.error("Error collecting screenshots:", error);
      return [];
    }
  }

  async getVideoPath(testDir) {
    try {
      const files = await fs.readdir(testDir);
      const videoFile = files.find(file => file.endsWith('.webm'));
      
      if (videoFile) {
        return {
          filename: videoFile,
          path: path.join(testDir, videoFile),
          url: `/screenshots/${path.basename(testDir)}/${videoFile}`
        };
      }
      
      return null;
    } catch (error) {
      logger.error("Error getting video path:", error);
      return null;
    }
  }

  async generateReport(testResult, bugAnalysis, bugReport) {
    try {
      const report = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        bugReport: {
          title: bugReport.title,
          url: bugReport.url,
          description: bugReport.description
        },
        analysis: bugAnalysis,
        testResult: {
          success: testResult.success,
          executionTime: testResult.executionTime,
          error: testResult.error,
          screenshots: testResult.screenshots,
          video: testResult.video
        },
        logs: testResult.logs,
        summary: {
          bugReproduced: !testResult.success,
          confidence: bugAnalysis.confidence || 0.5,
          priority: bugAnalysis.priority || "medium",
          category: bugAnalysis.category || "functionality"
        }
      };

      // Save report to file
      const reportDir = path.join(__dirname, "../../reports");
      await fs.ensureDir(reportDir);
      
      const reportPath = path.join(reportDir, `${report.id}.json`);
      await fs.writeJson(reportPath, report, { spaces: 2 });

      return report;
    } catch (error) {
      logger.error("Error generating report:", error);
      throw error;
    }
  }
}

module.exports = new BrowserService();
