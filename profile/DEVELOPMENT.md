# Profile cards

Edit `profile/config.json` to change the bio, tools, projects and contacts.
The current pixel header spells OYBEK. Update the pixel glyph map in
`render.mjs` if you choose a different name. Replace `profile/avatar.jpg`
to change the portrait.

```sh
npm ci
npm run fetch   # optional; requires GITHUB_TOKEN
npm run render
npm run verify
```

Open `profile/preview.html` to preview both themes. Generated SVGs are
self-contained and use CSS animation, with a static reduced-motion mode.

`Profile cards` runs daily at 06:17 UTC, manually, or after configuration
changes. It uses GitHub's built-in token. No personal token is stored.

Repository and language statistics include public, owned, non-fork repos.
Commit, PR and issue statistics cover the contribution calendar's last
12 months. A current streak may continue through yesterday if today has
no contributions yet. If GitHub returns no public activity, activity
counts and streaks are marked unavailable, since a private profile can
also return an empty calendar. Data is never invented.

Without a token, fetch keeps the local cache; without a cache, render
explicitly shows `Data unavailable` in the affected cards. Fetch failures
stop the workflow so a failed refresh cannot overwrite the published data.

The original README is preserved in `profile/README.previous.md`.
JetBrains Mono is distributed under the license in `profile/licenses/`.
