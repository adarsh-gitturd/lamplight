# Changing, publishing and releasing Lamplight

Run every command from the project folder (`~/Coding/Bible`). MOBILE.md has the one-time setup for the apps, payments and accounts; this page is the everyday routine.

## 1. Make the change

Edit files in `src/`. Never edit `site/index.html`, `dist/` or `www/`: they are generated, and the next build overwrites them.

| To change | Edit |
|---|---|
| Pages, buttons, behaviour | `src/app.js` (and `accounts.js`, `faith.js` and the other files in `src/`) |
| Look and layout | `src/style.css` |
| Quiz questions | `src/quiz.js` |
| Faith and life lessons | `src/faith/a.json` |
| Privacy policy | `site/privacy.html` (this one is edited directly) |

## 2. Look at it on this computer

```bash
npm run build
```

```bash
npm start
```

Open http://localhost:8791. After each further change, run `npm run build` again and refresh. Press Ctrl+C in the terminal to stop the server.

If you changed quizzes or lessons, check them against the Bible text. It should end with `0 problems`:

```bash
node src/check-quiz.mjs
```

## 3. Commit

```bash
git status
```

```bash
git add -A
```

```bash
git commit -m "Describe the change in a few words"
```

Back it up to GitHub:

```bash
git push
```

## 4. Put it on the website

```bash
npm run deploy
```

It is live within a minute at https://lamplight-dto.pages.dev. The first time on a new computer, sign in to Cloudflare once:

```bash
npx wrangler login
```

## 5. Release the Android app

1. Raise the version in `android/app/build.gradle`: add 1 to `versionCode` and update `versionName` (for example "1.8" to "1.9"). Google Play rejects a version code it has already seen.
2. Try it in the emulator:

   ```bash
   npm run emulator
   ```

3. Build the signed bundle for Google Play:

   ```bash
   npm run android:release
   ```

4. In Play Console, create a new release and upload `android/app/build/outputs/bundle/release/app-release.aab`.
5. Commit the version change (step 3).

For a test copy to install on a phone, `npm run android` builds `android/app/build/outputs/apk/debug/app-debug.apk`.

If a release collects new kinds of data, update Play Console's Data safety form (Policy > App content > Data safety) and `site/privacy.html` before submitting.

## Occasional extras

- Changed `firestore.rules`? Publish them:

  ```bash
  npx firebase deploy --only firestore:rules --project bible-test-ed96c
  ```

- Edited the lessons? Regenerate the Word file for reviewers:

  ```bash
  node src/make-faith-doc.mjs a
  ```

- Settings for the live site that are not secret (like the Buy Me a Coffee name) go in `wrangler.toml` under `[vars]`. Secrets (the Firebase and Google Play keys) go in Cloudflare Pages > Settings > Variables and Secrets.

## Files to keep safe

These live only on this computer and are not in Git:

- `android/keystore.properties` and the upload key file it points to. Without them you cannot publish updates to the app on Google Play. Keep a copy in a password manager or an encrypted backup.
- `.env`, with the local AI and Firebase keys.
- `android/local.properties`, which tells the build where the Android SDK is (`sdk.dir=/home/adarshwilson/Android/Sdk`). It can be recreated at any time.
