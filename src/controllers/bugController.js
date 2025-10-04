const express = require("express");
const { v4: uuidv4 } = require("uuid");
const Joi = require("joi");
const aiService = require("../services/aiService");
const browserService = require("../services/browserService");
const logger = require("../utils/logger");

const router = express.Router();

// Validation schema for bug reports
const bugReportSchema = Joi.object({
  title: Joi.string().required().min(5).max(200),
  description: Joi.string().required().min(10).max(2000),
  url: Joi.string().uri().required(),
  steps: Joi.string().required().min(10).max(1000),
  expected: Joi.string().required().min(5).max(500),
  actual: Joi.string().required().min(5).max(500),
  browser: Joi.string().optional().default("Chrome"),
  os: Joi.string().optional().default("Windows 10"),
  priority: Joi.string().valid("low", "medium", "high", "critical").optional(),
  attachments: Joi.array().optional()
});

// POST /api/bugs/analyze - Analyze a bug report
router.post("/analyze", async (req, res) => {
  try {
    // Validate input
    const { error, value: bugReport } = bugReportSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.details.map(d => d.message)
      });
    }

    logger.info(`Analyzing bug report: ${bugReport.title}`);

    // Analyze with AI
    const analysis = await aiService.analyzeBugReport(bugReport);

    res.json({
      success: true,
      analysis,
      bugReport: {
        id: uuidv4(),
        ...bugReport
      }
    });

  } catch (error) {
    logger.error("Error analyzing bug report:", error);
    res.status(500).json({
      error: "Analysis failed",
      message: error.message
    });
  }
});

// POST /api/bugs/reproduce - Reproduce a bug
router.post("/reproduce", async (req, res) => {
  try {
    const { bugReport, analysis } = req.body;

    if (!bugReport || !analysis) {
      return res.status(400).json({
        error: "Bug report and analysis are required"
      });
    }

    const testId = uuidv4();
    logger.info(`Starting bug reproduction for test ID: ${testId}`);

    // Generate test script
    const testScript = await aiService.generateTestScript(analysis, bugReport.url);

    // Execute test
    const testResult = await browserService.executeTestScript(
      testScript,
      bugReport.url,
      testId
    );

    // Generate report
    const report = await browserService.generateReport(testResult, analysis, bugReport);

    res.json({
      success: true,
      testId,
      report,
      testResult: {
        success: testResult.success,
        screenshots: testResult.screenshots,
        video: testResult.video,
        executionTime: testResult.executionTime,
        error: testResult.error
      }
    });

  } catch (error) {
    logger.error("Error reproducing bug:", error);
    res.status(500).json({
      error: "Bug reproduction failed",
      message: error.message
    });
  }
});

// POST /api/bugs/full-process - Complete bug analysis and reproduction
router.post("/full-process", async (req, res) => {
  try {
    // Validate input
    const { error, value: bugReport } = bugReportSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.details.map(d => d.message)
      });
    }

    const processId = uuidv4();
    logger.info(`Starting full bug reproduction process: ${processId}`);

    // Step 1: Analyze bug report
    logger.info("Step 1: Analyzing bug report...");
    const analysis = await aiService.analyzeBugReport(bugReport);

    // Step 2: Generate test script
    logger.info("Step 2: Generating test script...");
    const testScript = await aiService.generateTestScript(analysis, bugReport.url);

    // Step 3: Execute test
    logger.info("Step 3: Executing test...");
    const testId = uuidv4();
    const testResult = await browserService.executeTestScript(
      testScript,
      bugReport.url,
      testId
    );

    // Step 4: Generate comprehensive report
    logger.info("Step 4: Generating report...");
    const report = await browserService.generateReport(testResult, analysis, bugReport);

    // Step 5: Create test file for future use
    const testFile = await generateTestFile(testScript, bugReport, testId);

    res.json({
      success: true,
      processId,
      testId,
      report,
      analysis,
      testResult: {
        success: testResult.success,
        screenshots: testResult.screenshots,
        video: testResult.video,
        executionTime: testResult.executionTime,
        error: testResult.error
      },
      testFile: {
        filename: testFile.filename,
        path: testFile.path
      },
      summary: {
        bugReproduced: !testResult.success,
        confidence: analysis.confidence,
        priority: analysis.priority,
        category: analysis.category,
        screenshotsCount: testResult.screenshots.length,
        hasVideo: !!testResult.video
      }
    });

  } catch (error) {
    logger.error("Error in full bug reproduction process:", error);
    res.status(500).json({
      error: "Full process failed",
      message: error.message
    });
  }
});

// GET /api/bugs/test-script/:testId - Get generated test script
router.get("/test-script/:testId", async (req, res) => {
  try {
    const { testId } = req.params;
    const fs = require("fs-extra");
    const path = require("path");

    const testFilePath = path.join(__dirname, `../../tests/${testId}.js`);
    
    if (!await fs.pathExists(testFilePath)) {
      return res.status(404).json({
        error: "Test script not found"
      });
    }

    const testScript = await fs.readFile(testFilePath, "utf8");

    res.json({
      success: true,
      testId,
      script: testScript
    });

  } catch (error) {
    logger.error("Error retrieving test script:", error);
    res.status(500).json({
      error: "Failed to retrieve test script",
      message: error.message
    });
  }
});

// Helper function to generate test file
async function generateTestFile(script, bugReport, testId) {
  const fs = require("fs-extra");
  const path = require("path");

  const testsDir = path.join(__dirname, "../../tests");
  await fs.ensureDir(testsDir);

  const testFileContent = `
/**
 * Auto-generated test for bug: ${bugReport.title}
 * Generated on: ${new Date().toISOString()}
 * Test ID: ${testId}
 * URL: ${bugReport.url}
 */

const { test, expect } = require('@playwright/test');

test.describe('Bug Reproduction: ${bugReport.title}', () => {
  test('should reproduce the reported bug', async ({ page }) => {
    // Navigate to the page
    await page.goto('${bugReport.url}');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Take initial screenshot
    await page.screenshot({ path: 'screenshots/initial.png', fullPage: true });
    
    // Execute reproduction steps
    ${script}
    
    // Additional assertions can be added here
    // expect(someElement).toBeVisible();
  });
});
`;

  const filename = `${testId}.js`;
  const filePath = path.join(testsDir, filename);
  
  await fs.writeFile(filePath, testFileContent);

  return {
    filename,
    path: filePath,
    url: `/api/bugs/test-script/${testId}`
  };
}

module.exports = router;
