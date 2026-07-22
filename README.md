# Deployment Guide

This project can be developed in Google AI Studio and deployed using GitHub and Cloudflare Pages.

## Prerequisites

Before you begin, ensure you have:

- A GitHub account
- A Cloudflare account
- Git installed locally
- Node.js (v18 or later)
- npm or yarn

---

## Step 1: Export Project from Google AI Studio

1. Open your project in Google AI Studio.
2. Click **Export**.
3. Select **Export to Code**.
4. Download the project or push it directly to GitHub (if available).

---

## Step 2: Push to GitHub

Initialize Git (if needed):

```bash
git init
git add .
git commit -m "Initial commit"
```

Create a GitHub repository and push the code:

```bash
git remote add origin https://github.com/<username>/<repository>.git
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy with Cloudflare Pages

1. Log in to Cloudflare Dashboard.
2. Navigate to **Workers & Pages**.
3. Click **Create Application**.
4. Select **Pages**.
5. Connect your GitHub account.
6. Choose your repository.
7. Configure the build settings.

### Typical Build Settings

| Setting | Value |
|----------|-------|
| Framework preset | Auto Detect (or Vite/React if applicable) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |

---

## Step 4: Configure Environment Variables

If your application requires API keys, add them in:

**Cloudflare Dashboard**
> Workers & Pages → Your Project → Settings → Environment Variables

Example:

```
OPENAI_API_KEY=xxxxxxxx
GEMINI_API_KEY=xxxxxxxx
WEATHER_API_KEY=xxxxxxxx
```

Never commit API keys to GitHub.

---

## Step 5: Deploy

Cloudflare will automatically:

- Clone the GitHub repository
- Install dependencies
- Build the project
- Deploy it globally

Each new push to the `main` branch triggers an automatic deployment.

---

## Updating the Application

To deploy updates:

```bash
git add .
git commit -m "Update application"
git push origin main
```

Cloudflare Pages will automatically rebuild and redeploy the latest version.

---

## Troubleshooting

### Build Failed

- Verify the Node.js version.
- Ensure all dependencies are listed in `package.json`.
- Confirm the build command is correct.

### Blank Page

- Check the build output directory (`dist`, `build`, etc.).
- Review Cloudflare deployment logs.

### Environment Variables Not Working

- Confirm variables are configured in Cloudflare.
- Redeploy the application after adding or modifying variables.

---

## Continuous Deployment

The deployment pipeline is:

```
Google AI Studio
        │
        ▼
Export Project
        │
        ▼
GitHub Repository
        │
        ▼
Cloudflare Pages
        │
        ▼
Live Production Website
```

Every push to the configured GitHub branch automatically triggers a new deployment on Cloudflare Pages.
