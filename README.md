# סוכן רשימת קניות משפחתית

סוכן AI שמאחד קלט ממייל, מגיליון מהיר ומבוט טלגרם; מנרמל וממזג פריטים לרשימה אחת משותפת; וממיר מתכונים (טקסט, תמונה, הודעה קולית) לפריטי קניות.

**סטטוס:** שלבים 1-4 של שיעור 9 (Design, Place, Manage, Test/Eval). שלב 5 (Deployment) ייבנה בשיעור הבא (Milestone `v3 deploy`).

## מבנה הריפו לפי שלבי השיעור

| שלב | קובץ | תוכן |
|-----|-------|-------|
| 1. Design | [`SPEC.md`](SPEC.md) | משתמשים, משימות, מה לא ב-v1, מהירות, נתונים, מגבלות במספרים, 13 בדיקות קבלה, כלים וזיכרון |
| 1+2. Design + Place | [`architecture.md`](architecture.md) | רכיבים, זרימות, אחסון, מודל, מגבלות בשלוש שכבות, איפה כל חלק רץ, סודות, החלטות עם סיבה |
| 3. Manage | [`practice.md`](practice.md), [`CLAUDE.md`](CLAUDE.md) | 8 צעדים לכל כרטיס, רשימת Never, Branches ו-PR |
| 3. Manage | [`docs/BACKLOG.md`](docs/BACKLOG.md), `docs/tickets.json`, `.github/` | 23 כרטיסים ב-3 Milestones בפורמט Why / Done when / Test / Out of scope; תבניות Issue ו-PR |
| 4. Test | [`tests/`](tests/) | בדיקות יחידה ואינטגרציה, המודל מדומה |
| 4. Eval | [`evals/`](evals/) | `cases.json`, `grader.js`, `history.csv` |
| 4. השער | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | בדיקות וסריקת סודות על כל PR |

## הרצה
```
npm test         # בדיקות יחידה ואינטגרציה (בלי רשת, בלי עלות)
npm run eval     # הערכת חילוץ מתכונים (דורש evals/predictions.json)
npm run backlog  # מרנדר מחדש את docs/BACKLOG.md מ-tickets.json
```
דורש Node 20 ומעלה. אין תלויות חיצוניות.

## לוח הפרויקט
GitHub Project: https://github.com/users/Merav2600/projects/1
