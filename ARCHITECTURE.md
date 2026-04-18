# DroidControl - Full-Stack Architecture Document

> Production-ready system connecting an Android app with a web dashboard in real-time.
> Modeled after WhatsApp Web / AirDroid patterns.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Current State Assessment](#2-current-state-assessment)
3. [Database Schema Design](#3-database-schema-design)
4. [API Routes Design](#4-api-routes-design)
5. [WebSocket Events Design](#5-websocket-events-design)
6. [Security Design](#6-security-design)
7. [Frontend Integration Plan](#7-frontend-integration-plan)
8. [Deployment & Infrastructure](#8-deployment--infrastructure)
9. [Migration Path](#9-migration-path)

---

## 1. System Overview

```
┌──────────────────┐       ┌──────────────────────────────────────────┐
│   Android App    │       │              Server Cluster              │
│                  │       │                                          │
│  ┌────────────┐  │       │  ┌─────────────┐   ┌──────────────────┐ │
│  │ Socket.io  │◄─┼──────┼─►│ Socket.io   │   │  Next.js App     │ │
│  │ Client     │  │  WS  │  │ Mini-Service│   │  (Port 3000)     │ │
│  └────────────┘  │       │  │ (Port 3003) │   │                  │ │
│                  │       │  └──────┬──────┘   │  ┌────────────┐  │ │
│  ┌────────────┐  │       │         │          │  │ REST API   │  │ │
│  │ REST/HTTP  │◄─┼──────┼─────────┼──────────┼─►│ Routes     │  │ │
│  │ Client     │  │ HTTP │         │          │  └────────────┘  │ │
│  └────────────┘  │       │         │          │                  │ │
│                  │       │         ▼          │  ┌────────────┐  │ │
│  ┌────────────┐  │       │  ┌─────────────┐   │  │ React UI   │  │ │
│  │ FCM Push   │◄─┼──────┼─►│ Prisma/DB   │◄──┼──┤ Panels     │  │ │
│  │ Receiver   │  │ FCM  │  │ (SQLite)    │   │  └────────────┘  │ │
│  └────────────┘  │       │  └─────────────┘   │                  │ │
│                  │       │                     │  ┌────────────┐  │ │
└──────────────────┘       │                     │  │ Socket.io  │  │ │
                           │                     │  │ Client     │  │ │
                           │                     │  └────────────┘  │ │
                           │                     └──────────────────┘ │
                           │                                          │
                           │  ┌─────────────┐                        │
                           │  │   Caddy     │                        │
                           │  │ (Port 81)   │                        │
                           │  │ Reverse Proxy│                       │
                           │  └─────────────┘                        │
                           └──────────────────────────────────────────┘

┌──────────────────┐
│   Web Browser    │
│                  │
│  ┌────────────┐  │      ┌─────────────┐
│  │ React SPA  │◄─┼─────►│   Caddy     │
│  │ + Socket   │  │ HTTP │  (Port 81)  │
│  └────────────┘  │  WS  └─────────────┘
└──────────────────┘
```

### Communication Patterns

| Pattern | Use Case | Protocol |
|---------|----------|----------|
| **REST** | CRUD operations, auth, pairing | HTTP (Next.js API routes) |
| **WebSocket** | Real-time commands, live updates, notifications | Socket.io (Port 3003) |
| **Polling Fallback** | Android polls for pending commands when WS unavailable | HTTP GET |
| **FCM Push** | Wake Android app when offline | Firebase Cloud Messaging |

---

## 2. Current State Assessment

### What Exists

| Component | Status | Notes |
|-----------|--------|-------|
| Prisma schema | **Needs rework** | Flat models, no `deviceId` foreign keys, no multi-device support |
| API routes | **Needs rework** | No auth, no device scoping, `connect` API is mock-only |
| WebSocket | **Example only** | Chat demo in `examples/websocket/`, not production service |
| Login modal | **UI complete** | QR + email/password flow, but entirely mock auth |
| Frontend panels | **UI complete** | 20+ panels with static data, need real API integration |
| Caddy config | **Working** | Reverse proxy with `XTransformPort` for WS routing |
| `mini-services/` | **Does not exist** | Must be created for Socket.io service |

### Critical Gaps

1. **No authentication** - No JWT, no API keys, no session management
2. **No device ownership** - All data is global, not scoped to a device
3. **No command system** - No way to send commands from web to Android
4. **No real WebSocket service** - Only a chat demo exists
5. **No pairing flow** - QR session is mock; no Android confirmation
6. **No rate limiting** - All endpoints are unprotected
7. **No data sync protocol** - Android has no way to push data to server

---

## 3. Database Schema Design

### Complete Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// ═══════════════════════════════════════════════
//  CORE: Device & Authentication
// ═══════════════════════════════════════════════

model Device {
  id              String    @id @default(cuid())
  name            String
  model           String
  androidVersion  String    @map("android_version")
  fcmToken        String?   @map("fcm_token")
  apiKey          String?   @unique @map("api_key")          // Generated on registration, used by Android
  status          String    @default("offline")               // online | offline | pairing
  lastSeen        DateTime  @default(now()) @map("last_seen")
  battery         Int       @default(0)
  storageUsed     Int       @default(0)  @map("storage_used")
  storageTotal    Int       @default(0)  @map("storage_total")
  ramUsed         Float     @default(0)  @map("ram_used")
  ramTotal        Float     @default(0)  @map("ram_total")
  wifiEnabled     Boolean   @default(false) @map("wifi_enabled")
  bluetoothOn     Boolean   @default(false) @map("bluetooth_on")
  networkType     String    @default("unknown") @map("network_type")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  pairingSessions  PairingSession[]
  commands         DeviceCommand[]
  messages         Message[]
  contacts         Contact[]
  files            File[]
  photos           Photo[]
  callLogs         CallLog[]
  apps             App[]
  musicTracks      MusicTrack[]
  ringtones        Ringtone[]
  notifications    Notification[]
  settings         Setting[]
  activities       Activity[]

  @@map("devices")
}

model PairingSession {
  id            String    @id @default(cuid())
  token         String    @unique                                // QR token scanned by Android
  deviceGroupId String?   @map("device_group_id")               // Links web session to device
  qrData        String?   @map("qr_data")                       // JSON payload encoded in QR
  status        String    @default("pending")                    // pending | scanned | confirmed | expired | rejected
  expiresAt     DateTime  @map("expires_at")
  createdAt     DateTime  @default(now()) @map("created_at")

  // Relations
  device        Device?   @relation(fields: [deviceId], references: [id])
  deviceId      String?   @map("device_id")                     // Set when Android confirms

  @@map("pairing_sessions")
}

model WebSession {
  id            String    @id @default(cuid())
  token         String    @unique                                // JWT refresh token
  deviceId      String    @map("device_id")
  userAgent     String?   @map("user_agent")
  ip            String?
  expiresAt     DateTime  @map("expires_at")
  createdAt     DateTime  @default(now()) @map("created_at")

  @@map("web_sessions")
}

// ═══════════════════════════════════════════════
//  COMMAND SYSTEM: Web → Android async commands
// ═══════════════════════════════════════════════

model DeviceCommand {
  id          String    @id @default(cuid())
  deviceId    String    @map("device_id")
  type        String                                          // screenshot | ring | lock | wipe | install | uninstall | clipboard_get | clipboard_set | open_url | send_sms | etc.
  payload     String                                          // JSON string with command-specific params
  status      String    @default("pending")                    // pending | sent | executing | completed | failed | timeout
  response    String?                                         // JSON string with command result
  createdAt   DateTime  @default(now()) @map("created_at")
  completedAt DateTime? @map("completed_at")

  // Relations
  device      Device    @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, status])
  @@map("device_commands")
}

// ═══════════════════════════════════════════════
//  MESSAGING
// ═══════════════════════════════════════════════

model Message {
  id        String   @id @default(cuid())
  deviceId  String   @map("device_id")
  contactId String   @map("contact_id")
  text      String
  type      String                                        // sent | received | draft
  read      Boolean  @default(false)
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  device    Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)
  contact   Contact  @relation(fields: [contactId], references: [id], onDelete: Cascade)

  @@index([deviceId, contactId])
  @@index([deviceId, createdAt])
  @@map("messages")
}

model Contact {
  id       String   @id @default(cuid())
  deviceId String   @map("device_id")
  name     String
  phone    String
  email    String?
  avatar   String?
  favorite Boolean  @default(false)

  // Relations
  device   Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)
  messages Message[]

  @@unique([deviceId, phone])
  @@index([deviceId, name])
  @@map("contacts")
}

// ═══════════════════════════════════════════════
//  FILES & MEDIA
// ═══════════════════════════════════════════════

model File {
  id        String   @id @default(cuid())
  deviceId  String   @map("device_id")
  name      String
  path      String
  size      Int      @default(0)
  type      String                                         // folder | file
  mimeType  String?  @map("mime_type")
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  device    Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, path])
  @@map("files")
}

model Photo {
  id        String   @id @default(cuid())
  deviceId  String   @map("device_id")
  name      String
  url       String
  size      Int      @default(0)
  album     String   @default("Camera")
  width     Int      @default(0)
  height    Int      @default(0)
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  device    Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, album])
  @@map("photos")
}

