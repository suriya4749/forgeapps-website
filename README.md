# Forge Apps website (forgeapps.in)

A plain HTML/CSS/JS site, no build step. It runs free on GitHub Pages. The list of files and what each one does is in `CLAUDE.md`.

Preview: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Publish on GitHub Pages (one time)

1. Create a new **public** repository on GitHub, e.g. `suriya4749/forgeapps-website`.
2. Upload everything inside this `website` folder to the root of the repo, either with the GitHub web upload or:
   ```bash
   cd ~/Desktop/forge_apps_website
   git init && git add . && git commit -m "Forge Apps website"
   git branch -M main
   git remote add origin https://github.com/suriya4749/forgeapps-website.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root → Save**.
4. In the same page, set **Custom domain** to `forgeapps.in` (the `CNAME` file already says this).

## Point forgeapps.in at GitHub (GoDaddy → DNS)

Add these records (and delete any old A record for `@` that GoDaddy added, such as "Parked"):

| Type  | Name | Value                  |
|-------|------|------------------------|
| A     | @    | 185.199.108.153        |
| A     | @    | 185.199.109.153        |
| A     | @    | 185.199.110.153        |
| A     | @    | 185.199.111.153        |
| CNAME | www  | suriya4749.github.io   |

DNS can take from a few minutes to a few hours. Once GitHub shows the domain as verified, tick **Enforce HTTPS** in Settings → Pages.

## Redirect the old domain (wealthonapp.com)

GoDaddy → wealthonapp.com → **Forwarding** → forward to `https://forgeapps.in/wealthon/` as a **permanent (301)** redirect. Old links in the Play listing and testers' builds keep working.

## Update Google Play for WealthOn

- App content → Privacy policy → `https://forgeapps.in/wealthon/privacy/`
- Data deletion URL (Data safety section) → `https://forgeapps.in/wealthon/delete-account/`
- Store settings → Website `https://forgeapps.in/wealthon/` and contact email
- Developer account → Developer name → `Forge Apps`

## Admin panel (forgeapps.in/admin/)

Edit apps, Google Play links, YouTube videos, screenshots, icons, prices, reviews and updates without touching code. Home page wording is edited in `index.html`.
1. Create a fine-grained GitHub token: Settings → Developer settings → Fine-grained tokens → only the forgeapps-website repo → Repository permissions → Contents: Read and write.
2. Open forgeapps.in/admin/, paste the token, Connect.
3. Make changes, then **Publish to GitHub**. The live site updates about a minute later.
Images can be uploaded (saved into the repo, resized) or added as a link. New apps get their own pages created automatically.
The admin page is hidden from search engines and does nothing without your token.

## Day-to-day changes

**When an app goes live on Google Play:** in the admin panel set its stage to Live and paste the Play link.

**Add a new app** (its own page plus privacy, terms and delete-account pages):
```bash
python3 _tools/new_app.py my-app "My App" "One line about what it does."
```
Then replace `my-app/icon.svg`, fill in the [bracketed] text, commit and push.
