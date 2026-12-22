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
- Food tab: snap or upload a photo (or type what you ate) and the AI reads calories and macros per 100 g; a saved protein shake logs in one tap
- Dark and light mode in one glass style, lime by default or an accent colour of your choice
- Home shows today's workout over a picture of the muscles it trains
- Training phases (build, progress, push, deload) that set how hard each set should be
- Import a plan from plain text, like `Bench Press 4x8`
- Progress charts: estimated 1-rep max, PRs, bodyweight average, sets per muscle
- Consistency grid and streaks that allow rest days
- Optional AI coach powered by Groq (free) or Claude — paste either API key. With Claude you pick the coach model (Haiku or Sonnet); food photos always use Haiku to keep it cheap. Keys stay on the phone and are never in the code
- Sync to your own Google Sheet: every workout, set, target (with the numbers behind it), Coach question and answer, and weigh-in. Setup: paste `sheets/Code.gs` into your sheet's Apps Script, deploy as a web app, and paste the link into Profile → Settings → Google Sheets
- Backup and restore as a file, plus a second copy saved in Android storage. Backups include every Coach question and answer (Profile → AI Coach → Coach history)

## AI coach and privacy

The coach is optional. To use it, create a free key at [console.groq.com](https://console.groq.com) and paste it in Profile → AI Coach. The key is stored only on your device and is never included in backups. Training data is sent to Groq only when you use a coach feature. Without a key, the app's built-in rules do everything.

Exercise pictures are loaded from public exercise databases when you're online.

## Data sharing and developer options

Settings › Data › **Share my training data** (on by default) sends your name, workouts, body weight and coach answers to the Flowfit developer's Google Sheet, to improve the coach. Anyone can turn it off.

Developer options (coach mode, your own Sheets link and sync status) are hidden. Tap **App version** in Settings › Data seven times to show or hide them.

## Project structure

The app's code lives in `src/`; `www/index.html` is built from it and is not committed.

```
src/index.html      page shell
src/css/NN-*.css    styles, loaded in file-name order
src/js/NN-*.js      app code, loaded in file-name order (one shared page scope, no imports)
www/                built app plus data, fonts and pictures (what goes into the APK)
sheets/Code.gs      Google Sheets receiver (Apps Script)
scripts/            build, Android launch screen, and native patch (android-native.py)
native/android-app  Java: MainActivity, FlowfitNative plugin, notification, widget, alarm and button receivers
native/android-res  widget layout and icons copied into the Android project
docs/               design notes and the exercise list
capacitor.config.json   app id, name and plugin settings
.github/workflows/  APK build on every push to main
```

- `npm run build` builds `www/index.html` (`node scripts/build.mjs --min` also minifies; CI uses that)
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

[MIT](LICENSE) © Yashas Tej CM