model CallLog {
  id           String   @id @default(cuid())
  deviceId     String   @map("device_id")
  contactName  String   @map("contact_name")
  phoneNumber  String   @map("phone_number")
  type         String                                        // incoming | outgoing | missed | rejected
  duration     Int      @default(0)                           // seconds
  createdAt    DateTime @default(now()) @map("created_at")

  // Relations
  device       Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, createdAt])
  @@map("call_logs")
}

// ═══════════════════════════════════════════════
//  APPS
// ═══════════════════════════════════════════════

model App {
  id          String   @id @default(cuid())
  deviceId    String   @map("device_id")
  name        String
  packageName String   @map("package_name")
  version     String   @default("1.0")
  size        Int      @default(0)
  installed   Boolean  @default(true)
  system      Boolean  @default(false)
  installedAt DateTime @default(now()) @map("installed_at")

  // Relations
  device      Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@unique([deviceId, packageName])
  @@index([deviceId, name])
  @@map("apps")
}

// ═══════════════════════════════════════════════
//  MEDIA: Music & Ringtones
// ═══════════════════════════════════════════════

model MusicTrack {
  id       String  @id @default(cuid())
  deviceId String  @map("device_id")
  title    String
  artist   String
  album    String
  duration Int     @default(0)
  url      String
  coverArt String? @map("cover_art")

  // Relations
  device   Device  @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, title])
  @@map("music_tracks")
}

model Ringtone {
  id        String  @id @default(cuid())
  deviceId  String  @map("device_id")
  name      String
  duration  Int     @default(0)
  category  String  @default("system")                       // system | custom | downloaded
  url       String

  // Relations
  device    Device  @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, category])
  @@map("ringtones")
}

// ═══════════════════════════════════════════════
//  NOTIFICATIONS
// ═══════════════════════════════════════════════

model Notification {
  id        String   @id @default(cuid())
  deviceId  String   @map("device_id")
  appName   String   @map("app_name")
  title     String
  text      String
  type      String                                        // info | success | warning | error
  read      Boolean  @default(false)
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  device    Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, read])
  @@index([deviceId, createdAt])
  @@map("notifications")
}

// ═══════════════════════════════════════════════
//  SETTINGS
// ═══════════════════════════════════════════════

model Setting {
  id       String @id @default(cuid())
  deviceId String @map("device_id")
  key      String
  value    String

  // Relations
  device   Device @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@unique([deviceId, key])
  @@map("settings")
}

// ═══════════════════════════════════════════════
//  ACTIVITY LOG
// ═══════════════════════════════════════════════

model Activity {
  id        String   @id @default(cuid())
  deviceId  String   @map("device_id")
  text      String
  icon      String                                         // install | upload | download | sync | info | error
  status    String                                         // pending | completed | failed
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  device    Device   @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@index([deviceId, createdAt])
  @@map("activities")
}
```

### Key Schema Changes from Current State

| Current | New | Reason |
|---------|-----|--------|
| No `deviceId` on any model | All data models have `deviceId` FK | Multi-device support, data isolation |
| `QrSession` | `PairingSession` | Full pairing lifecycle with status machine |
| `Contact` has no device link | `Contact` belongs to `Device` | Per-device contact lists |
| `Message` uses `contactId` without constraint | `Message` has `deviceId` + FK to `Contact` | Proper relation chain |
| `CallLog` uses `contactId` | `CallLog` uses `contactName` + `phoneNumber` | Calls may come from unknown numbers |
| `App.packageId` | `App.packageName` | Convention alignment with Android API |
| `Setting` has global unique `key` | `Setting` has unique `[deviceId, key]` | Per-device settings |
| `VideoItem` separate model | Removed (covered by `File` with mimeType) | Simplification |
| No `DeviceCommand` model | New model for async commands | Web→Android command system |
| No `WebSession` model | New model for JWT sessions | Secure web authentication |

### Entity Relationship Diagram

```
Device 1──N PairingSession
Device 1──N WebSession
Device 1──N DeviceCommand
Device 1──N Message     N──1 Contact
Device 1──N Contact
Device 1──N File
Device 1──N Photo
Device 1──N CallLog
Device 1──N App
Device 1──N MusicTrack
Device 1──N Ringtone
Device 1──N Notification
Device 1──N Setting
Device 1──N Activity
```

---

## 4. API Routes Design

### 4.1 Authentication & Pairing

#### `POST /api/pairing/create`
Create a new pairing session (web dashboard initiates).

```typescript
// Request
{ }

// Response 201
{
  sessionId: "clx...",
  token: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  qrData: "droidcontrol://pair?token=a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  expiresIn: 300  // seconds
}
```

Logic:
1. Generate UUID token
2. Create `PairingSession` with `status: "pending"`, `expiresAt: now + 5min`
3. Return session data for QR code rendering

---

#### `GET /api/pairing/{sessionId}`
Check pairing status (web dashboard polls).

```typescript
// Response 200
{
  status: "pending" | "scanned" | "confirmed" | "expired",
  deviceInfo?: { name: string, model: string, androidVersion: string }
}
```

Logic:
1. Find session by ID
2. If expired, return `{ status: "expired" }`
3. If confirmed, return device info from linked `Device`
4. Otherwise return current status

---

#### `POST /api/pairing/confirm`
Android app confirms pairing after scanning QR.

```typescript
// Request (from Android app)
{
  token: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  deviceInfo: {
    name: "Samsung Galaxy S24",
    model: "SM-S921B",
    androidVersion: "14",
    fcmToken: "firebase-token-..."
  }
}

// Response 200
{
  success: true,
  apiKey: "dk_live_xxxxxxxxxxxxx",  // Android stores this for all future API calls
  deviceId: "clx..."
}
```

Logic:
1. Find `PairingSession` by token
2. Validate not expired, not already confirmed
3. Create `Device` record with provided info
4. Generate `apiKey` (cryptographic random, prefixed `dk_live_`)
5. Update `PairingSession` → `status: "confirmed"`, link `deviceId`
6. Return API key + device ID

---

#### `POST /api/pairing/reject`
Android app rejects pairing.

```typescript
// Request
{ token: "a1b2c3d4..." }

