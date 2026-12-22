# Awas Ada Mama!

A one-button arcade game, in Indonesian. You are supposed to do your homework, but Kapten Kucing is on. Watch it in
secret, listen for Mama, and switch back to the lesson before she opens the door.

One repo ships three things:

| Address                       | What                                          |
| ----------------------------- | --------------------------------------------- |
| `/` and `/en`                 | Landing page in Indonesian and in English     |
| `/play`                       | The game in the browser                       |
| `/download/awas-ada-mama.apk` | Android app that opens straight into the game |

There is no backend. The game runs fully offline and has four themes: Chibi (default), Pasar Malam,
Mungil and Oren.

## Start

Needs Node 24 or newer.

```powershell
.\start-dev.ps1
```

Then open http://localhost:5173 for the landing page and http://localhost:5173/play for the game. A phone on the same
Wi-Fi can use the "Network" address it prints.

## Commands

Run these in `web/`.

| Command                           | What it does                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server                                                                   |
| `npm run lint` / `npm run format` | Check / fix code style. Lint also guards which folder may import which       |
| `npm run typecheck`               | TypeScript                                                                   |
| `npm test`                        | Game rules, recorded games and the theme contract                            |
| `npm run build`                   | Website into `web/dist`                                                      |
| `npm run build:android`           | App bundle into `web/dist-android`                                           |
| `npm run art`                     | Repaints icons, share image and screenshots from the game's art, with Chrome |

## Name, id and region

They live in `web/brand.json`, and the landing page, game, Android app and deploy script all read them from there. After
changing the name, run `npm run art`, because the name is painted into the share image. The app id cannot change any
more once the app is in the Play Store. The version is in `web/package.json`: raise it for every release.

## Android app

```powershell
.\build-apk.ps1
```

Needs Android Studio with SDK 35. The APK lands in `web/android/app/build/outputs/`.

Without a keystore this is a debug build. It installs and runs, but the Play Store rejects it, and a later signed
release cannot update it: players would have to uninstall first. To sign releases, copy
`web/android/keystore.properties.example` to `keystore.properties` and follow the steps in it. Neither the keystore nor
the properties file is ever committed. Keep a backup of both.

## Release

```powershell
.\deploy-cloudrun.ps1 -ProjectId awas-ada-mama -Domain awasadamama.syordsitanala.com
```

It runs the checks, builds website and app, puts the APK on the website, deploys to Cloud Run, and checks that `/`,
`/en`, `/play` and the APK answer. You need `gcloud auth login`. `-BuildOnly` stops before anything reaches Google
Cloud. To look at that build, run `npm run preview` in `web/` and open http://localhost:4173.

`-Domain` only sets the address that the pages give to search engines and share previews. Without it they use the run.app
address. Connecting a domain is a one-time step of its own:

```powershell
gcloud beta run domain-mappings create --service awas-ada-mama --domain awasadamama.syordsitanala.com `
    --region asia-southeast1 --project awas-ada-mama
```

Then point the name at Google where the domain's DNS lives, here Netlify: `awasadamama CNAME ghs.googlehosted.com`. The
certificate follows by itself, within 24 hours at most. The service runs in Singapore because Cloud Run
[cannot do this in Jakarta](https://docs.cloud.google.com/run/docs/mapping-custom-domains).

The game lives in the Google Cloud project `awas-ada-mama`. Another project needs this once:

```powershell
gcloud projects create my-project
gcloud billing projects link my-project --billing-account ACCOUNT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project my-project
# Cloud Build works as this account, which may start out without any rights.
$Number = gcloud projects describe my-project --format "value(projectNumber)"
gcloud projects add-iam-policy-binding my-project --role roles/run.builder `
    --member "serviceAccount:$Number-compute@developer.gserviceaccount.com"
```

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code fits together
- [docs/ADD_A_THEME.md](docs/ADD_A_THEME.md): how to build another theme
