# BACKLOG

> נוצר אוטומטית מ-`docs/tickets.json` (`npm run backlog`). אל תערכו ידנית.
> 23 כרטיסים · 3 Milestones. כל כרטיס הוא Issue ב-GitHub Project.
> הכרטיסים מסומנים `קוד ראשוני קיים` כשהמימוש הראשוני כבר בריפו; הכרטיס הוא לבדיקה, הקשחה וחיבור.

## v1 core

גיליון, נרמול, מיזוג וקלט טקסט מכל הערוצים

### ליצור גיליון עם ארבעה טאבים

- **Milestone:** v1 core · **Labels:** feature
- **Why:** SPEC §9 (זיכרון), architecture.md §3
- **Done when:**
  - הטאבים: רשימת קניות, קטלוג, יומן, הוספה מהירה, עם העמודות לפי architecture.md §3
  - הגיליון משותף לשני המשתמשים ולא לאף אחד אחר
- **Test:** בדיקה ידנית (tests/README.md, E2E-0)
- **Out of scope:** קוד Apps Script

### פרסור שורת פריט וטקסט חופשי

- **Milestone:** v1 core · **Labels:** feature, test · **קוד ראשוני קיים**
- **Why:** SPEC §2 J1
- **Done when:**
  - `חלב`, `2 חלב`, `גבינה 3`, `1.5 ק"ג קמח` מתפרסרים נכון
  - פיצול לפי פסיקים ושורות
- **Test:** tests/normalize.test.js
- **Out of scope:** שפות אחרות

### מיזוג פריטים ברשימה

- **Milestone:** v1 core · **Labels:** feature, test · **קוד ראשוני קיים**
- **Why:** SPEC §9 כלל 4
- **Done when:**
  - אותו שם ויחידה: כמויות מתחברות
  - יחידות שונות: שורות נפרדות
  - הרשימה המקורית לא משתנה
- **Test:** tests/normalize.test.js
- **Out of scope:** המרה בין יחידות

### קטלוג כינויים מהגיליון משמש את הנרמול

- **Milestone:** v1 core · **Labels:** feature
- **Why:** SPEC §9 שכבה 'נלמד'
- **Done when:**
  - כינוי שנוסף בטאב קטלוג משפיע על ההודעה הבאה
  - תיקון ידני בקטלוג גובר על נרמול אוטומטי
- **Test:** tests/normalize.test.js (מקרה חדש) ובדיקה ידנית
- **Out of scope:** למידה אוטומטית של כינויים

### handleMessage: הרשאה, כפילות, חילוץ, אימות, מיזוג

- **Milestone:** v1 core · **Labels:** feature · **קוד ראשוני קיים**
- **Why:** SPEC §7 בדיקות 2, 3, 6, 7
- **Done when:**
  - שולח לא מורשה נרשם ביומן ולא משנה דבר
  - אותו מזהה הודעה לא מעובד פעמיים
  - שם ארוך מדי מסומן needs_check
