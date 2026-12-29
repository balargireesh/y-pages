# Y Pages

Directory of Malayali-owned businesses in Canada. Plain HTML, CSS and JavaScript.

- `index.html`: the public site
- `admin.html`: add businesses, approve or reject requests
- `data.js`: site settings, categories, events, quiz

Open `index.html` to try it. Until a Google Sheet is connected, everything runs in practice mode and is saved in your browser only.

## Put it on GitHub Pages

1. Create a public repository and upload all these files to the top level.
2. Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.

## Connect the Google Sheet

1. Create a Google Sheet. Open Extensions > Apps Script.
2. Delete what's there, paste in all of `google-apps-script.js`, and save.
3. Project Settings > Script properties > add `ADMIN_PASSWORD` with a password of 12 characters or more. Never put it in these files: the repository is public.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Approve the permissions.
5. Copy the web app link (it ends in `/exec`) into `api` in `data.js`. Set your real `email` there, and `sampleData: false`.
6. Upload the changed `data.js`. Open `admin.html` and sign in.

Keep the Sheet itself private. If you change the script later, use Deploy > Manage deployments > Edit > New version.
Events and quiz questions are still edited in `data.js`; replace the sample events before going live.
