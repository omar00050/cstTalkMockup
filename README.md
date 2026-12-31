# ClearTalk app mockup

**This is a mockup of the whole ClearTalk project by the company devxor.**
**ده Mockup كامل للمشروع من شركة devxor.**

It is a working build of the app's real frontend: the same code, screens, styles, icons, images and animations, in three
looks: **Desktop** (the Windows app), **iOS** and **Android**. The people, chats, calls and numbers in it are invented.
It talks to no server, asks for no microphone or camera, and stores nothing: reloading the page puts everything back.

## Open it

On GitHub Pages it opens at the address of the site. From a download, open **`index.html`** in Chrome or Edge (a double
click is enough). To use a local address instead:

```bash
node serve.mjs        # http://localhost:4321, nothing to install
```

## The bar on top

| Control | What it does |
| --- | --- |
| **Desktop / iOS / Android** | Switches the platform and keeps the screen you chose |
| **Screens** | Goes straight to any screen, in or outside the chat, and in the admin panel |
| **Actions** | A new message, an incoming voice / video / group call, the other side shares a screen, turns the camera off or hangs up, the Android back and home buttons |
| **Look** | Theme (dark, light, green, orange), background colour (with a green screen), device frame, automatic answers, on-screen keyboard |
| **Reset** | Starts over with the example data |
| **Hide bar** | Takes the bar away for pictures and videos. **Alt+H**, or a double click beside the device, brings it back |

**Alt+1**, **Alt+2**, **Alt+3** switch the platform, also while the bar is hidden.

## Links for tools and scripts

Everything on the bar can be set in the address:

```
index.html?view=ios&screen=call-video&theme=light&bar=0
```

| Parameter | Values |
| --- | --- |
| `view` | `desktop`, `ios`, `android` |
| `screen` | see below |
| `theme` | `dark`, `light`, `dark:custom-green`, `light:custom-green`, `dark:custom-orange`, `light:custom-orange` |
| `bar=0`, `frame=0` | without the bar, without the device frame |
| `background` | a colour, for example `%2300b140` |
| `replies=0`, `keyboard=0` | nobody answers by themselves, no on-screen keyboard |

Screens: `chats` `chat` `group` `arabic` `family` `chat-info` `video` `remind` `request`
`request-sent` · `calls` `incoming-voice` `incoming-video` `call-preview`
`call-voice` `call-video` `call-group` `call-share` · `contacts` `you` `profile` `saved` `mentions` `reminders` `blocked` · `settings`
`settings-account` `settings-privacy` `settings-notifications` `settings-appearance` `settings-voicevideo`
`settings-storage` `settings-keybinds` `settings-advanced` `settings-help` `settings-about` · `admin-dashboard`
`admin-users` `admin-roles` `admin-settings` · `login` `signup` `forgot` `join` `platform` `terms` `privacy` `not-found` · `widgets`
`widget-recent` `widget-favorites` `widget-call`

Some screens exist on one side only, as in the app: `settings-storage` on phones; `settings-account`,
`settings-keybinds`, `settings-help`, `call-preview` and `platform` on the desktop; `widgets` and `widget-…` on Android.

The bare app without the frame around it is at `preview/<desktop|ios|android>/index.html?screen=…&theme=…`.

## What works

The app is version **2.2.9**: **Remind me** in a message's menu (when, up to five times, how far apart), the **Reminders** list in
the menu, and a reminder that goes off (**Actions → A reminder goes off**, or by itself when its time comes), the new volume bars (**Settings → Notifications** and **Voice & Video**, and in the video
player on the desktop), **Message** on a shared contact, draft chats, requests that wait for approval, "cleared this chat
for everyone", renaming a group with the pencil, and the day in **Seen by**.

Sending text, emoji, GIFs, stickers, photos, files, voice messages and contacts; replies, reactions, editing, deleting,
pinning, forwarding, saving, searching; people who type and answer, with read receipts; groups and their settings;
voice, video and group calls with camera, mute, screen sharing (with **Share audio** and the **quality menu** on the
desktop), full screen for a shared screen; profile, settings and themes; sign in with any name and password.

On Android, the phone's home screen with the three widgets (**Screens → Home screen → Widgets**, or the line at the
bottom of the phone): **Recent chats**, **Favorites** and **Quick call**. A press opens the chat or starts the call, a
new message raises the counts, and a long press (or a right click) opens a widget's settings.

## What is different from the real app

- iOS and Android are drawn in the browser by the app's own phone screens. The keyboard, status bar, Dynamic Island,
  notification banners and phone frames are drawn copies of the system's. Vibration and system windows (the photo
  picker, permission questions, the lock screen call) are not there.
- On iOS the glass effect is an imitation of the system's Liquid Glass.
- The cameras and shared screens in calls are drawn animations. Your own camera and microphone are never used.
- Links to other sites do not open, video links play a bundled clip, and downloads and updates are only shown.
- The **IT** part of the admin panel is left out on purpose.

## Folders

```
index.html, shell/   the bar and the device frames
preview/             the ready app, one build for each platform
screenshots/         ready pictures of the main screens on the three platforms
serve.mjs            a small local server
```
