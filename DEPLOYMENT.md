# Deploying Dayflow HRMS (so it works without your laptop)

Backend → **Render** (free). Frontend → **Vercel** (free). Both connect directly to GitHub.

---

## Prerequisite: push your code to GitHub

```bash
cd dayflow-hrms
git init
git add .
git commit -m "Working HRMS with analytics dashboard"
```
Create a new repo on https://github.com/new, then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```
Double check: your `.env` file should NOT appear on GitHub (the `.gitignore` files already added prevent this — verify by checking the repo online).

---

## Part A: Deploy the backend to Render

1. Go to https://render.com and sign up (GitHub login is fastest)
2. Click **New +** → **Web Service**
3. Connect your GitHub account, select your repo
4. Fill in:
   - **Name:** `dayflow-backend` (or anything)
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
5. Under **Environment Variables**, add these (same values as your local `.env`):
   - `MONGO_URI` = your MongoDB connection string
   - `JWT_SECRET` = your secret string
   - `PORT` = `5000` (Render may override this automatically — that's fine)
6. Click **Create Web Service**
7. Wait for the build to finish (few minutes). Once live, copy the URL shown, e.g.:
   ```
   https://dayflow-backend.onrender.com
   ```

**Note:** Render's free tier "sleeps" after 15 minutes of no traffic and takes ~30-50 seconds to wake up on the next request. For a hackathon demo, open the URL once a few minutes before you present to "wake it up."

---

## Part B: Point the frontend to your deployed backend

Open `frontend/src/api/axios.js` and change:
```js
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});
```
to:
```js
const api = axios.create({
  baseURL: 'https://dayflow-backend.onrender.com/api',
});
```
(use your actual Render URL)

Commit and push this change:
```bash
git add .
git commit -m "Point frontend to deployed backend"
git push
```

---

## Part C: Deploy the frontend to Vercel

1. Go to https://vercel.com and sign up (GitHub login)
2. Click **Add New** → **Project**
3. Import your GitHub repo
4. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (should auto-detect)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**
6. Wait for it to finish — you'll get a live URL like:
   ```
   https://dayflow-hrms.vercel.app
   ```

---

## Part D: Final check

1. Open your Vercel URL on your phone or another laptop — this proves it works independent of your dev machine
2. Log in, test the flow again (attendance, leave, payroll)
3. If login fails with a network error, it's almost always one of:
   - Backend still "waking up" on Render (wait 30-60 sec, refresh)
   - `baseURL` in `axios.js` doesn't exactly match your Render URL (check for typos, trailing slashes)
   - Forgot to re-push after changing `axios.js`

---

## For demo day

Bookmark both URLs. Open the backend URL directly in a browser tab ~5 minutes before you present, so Render wakes it up in advance and your live demo doesn't stall.
