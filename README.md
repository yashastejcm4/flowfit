# Flowfit

![Flowfit](docs/cover.jpg)

Flowfit is a workout logging app built for speed. Open it, log your set, put the phone down. It runs as an Android app (built with Capacitor) and works fully offline.

## Features

- Today's workout opens automatically from your split
- Log weight and reps with plus and minus buttons, then tap how the set felt
- Next-weight suggestions based on your reps and effort, using each machine's real weight steps (set 7 kg for a stack that jumps 7 kg and it builds reps first, then jumps)
- A goal date with a countdown, plus a "Lean and fit" goal (build muscle, lose belly fat)
- Live workout notification: the timer, the current set with weight and reps steppers, Done set and the rest countdown, all without opening the app
- Home-screen widget (4×3) with the same controls, plus ‹ › to move between exercises
- Workout-day reminders, and a streak screen that celebrates each finished workout
- Food tab: snap or upload a photo (or type what you ate) and the AI reads calories and macros per 100 g; up to six foods you eat often sit in a grid and log in one tap
- Dark and light mode in one glass style, lime by default or an accent colour of your choice
- Home shows today's workout over a picture of the muscles it trains
- Training phases (build, progress, push, deload) that set how hard each set should be
- Around 390 exercises with our own looping 3D animation, the worked muscles lit in your accent colour. They ship in the app and play offline (`scripts/renders.py` adds new ones)
- Import a plan from plain text, like `Bench Press 4x8`
- Progress charts: estimated 1-rep max, PRs, bodyweight average, sets per muscle
- Consistency grid and streaks that allow rest days
- Optional AI coach and food photos (Plus). Every AI request goes through our own server, which holds the Claude key, checks the plan and counts the limits. There is no key in the app.
- Accounts with email and password. On Plus, the full backup and every workout, set and target are saved on Cloudflare (`server/`). On Free they stay on the phone.
- Backup and restore as a file, plus a second copy saved in Android storage. Backups include every Coach question and answer (Profile → AI Coach → Coach history)

## AI coach and privacy

AI works for accounts the owner has set to Plus in Flowfit Dev › Settings › Account › People. Everyone else gets the built-in coach, which is free and works offline.

Exercise pictures are loaded from public exercise databases when you're online.

## Data sharing and developer options

Name, email, workouts, body weight, food log and AI questions are saved to the person’s account so nothing is lost with the phone. The maker of Flowfit can see them. Anyone can delete their account and everything in it in Settings › Account. The password never leaves the phone in readable form.

Two apps come from this code: **Flowfit** (public, `--public`) and **Flowfit Dev** (developer tools and the People page). In Flowfit Dev, tap **App version** in Settings › Data seven times for more developer options.

## Project structure

The app's code lives in `src/`; `www/index.html`, `www/app.css` and `www/app.js` are built from it and are not committed.

```
src/index.html      page shell
src/css/NN-*.css    styles, loaded in file-name order
src/js/NN-*.js      app code, loaded in file-name order (one shared page scope, no imports)
www/                built app plus data, fonts and pictures (what goes into the APK)
server/             Cloudflare Worker + D1 database: accounts, backup, rows, AI (tests: `cd server && npm test`)
scripts/            build, Android launch screen, and native patch (android-native.py)
native/android-app  Java: MainActivity, FlowfitNative plugin, notification, widget, alarm and button receivers
native/android-res  widget layout and icons copied into the Android project
docs/               design notes and the cover picture
capacitor.config.json   app id, name and plugin settings
.github/workflows/  APK build on every push to main
```

- `npm run build` builds those three files (`node scripts/build.mjs --min` also minifies; CI uses that)
- `npm run dev` builds and serves the app at http://localhost:8765


## Get the APK

Every push to this repo builds a debug APK with GitHub Actions. Open the **Actions** tab, pick the latest green run and download **flowfit-apk** from Artifacts. Install it on your phone (you'll need to allow installs from unknown sources once).

## Build it yourself

You need Node.js 20+ and Android Studio (it includes the Android SDK and JDK 21).

```
npm install
npx cap add android
npx capacitor-assets generate --android
npx cap sync android
npx cap open android
```

Then use Build ▸ Build APK(s) in Android Studio, or press Run with your phone plugged in. After changing anything in `www/`, run `npx cap sync android` again.

You can also open `www/index.html` in a browser to try the app, though Android-only features like notifications and haptics won't work there.

## Notes

- The build is a debug APK, fine for personal use. A Play Store release needs a signed build.
- On phones with aggressive battery saving, the rest notification can arrive a few seconds late.

## License

© 2026 Yashas Tej CM. All rights reserved. See [LICENSE](LICENSE). Parts made by others: `www/data/licences.txt`.
