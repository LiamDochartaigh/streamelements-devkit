# StreamElements Devkit

Build StreamElements widgets on your own computer, in your own editor, with instant updates and TypeScript.

![The editor, with a widget's fields on the left, a chat widget in the middle and test tools on the right](docs/images/editor.png)

- **Preview** your widget at its real size, and change its fields as a streamer would.
- **Test** it with chat messages, follows, subs, gifts, cheers, tips, raids and channel points.
- **Check goals and labels** by editing the session data, or let test events change it.
- **Use it in OBS** while you work on it, with Copy OBS URL.

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open the address it prints and pick a widget. `Free-Chat-Widget` is there as an example.

## Making a widget

Add a folder to `src/widgets` with these files, which match the tabs in StreamElements' code editor. Then restart the dev server.

| File | What it is |
|---|---|
| `custom.html` | HTML |
| `custom.css` | CSS |
| `custom.ts` or `custom.js` | JavaScript |
| `custom.json` | Fields |

When it's ready, paste each file into its tab in StreamElements. With TypeScript, paste the `custom.js` that the kit writes next to your `custom.ts`.

## TypeScript

Use `custom.ts` for type safety. The kit compiles it each time you save, and makes types for your fields from `custom.json`. StreamElements' events and `SE_API` have types too.

```typescript
let fields: CustomFields;

window.addEventListener('onWidgetLoad', (obj) => {
  fields = obj.detail.fieldData;
});

window.addEventListener('onEventReceived', (obj) => {
  if (obj.detail.listener === 'follower-latest') {
    console.log(`${obj.detail.event.name} followed`);
  }
});

window.addEventListener('onSessionUpdate', (obj) => {
  console.log(obj.detail.session['follower-goal'].amount);
});
```

- **Read fields from `onWidgetLoad`**, as above. Writing `{{ fieldName }}` in the code works in StreamElements, but isn't valid TypeScript.
- **A widget is one file**, so it can't import others. Exports are allowed, for tests, and left out of the result.

## Testing in the kit

- Test events change the session data too, so goals and "latest" labels move as they would on stream.
- A widget open in several places, such as the editor and OBS, shares its `SE_API.store` and button presses.
- **Copy OBS URL** gives an address for a browser source. It only works while the dev server runs.

## Working on the kit

```bash
pnpm lint
pnpm test
pnpm build        # also checks the types
pnpm test:browser # needs Chrome
```
