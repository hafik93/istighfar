# Istighfar Jar

A free Istighfar companion: voice or tap counting, daily target, history. No login, ads, server or paid API.
The red liquid is a symbol to encourage you. It does not measure sins or guarantee forgiveness.

## Run it on a computer
1. Unzip the folder and open a terminal inside it.
2. Run `python3 -m http.server 8000` (Windows: `py -m http.server 8000`).
3. Open http://localhost:8000 in Chrome, Edge or Safari.
Opening index.html by double-click will not install or work offline. On a phone, use the published HTTPS link.

## Publish free on GitHub Pages
1. Create a free account at github.com.
2. New repository, name it `istighfar`, choose **Public**, create it.
3. "uploading an existing file" (or Add file > Upload files). Upload **all the files** (not the zip), then Commit.
4. Settings > Pages > Source: "Deploy from a branch" > branch `main`, folder `/ (root)` > Save.
5. After a few minutes the link appears: `https://YOUR-USERNAME.github.io/istighfar/`

The site is public. It contains no personal data.

To update later: upload the changed files and change `VERSION` in sw.js (e.g. `istighfar-2`).
Users then close and reopen the app, possibly twice.

## Share it
Send the link, or use Settings > Share app. Each phone keeps its own count and history.

Message you can copy:
> Assalamu alaikum. A simple daily Istighfar app, free, no ads, no login: [LINK]
> iPhone: open in Safari > Share > Add to Home Screen.
> Android: open in Chrome > menu > Install app.
> Please don't use your phone while driving.

## Browser limits
| Where | Tap | Voice |
|---|---|---|
| Android Chrome | Yes | Usually; often needs internet |
| iPhone Safari | Yes | Usually; needs Siri or Dictation turned on |
| iPhone Home Screen app | Yes | Depends on iOS version; if it fails, use Safari |
| Firefox, many in-app browsers (e.g. inside chat apps) | Yes | Usually no |

- Voice works only while the app is open on screen. There is no background listening.
- Audio may be processed by Apple, Google or the browser maker. The app stores none of it.
- Recognition can miss fast repetitions. Pause briefly between each, and watch the "Heard" line.
- It cannot tell who is speaking, so a recording or another person saying the phrase may count.
- On iPhone, the Home Screen app and Safari keep separate counts. Pick one and stay with it.
- Clearing browser data erases history. Safari may also erase data of sites not visited for a while.
- Offline: after one successful visit, the screen, tap counting and history work without internet.

## Test on your phones before sharing
1. Say the phrase 10 times with short pauses. The count should be 10.
2. Talk normally for a minute. The count should not move.
3. Turn on airplane mode and reopen the app. Tap counting should work.

The bundled Amiri font is under the SIL Open Font License (FONT-LICENSE.txt).
