# Lamplight on Android and iOS

The apps are the same page as the website, wrapped with [Capacitor](https://capacitorjs.com).
`src/build.py` writes `www/`, a copy of `dist/` with the fonts bundled, so the
whole Bible, notes and art work offline. Only Help answers need a connection;
the apps send them to `https://lamplight-dto.pages.dev/api/ask`.

After changing anything in `src/`, run `npm run app:sync` to copy it into both apps.

## Android (works on this Linux machine)

- `npm run android` builds `android/app/build/outputs/apk/debug/app-debug.apk` to install on a phone.
- `npm run emulator` builds the latest app, starts the Android emulator if it is not running, and opens Lamplight in it.
- `npm run android:release` builds the `.aab` for Google Play. Sign it with your own
  upload key first (Android Studio > Build > Generate Signed App Bundle).
- The Gradle wrapper is 9.2.1 so it runs on Java 25.

## iOS (needs a Mac with Xcode)

- `npm run ios` opens `ios/App` in Xcode. Choose your team under Signing, then Run or Archive.
- Publishing needs an Apple Developer account.

## Store details

- App id: `com.adarshwilson.lamplight`. This is permanent once published.
- Icons and splash screens come from `assets/` and are generated with `npx capacitor-assets generate`.
- Help in the apps only works once `functions/api/ask.js` is deployed (`npm run deploy`),
  because it allows the apps' origins (`https://localhost`, `capacitor://localhost`).

## Selling in the apps

Store rules say digital things bought inside an app must go through the store's own billing.
So the apps never show the website's Gumroad links, gifts, supporter plan, church licence
or study packs. Affiliate book links stay, because they sell physical books.

- **Android** sells the Quiz Pass through Google Play Billing (Google keeps 15%).
- **iOS** sells nothing and shows the free quizzes only.

To turn on the Quiz Pass in the Android app:

1. In Play Console, open the app > Monetize > Products > In-app products and create a
   one-time product with the id `quiz_pass`. Set its price and activate it.
2. In Google Cloud, create a service account and a JSON key for it, and turn on the
   Google Play Android Developer API for that project.
3. In Play Console > Users and permissions, invite the service account's email with
   "View financial data" and "Manage orders and subscriptions" for this app.
4. In Cloudflare Pages > Settings > Variables and Secrets, add `PLAY_SERVICE_ACCOUNT` as a
   secret holding the whole JSON key, then deploy.
5. Purchases only work in a build installed from Play (an internal test track is enough),
   by a Google account added as a licence tester under Settings > License testing.

The app sends the purchase token to `/api/quiz`, which checks it with Google before sending
the Quiz Pass questions. "Restore a purchase" finds an earlier purchase on the same Google account.

## Accounts (Firebase)

Sign-in, age groups and parent consent use Firebase Auth and Firestore. Until the real project is
set up, everything runs on the local emulators: run `npm run emulators` next to `npm start`.

To go live:

1. In the [Firebase console](https://console.firebase.google.com), create a project and add a **Web app**.
   Copy its settings into `FIREBASE` at the top of `src/accounts.js`.
2. **Authentication > Sign-in method:** turn on Email/Password (with **Email link** too, for parent
   consent) and Google. Under **Settings > Authorized domains**, add `lamplight-dto.pages.dev`.
3. **Firestore Database:** create it, then publish the rules: `npx firebase deploy --only firestore:rules --project <id>`.
4. **Service account** (Project settings > Service accounts > Generate new private key). In Cloudflare
   Pages > Settings > Variables and Secrets, set `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT`
   (the whole JSON), then `npm run deploy`.
5. **Google sign-in in the apps.** Android is set up: the Android app is registered in Firebase with this
   computer's debug key, `android/app/google-services.json` is in place, and `@capacitor-firebase/authentication`
   signs in with the phone's Google account. Before publishing on Google Play, add Play's app signing key
   (Play Console > Setup > App signing, SHA-1 and SHA-256) with
   `npx firebase apps:android:sha:create <android app id> <fingerprint>`, then download `google-services.json` again
   with `npx firebase apps:sdkconfig ANDROID <android app id> -o android/app/google-services.json`.
   iOS still needs `GoogleService-Info.plist` in `ios/App/App/`, set up on a Mac, and Sign in with Apple alongside it.
