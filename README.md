# Muzekit Angular Image Editor

Add a white-label image and video editor to your Angular app. Your users design from your templates inside your product, then download PNG, PDF or MP4. One standalone component, signals and the new control flow, no NgModule.

**[Try the live demo](https://muzekit.com/demo?utm_source=github&utm_medium=starter&utm_campaign=muzekit-angular-image-editor)**

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-angular-image-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-angular-image-editor&amp;repository-name=muzekit-angular-image-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-angular-image-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

![The Muzekit editor in an Angular app, beside the app's own list of designs](.github/images/editor.webp)

This starter is an Angular 22 app with the [Muzekit](https://muzekit.com) editor in a standalone component, and a small Express server that opens a session for the signed-in user. Angular CLI, signals, `@for`, no zone.js and no NgModule. Copy it, or copy the component and the session route into your own app. Read the [docs](https://muzekit.com/docs/examples/angular) or browse [all starters](https://github.com/Muzekit-HQ/muzekit-starters).

## What your users get

- **Design:** text with every Google font, images, shapes, pages and layers, with undo, snapping and shortcuts.
- **Video:** a timeline, animations, voiceover and auto captions, saved as MP4.
- **Templates:** start from yours; mark fields to fill and lock the layers that must not move.
- **Brand kits:** your logos, colors and fonts in every design.
- **Downloads:** PNG, JPG, WEBP, AVIF, PDF, MP4, WEBM, GIF and MOV.
- **Your brand:** your colors, fonts, labels and language, on your own domain if you like.

## Quick start

You need Node.js 22.22 or newer and a Muzekit editor ([sign up](https://muzekit.com/signup)).

**1. Copy the starter**

```bash
npx degit Muzekit-HQ/muzekit-angular-image-editor my-editor
cd my-editor
npm install
```

**2. Add your Test key**

Copy your Test key (`mk_test_…`) from **API keys** in the dashboard, then:

```bash
cp .env.example .env
# then paste the key after MUZEKIT_SECRET_KEY= in .env
```

![API keys in the Muzekit dashboard](.github/images/api-keys.webp)

**3. Run it**

```bash
npm run dev
```

Open http://localhost:4200. The editor loads for a demo user, and the session shows on your dashboard's Home. Test keys are free on `localhost` and `127.0.0.1`.

## Let your coding agent do it

Paste this into Claude Code, Cursor or Codex to start from this repo:

```text
Clone https://github.com/Muzekit-HQ/muzekit-angular-image-editor into ./my-editor, run npm install and read AGENTS.md.
Then ask me to paste my Muzekit Test key into .env myself (never ask me for it in chat).
Run npm run dev and open http://localhost:4200.
```

Or to add the editor to the Angular app you already have:

```text
Add the Muzekit editor to this Angular app the way https://github.com/Muzekit-HQ/muzekit-angular-image-editor does it:
a POST /api/muzekit-session route on our backend that opens a session for the signed-in user
with MUZEKIT_SECRET_KEY, and a standalone component that mounts the editor with the Muzekit SDK.
Use our existing sign-in for the user. Never put the key in src/, environment.ts or anything ng build ships.
```

With the [Muzekit MCP server](https://muzekit.com/docs/mcp) connected, your agent reads your repo and writes the same files for your stack.

## How it works

![How it works: 1. the page posts to /api/muzekit-session on your server; 2. your server calls POST /v1/sessions with your secret key and your user's id; 3. Muzekit returns a short-lived client_secret; 4. your server passes it to the page; 5. Muzekit.mount() opens the editor for your user.](.github/images/how-it-works.webp)

The component waits for the view so the host div exists, mounts the editor into it with `@ViewChild`, and destroys it in `ngOnDestroy`. `HttpClient` isn't needed: the SDK calls your route itself. With Angular SSR, `ngAfterViewInit` also runs on the server, so mount from `afterNextRender` or check `isPlatformBrowser` first.

| File | What it does |
|---|---|
| [`server/muzekit-session.js`](server/muzekit-session.js) | The route that opens a session for the signed-in user with your secret key (from the setup guide). |
| [`server/app.js`](server/app.js) | The Express app: a stand-in signed-in user, the session route and error answers. |
| [`src/app/muzekit-editor.component.ts`](src/app/muzekit-editor.component.ts) | The standalone component that loads the SDK and mounts the editor (from the setup guide). |
| [`src/app/app.ts`](src/app/app.ts) | Your app around the editor: a header, your designs in a panel, and the editor filling the rest. |
| [`proxy.conf.json`](proxy.conf.json) | Sends `/api` to the Express server during `ng serve`, so the browser calls one origin. |
| [`api/muzekit-session.js`](api/muzekit-session.js) | The same Express app as a Vercel Function, for the Vercel deploy. |

The standalone component, `src/app/muzekit-editor.component.ts`:

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";

declare global { interface Window { Muzekit: any } }

@Component({ selector: "app-muzekit-editor", standalone: true, template: '<div #host style="height: 100%"></div>' })
export class MuzekitEditorComponent implements AfterViewInit, OnDestroy {
  @ViewChild("host") host!: ElementRef<HTMLDivElement>;
  private editor: any;

  async ngAfterViewInit() {
    if (!window.Muzekit) {
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://editor.muzekit.com/sdk/v1.js";
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    this.editor = window.Muzekit.mount(this.host.nativeElement, {
      fetchClientSecret: () =>
        fetch("/api/muzekit-session", { method: "POST" })
          .then((r) => r.json())
          .then((s) => s.client_secret),
      on: {
        ready: () => console.log("Muzekit editor ready"),
        save: (e: any) => console.log("Saved", e.template, e.revision),
        error: (e: any) => console.error("Muzekit", e.code, e.message),
      },
    });
  }

  ngOnDestroy() {
    this.editor?.destroy();
  }
}
```

## The dev server and the API

`npm run dev` starts two processes: `ng serve` on port 4200 and the Express server on 3001. `angular.json` points `ng serve` at [`proxy.conf.json`](proxy.conf.json), which forwards `/api` to Express, so the editor's session request stays on one origin and carries your user's cookie. In production, `npm start` serves the built app from `dist/` and the route from the same Express server.

Your backend doesn't have to be Express. It makes one `POST /v1/sessions` call with your secret key, so a .NET, Java, Go or Python API works the same: keep the route at `/api/muzekit-session` and the proxy as it is.

## Use your own sign-in

The starter signs everyone in as one demo user, in `server/app.js`:

```js
app.use((req, res, next) => {
  req.user = { id: "demo-user", name: "Demo User", email: "demo@example.com" };
  next();
});
```

Replace it with your own: `req.user` from Passport or express-session, or the user from your JWT. Send your own stable id for each person: their designs and uploads follow that id across sessions. The component sends no token itself: the SDK's request carries your cookies, or add your auth header in `fetchClientSecret`.

## Make it yours

Set the editor's colors, fonts, corners, labels and language under **Customize** in the dashboard, and turn off the parts your users don't need. This starter's page follows the device's light or dark mode; set **Customize, Look, Theme** to System and the editor follows it too. Per session you can also open one template, start in fill mode (`mode: "fill"`, only the fields you marked) or view mode. See [editor modes](https://muzekit.com/docs/editor-modes).

![Customize the editor's look in the Muzekit dashboard](.github/images/customize-look.webp)

## Get the files

The SDK's `save` event gives you the design's `template` id. Store it against your user, then render it from your server in any format:

```js
const res = await fetch("https://api.muzekit.com/v1/renders", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MUZEKIT_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ template: "tpl_…", format: "png" }),
});
const render = await res.json();
```

Or turn on **Render on save** under **Webhooks** and get the files each time a user saves. See [renders](https://muzekit.com/docs/api-reference/renders-create) and [webhooks](https://muzekit.com/docs/webhooks).

## Deploy

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-angular-image-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-angular-image-editor&amp;repository-name=muzekit-angular-image-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-angular-image-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

A deployed app needs a **Live key** (`mk_live_…`) and its address (like `https://app.example.com`) under **Live domains** on the dashboard's **Custom Domains** page. Test keys open the editor on localhost and on the staging addresses you list under **Test domains**. Set `MUZEKIT_SECRET_KEY` in your host's environment variables, never in the code.

Build with `ng build` and serve the output from any host. The backend keeps `MUZEKIT_SECRET_KEY` in its own environment.

## Common problems

**Muzekit is not on Window in TypeScript.** The `declare global` block in the component adds it; keep it there or move it to `src/typings.d.ts`.

**An NgModule app.** Add the component to the `imports` of the module that uses it; it works the same as standalone.

## More starters

- [React Image Editor](https://github.com/Muzekit-HQ/muzekit-react-image-editor)
- [JavaScript Image Editor](https://github.com/Muzekit-HQ/muzekit-javascript-image-editor)
- [Next.js Image Editor](https://github.com/Muzekit-HQ/muzekit-nextjs-image-editor)
- [React Video Editor](https://github.com/Muzekit-HQ/muzekit-react-video-editor)
- [Every Muzekit starter](https://github.com/Muzekit-HQ/muzekit-starters): Vue, Laravel, Rails, Django, Go and more.
- [Framework guides](https://muzekit.com/docs/examples) in the Muzekit docs.

## License

MIT. The starter code is yours to copy and change. The editor itself runs on [Muzekit](https://muzekit.com) and needs a Muzekit account.
