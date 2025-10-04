# AI-Powered Bug Reproducer

An intelligent system that automatically analyzes bug reports, generates test scripts, and reproduces bugs using AI and browser automation.

## Key Features

- **AI-Powered Analysis** - OpenAI GPT analyzes bug reports and understands what needs to be reproduced
- **Full Automation** - Playwright/Puppeteer creates and runs automated test scripts
- **Visual Documentation** - Screenshots and video recording of every step in the process
- **Detailed Reports** - Comprehensive analysis with statistics and detailed results
- **Modern UI** - Clean and intuitive interface with glassmorphism design
- **High Performance** - Parallel processing and instant results

## Quick Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation
```bash
# Clone the repository
git clone https://github.com/yarinh5/AI-Powered-Bug-Reproducer.git
cd AI-Powered-Bug-Reproducer

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env and add your OpenAI API key

# Install browsers for Playwright
npx playwright install

# Start the server
npm start
```

### Environment Variables
```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4

# Server Configuration
PORT=3000
NODE_ENV=development

# Browser Configuration
HEADLESS=true
BROWSER_TYPE=chromium
VIEWPORT_WIDTH=1920
VIEWPORT_HEIGHT=1080
```

## How It Works

### 1. Bug Report Input
- Bug title
- Detailed description
- Website URL
- Reproduction steps
- Expected vs actual behavior

### 2. AI Analysis
- GPT analyzes the report
- Identifies the problem type
- Creates reproduction plan
- Estimates confidence level

### 3. Script Generation
- Playwright/Puppeteer creates automated code
- Includes assertions and validations
- Advanced error handling

### 4. Execution and Documentation
- Script runs in browser
- Screenshots at every step
- Full video recording
- Detailed logs

### 5. Final Report
- Detailed results
- Statistics
- Improvement recommendations

## User Interface

### Bug Reproduction Page
- Simple form for bug details input
- Instant AI analysis
- Visual results

### Reports Page
- List of all tested bugs
- Filters and search
- Report export

### Statistics Page
- Charts and numbers
- Trend analysis
- Performance metrics

## API Reference

### POST /api/bugs/analyze
Analyzes a bug report using AI
```json
{
  "title": "Login button not working",
  "description": "Detailed description...",
  "url": "https://example.com",
  "steps": "1. Go to login page\n2. Click login button",
  "expected": "Should redirect to dashboard",
  "actual": "Nothing happens",
  "browser": "Chrome",
  "os": "Windows 10"
}
```

### POST /api/bugs/reproduce
Runs the complete reproduction process
```json
{
  "bugReport": { ... },
  "analysis": { ... }
}
```

### GET /api/reports
Returns list of reports

### GET /api/reports/stats
Returns statistics

## Testing

```bash
# Run tests
npm test

# Playwright tests
npm run playwright

# Tests with browsers
npx playwright test --headed
```

## Project Structure

```
AI-Powered-Bug-Reproducer/
├── src/
│   ├── controllers/          # API controllers
│   ├── services/            # Core services (AI, Browser)
│   ├── models/              # Data models
│   ├── middleware/          # Middleware
│   ├── utils/               # Utilities
│   └── config/              # Configuration
├── public/
│   ├── css/                 # Styling
│   ├── js/                  # Frontend JavaScript
│   └── index.html           # Main page
├── tests/                   # Generated test files
├── reports/                 # JSON reports
├── screenshots/             # Screenshots
└── logs/                    # Logs
```

## Customization

### Changing AI Model
```javascript
// src/services/aiService.js
const completion = await this.openai.chat.completions.create({
  model: "gpt-4-turbo", // or any other model
  // ...
});
```

### Browser Configuration
```javascript
// src/services/browserService.js
this.browserType = "firefox"; // chromium, firefox, webkit
this.headless = false; // run with UI
```

### Adding Custom Tests
```javascript
// tests/custom-test.js
const { test, expect } = require('@playwright/test');

test('custom bug reproduction', async ({ page }) => {
  // Your code here
});
```

## Deployment

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Heroku
```bash
heroku create ai-bug-reproducer
heroku config:set OPENAI_API_KEY=your_key
git push heroku main
```

### Vercel
```bash
vercel --prod
```

## Contributing

1. Fork the project
2. Create a new branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
6. 
## Acknowledgments

- OpenAI for GPT API
- Microsoft Playwright for automation
- Google Puppeteer for additional support
- Tailwind CSS for styling
