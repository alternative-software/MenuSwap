# MenuSnap · menuswap.site

Cloudflare Worker with static assets. Use the menusnap-cloudflare branch. The old GitHub Pages site on main cannot run OAuth.

## Deploy
1. In Cloudflare Workers & Pages, import alternative-software/MenuSwap as a Worker. Choose menusnap-cloudflare as production branch, root directory, npm run build and npx wrangler deploy. The configuration binds menuswap.site as a custom domain. Check that the hostname is free of conflicting DNS records. No paid add-ons needed within free limits.
2. In TikTok Sandbox enable Login Kit for Web, add your target user and register exactly https://menuswap.site/auth/callback as the redirect. Use https://menuswap.site/ for the site and /terms/ and /privacy/ for the documents. Verify the new URL prefix separately. If TikTok gives you a new verification file, put it at the root of this branch and add its exact name to the file list in build.mjs. The old GitHub verification file is deliberately excluded.
3. In Worker Settings → Variables and Secrets set TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET as secrets from Sandbox, then deploy. Never commit credentials. For the optional video picker enable Display API and video.list in Sandbox and set ENABLE_VIDEO_LIST=true in the Worker. Without this flag only user.info.basic is requested. No editing, deleting or publishing is implemented. Do not request video.manage for this version.
4. Test sign-in on the custom domain, including denial, then sign out and check profile removal. Review the legal text, service name and contact details before submission. Sign out clears tab data, not the TikTok grant. Revoke access in TikTok settings.
5. For Production configure the matching redirect and app credentials separately after approval. Do not mix Sandbox and Production keys.

## Proposed revised submission — only after a real Sandbox test with video.list enabled
Description (under 120 characters)

MenuSnap creates QR menus for cafés and lets owners link a public TikTok video to their menu.

Scopes

Login Kit uses user.info.basic to let a café owner import their display name as the menu heading. Display API uses video.list to show up to ten public posts from that account. The owner can choose one public video to link from the menu. Guests scan a QR code and can open the selected post on TikTok. No post is modified. This revision removes video.manage and replaces the previous mockup with a working menu editor on our own domain.

Record one continuous screen capture on menuswap.site with a test account. Show the domain, actual TikTok consent, imported display name, use-name action, public video selection, menu edits, QR creation, Open menu and Watch on TikTok. Return and sign out. Keep passwords, authorization codes and secrets out of view. Never submit a simulated recording.

## Checks
npm ci && npm test && npm run build

Tests use mocked upstream responses. Menu data travels in a public URL fragment and is not saved in a database. Edits require new QR codes.