// Response 200
{ success: true }
```

---

### 4.2 Device Management

#### `POST /api/device/register`
Register device after pairing (alternative to confirm for re-registration).

```typescript
// Request (Authenticated: API key)
{
  name: "Samsung Galaxy S24",
  model: "SM-S921B",
  androidVersion: "14",
  fcmToken: "firebase-token-..."
}

// Response 201
{
  deviceId: "clx...",
  apiKey: "dk_live_xxxxxxxxxxxxx"
}
```

---

#### `GET /api/device/{id}/status`
Get real-time device status.

```typescript
// Request (Authenticated: JWT or API key)
// Response 200
{
  id: "clx...",
  name: "Samsung Galaxy S24",
  status: "online",
  lastSeen: "2024-01-15T10:30:00Z",
  battery: 87,
  storageUsed: 64,
  storageTotal: 256,
  ramUsed: 3.2,
  ramTotal: 8,
  wifiEnabled: true,
  bluetoothOn: true,
  networkType: "5G"
}
```

---

#### `PATCH /api/device/{id}/status`
Android pushes status updates (battery, network, etc.).

```typescript
// Request (Authenticated: API key)
{
  battery: 85,
  networkType: "4G",
  wifiEnabled: false
}

// Response 200
{ success: true }
```

---

### 4.3 Command System

#### `POST /api/device/{id}/command`
Send a command from web dashboard to Android device.

```typescript
// Request (Authenticated: JWT)
{
  type: "screenshot",               // screenshot | ring | lock | wipe | install | uninstall
                                    // clipboard_get | clipboard_set | open_url | send_sms
                                    // notification_list | notification_dismiss | etc.
  payload: { }                      // Type-specific params (JSON)
}

// Response 201
{
  commandId: "clx...",
  status: "pending",
  createdAt: "2024-01-15T10:30:00Z"
}
```

Supported command types and payloads:

| Type | Payload | Response |
|------|---------|----------|
| `screenshot` | `{}` | `{ imageUrl: string }` |
| `ring` | `{ duration: 30, volume: "max" }` | `{ success: boolean }` |
| `lock` | `{ pin: "1234" }` | `{ success: boolean }` |
| `wipe` | `{ confirm: true, reason: "lost" }` | `{ success: boolean }` |
| `install` | `{ apkUrl: string, packageName: string }` | `{ success: boolean }` |
| `uninstall` | `{ packageName: string }` | `{ success: boolean }` |
| `clipboard_get` | `{}` | `{ text: string }` |
| `clipboard_set` | `{ text: string }` | `{ success: boolean }` |
| `open_url` | `{ url: string }` | `{ success: boolean }` |
| `send_sms` | `{ phone: string, text: string }` | `{ success: boolean }` |
| `file_list` | `{ path: string }` | `{ files: File[] }` |
| `file_download` | `{ path: string }` | `{ downloadUrl: string }` |
| `file_upload` | `{ targetPath: string, fileUrl: string }` | `{ success: boolean }` |
| `notification_list` | `{}` | `{ notifications: [] }` |
| `notification_dismiss` | `{ notificationId: string }` | `{ success: boolean }` |

---

#### `GET /api/device/{id}/command/pending`
Android polls for pending commands (fallback when WebSocket unavailable).

```typescript
// Request (Authenticated: API key)
// Response 200
{
  commands: [
    {
      id: "clx...",
      type: "screenshot",
      payload: "{}",
      createdAt: "2024-01-15T10:30:00Z"
    }
  ]
}
```

Logic:
1. Find all `DeviceCommand` where `deviceId` and `status: "pending"`
2. Mark as `status: "sent"`
3. Return list

---

#### `PUT /api/device/{id}/command/{commandId}`
Android updates command with execution result.

```typescript
// Request (Authenticated: API key)
{
  status: "completed",              // completed | failed
  response: "{ \"imageUrl\": \"/screenshots/abc.png\" }"
}

// Response 200
{ success: true }
```

Logic:
1. Update `DeviceCommand` with status + response
2. If WebSocket connected, emit `command:response` to web client
3. Set `completedAt`

---

### 4.4 Data CRUD Routes

All data routes follow a consistent pattern with `deviceId` scoping.

#### Messages

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/messages` | List messages (supports `?contactId=&limit=&offset=`) |
| `POST` | `/api/device/{id}/messages` | Create message (Android syncs) |
| `PATCH` | `/api/device/{id}/messages/{msgId}` | Update message (mark read) |
| `DELETE` | `/api/device/{id}/messages/{msgId}` | Delete message |

#### Contacts

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/contacts` | List contacts (supports `?search=&favorite=`) |
| `POST` | `/api/device/{id}/contacts` | Create contact |
| `PATCH` | `/api/device/{id}/contacts/{contactId}` | Update contact |
| `DELETE` | `/api/device/{id}/contacts/{contactId}` | Delete contact |

#### Files

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/files` | List files (supports `?path=/sdcard`) |
| `POST` | `/api/device/{id}/files` | Upload file (multipart/form-data) |
| `GET` | `/api/device/{id}/files/{fileId}/download` | Download file |
| `DELETE` | `/api/device/{id}/files/{fileId}` | Delete file |

#### Photos

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/photos` | List photos (supports `?album=`) |
| `POST` | `/api/device/{id}/photos` | Upload photo |
| `DELETE` | `/api/device/{id}/photos/{photoId}` | Delete photo |

#### Call Logs

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/call-logs` | List call logs (supports `?type=&limit=`) |
| `POST` | `/api/device/{id}/call-logs` | Sync call logs from Android |
| `DELETE` | `/api/device/{id}/call-logs/{logId}` | Delete call log |

#### Apps

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/apps` | List apps (supports `?installed=&system=`) |
| `POST` | `/api/device/{id}/apps` | Sync app list from Android |
| `PATCH` | `/api/device/{id}/apps/{appId}` | Update app (install/uninstall) |

#### Music

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/music` | List music tracks |
| `POST` | `/api/device/{id}/music` | Sync music from Android |

#### Ringtones

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/ringtones` | List ringtones |
| `POST` | `/api/device/{id}/ringtones` | Sync ringtones from Android |

#### Notifications

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/notifications` | List notifications (supports `?read=&type=`) |
| `POST` | `/api/device/{id}/notifications` | Push notification from Android |
| `PATCH` | `/api/device/{id}/notifications/{notifId}` | Mark as read |
| `PATCH` | `/api/device/{id}/notifications` | Mark all as read |

#### Settings

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/settings` | Get all settings as key-value object |
| `PATCH` | `/api/device/{id}/settings` | Upsert setting `{ key, value }` |

#### Activity

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/device/{id}/activity` | List activity log (supports `?limit=&status=`) |
| `POST` | `/api/device/{id}/activity` | Create activity entry |

### 4.5 Legacy Compatibility Routes

To avoid breaking existing frontend panels during migration, maintain backward-compatible routes:

| Legacy Route | New Route | Notes |
|-------------|-----------|-------|
| `GET /api/device` | `GET /api/device/{id}/status` | Returns first device for now |
| `GET /api/messages` | `GET /api/device/{id}/messages` | Scoped to device |
| `GET /api/contacts` | `GET /api/device/{id}/contacts` | Scoped to device |
| `GET /api/files` | `GET /api/device/{id}/files` | Scoped to device |
| `GET /api/notifications` | `GET /api/device/{id}/notifications` | Scoped to device |
| `GET /api/call-logs` | `GET /api/device/{id}/call-logs` | Scoped to device |
| `GET /api/apps` | `GET /api/device/{id}/apps` | Scoped to device |
| `GET /api/photos` | `GET /api/device/{id}/photos` | Scoped to device |
| `GET /api/music` | `GET /api/device/{id}/music` | Scoped to device |
| `GET /api/ringtones` | `GET /api/device/{id}/ringtones` | Scoped to device |
| `GET /api/settings` | `GET /api/device/{id}/settings` | Scoped to device |
| `GET /api/videos` | `GET /api/device/{id}/files?mimeType=video` | Merged into files |
| `GET /api/connect` | `POST /api/pairing/create` | New pairing API |
| `POST /api/connect` | `GET /api/pairing/{sessionId}` | New pairing check |

