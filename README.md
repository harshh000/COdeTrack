# 🚀 COdeTrack

A web app to track Data Structures and Algorithms (DSA) practice, built with React. It runs fully in the browser: no backend and no database.

## 🌟 Features

- **Dashboard:** totals, difficulty split, streaks, goals and recent problems
- **Activity heatmap:** GitHub-style view of the last 365 days; click a day to see its problems
- **Problem tracking:** add, edit, delete, search, filter, sort and paginate
- **Revision:** notes on each problem and a "to revise" list
- **Topic-wise analytics:** topic, platform, difficulty and monthly charts
- **Reports:** weekly and monthly, with CSV download
- **Achievements:** streak and solving badges
- **Goals:** daily and weekly targets, with an in-app reminder
- **Backup:** JSON export and import, CSV export

## 📸 Screenshots

Shown with sample data.

![Dashboard](screenshots/dashboard.png)
![Activity](screenshots/activity.png)
![Analytics](screenshots/analytics.png)

**🔗 Live demo:** https://code-track-ten.vercel.app/


## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite | Dev server and build |
| JavaScript, CSS | Logic and responsive styling |
| localStorage | Saving data in the browser |
| Vitest, Oxlint | Tests and linting |
| GitHub Actions | Checks on every push |

## ⚙️ Run Locally

Needs Node.js 22.12 or newer.

```bash
git clone https://github.com/harshh000/COdeTrack.git
cd COdeTrack/frontend
npm install
npm run dev
```

Other commands: `npm test`, `npm run lint`, `npm run build`.

## 💾 How Data Is Stored

Problems are saved as JSON in `localStorage` under `codetrack_problems`, and goals under `codetrack_goals`. Data stays in one browser on one device, and clearing site data removes it, so export a backup from Settings.

## 🚀 Future Enhancements

- Backend and database for sync across devices
- User accounts
- LeetCode import
- Notifications when the app is closed

## 👨‍💻 Developer

Developed by harshh000 as part of Full Stack Development (FSD) training.
