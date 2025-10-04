const express = require("express");
const fs = require("fs-extra");
const path = require("path");
const logger = require("../utils/logger");

const router = express.Router();

// GET /api/reports - Get all reports
router.get("/", async (req, res) => {
  try {
    const reportsDir = path.join(__dirname, "../../reports");
    
    if (!await fs.pathExists(reportsDir)) {
      return res.json({ success: true, reports: [] });
    }

    const files = await fs.readdir(reportsDir);
    const reports = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const reportPath = path.join(reportsDir, file);
          const report = await fs.readJson(reportPath);
          reports.push({
            id: report.id,
            timestamp: report.timestamp,
            title: report.bugReport.title,
            url: report.bugReport.url,
            priority: report.summary.priority,
            category: report.summary.category,
            bugReproduced: report.summary.bugReproduced,
            confidence: report.summary.confidence,
            screenshotsCount: report.summary.screenshotsCount,
            hasVideo: report.summary.hasVideo
          });
        } catch (error) {
          logger.warn(`Failed to read report file: ${file}`, error);
        }
      }
    }

    // Sort by timestamp (newest first)
    reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      reports,
      total: reports.length
    });

  } catch (error) {
    logger.error("Error fetching reports:", error);
    res.status(500).json({
      error: "Failed to fetch reports",
      message: error.message
    });
  }
});

// GET /api/reports/:id - Get specific report
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const reportPath = path.join(__dirname, `../../reports/${id}.json`);

    if (!await fs.pathExists(reportPath)) {
      return res.status(404).json({
        error: "Report not found"
      });
    }

    const report = await fs.readJson(reportPath);

    res.json({
      success: true,
      report
    });

  } catch (error) {
    logger.error("Error fetching report:", error);
    res.status(500).json({
      error: "Failed to fetch report",
      message: error.message
    });
  }
});

// DELETE /api/reports/:id - Delete a report
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const reportPath = path.join(__dirname, `../../reports/${id}.json`);

    if (!await fs.pathExists(reportPath)) {
      return res.status(404).json({
        error: "Report not found"
      });
    }

    await fs.remove(reportPath);

    // Also remove associated screenshots and test files
    const screenshotsDir = path.join(__dirname, `../../screenshots/${id}`);
    const testFile = path.join(__dirname, `../../tests/${id}.js`);

    if (await fs.pathExists(screenshotsDir)) {
      await fs.remove(screenshotsDir);
    }

    if (await fs.pathExists(testFile)) {
      await fs.remove(testFile);
    }

    res.json({
      success: true,
      message: "Report deleted successfully"
    });

  } catch (error) {
    logger.error("Error deleting report:", error);
    res.status(500).json({
      error: "Failed to delete report",
      message: error.message
    });
  }
});

// GET /api/reports/:id/download - Download report as JSON
router.get("/:id/download", async (req, res) => {
  try {
    const { id } = req.params;
    const reportPath = path.join(__dirname, `../../reports/${id}.json`);

    if (!await fs.pathExists(reportPath)) {
      return res.status(404).json({
        error: "Report not found"
      });
    }

    const report = await fs.readJson(reportPath);
    const filename = `bug-report-${id}.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(report);

  } catch (error) {
    logger.error("Error downloading report:", error);
    res.status(500).json({
      error: "Failed to download report",
      message: error.message
    });
  }
});

// GET /api/reports/:id/screenshots - Get screenshots for a report
router.get("/:id/screenshots", async (req, res) => {
  try {
    const { id } = req.params;
    const screenshotsDir = path.join(__dirname, `../../screenshots/${id}`);

    if (!await fs.pathExists(screenshotsDir)) {
      return res.json({
        success: true,
        screenshots: []
      });
    }

    const files = await fs.readdir(screenshotsDir);
    const screenshots = files
      .filter(file => file.endsWith('.png') || file.endsWith('.webm'))
      .sort()
      .map(file => ({
        filename: file,
        type: file.endsWith('.webm') ? 'video' : 'image',
        url: `/screenshots/${id}/${file}`,
        path: path.join(screenshotsDir, file)
      }));

    res.json({
      success: true,
      screenshots
    });

  } catch (error) {
    logger.error("Error fetching screenshots:", error);
    res.status(500).json({
      error: "Failed to fetch screenshots",
      message: error.message
    });
  }
});

// GET /api/reports/stats - Get statistics
router.get("/stats", async (req, res) => {
  try {
    const reportsDir = path.join(__dirname, "../../reports");
    
    if (!await fs.pathExists(reportsDir)) {
      return res.json({
        success: true,
        stats: {
          totalReports: 0,
          bugsReproduced: 0,
          averageConfidence: 0,
          categoryBreakdown: {},
          priorityBreakdown: {},
          recentActivity: []
        }
      });
    }

    const files = await fs.readdir(reportsDir);
    let totalReports = 0;
    let bugsReproduced = 0;
    let totalConfidence = 0;
    const categoryBreakdown = {};
    const priorityBreakdown = {};
    const recentActivity = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const reportPath = path.join(reportsDir, file);
          const report = await fs.readJson(reportPath);
          
          totalReports++;
          
          if (report.summary.bugReproduced) {
            bugsReproduced++;
          }
          
          totalConfidence += report.summary.confidence || 0;
          
          // Category breakdown
          const category = report.summary.category || 'unknown';
          categoryBreakdown[category] = (categoryBreakdown[category] || 0) + 1;
          
          // Priority breakdown
          const priority = report.summary.priority || 'unknown';
          priorityBreakdown[priority] = (priorityBreakdown[priority] || 0) + 1;
          
          // Recent activity
          recentActivity.push({
            id: report.id,
            title: report.bugReport.title,
            timestamp: report.timestamp,
            bugReproduced: report.summary.bugReproduced
          });
          
        } catch (error) {
          logger.warn(`Failed to process report file: ${file}`, error);
        }
      }
    }

    // Sort recent activity by timestamp
    recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    const stats = {
      totalReports,
      bugsReproduced,
      reproductionRate: totalReports > 0 ? (bugsReproduced / totalReports * 100).toFixed(1) : 0,
      averageConfidence: totalReports > 0 ? (totalConfidence / totalReports).toFixed(2) : 0,
      categoryBreakdown,
      priorityBreakdown,
      recentActivity: recentActivity.slice(0, 10) // Last 10 reports
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    logger.error("Error fetching statistics:", error);
    res.status(500).json({
      error: "Failed to fetch statistics",
      message: error.message
    });
  }
});

module.exports = router;