---

## 5. WebSocket Events Design

### 5.1 Service Architecture

The WebSocket mini-service runs as a standalone Node.js process on port 3003, proxied through Caddy via `XTransformPort`.

```
mini-services/
└── websocket/
    ├── server.ts          # Main Socket.io server
    ├── handlers/
    │   ├── device.ts      # Device connection handlers
    │   ├── command.ts     # Command event handlers
    │   ├── message.ts     # Message event handlers
    │   ├── notification.ts # Notification event handlers
    │   └── file.ts        # File transfer event handlers
    ├── middleware/
    │   ├── auth.ts        # JWT / API key authentication
    │   ├── rateLimit.ts   # Rate limiting per socket
    │   └── validate.ts    # Event payload validation
    ├── rooms.ts           # Room management logic
    └── types.ts           # TypeScript event type definitions
```

### 5.2 Room Management

Each device gets two rooms:
- `device:{deviceId}` — Android app joins this room
- `dashboard:{deviceId}` — Web dashboard joins this room

When a message needs to go from web → Android, emit to `device:{deviceId}`.
When Android pushes data, emit to `dashboard:{deviceId}`.

### 5.3 Event Definitions

#### Connection Lifecycle

```typescript
// ── Client → Server ──

// Android app connects
socket.emit('device:connect', {
  deviceId: string,
  apiKey: string,           // Authenticates the device
  deviceInfo: {
    name: string,
    model: string,
    androidVersion: string,
    battery: number,
    networkType: string
  }
})

// Web dashboard connects
socket.emit('dashboard:connect', {
  deviceId: string,
  jwt: string               // Authenticates the web user
})

// Heartbeat (both client types, every 30s)
socket.emit('device:heartbeat', {
  deviceId: string,
  battery: number,
  networkType: string,
  ramUsed: number,
  storageUsed: number
})

// ── Server → Client ──

// Confirmation of successful connection
socket.emit('device:connected', {
  deviceId: string,
  serverTime: string
})

// Dashboard receives device status update
socket.emit('dashboard:device-status', {
  deviceId: string,
  status: 'online' | 'offline',
  lastSeen: string,
  battery?: number,
  networkType?: string
})

// Device disconnected (opposite party notified)
socket.emit('device:disconnected', {
  deviceId: string,
  reason: 'timeout' | 'client_disconnect' | 'auth_failure'
})
```

#### Command System

```typescript
// ── Dashboard → Server → Android ──

// Web dashboard sends command
socket.emit('command:send', {
  deviceId: string,
  commandId: string,        // Client-generated ID for correlation
  type: string,             // screenshot | ring | lock | etc.
  payload: object
})

// Server relays to Android device room
io.to(`device:${deviceId}`).emit('command:execute', {
  commandId: string,
  type: string,
  payload: object,
  timestamp: string
})

// ── Android → Server → Dashboard ──

// Android reports command progress
socket.emit('command:progress', {
  commandId: string,
  deviceId: string,
  progress: number,         // 0-100
  message: string           // "Taking screenshot..."
})

// Android reports command completion
socket.emit('command:response', {
  commandId: string,
  deviceId: string,
  status: 'completed' | 'failed',
  response: object,         // Type-specific response data
  timestamp: string
})

// Server relays to dashboard room
io.to(`dashboard:${deviceId}`).emit('command:result', {
  commandId: string,
  status: 'completed' | 'failed',
  response: object,
  progress?: number
})
```

#### Real-Time Messaging

```typescript
// ── Android → Server → Dashboard ──

// Android pushes new SMS/message received
socket.emit('message:new', {
  deviceId: string,
  contactId: string,
  contactName: string,
  contactPhone: string,
  text: string,
  type: 'received',
  messageId: string,
  timestamp: string
})

// ── Dashboard → Server → Android ──

// Web dashboard sends SMS via Android
socket.emit('message:send', {
  deviceId: string,
  contactId: string,
  text: string
})

// Android confirms message sent
socket.emit('message:sent', {
  deviceId: string,
  messageId: string,
  contactId: string,
  timestamp: string
})

// Android confirms message delivered
socket.emit('message:delivered', {
  deviceId: string,
  messageId: string,
  contactId: string,
  timestamp: string
})
```

#### Notification Relay

```typescript
// ── Android → Server → Dashboard ──

// Android pushes phone notification to web
socket.emit('notification:push', {
  deviceId: string,
  appName: string,
  title: string,
  text: string,
  type: string,
  notificationId: string,
  timestamp: string
})

// Dashboard dismisses notification on phone
socket.emit('notification:dismiss', {
  deviceId: string,
  notificationId: string
})
```

#### File Transfer Progress

```typescript
// ── Bidirectional ──

// Upload progress (web → Android)
socket.emit('file:upload:progress', {
  deviceId: string,
  fileId: string,
  fileName: string,
  bytesTransferred: number,
  bytesTotal: number,
  percentage: number
})

// Download progress (Android → web)
socket.emit('file:download:progress', {
  deviceId: string,
  fileId: string,
  fileName: string,
  bytesTransferred: number,
  bytesTotal: number,
  percentage: number
})

// Transfer complete
socket.emit('file:transfer:complete', {
  deviceId: string,
  fileId: string,
  direction: 'upload' | 'download',
  success: boolean,
  url?: string
})
```

### 5.4 Server Implementation Skeleton

```typescript
// mini-services/websocket/server.ts
import { createServer } from 'http'
import { Server } from 'socket.io'
import { authenticateDevice, authenticateDashboard } from './middleware/auth'
import { rateLimiter } from './middleware/rateLimit'
import { registerDeviceHandlers } from './handlers/device'
import { registerCommandHandlers } from './handlers/command'
import { registerMessageHandlers } from './handlers/message'
import { registerNotificationHandlers } from './handlers/notification'
import { registerFileHandlers } from './handlers/file'

const httpServer = createServer()
const io = new Server(httpServer, {
  path: '/',
  cors: { origin: process.env.CORS_ORIGIN || "*", methods: ["GET", "POST"] },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// Track connected devices
const connectedDevices = new Map<string, { socketId: string; type: 'device' | 'dashboard' }>()

io.use(rateLimiter)

io.on('connection', (socket) => {
  console.log(`Connection: ${socket.id}`)

  // Wait for authentication before allowing any events
  socket.on('device:connect', async (data) => {
    const device = await authenticateDevice(data.apiKey, data.deviceId)
    if (!device) {
      socket.emit('device:disconnected', { reason: 'auth_failure' })
      socket.disconnect(true)
      return
    }
    socket.join(`device:${data.deviceId}`)
    connectedDevices.set(`${data.deviceId}:device`, { socketId: socket.id, type: 'device' })

    // Notify dashboards
    io.to(`dashboard:${data.deviceId}`).emit('dashboard:device-status', {
      deviceId: data.deviceId,
      status: 'online',
      lastSeen: new Date().toISOString(),
      ...data.deviceInfo
    })

    socket.emit('device:connected', { deviceId: data.deviceId, serverTime: new Date().toISOString() })
    registerDeviceHandlers(io, socket, data.deviceId)
    registerCommandHandlers(io, socket, data.deviceId)
    registerMessageHandlers(io, socket, data.deviceId)
    registerNotificationHandlers(io, socket, data.deviceId)
    registerFileHandlers(io, socket, data.deviceId)
  })

  socket.on('dashboard:connect', async (data) => {
    const session = await authenticateDashboard(data.jwt, data.deviceId)
    if (!session) {
      socket.emit('device:disconnected', { reason: 'auth_failure' })
      socket.disconnect(true)
      return
    }
    socket.join(`dashboard:${data.deviceId}`)
    connectedDevices.set(`${data.deviceId}:dashboard`, { socketId: socket.id, type: 'dashboard' })

    const isDeviceOnline = connectedDevices.has(`${data.deviceId}:device`)
    socket.emit('dashboard:device-status', {
      deviceId: data.deviceId,
      status: isDeviceOnline ? 'online' : 'offline'
    })

    registerCommandHandlers(io, socket, data.deviceId)
    registerMessageHandlers(io, socket, data.deviceId)
    registerFileHandlers(io, socket, data.deviceId)
  })

  socket.on('disconnect', () => {
    // Find and clean up
    for (const [key, value] of connectedDevices.entries()) {
      if (value.socketId === socket.id) {
        const [deviceId, type] = key.split(':')
        connectedDevices.delete(key)
        // Notify the other party
        if (type === 'device') {
          io.to(`dashboard:${deviceId}`).emit('dashboard:device-status', {
            deviceId, status: 'offline', lastSeen: new Date().toISOString()
          })
        }
        break
      }
    }
  })
})

const PORT = 3003
httpServer.listen(PORT, () => console.log(`WS server on port ${PORT}`))
```

