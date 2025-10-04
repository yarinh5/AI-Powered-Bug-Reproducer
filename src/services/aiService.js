const OpenAI = require("openai");
const logger = require("../utils/logger");

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async analyzeBugReport(bugReport) {
    try {
      logger.info("Analyzing bug report with AI...");

      const prompt = this.createAnalysisPrompt(bugReport);

      const completion = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert QA engineer and automation specialist. Analyze bug reports and create detailed reproduction steps and test scripts."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      const analysis = completion.choices[0].message.content;
      logger.info("Bug analysis completed successfully");

      return this.parseAnalysis(analysis);
    } catch (error) {
      logger.error("Error analyzing bug report:", error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  createAnalysisPrompt(bugReport) {
    return `
Analyze this bug report and provide a structured response:

BUG REPORT:
Title: ${bugReport.title}
Description: ${bugReport.description}
URL: ${bugReport.url}
Steps to reproduce: ${bugReport.steps}
Expected behavior: ${bugReport.expected}
Actual behavior: ${bugReport.actual}
Browser: ${bugReport.browser}
OS: ${bugReport.os}

Please provide a JSON response with the following structure:
{
  "summary": "Brief summary of the bug",
  "priority": "high|medium|low",
  "category": "ui|functionality|performance|security",
  "reproductionSteps": [
    {
      "step": 1,
      "action": "Detailed action to perform",
      "selector": "CSS selector if applicable",
      "waitFor": "Element to wait for",
      "screenshot": "Whether to take screenshot"
    }
  ],
  "testScript": {
    "setup": "Browser setup commands",
    "actions": "Playwright/Puppeteer script code",
    "assertions": "Test assertions to verify the bug"
  },
  "expectedResult": "What should happen",
  "actualResult": "What actually happens",
  "confidence": 0.85
}

Focus on creating actionable, automated reproduction steps.
`;
  }

  parseAnalysis(analysis) {
    try {
      // Extract JSON from the response
      const jsonMatch = analysis.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No valid JSON found in AI response");
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate required fields
      if (!parsed.summary || !parsed.reproductionSteps) {
        throw new Error("Invalid analysis structure");
      }

      return parsed;
    } catch (error) {
      logger.error("Error parsing AI analysis:", error);
      
      // Fallback analysis structure
      return {
        summary: "Bug analysis completed with parsing issues",
        priority: "medium",
        category: "functionality",
        reproductionSteps: [
          {
            step: 1,
            action: "Navigate to the specified URL",
            selector: null,
            waitFor: "page load",
            screenshot: true
          }
        ],
        testScript: {
          setup: "const { chromium } = require('playwright');",
          actions: "// Basic navigation script",
          assertions: "// Basic assertions"
        },
        expectedResult: "Expected behavior as described",
        actualResult: "Actual behavior as described",
        confidence: 0.5
      };
    }
  }

  async generateTestScript(bugAnalysis, url) {
    try {
      logger.info("Generating test script with AI...");

      const prompt = this.createTestScriptPrompt(bugAnalysis, url);

      const completion = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert in Playwright and Puppeteer automation. Generate complete, executable test scripts."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 3000
      });

      const script = completion.choices[0].message.content;
      logger.info("Test script generated successfully");

      return this.extractScript(script);
    } catch (error) {
      logger.error("Error generating test script:", error);
      throw new Error(`Test script generation failed: ${error.message}`);
    }
  }

  createTestScriptPrompt(bugAnalysis, url) {
    return `
Generate a complete Playwright test script for this bug:

URL: ${url}
Bug Summary: ${bugAnalysis.summary}
Reproduction Steps: ${JSON.stringify(bugAnalysis.reproductionSteps, null, 2)}
Expected Result: ${bugAnalysis.expectedResult}
Actual Result: ${bugAnalysis.actualResult}

Create a complete, executable Playwright script that:
1. Sets up the browser
2. Navigates to the URL
3. Follows all reproduction steps
4. Takes screenshots at key points
5. Includes assertions to verify the bug
6. Handles errors gracefully
7. Provides detailed logging

Return ONLY the JavaScript code, no explanations.
`;
  }

  extractScript(script) {
    // Clean up the script and ensure it's valid JavaScript
    let cleanScript = script.trim();
    
    // Remove markdown code blocks if present
    cleanScript = cleanScript.replace(/```javascript?\n?/g, "").replace(/```\n?/g, "");
    
    // Ensure it starts with proper imports
    if (!cleanScript.includes("require") && !cleanScript.includes("import")) {
      cleanScript = `const { chromium } = require('playwright');\n\n${cleanScript}`;
    }

    return cleanScript;
  }
}

module.exports = new AIService();
