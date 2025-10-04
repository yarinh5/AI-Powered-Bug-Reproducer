# 🤖 AI-Powered Bug Reproducer

> **הפתרון המדהים לבעיה שכל QA מכיר!**

מערכת AI מתקדמת שמקבלת דוח באג, מנתחת אותו עם בינה מלאכותית, יוצרת סקריפט אוטומטי ומשחזרת את הבאג עם צילומי מסך ותיעוד מלא.

## ✨ תכונות מדהימות

- 🧠 **ניתוח AI מתקדם** - OpenAI GPT מנתח את דוח הבאג ומבין מה צריך לשחזר
- 🎭 **אוטומציה מלאה** - Playwright/Puppeteer יוצרים ומריצים סקריפטים אוטומטיים
- 📸 **תיעוד ויזואלי** - צילומי מסך ווידאו של כל שלב בתהליך
- 📊 **דוחות מפורטים** - ניתוח סטטיסטיקות ותוצאות מפורטות
- 🎨 **ממשק Apple-like** - עיצוב יפה ומודרני עם glassmorphism
- ⚡ **ביצועים מהירים** - עיבוד מקבילי ותוצאות מיידיות

## 🚀 התקנה מהירה

### דרישות מוקדמות
- Node.js 18+ 
- npm או yarn
- מפתח OpenAI API

### התקנה
```bash
# שכפול הפרויקט
git clone <repository-url>
cd AI-Powered-Bug-Reproducer

# התקנת תלויות
npm install

# הגדרת משתני סביבה
cp env.example .env
# ערוך את .env והוסף את מפתח OpenAI שלך

# התקנת דפדפנים עבור Playwright
npx playwright install

# הפעלת השרת
npm start
```

### הגדרת משתני סביבה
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

## 🎯 איך זה עובד?

### 1. הזנת דוח באג
- כותרת הבאג
- תיאור מפורט
- כתובת האתר
- שלבי שחזור
- התנהגות צפויה vs בפועל

### 2. ניתוח AI
- GPT מנתח את הדוח
- מזהה את סוג הבעיה
- יוצר תוכנית שחזור
- מעריך רמת ביטחון

### 3. יצירת סקריפט
- Playwright/Puppeteer יוצר קוד אוטומטי
- כולל assertions ובדיקות
- ניהול שגיאות מתקדם

### 4. הרצה ותיעוד
- הסקריפט רץ בדפדפן
- צילומי מסך בכל שלב
- הקלטת וידאו מלאה
- לוגים מפורטים

### 5. דוח סופי
- תוצאות מפורטות
- סטטיסטיקות
- המלצות לשיפור

## 📱 ממשק משתמש

### דף שחזור באגים
- טופס פשוט להזנת פרטי הבאג
- ניתוח AI מיידי
- תוצאות ויזואליות

### דף דוחות
- רשימת כל הבאגים שנבדקו
- פילטרים וחיפוש
- ייצוא דוחות

### דף סטטיסטיקות
- גרפים ומספרים
- ניתוח מגמות
- מדדי ביצועים

## 🛠️ API Reference

### POST /api/bugs/analyze
מנתח דוח באג עם AI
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
מריץ את תהליך השחזור המלא
```json
{
  "bugReport": { ... },
  "analysis": { ... }
}
```

### GET /api/reports
מחזיר רשימת דוחות

### GET /api/reports/stats
מחזיר סטטיסטיקות

## 🧪 בדיקות

```bash
# הרצת בדיקות
npm test

# בדיקות Playwright
npm run playwright

# בדיקות עם דפדפנים
npx playwright test --headed
```

## 📁 מבנה הפרויקט

```
AI-Powered-Bug-Reproducer/
├── src/
│   ├── controllers/          # בקרי API
│   ├── services/            # שירותי ליבה (AI, Browser)
│   ├── models/              # מודלי נתונים
│   ├── middleware/          # Middleware
│   ├── utils/               # כלי עזר
│   └── config/              # הגדרות
├── public/
│   ├── css/                 # עיצוב Apple-like
│   ├── js/                  # JavaScript frontend
│   └── index.html           # דף ראשי
├── tests/                   # קבצי בדיקה שנוצרו
├── reports/                 # דוחות JSON
├── screenshots/             # צילומי מסך
└── logs/                    # לוגים
```

## 🔧 התאמה אישית

### שינוי מודל AI
```javascript
// src/services/aiService.js
const completion = await this.openai.chat.completions.create({
  model: "gpt-4-turbo", // או כל מודל אחר
  // ...
});
```

### הגדרת דפדפן
```javascript
// src/services/browserService.js
this.browserType = "firefox"; // chromium, firefox, webkit
this.headless = false; // להרצה עם UI
```

### הוספת בדיקות מותאמות
```javascript
// tests/custom-test.js
const { test, expect } = require('@playwright/test');

test('custom bug reproduction', async ({ page }) => {
  // הקוד שלך כאן
});
```

## 🚀 דפלוי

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

## 🤝 תרומה לפרויקט

1. Fork הפרויקט
2. צור branch חדש (`git checkout -b feature/amazing-feature`)
3. Commit השינויים (`git commit -m 'Add amazing feature'`)
4. Push ל-branch (`git push origin feature/amazing-feature`)
5. פתח Pull Request

## 📄 רישיון

MIT License - ראה [LICENSE](LICENSE) לפרטים

## 🙏 תודות

- OpenAI עבור GPT API
- Microsoft Playwright עבור אוטומציה
- Google Puppeteer עבור תמיכה נוספת
- Tailwind CSS עבור עיצוב

## 📞 יצירת קשר

- GitHub Issues: [דווח על באג או בקש תכונה](https://github.com/your-repo/issues)
- Email: your-email@example.com
- LinkedIn: [הפרופיל שלך](https://linkedin.com/in/your-profile)

---

**⚡ בנוי עם ❤️ בישראל**

*"מעתה, כל באג יקבל את הטיפול הראוי לו!"* 🐛✨