### 5.5 Frontend Hook for WebSocket

```typescript
// src/hooks/useDeviceSocket.ts
'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

interface UseDeviceSocketOptions {
  deviceId: string | null
  jwt: string | null
  onDeviceStatus?: (data: any) => void
  onCommandResult?: (data: any) => void
  onNewMessage?: (data: any) => void
  onNotification?: (data: any) => void
  onFileProgress?: (data: any) => void
}

export function useDeviceSocket(options: UseDeviceSocketOptions) {
  const { deviceId, jwt, onDeviceStatus, onCommandResult, onNewMessage, onNotification, onFileProgress } = options
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!deviceId || !jwt) return

    const socket = io('/?XTransformPort=3003', {
      transports: ['websocket', 'polling'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    })

    socket.on('connect', () => {
      setIsConnected(true)
      socket.emit('dashboard:connect', { deviceId, jwt })
    })

    socket.on('disconnect', () => setIsConnected(false))

    socket.on('dashboard:device-status', (data) => onDeviceStatus?.(data))
    socket.on('command:result', (data) => onCommandResult?.(data))
    socket.on('message:new', (data) => onNewMessage?.(data))
    socket.on('notification:push', (data) => onNotification?.(data))
    socket.on('file:upload:progress', (data) => onFileProgress?.(data))
    socket.on('file:download:progress', (data) => onFileProgress?.(data))

    socketRef.current = socket

    return () => { socket.disconnect() }
  }, [deviceId, jwt])

  const sendCommand = useCallback((type: string, payload: any) => {
    socketRef.current?.emit('command:send', { deviceId, commandId: crypto.randomUUID(), type, payload })
  }, [deviceId])

  const sendMessage = useCallback((contactId: string, text: string) => {
    socketRef.current?.emit('message:send', { deviceId, contactId, text })
  }, [deviceId])

  return { isConnected, sendCommand, sendMessage }
}
```

---

## 6. Security Design

### 6.1 Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Authentication Flow                           │
│                                                                 │
│  Web Browser                  Server                Android App │
│  ──────────                   ──────                ─────────── │
│                                                                 │
│  1. Open dashboard ─────► POST /api/pairing/create              │
│                           ◄────── { sessionId, token, qrData } │
│                                                                 │
│  2. Display QR code                                             │
│                                                                 │
│                                                     3. Scan QR │
│                           ◄────── POST /api/pairing/confirm ───│
│                           ───────► { apiKey, deviceId }        │
│                                                                 │
│  4. Poll /api/pairing/{id}                                      │
│                           ◄────── { status: "confirmed" }       │
│                                                                 │
│  5. POST /api/auth/session ──►                                  │
│     { deviceId }                                                │
│                           ◄────── { jwt, refreshToken }         │
│                                                                 │
│  6. All subsequent requests:                                    │
│     Authorization: Bearer <jwt>                                 │
│                                                                 │
│                                                     All requests│
│                                                     X-Device-Key│
│                                                     X-Device-ID │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Token Types

| Token | Format | Purpose | Lifetime | Storage |
|-------|--------|---------|----------|---------|
| **JWT Access Token** | `eyJhbGci...` | Web dashboard API auth | 15 minutes | Memory (React state) |
| **JWT Refresh Token** | UUID | Obtain new access tokens | 30 days | HttpOnly cookie |
| **Device API Key** | `dk_live_xxxxx` | Android API auth | Permanent (until revoked) | Android Keystore |
| **Pairing Token** | UUID | One-time QR pairing | 5 minutes | QR code → Android scan |

### 6.3 JWT Implementation

```typescript
// src/lib/auth.ts
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'
const JWT_EXPIRES_IN = '15m'
const REFRESH_EXPIRES_IN = '30d'

interface JwtPayload {
  deviceId: string
  type: 'access' | 'refresh'
}

export function generateAccessToken(deviceId: string): string {
  return jwt.sign({ deviceId, type: 'access' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function generateRefreshToken(deviceId: string): string {
  return jwt.sign({ deviceId, type: 'refresh' }, JWT_SECRET, { expiresIn: REFRESH_EXPIRES_IN })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export function generateApiKey(): string {
  const crypto = require('crypto')
  return `dk_live_${crypto.randomBytes(32).toString('hex')}`
}
```

### 6.4 Auth Middleware

```typescript
// src/lib/middleware/auth.ts
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { db } from '@/lib/db'

/**
 * Verify JWT access token from Authorization header.
 * Used for web dashboard requests.
 */
export async function requireAuth(req: NextRequest): Promise<{ deviceId: string } | NextResponse> {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing authorization header' }, { status: 401 })
  }

  const token = authHeader.slice(7)
  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })
  }

  // Verify device exists
  const device = await db.device.findUnique({ where: { id: payload.deviceId } })
  if (!device) {
    return NextResponse.json({ error: 'Device not found' }, { status: 404 })
  }

  return { deviceId: payload.deviceId }
}

/**
 * Verify API key from X-Device-Key header.
 * Used for Android app requests.
 */
export async function requireDeviceAuth(req: NextRequest): Promise<{ deviceId: string } | NextResponse> {
  const apiKey = req.headers.get('x-device-key')
  const deviceId = req.headers.get('x-device-id')

  if (!apiKey || !deviceId) {
    return NextResponse.json({ error: 'Missing device credentials' }, { status: 401 })
  }

  const device = await db.device.findFirst({
    where: { id: deviceId, apiKey }
  })

  if (!device) {
    return NextResponse.json({ error: 'Invalid device credentials' }, { status: 401 })
  }

  // Update lastSeen
  await db.device.update({ where: { id: deviceId }, data: { lastSeen: new Date(), status: 'online' } })

  return { deviceId }
}

/**
 * Accept either JWT or API key auth.
 * Used for endpoints accessible from both web and Android.
 */
export async function requireAnyAuth(req: NextRequest): Promise<{ deviceId: string } | NextResponse> {
  const authHeader = req.headers.get('authorization')
  const apiKey = req.headers.get('x-device-key')

  if (authHeader?.startsWith('Bearer ')) {
    return requireAuth(req)
  }
  if (apiKey) {
    return requireDeviceAuth(req)
  }

  return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
}
```

### 6.5 Rate Limiting

