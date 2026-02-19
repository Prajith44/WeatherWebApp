# Resolving DEPLOYMENT_NOT_FOUND on Vercel

This doc explains the **DEPLOYMENT_NOT_FOUND** error, how to fix it, and how to avoid it in the future.

---

## 1. Suggested fix

**Do this first:**

1. **Use the correct URL**
   - Open your [Vercel Dashboard](https://vercel.com/dashboard) → select the **WeatherWebApp** project.
   - Use the **Production** URL shown at the top (e.g. `https://weather-web-app-xxxx.vercel.app`), not an old preview or deployment-specific link.
   - If you don’t see a Production URL, there is no successful production deployment yet → go to step 2.

2. **Ensure a deployment actually exists**
   - In the project, go to the **Deployments** tab.
   - Check that at least one deployment is **Ready** (green).
   - If the latest deployment **Failed** or was **Canceled**, the project has no deployment to serve → you’ll get DEPLOYMENT_NOT_FOUND when visiting the project URL.
   - Fix the build (see build logs), then trigger a new deploy (e.g. push to `main` or “Redeploy” in the dashboard).

3. **Project layout for this repo**
   - The repo has **static files at the project root**: `index.html`, `style.css`, `script.js`. Vercel serves these with no build step.
   - The **API** lives in `api/weather.js` and is deployed as a serverless function at `/api/weather`.
   - `vercel.json` is set so there is no framework build and the output is the current directory. That way the deployment always has a valid output and a deployment can complete successfully.

If you still see DEPLOYMENT_NOT_FOUND after using the production URL and confirming a Ready deployment, check [Vercel’s official doc](https://vercel.com/docs/errors/DEPLOYMENT_NOT_FOUND) and [Debugging 404 Errors](https://community.vercel.com/t/debugging-404-errors/437).

---

## 2. Root cause

**What the error means**

- **Deployment** = one built snapshot of your project (one build result).  
- **Project** = the app linked to your Git repo; it has many deployments over time.
- **DEPLOYMENT_NOT_FOUND** (404) = “The deployment you’re asking for doesn’t exist.”

**What was the code doing vs what it needed to do?**

- The code (frontend + `api/weather.js`) is fine. The problem is not inside your app logic.
- The request is going to Vercel’s edge. Vercel then tries to find **which deployment** should handle that URL (e.g. production). If it can’t find that deployment, it returns DEPLOYMENT_NOT_FOUND.

**What conditions trigger this?**

- You use a **wrong or old URL** (e.g. a preview URL like `xxx-abc123.vercel.app` that no longer exists, or a typo).
- The **deployment that should serve that URL doesn’t exist**: e.g. the project exists but every build failed, or the only deployment was deleted.
- **Misconfigured build/output**: e.g. wrong “Output Directory” or a failed build so that no deployment artifact exists → no deployment to serve.

**What misconception or oversight led to this?**

- Treating “project” and “deployment” as the same thing. The **project** can exist while the **current production deployment** does not (e.g. after failed builds).
- Using a **bookmarked or shared URL** that was tied to a specific deployment (e.g. a preview) that has since been removed or replaced.

---

## 3. Underlying concept

**Why this error exists**

- Vercel routes traffic by **deployment**. Each URL (production or preview) is tied to a specific deployment. If that deployment is missing (wrong ID, deleted, or never created), Vercel can’t serve it and returns 404 with DEPLOYMENT_NOT_FOUND.
- It protects you from silently serving the wrong or stale version; “not found” is explicit.

**Correct mental model**

- **Project** = your app + settings + env vars + Git link.  
- **Deployment** = one build result (e.g. “this commit → this build → this URL”).  
- **Production URL** = always points at the **current production deployment**. If there is no successful production deployment, that URL can return DEPLOYMENT_NOT_FOUND.

**How it fits Vercel**

- One project → many deployments (preview + one production).
- Each request is resolved to a deployment; if that deployment doesn’t exist, you get DEPLOYMENT_NOT_FOUND.

---

## 4. Warning signs and similar mistakes

**What to watch for**

- Using **preview or deployment-specific URLs** (long random subdomains) for “the real app” instead of the **production** project URL.
- **Build failing** and still expecting the site to work (no successful deployment = nothing to serve).
- **Wrong “Root Directory” or “Output Directory”** in Vercel so the build output is empty or wrong → deployment may fail or be invalid.

**Similar mistakes**

- **404 on refresh in SPAs**: need rewrites so all routes serve `index.html`; that’s a different issue (routing), not DEPLOYMENT_NOT_FOUND.
- **403 Forbidden**: often deployment protection or permissions, not “deployment not found.”
- **502/503**: function/runtime errors, not missing deployment.

**Code/config smells**

- No `index.html` (or equivalent) at the path Vercel serves for `/` (e.g. root or configured output directory).
- Relying on rewrites to a path that doesn’t exist in the built output.
- Build command or output dir that doesn’t match your actual project layout.

---

## 5. Alternatives and trade-offs

**Different ways to get a working URL**

| Approach | Trade-off |
|--------|-----------|
| Use only the **Production** URL from the dashboard | Safe; always points at latest production deployment. Preview URLs are for testing and may disappear. |
| **Redeploy** after fixing build/config | Ensures a new deployment exists. No code change needed if the issue was failed build or wrong settings. |
| **Root static files** (as in this repo) | No build step, fewer ways for “output” to be wrong; simple and reliable for static + serverless. |
| **Keep frontend in `frontend/` and use rewrites** | Can work, but rewrites must match paths Vercel actually serves; misconfiguration can lead to 404 or odd behavior. |

**This repo’s approach**

- Static assets at **project root** so `/` and `/style.css`, `/script.js` are served without rewrites.
- `api/weather.js` for the serverless API.
- `vercel.json` with no framework and output directory `.` so the deployment always has a clear, valid output. That minimizes the chance of “no valid deployment” and thus DEPLOYMENT_NOT_FOUND.

---

**Summary:** DEPLOYMENT_NOT_FOUND means “that deployment doesn’t exist.” Fix it by using the **correct production URL** and ensuring at least one **Ready** deployment exists; then keep builds and output config correct so future deploys succeed.
