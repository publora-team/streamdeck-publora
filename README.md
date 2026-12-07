# Publora for Stream Deck

A Stream Deck plugin that posts to your social accounts through [Publora](https://publora.com). Write the text once in the key settings, press the key, and Publora takes it from there: LinkedIn, X, Instagram, Threads, TikTok, YouTube, Facebook, Bluesky, Mastodon and Telegram.

Typical use: an "I'm live" key for streamers, or a key per announcement you post often.

## Setup

1. Create a free account at [publora.com](https://publora.com) and connect your social accounts.
2. Create an API key at [app.publora.com/dashboard/api](https://app.publora.com/dashboard/api).
3. Drag **Post to Publora** onto a key and fill in the settings.

## Key settings

- **Post text**: what gets posted when you press the key.
- **Networks**: leave empty to use every connected account, or list networks, for example `linkedin x bluesky`. Names: `linkedin`, `x` (or `twitter`), `instagram`, `threads`, `tiktok`, `youtube`, `facebook`, `bluesky`, `mastodon`, `telegram`.
- **On press**: **Save as draft in Publora** (default) creates a draft you can check and schedule in Publora. **Publish now** publishes to the selected accounts as soon as you press the key.
- **API key**: your Publora API key (starts with `sk_`). It is stored in Stream Deck's global plugin settings on your computer and shared by all Publora keys.

A green check on the key means Publora accepted the post. A yellow triangle means it didn't; the reason is in the plugin log. Instagram, TikTok and YouTube need a picture or video, so **Publish now** leaves them out. In draft mode they are included, and you add the media in Publora.

## Privacy

When you press the key, the post text and your API key are sent to the Publora API (`api.publora.com`). The plugin sends nothing else and collects no analytics. Publora's privacy policy: [publora.com/privacy](https://publora.com/privacy).

## Development

```sh
npm install
npm run build
npx streamdeck validate com.publora.streamdeck.sdPlugin
npx streamdeck pack com.publora.streamdeck.sdPlugin
```

License: MIT. Support: support@publora.com