- **Test:** tests/agent.test.js, עם מודל ואחסון מדומים
- **Out of scope:** חיבור ל-Apps Script אמיתי (#6)

### חיבור הקוד ל-Apps Script ואחסון בגיליון

- **Milestone:** v1 core · **Labels:** feature
- **Why:** architecture.md §6
- **Done when:**
  - store אמיתי מבוסס SpreadsheetApp מממש את הממשק שבבדיקות
  - הקוד מ-src/ רץ ב-Apps Script
- **Test:** בדיקה ידנית E2E-1 (tests/README.md)
- **Out of scope:** ערוצי קלט (#7 ואילך)

### טריגר Gmail: קריאת הודעות עם תווית ומשלוח ל-handleMessage

- **Milestone:** v1 core · **Labels:** feature
- **Why:** SPEC §7 בדיקה 1
- **Done when:**
  - מייל ממען מורשה מופיע ברשימה תוך 5 דקות
  - הודעה שטופלה מסומנת ולא נקראת שוב
- **Test:** בדיקה ידנית E2E-2
- **Out of scope:** קבצים מצורפים (#17)

### רשימת שולחים ומזהי צ'אט מורשים מ-Script Properties

- **Milestone:** v1 core · **Labels:** security
- **Why:** architecture.md §7
- **Done when:**
  - הכתובות והמזהים לא מופיעים בקוד או בריפו
  - שינוי הרשימה לא דורש שינוי קוד
- **Test:** tests/agent.test.js (קיים) ו-grep על הריפו
- **Out of scope:** ניהול הרשאות מתקדם

### טאב 'הוספה מהירה': עיבוד שורות והעברה לרשימה

- **Milestone:** v1 core · **Labels:** feature
- **Why:** SPEC §7 בדיקה 4
- **Done when:**
  - הקלדת פריט בטאב מעבירה אותו לרשימה תוך דקה
  - התא מתרוקן אחרי עיבוד
  - אין עיבוד כפול
- **Test:** בדיקה ידנית E2E-3
- **Out of scope:** תיקון פריט קיים

### ארכוב שבועי של פריטים שנקנו (J3)

- **Milestone:** v1 core · **Labels:** feature
- **Why:** SPEC §2 J3
- **Done when:**
  - פריט בסטטוס bought מעל 7 ימים עובר לטאב ארכיון
  - פריטים אחרים לא נוגעים
- **Test:** בדיקה ידנית E2E-4 ובדיקת יחידה לפונקציית הבחירה
- **Out of scope:** דוחות

## v2 agent

מתכונים, קול ותמונה עם Gemini, טלגרם, הקשחה ו-Evals

### פרומפט וסכמת JSON לחילוץ מרכיבים ממתכון (Gemini)

- **Milestone:** v2 agent · **Labels:** feature, ai
- **Why:** SPEC §2 J2, architecture.md §4
- **Done when:**
  - הפלט הוא מערך של {name, qty, unit} בלבד
  - מתכון לדוגמה מחזיר את המרכיבים ולא פריטים אחרים
- **Test:** evals/cases.json דרך npm run eval
- **Out of scope:** תמונות וקול (#16, #17)

### אימות פלט המודל מול הסכמה לפני כתיבה

- **Milestone:** v2 agent · **Labels:** security, ai · **קוד ראשוני קיים**
- **Why:** SPEC §10
- **Done when:**
  - שדות לא מוכרים נזרקים
  - פריטים פגומים נדחים ונספרים
  - מקסימום 50 פריטים להודעה
- **Test:** tests/agent.test.js
- **Out of scope:** שיפוט ניסוח

### הרצת Eval ראשונה עם Gemini אמיתי ורישום ב-history.csv

- **Milestone:** v2 agent · **Labels:** eval
- **Why:** SPEC §7 בדיקה 9
- **Done when:**
  - נוצר predictions.json מהרצה אמיתית על 6 המקרים
  - F1 ממוצע מתועד ב-evals/history.csv עם --record
  - אם F1 מתחת ל-0.85: נפתח Issue לשיפור הפרומפט
- **Test:** npm run eval -- --record
- **Out of scope:** הרחבת הסט (#14)

### להרחיב את סט ה-Eval ל-20 מקרים ו-3 הרצות לכל מקרה

- **Milestone:** v2 agent · **Labels:** eval
- **Why:** שקופית 20: להתחיל ב-10 מקרים אמיתיים ולגדול
- **Done when:**
  - 20 מקרים, חלקם ממתכונים אמיתיים של בני הבית
  - כל מקרה רץ 3 פעמים ומדווח שיעור הצלחה
  - יש מקרה לכל כשל שהתגלה בפועל
- **Test:** npm run eval
- **Out of scope:** שופט מודל לניסוח

### בוט טלגרם: webhook, קבלת טקסט ואישור

- **Milestone:** v2 agent · **Labels:** feature
- **Why:** SPEC §7 בדיקה 5
- **Done when:**
  - הודעת טקסט נכנסת לרשימה
  - מתקבל אישור קצר תוך דקה
  - הודעה ממזהה צ'אט לא מורשה לא מקבלת תשובה
- **Test:** בדיקה ידנית E2E-5
- **Out of scope:** קול ותמונה

### טלגרם: הודעות קוליות

- **Milestone:** v2 agent · **Labels:** feature, ai
- **Why:** SPEC §2 J2
- **Done when:**
  - הודעה קולית עם רשימת פריטים נכנסת לרשימה
  - קובץ מעל 5 MB נדחה עם הודעה
  - ההקלטה לא נשמרת אחרי העיבוד
- **Test:** evals (מקרים קוליים) ובדיקה ידנית
- **Out of scope:** תרגום שפות

### טלגרם: תמונות של מתכון או רשימה כתובה

- **Milestone:** v2 agent · **Labels:** feature, ai
- **Why:** SPEC §2 J2
- **Done when:**
  - תמונת מתכון מחזירה את המרכיבים
  - תמונה לא קריאה: פריט needs_check והודעה למשתמש
  - התמונה לא נשמרת אחרי העיבוד
- **Test:** evals (מקרי תמונה) ובדיקה ידנית
- **Out of scope:** OCR מקומי

### מכסה נגמרה או כשל במודל: מצב ממתין ועיבוד חוזר

- **Milestone:** v2 agent · **Labels:** feature · **קוד ראשוני קיים**
- **Why:** SPEC §6, §7 בדיקה 11
- **Done when:**
  - הקלט נשמר כ-pending ולא נאבד
  - הרצה הבאה מעבדת אותו
  - המשתמש מקבל הודעה
- **Test:** tests/agent.test.js
- **Out of scope:** תור עדיפויות

### סימון needs_check והודעה למשתמש

- **Milestone:** v2 agent · **Labels:** feature · **קוד ראשוני קיים**
- **Why:** SPEC §10
- **Done when:**
  - פריט חריג נכנס ומסומן
  - ההודעה למשתמש מציינת כמה פריטים לבדיקה
- **Test:** tests/agent.test.js
- **Out of scope:** תיקון אוטומטי

### מונה קריאות Gemini יומי לכל משתמש

- **Milestone:** v2 agent · **Labels:** feature, security
- **Why:** SPEC §6, architecture.md §5
- **Done when:**
  - אחרי 30 קריאות ביום הקלט נשמר pending
  - המונה מתאפס בחצות
  - התקרה נמוכה ממכסת השירות המאומתת
- **Test:** tests/agent.test.js (מקרה חדש)
- **Out of scope:** חיוב

### סקריפט להפקת predictions.json והוספת שלב Eval לשער ה-CI

- **Milestone:** v2 agent · **Labels:** eval, process
- **Why:** שקופית 26: שלושה מספרים לכל PR
- **Done when:**
  - סקריפט מריץ את החילוץ על cases.json ושומר predictions.json
  - ב-CI: שלב Eval רץ כשיש מפתח, ונכשל מתחת לסף
  - המספרים מודבקים ב-PR
- **Test:** .github/workflows/ci.yml על PR בדיקה
- **Out of scope:** פריסה (v3)

### ריצת בדיקות הקבלה 1-13 ותיעוד תוצאות

- **Milestone:** v2 agent · **Labels:** test
- **Why:** SPEC §7
- **Done when:**
  - כל 13 הבדיקות הורצו ותוצאתן רשומה ב-PR
  - כשל נפתח כ-Issue עם התווית bug
- **Test:** SPEC §7
- **Out of scope:** בדיקות עומס

### סריקת סודות בריפו ובהיסטוריה

- **Milestone:** v2 agent · **Labels:** security
- **Why:** SPEC §7 בדיקה 13, architecture.md §7
- **Done when:**
  - חיפוש מפתחות וכתובות בכל ה-Commits: אין תוצאות
  - .env.example קיים וללא ערכים
- **Test:** grep על כל ההיסטוריה
- **Out of scope:** ניהול סודות מתקדם

## v3 deploy

Deployment: ייבנה בשיעור הבא

_אין כרטיסים עדיין._
