# fog-dashboard

דשבורד עצמאי לניהול שרת FOG דרך ה‑REST API שלו. הפרויקט כתוב ב‑Node.js ללא תלותיות חיצוניות, עם ממשק HTML/CSS/JavaScript בעברית.

## יכולות

- סקירה של מספר המארחים, התמונות, המשימות הפעילות ופעילויות Multicast.
- צפייה, חיפוש, יצירה, עריכה ומחיקה של hosts, images, groups, storage nodes, storage groups, snapins ו‑printers.
- צפייה במשימות פעילות ובפעילויות Multicast וביטול שלהן.
- הפעלת משימות למארחים ולקבוצות באמצעות בחירת `taskTypeID`.
- עורך JSON מתקדם לשדות הספציפיים לגרסת FOG שלך.
- אימות Basic לדשבורד וחיבור ל‑FOG באמצעות Bearer token, token pair או Basic.
- ממשק רספונסיבי עם אייקונים, כרטיסים מעוצבים ומצבי תצוגה בהירים וכהים.

## דרישות

- Node.js גרסה 20.6 ואילך.
- שרת FOG עם API מופעל: **FOG Configuration → FOG Settings → API System → FOG_API_ENABLED**.
- חשבון FOG עם הרשאות הניהול הנדרשות.
- מחשב שמריץ את הדשבורד צריך להגיע לרשת של שרת ה‑FOG.

## הגדרה והפעלה

1. העתק את קובץ הדוגמה:

   ```bash
   cp .env.example .env
   ```

2. ערוך את `.env` והגדר סיסמה חזקה לדשבורד ופרטי חיבור ל‑FOG. אל תשמור סודות בקובץ שנכנס ל‑Git.

3. הפעל את השרת מהמחשב שיש לו גישה ל‑FOG:

   ```bash
   npm run start:env
   ```

4. פתח `http://127.0.0.1:3000` והזן את `DASHBOARD_USERNAME` ו‑`DASHBOARD_PASSWORD` כאשר תתבקש.

## משתני סביבה

| משתנה | ברירת מחדל | תיאור |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | כתובת ההאזנה של השרת |
| `PORT` | `3000` | פורט ההאזנה |
| `DASHBOARD_USERNAME` | `fog-admin` | משתמש הכניסה לדשבורד |
| `DASHBOARD_PASSWORD` | אין | סיסמת הכניסה לדשבורד — חובה |
| `FOG_BASE_URL` | `http://192.168.12.100/fog` | כתובת הבסיס של ממשק FOG |
| `FOG_TIMEOUT_MS` | `10000` | זמן קצוב לבקשות ל‑FOG |
| `FOG_BEARER_TOKEN` | — | Bearer token ל‑FOG 1.6+ |
| `FOG_API_TOKEN` | — | Global API token לגרסאות ישנות |
| `FOG_USER_TOKEN` | — | User API token בשיטת token pair |
| `FOG_USERNAME` / `FOG_PASSWORD` | — | חלופה ל‑user token באמצעות Basic |

השיטה המועדפת היא Bearer token ב‑FOG 1.6+. ב‑FOG 1.5 השתמש ב‑token pair. ה‑Backend משתמש בנתיבים הבלתי‑ממוספרים של ה‑API, הנתמכים על ידי FOG 1.5 ומעלה.

## בדיקות

```bash
npm test
```

הבדיקות אינן דורשות חיבור פעיל לשרת FOG. החיבור בפועל תלוי בהגדרת `.env` ובגישה מהרשת של השרת.

## אבטחה

- `.env` נמצא ב‑`.gitignore`; אל תכלול סודות ב‑commit.
- הדשבורד מגן על כל העמודים וה‑API באמצעות Basic Auth.
- לפריסה ברשת שאינה אמינה, השתמש ב‑HTTPS ובמנגנון אימות נוסף. אל תחשוף את השירות לאינטרנט ללא הגנה מתאימה.
- השימוש ב‑API של FOG מעניק את אותן הרשאות שיש לחשבון FOG המחובר.