```typescript
// src/lib/middleware/rateLimit.ts

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

interface RateLimitOptions {
  windowMs: number       // Time window in milliseconds
  maxRequests: number    // Max requests per window
}

const DEFAULT_OPTIONS: RateLimitOptions = {
  windowMs: 60 * 1000,   // 1 minute
  maxRequests: 60         // 60 requests per minute
}

export function rateLimit(identifier: string, options: RateLimitOptions = DEFAULT_OPTIONS): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(identifier)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(identifier, { count: 1, resetAt: now + options.windowMs })
    return true
  }

  if (entry.count >= options.maxRequests) {
    return false  // Rate limited
  }

  entry.count++
  return true
}

// Per-endpoint rate limits
export const RATE_LIMITS = {
  pairing: { windowMs: 15 * 60 * 1000, maxRequests: 10 },   // 10 pairing attempts per 15 min
  commands: { windowMs: 60 * 1000, maxRequests: 30 },        // 30 commands per minute
  messages: { windowMs: 60 * 1000, maxRequests: 100 },       // 100 messages per minute
  uploads: { windowMs: 60 * 1000, maxRequests: 20 },         // 20 uploads per minute
  default: { windowMs: 60 * 1000, maxRequests: 60 },         // 60 requests per minute
}
```

### 6.6 Command Validation

```typescript
// src/lib/middleware/validateCommand.ts

const VALID_COMMAND_TYPES = new Set([
  'screenshot', 'ring', 'lock', 'wipe', 'install', 'uninstall',
  'clipboard_get', 'clipboard_set', 'open_url', 'send_sms',
  'file_list', 'file_download', 'file_upload',
  'notification_list', 'notification_dismiss',
])

const COMMAND_SCHEMAS: Record<string, Record<string, { type: string; required: boolean }>> = {
  screenshot: {},
  ring: { duration: { type: 'number', required: false }, volume: { type: 'string', required: false } },
  lock: { pin: { type: 'string', required: false } },
  wipe: { confirm: { type: 'boolean', required: true }, reason: { type: 'string', required: false } },
  install: { apkUrl: { type: 'string', required: true }, packageName: { type: 'string', required: true } },
  uninstall: { packageName: { type: 'string', required: true } },
  clipboard_get: {},
  clipboard_set: { text: { type: 'string', required: true } },
  open_url: { url: { type: 'string', required: true } },
  send_sms: { phone: { type: 'string', required: true }, text: { type: 'string', required: true } },
  file_list: { path: { type: 'string', required: true } },
  file_download: { path: { type: 'string', required: true } },
  file_upload: { targetPath: { type: 'string', required: true }, fileUrl: { type: 'string', required: true } },
  notification_list: {},
  notification_dismiss: { notificationId: { type: 'string', required: true } },
}

// Dangerous commands require extra confirmation
const DANGEROUS_COMMANDS = new Set(['wipe', 'lock', 'uninstall', 'send_sms'])

export function validateCommand(type: string, payload: any): { valid: boolean; error?: string } {
  if (!VALID_COMMAND_TYPES.has(type)) {
    return { valid: false, error: `Unknown command type: ${type}` }
  }

  const schema = COMMAND_SCHEMAS[type]
  if (!schema) return { valid: true }  // No validation defined

  for (const [field, rules] of Object.entries(schema)) {
    if (rules.required && (payload[field] === undefined || payload[field] === null)) {
      return { valid: false, error: `Missing required field: ${field}` }
    }
    if (payload[field] !== undefined && typeof payload[field] !== rules.type) {
      return { valid: false, error: `Field ${field} must be of type ${rules.type}` }
    }
  }

  return { valid: true }
}

export function isDangerousCommand(type: string): boolean {
  return DANGEROUS_COMMANDS.has(type)
}
```

### 6.7 Security Checklist

- [x] JWT with short-lived access tokens + refresh rotation
- [x] Device API keys with cryptographic randomness
- [x] All API routes require authentication
- [x] Device-scoped data access (no cross-device leakage)
- [x] Rate limiting per endpoint type
- [x] Command validation and dangerous command flagging
- [x] Pairing token expiry (5 minutes)
- [x] CORS configured for allowed origins only
- [ ] HTTPS everywhere (Caddy handles TLS termination)
- [ ] Input sanitization on all user-provided strings
- [ ] File upload size limits (2GB max)
- [ ] File type validation for uploads
- [ ] SQL injection prevention (Prisma parameterized queries)
- [ ] XSS prevention (React auto-escapes, Content-Security-Policy headers)
- [ ] WebSocket origin validation
- [ ] API key rotation endpoint
- [ ] Audit logging for sensitive operations (wipe, lock, uninstall)

---

## 7. Frontend Integration Plan

### 7.1 State Management Architecture

```typescript
// src/store/deviceStore.ts
import { create } from 'zustand'

interface DeviceState {
  // Auth state
  jwt: string | null
  deviceId: string | null
  isConnected: boolean

  // Device info
  deviceInfo: {
    name: string
    model: string
    androidVersion: string
    battery: number
    status: 'online' | 'offline'
    lastSeen: string
    networkType: string
    storageUsed: number
    storageTotal: number
    ramUsed: number
    ramTotal: number
  } | null

  // Actions
  setAuth: (jwt: string, deviceId: string) => void
  clearAuth: () => void
  setDeviceInfo: (info: Partial<DeviceState['deviceInfo']>) => void
  setConnected: (connected: boolean) => void
}

export const useDeviceStore = create<DeviceState>((set) => ({
  jwt: null,
  deviceId: null,
  isConnected: false,
  deviceInfo: null,

  setAuth: (jwt, deviceId) => set({ jwt, deviceId }),
  clearAuth: () => set({ jwt: null, deviceId: null, deviceInfo: null, isConnected: false }),
  setDeviceInfo: (info) => set((state) => ({
    deviceInfo: state.deviceInfo ? { ...state.deviceInfo, ...info } : info as any
  })),
  setConnected: (connected) => set({ isConnected: connected }),
}))
```

### 7.2 LoginModal → Pairing API Integration

**Current flow** (mock):
```
LoginModal → GET /api/connect → Create QrSession
LoginModal → POST /api/connect (action: simulate-connect) → Mock connection
LoginModal → POST /api/connect (action: check) → Poll status
onConnect(deviceInfo) → Set state in page.tsx
```

**New flow** (production):
```
LoginModal → POST /api/pairing/create → Create PairingSession
                                         ↓
                                    Display QR with token
                                         ↓
                              Android scans QR and calls
                              POST /api/pairing/confirm
                                         ↓
LoginModal → GET /api/pairing/{sessionId} → Poll until confirmed
                                         ↓
LoginModal → POST /api/auth/session → Exchange for JWT
                                         ↓
onConnect({ jwt, deviceId, deviceInfo }) → Store in Zustand
```

Key changes to `LoginModal`:
1. Replace `GET /api/connect` with `POST /api/pairing/create`
2. Replace `POST /api/connect (action: check)` with `GET /api/pairing/{sessionId}`
3. Remove `simulate-connect` action (use real Android or test endpoint)
4. After pairing confirmed, call `POST /api/auth/session` to get JWT
5. Store JWT + deviceId in Zustand store instead of just device info
6. All subsequent API calls include `Authorization: Bearer <jwt>` header

### 7.3 Panel → API Integration Map

Each panel needs to be updated from static mock data to real API calls:

| Panel | Current Data Source | New API | WebSocket Events |
|-------|-------------------|---------|------------------|
| `MessagesPanel` | `GET /api/messages` | `GET /api/device/{id}/messages` | `message:new`, `message:sent`, `message:delivered` |
| `CallLogsPanel` | `GET /api/call-logs` | `GET /api/device/{id}/call-logs` | — |
| `ContactsPanel` | `GET /api/contacts` | `GET /api/device/{id}/contacts` | — |
| `PhotosPanel` | `GET /api/photos` | `GET /api/device/{id}/photos` | `file:download:progress` |
| `VideosPanel` | `GET /api/videos` | `GET /api/device/{id}/files?mimeType=video` | `file:download:progress` |
| `MusicPanel` | `GET /api/music` | `GET /api/device/{id}/music` | — |
| `FilesPanel` | `GET /api/files` | `GET /api/device/{id}/files` | `file:upload:progress`, `file:download:progress` |
| `AppsPanel` | `GET /api/apps` | `GET /api/device/{id}/apps` | `command:result` (for install/uninstall) |
| `RingtonesPanel` | `GET /api/ringtones` | `GET /api/device/{id}/ringtones` | — |
| `NotificationsPanel` | `GET /api/notifications` | `GET /api/device/{id}/notifications` | `notification:push` |
| `DeviceInfoPanel` | `GET /api/device` | `GET /api/device/{id}/status` | `dashboard:device-status`, `device:heartbeat` |
| `SettingsPanel` | `GET /api/settings` | `GET /api/device/{id}/settings` | — |
| `FrequentPanel` | Static data | `GET /api/device/{id}/activity` | — |
| `ControlPanel` | No API | `POST /api/device/{id}/command` | `command:send`, `command:result`, `command:progress` |
| `FindPhonePanel` | No API | `POST /api/device/{id}/command` (type: `ring`) | `command:progress`, `command:result` |
| `MirroringPanel` | No API | `POST /api/device/{id}/command` (type: `screenshot`) | `command:result` |
| `CameraPanel` | No API | `POST /api/device/{id}/command` (type: `screenshot`) | `command:result` |

### 7.4 API Client Utility

```typescript
// src/lib/api.ts

const API_BASE = '/api'

class ApiClient {
  private jwt: string | null = null
  private deviceId: string | null = null

  setAuth(jwt: string, deviceId: string) {
    this.jwt = jwt
    this.deviceId = deviceId
  }

  clearAuth() {
    this.jwt = null
    this.deviceId = null
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (this.jwt) {
      headers['Authorization'] = `Bearer ${this.jwt}`
    }

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

    if (res.status === 401) {
      // Attempt token refresh
      const refreshed = await this.refreshToken()
      if (refreshed) {
        headers['Authorization'] = `Bearer ${this.jwt}`
        const retryRes = await fetch(`${API_BASE}${path}`, { ...options, headers })
        return retryRes.json()
      }
      throw new Error('Authentication required')
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(error.error || `HTTP ${res.status}`)
    }

    return res.json()
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        this.jwt = data.jwt
        return true
      }
    } catch {}
    return false
  }

  // Pairing
  createPairing() {
    return this.request<{ sessionId: string; token: string; qrData: string; expiresIn: number }>(
      '/pairing/create', { method: 'POST' }
    )
  }

  checkPairing(sessionId: string) {
    return this.request<{ status: string; deviceInfo?: any }>(
      `/pairing/${sessionId}`
    )
  }

  // Auth
  createSession(deviceId: string) {
    return this.request<{ jwt: string; refreshToken: string }>(
      '/auth/session', { method: 'POST', body: JSON.stringify({ deviceId }) }
    )
  }

  // Device
  getDeviceStatus(deviceId: string) {
    return this.request<any>(`/device/${deviceId}/status`)
  }

  // Commands
  sendCommand(deviceId: string, type: string, payload: any = {}) {
    return this.request<{ commandId: string; status: string }>(
      `/device/${deviceId}/command`,
      { method: 'POST', body: JSON.stringify({ type, payload }) }
    )
  }

  // Messages
  getMessages(deviceId: string, params?: { contactId?: string; limit?: number }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return this.request<any[]>(`/device/${deviceId}/messages${query}`)
  }

  // Contacts
  getContacts(deviceId: string, params?: { search?: string }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return this.request<any[]>(`/device/${deviceId}/contacts${query}`)
  }

  // Files
  getFiles(deviceId: string, path?: string) {
    const query = path ? `?path=${encodeURIComponent(path)}` : ''
    return this.request<any[]>(`/device/${deviceId}/files${query}`)
  }

  // Notifications
  getNotifications(deviceId: string, params?: { read?: boolean }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return this.request<any[]>(`/device/${deviceId}/notifications${query}`)
  }

  // Generic CRUD
  getList(deviceId: string, resource: string, params?: Record<string, string>) {
    const query = params ? '?' + new URLSearchParams(params).toString() : ''
    return this.request<any[]>(`/device/${deviceId}/${resource}${query}`)
  }
}

export const api = new ApiClient()
```

### 7.5 Real-Time Update Pattern

Each panel follows this pattern for real-time updates:

```typescript
// Example: MessagesPanel integration
'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useDeviceStore } from '@/store/deviceStore'
import { useDeviceSocket } from '@/hooks/useDeviceSocket'

export default function MessagesPanel({ onClose }: { onClose: () => void }) {
  const { deviceId, jwt } = useDeviceStore()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  const { isConnected, sendMessage } = useDeviceSocket({
    deviceId,
    jwt,
    onNewMessage: (data) => {
      setMessages(prev => [data, ...prev])
    }
  })

  // Initial data fetch
  useEffect(() => {
    if (!deviceId) return
    setLoading(true)
    api.getMessages(deviceId, { limit: 50 })
      .then(setMessages)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [deviceId])

  // Send message via WebSocket
  const handleSend = async (contactId: string, text: string) => {
    sendMessage(contactId, text)  // WebSocket for real-time
    // Also persist via REST for reliability
    await api.sendCommand(deviceId!, 'send_sms', { phone: contactId, text })
  }

  // ... render
}
```

### 7.6 Connection Flow in Page Component

```typescript
// src/app/page.tsx - Updated connection handling

// Replace local connectedDevice state with Zustand store
const { deviceId, jwt, deviceInfo, setAuth, setDeviceInfo, clearAuth, setConnected } = useDeviceStore()
const { isConnected, sendCommand } = useDeviceSocket({
  deviceId,
  jwt,
  onDeviceStatus: (data) => setDeviceInfo(data),
  onCommandResult: (data) => { /* handle command results */ },
  onNotification: (data) => { /* show toast */ },
})

// LoginModal callback
const handleConnect = (data: { jwt: string; deviceId: string; deviceInfo: any }) => {
  setAuth(data.jwt, data.deviceId)
  setDeviceInfo(data.deviceInfo)
  setConnected(true)
}

// Disconnect
const handleDisconnect = () => {
  clearAuth()
  // API call to invalidate session
}
```

---

## 8. Deployment & Infrastructure

### 8.1 Service Topology

| Service | Port | Purpose |
|---------|------|---------|
| Caddy | 81 | Reverse proxy, TLS termination |
| Next.js | 3000 | Web app + REST API |
| Socket.io | 3003 | WebSocket real-time service |
| SQLite | — | File-based DB (via Prisma) |

### 8.2 Caddy Configuration

Current config already supports WebSocket proxying via `XTransformPort`. No changes needed:

```caddyfile
:81 {
    @transform_port_query {
        query XTransformPort=*
    }
    handle @transform_port_query {
        reverse_proxy localhost:{query.XTransformPort}
    }
    handle {
        reverse_proxy localhost:3000
    }
}
```

Frontend connects to WebSocket via: `io('/?XTransformPort=3003')`

### 8.3 Environment Variables

```env
# Database
DATABASE_URL="file:./db/custom.db"

# Authentication
JWT_SECRET="your-256-bit-secret-change-in-production"
JWT_EXPIRES_IN="15m"
REFRESH_EXPIRES_IN="30d"

# WebSocket
WS_PORT=3003
CORS_ORIGIN="*"

# Firebase (optional, for FCM push)
FIREBASE_PROJECT_ID=""
FIREBASE_PRIVATE_KEY=""
FIREBASE_CLIENT_EMAIL=""

# File Upload
MAX_FILE_SIZE=2147483648  # 2GB
UPLOAD_DIR="/tmp/droidcontrol/uploads"
```

