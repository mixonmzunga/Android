# Task 5 — CRUD API Migration Agent

## Summary
Updated all 11 CRUD API route files in `/home/z/my-project/src/app/api/` to use the new Prisma schema with `deviceId` foreign keys.

## Files Updated

| # | File | Key Changes |
|---|------|-------------|
| 1 | `contacts/route.ts` | `?deviceId=` + `?search=` on GET; `deviceId` required on POST |
| 2 | `files/route.ts` | `db.fileItem` → `db.file`; `?deviceId=` + `?path=` on GET; `deviceId` via formData on POST |
| 3 | `photos/route.ts` | `?deviceId=` + `?album=` on GET; POST with `deviceId` required |
| 4 | `apps/route.ts` | `?deviceId=` on GET; POST supports toggle (by id) or create (with deviceId) |
| 5 | `music/route.ts` | `?deviceId=` on GET; POST with `deviceId` required |
| 6 | `ringtones/route.ts` | `?deviceId=` on GET; POST with `deviceId` required |
| 7 | `call-logs/route.ts` | `?deviceId=` on GET; removed broken `contactId` join; POST with `deviceId` |
| 8 | `notifications/route.ts` | `?deviceId=` on GET; POST with `deviceId`; PATCH scoped to `deviceId` |
| 9 | `settings/route.ts` | `?deviceId=` on GET; PATCH uses `deviceId_key` compound unique key for upsert |
| 10 | `activity/route.ts` | `?deviceId=` on GET; POST with `deviceId` (Activity model, not FrequentPanel) |
| 11 | `videos/route.ts` | `db.videoItem` → `db.file` with `mimeType: { startsWith: 'video/' }`; `?deviceId=` on GET |

## Additional Fixes
- Fixed 11 syntax errors in `src/lib/commands.ts` (stray `)` instead of `}` after return statements)

## Lint
Zero errors after all changes.
