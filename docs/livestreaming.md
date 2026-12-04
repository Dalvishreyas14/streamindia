# Livestream Architecture

## Overview

Livestreaming uses a pluggable provider system controlled by `LIVESTREAM_PROVIDER`:

| Provider | Mode         | Description                                    |
|----------|--------------|------------------------------------------------|
| `mock`   | Development  | Simulated WebRTC. No real video. All endpoints functional. |
| `livekit`| Production   | Real WebRTC via LiveKit SFU server             |

## Stream Lifecycle

```
SCHEDULED → LIVE → ENDED
```

1. **Create** (`POST /streams`) — Creator creates a scheduled stream. Gets a unique `streamKey`.
2. **Start** (`POST /streams/:id/start`) — Status changes to LIVE, `startedAt` set.
3. **Stream** — Creator pushes video via OBS/encoder using streamKey. Viewers connect.
4. **End** (`POST /streams/:id/end`) — Status changes to ENDED, `endedAt` set, viewer count reset.

## Stream Model Fields

| Field        | Description                                |
|--------------|--------------------------------------------|
| `streamKey`  | Unique key for encoder authentication     |
| `hlsUrl`     | HLS playback URL (populated by provider)  |
| `status`     | SCHEDULED, LIVE, ENDED                     |
| `viewerCount`| Current viewer count                       |
| `likeCount`  | Total likes                                |
| `peakViewers`| Highest concurrent viewers                 |
| `pinnedProduct` | Product promoted during stream         |

## LiveKit Integration (Production)

When `LIVESTREAM_PROVIDER=livekit`:

- `LIVEKIT_URL` — WebSocket URL of your LiveKit server
- `LIVEKIT_API_KEY` — Server API key
- `LIVEKIT_API_SECRET` — Server API secret

Flow:
1. Creator starts stream → server generates LiveKit room + token
2. Creator connects with token via WebRTC
3. Viewers receive viewer tokens to join the room
4. LiveKit handles SFU, simulcast, recording

## Mock Mode (Development)

When `LIVESTREAM_PROVIDER=mock`:

- All API endpoints work normally
- No actual video is transmitted
- Useful for testing chat, gifts, UI flows
- Simulates stream start/stop without real WebRTC

## Socket.IO Chat

Realtime chat is Socket.IO-based (not LiveKit's built-in chat):

### Client Events → Server

| Event          | Payload                        | Description              |
|----------------|--------------------------------|--------------------------|
| `join_stream`  | `streamId`                     | Join stream's chat room  |
| `leave_stream` | `streamId`                     | Leave stream's chat room |
| `chat_message` | `{ streamId, message }`        | Send chat message        |
| `send_gift`    | `{ streamId, gift }`           | Send gift with animation |
| `send_like`    | `{ streamId }`                 | Send like                |
| `viewer_update`| `{ streamId, count }`          | Update viewer count      |

### Server Events → Client

| Event           | Description                   |
|-----------------|-------------------------------|
| `new_message`   | Broadcast chat message        |
| `gift_animation`| Broadcast gift to all viewers |
| `new_like`      | Broadcast like                |
| `viewer_count`  | Updated viewer count          |

### Chat Messages

- Stored in `ChatMessage` table with `streamId`, `userId`, `content`, `type`
- Supports `isPinned` and `isDeleted` flags
- Indexed on `(streamId, createdAt)` for fast loading
- Messages fetched via stream detail endpoint

## Viewer Tracking

`LiveViewer` records track per-viewer sessions:
- `joinedAt` / `leftAt` for session duration
- `watchTime` in seconds
- `sessionId` for anonymous viewers
- `userId` for logged-in viewers

## Gift System

Gifts flow through the wallet system:
1. Viewer sends gift → deducts from viewer's wallet
2. Platform takes commission (default 20%)
3. Creator receives net amount
4. Gift animation broadcast via Socket.IO
5. GiftTransaction recorded with idempotencyKey

## Analytics

- `StreamAnalytics` — Per-stream metrics (peak viewers, watch time, gifts, tips, new followers)
- `CreatorAnalytics` — Daily aggregated metrics per creator