### 8.4 Process Management

```json
// package.json scripts addition
{
  "scripts": {
    "dev": "next dev -p 3000",
    "dev:ws": "bun run mini-services/websocket/server.ts",
    "dev:all": "concurrently \"bun run dev\" \"bun run dev:ws\"",
    "build": "next build && cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/",
    "db:push": "prisma db push",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:seed": "bun run src/lib/seed.ts"
  }
}
```

---

## 9. Migration Path

### Phase 1: Database & Auth (Priority: Critical)

1. **Update Prisma schema** — Add `deviceId` to all models, create `PairingSession`, `DeviceCommand`, `WebSession`
2. **Run `prisma db push`** — Apply schema changes (will require data migration)
3. **Create auth utilities** — `src/lib/auth.ts`, `src/lib/middleware/auth.ts`
4. **Create auth API routes** — `/api/auth/session`, `/api/auth/refresh`, `/api/auth/logout`
5. **Update seed script** — Add `deviceId` to all seed data

### Phase 2: Pairing & Device API (Priority: High)

1. **Implement pairing routes** — `/api/pairing/create`, `/api/pairing/{id}`, `/api/pairing/confirm`
2. **Update `LoginModal`** — Point to new pairing API, get JWT on success
3. **Create device store** — Zustand store for auth state
4. **Create API client** — `src/lib/api.ts` with JWT handling
5. **Implement device-scoped routes** — All `/api/device/{id}/...` routes

### Phase 3: Command System (Priority: High)

1. **Create command API routes** — POST/GET/PUT for device commands
2. **Build command validation** — Validate type, payload, dangerous flag
3. **Update ControlPanel** — Wire to command API
4. **Update FindPhonePanel** — Use `ring` command
5. **Update MirroringPanel** — Use `screenshot` command

### Phase 4: WebSocket Service (Priority: Medium)

1. **Create `mini-services/websocket/`** — Port from example, add device rooms
2. **Add auth middleware** — JWT for dashboard, API key for device
3. **Implement all event handlers** — Device, command, message, notification, file
4. **Create `useDeviceSocket` hook** — React integration
5. **Wire panels to real-time events** — Messages, notifications, commands

### Phase 5: Panel Migration (Priority: Medium)

1. **Migrate each panel** from static data to real API calls
2. **Add loading states** — Skeletons, spinners, error boundaries
3. **Add optimistic updates** — Update UI before API confirmation
4. **Add real-time updates** — WebSocket-driven revalidation

### Phase 6: Security Hardening (Priority: Medium)

1. **Add rate limiting** — Per endpoint, per device, per IP
2. **Add input validation** — Zod schemas for all API inputs
3. **Add file upload validation** — Size limits, type checks
4. **Add security headers** — CSP, X-Frame-Options, etc.
5. **Add audit logging** — Track sensitive operations

### Phase 7: Production Readiness (Priority: Low)

1. **Error monitoring** — Structured logging, error tracking
2. **Health checks** — `/api/health` endpoint
3. **Graceful shutdown** — Socket.io cleanup, DB connection close
4. **Backup strategy** — SQLite file backup
5. **Performance monitoring** — Request timing, slow query detection
6. **Load testing** — Validate under concurrent device connections

---

## Appendix: File Structure (Target)

```
my-project/
├── prisma/
│   └── schema.prisma                    # ✏️ Updated schema
├── mini-services/
│   └── websocket/
│       ├── server.ts                    # 🆕 Socket.io server
│       ├── handlers/
│       │   ├── device.ts               # 🆕 Device event handlers
│       │   ├── command.ts              # 🆕 Command event handlers
│       │   ├── message.ts              # 🆕 Message event handlers
│       │   ├── notification.ts         # 🆕 Notification event handlers
│       │   └── file.ts                 # 🆕 File transfer event handlers
│       ├── middleware/
│       │   ├── auth.ts                 # 🆕 WS auth middleware
│       │   ├── rateLimit.ts            # 🆕 WS rate limiter
│       │   └── validate.ts             # 🆕 Event validation
│       ├── rooms.ts                     # 🆕 Room management
│       └── types.ts                     # 🆕 Event type definitions
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── session/route.ts    # 🆕 POST: Create JWT session
│   │   │   │   ├── refresh/route.ts    # 🆕 POST: Refresh JWT
│   │   │   │   └── logout/route.ts     # 🆕 POST: Invalidate session
│   │   │   ├── pairing/
│   │   │   │   ├── create/route.ts     # 🆕 POST: Create pairing
│   │   │   │   ├── [sessionId]/
│   │   │   │   │   └── route.ts        # 🆕 GET: Check status
│   │   │   │   └── confirm/route.ts    # 🆕 POST: Android confirms
│   │   │   ├── device/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── status/route.ts      # 🆕 GET/PATCH
│   │   │   │   │   ├── command/route.ts     # 🆕 POST
│   │   │   │   │   ├── command/pending/route.ts  # 🆕 GET
│   │   │   │   │   ├── command/[cmdId]/route.ts  # 🆕 PUT
│   │   │   │   │   ├── messages/route.ts    # ✏️ Scoped to device
│   │   │   │   │   ├── contacts/route.ts    # ✏️ Scoped to device
│   │   │   │   │   ├── files/route.ts       # ✏️ Scoped to device
│   │   │   │   │   ├── photos/route.ts      # ✏️ Scoped to device
│   │   │   │   │   ├── call-logs/route.ts   # ✏️ Scoped to device
│   │   │   │   │   ├── apps/route.ts        # ✏️ Scoped to device
│   │   │   │   │   ├── music/route.ts       # ✏️ Scoped to device
│   │   │   │   │   ├── ringtones/route.ts   # ✏️ Scoped to device
│   │   │   │   │   ├── notifications/route.ts # ✏️ Scoped to device
│   │   │   │   │   ├── settings/route.ts    # ✏️ Scoped to device
│   │   │   │   │   └── activity/route.ts    # ✏️ Scoped to device
│   │   │   │   └── route.ts                 # ✏️ Keep for backward compat
│   │   │   └── ... (legacy routes for compat)
│   │   ├── page.tsx                    # ✏️ Use Zustand store
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── login/LoginModal.tsx        # ✏️ Point to new pairing API
│   │   └── panels/                     # ✏️ All panels → real API
│   ├── hooks/
│   │   ├── useDeviceSocket.ts          # 🆕 WebSocket hook
│   │   ├── use-toast.ts
│   │   └── use-mobile.ts
│   ├── lib/
│   │   ├── api.ts                      # 🆕 API client with JWT
│   │   ├── auth.ts                     # 🆕 JWT utilities
│   │   ├── db.ts                       # ✏️ No changes needed
│   │   ├── seed.ts                     # ✏️ Add deviceId to all seeds
│   │   ├── utils.ts
│   │   └── middleware/
│   │       ├── auth.ts                 # 🆕 Auth middleware
│   │       ├── rateLimit.ts            # 🆕 Rate limiting
│   │       └── validateCommand.ts      # 🆕 Command validation
│   └── store/
│       └── deviceStore.ts              # 🆕 Zustand device store
├── Caddyfile                           # ✅ No changes needed
├── package.json                        # ✏️ Add socket.io-client dep
└── ARCHITECTURE.md                     # ✅ This document
```

**Legend:** 🆕 = New file | ✏️ = Modified file | ✅ = No changes needed

---

*Document generated: 2024-01-15*
*Tech stack: Next.js 16, Prisma + SQLite, Socket.io, Tailwind CSS + shadcn/ui + Framer Motion*
