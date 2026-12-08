# Shipped baselines

Screenshots of the product as it ships, kept per surface, so a run can compare what it builds with what users have today. The frame stage reads this folder first and adds to it.

## Layout

```
design/baselines/<surface>/index.md          one row per image
design/baselines/<surface>/<screen>--<state>.png
design/baselines/known-compass-gaps.md       differences that come from Compass, not from the prototype
```

`<surface>` is a short kebab-case name for a product area, for example `system-console-abac` or `channel-settings`. One surface holds every screen a run on that area may touch.

`index.md` has one table:

| Image | Screen | State | Role and object | Source | Date | Server version |
| ----- | ------ | ----- | --------------- | ------ | ---- | -------------- |

- **State** is what the screen shows: default, empty, an open dialog, a save error.
- **Role and object** says who is looking at what, for example "channel admin on a private channel with a membership policy". A feature that behaves differently per kind of object needs an image per kind.
- **Source** is `kickoff` (attached by the person who started the run), `local server` (captured by a run from the Design Pass environment's own Mattermost server) or `test server` (captured from another logged-in server).
- **Server version** is the version and license of the server the image came from. `design:shipped` fills it in.
- **Date** is the day the image was taken. An image of a screen that has shipped a change since then is stale: replace it.

## Where images come from

The frame looks in this order and stops at the first that has the screen:

1. This folder.
2. Screenshots attached at kickoff. The frame copies each one here and adds its row.
3. The environment's own Mattermost server. The Design Pass environment starts one at `http://localhost:8065` with a system admin and a member (`.cursor/design-pass/cursor.md` has the logins). `npm run design:shipped -- <surface> <screen>--<state> --path <url path> --shows "<what the image shows>"` logs in, captures the screen, saves it here and adds its row. The server is the latest development build on an empty database, so the frame creates the channel, policy or post a state needs first. A run never asks for a server or a login and never waits for one: when the server does not answer, the frame says so under Missing inputs and goes on.

When none of the three has a screen, the frame may use an existing playground prototype of it or the Compass layout specimen, for structure only. That is not a baseline. The run records `baseline_images: missing`, the Shipped parity rubric line is not scored, and the pull request opens with "Not compared with shipped screens".

## Rules

- Only screens as shipped. A capture of a prototype does not belong here.
- No customer data. Use the environment's own server, or a test server with sample data.
- Images are added by pull request with the run that needed them. Nothing here is generated.
