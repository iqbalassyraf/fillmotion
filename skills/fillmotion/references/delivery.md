# Cloud Delivery & Compaction-Resilient State Ledger

When Fillmotion runs inside a remote cloud VM or sandboxed container, local workspace paths (`file:///.../out/<film>/<film>-1080p60.mp4`) are not directly on the user's laptop. Provide frictionless cloud delivery whenever configured, while keeping version history intact.

## 1. Local Archive (`out/<film>/vN/`)

Always snapshot every verified render before generating a new revision:

```bash
mkdir -p out/<film>/v1 && cp out/<film>/<film>-1080p60.mp4 out/<film>/<film>-1080p60.webm out/<film>/poster.jpg out/<film>/loop-seam.png out/<film>/v1/
```

## 2. Google Drive Delivery (`gdrive`)

Check `## Delivery Destination` in `videos/BRAND.md` or `$FILLMOTION_GDRIVE_FOLDER_ID`. If a target Google Drive folder ID is configured (never widen permissions on your own!):

1. Verify auth first: `gdrive auth status`.
2. Upload deliverables cleanly with exact MIME types:

```bash
gdrive mutate upload out/<film>/<film>-1080p60.mp4 --parent <FOLDER_ID> --mime-type video/mp4 --json
gdrive mutate upload out/<film>/<film>-1080p60.webm --parent <FOLDER_ID> --mime-type video/webm --json
gdrive mutate upload out/<film>/poster.jpg --parent <FOLDER_ID> --mime-type image/jpeg --json
```

3. Fetch web view links via `gdrive readonly url <FILE_ID>`.
4. In Antigravity, bookmark each uploaded target using `.url.json` artifacts (`UserFacing: true` for the MP4, WebM, and Drive folder; `UserFacing: false` for the poster frame) so the user gets one-click open/download cards right in chat.
5. Append newly requested Drive folders under `## Delivery Destination` in `videos/BRAND.md` so future renders deliver to the same folder automatically.

## 3. GitHub Release Assets (`gh release`, optional)

Only when explicitly requested by the user (ask first!):

```bash
gh release create v0.1.0-video out/<film>/<film>-1080p60.mp4 out/<film>/<film>-1080p60.webm out/<film>/poster.jpg \
  --title "<Film> v1" --notes "Rendered with Fillmotion v2.0" --draft
```

## 4. State Ledger (`videos/.fillmotion-state.json`)

For complex 30–60 s builds spanning multiple sessions or context compactions, keep `videos/.fillmotion-state.json` updated with measured coordinates and active artifacts so no discovery work ever repeats:

```json
{
  "version": 2,
  "film": "discro-gridwork",
  "stage": "delivered",
  "format": "16:9",
  "durationSec": 52.0,
  "bpm": 120,
  "bgRgb": [23, 23, 21],
  "renderProfile": { "subframes": 1, "vp9Preset": "fast", "colorSpace": "bt709" },
  "targets": {
    "discroTfstateBtn": { "x": 1205, "y": 35, "box": [1077, 17, 256, 36] }
  },
  "delivery": {
    "provider": "gdrive",
    "folderId": "16h-htwOIHXiucFmhxGPVuDfjyFBkmswD",
    "files": {
      "mp4": "1bysMLSQROX0sD0D8z9G1iW6MRRXrR0Cn",
      "webm": "1t6T5Cm5Qiio4PrbBUsUr5qPmD4QsTlZJ",
      "poster": "1lQRYrpYfGRM-xD1qLxwyg-u5PQxbZEV7"
    }
  }
}
```
