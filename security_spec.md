# Security Specification (Firestore Rules)

## 1. Data Invariants
1. **User Ownership**: Every financial document (`transactions`, `commitments`, `goals`, `userAchievements`) resides under `/users/{userId}/...` and must contain `userId == request.auth.uid`, matching the path `{userId}`.
2. **Verified Identity**: Only authenticated users with `request.auth.token.email_verified == true` may read or write their own data.
3. **Immutable Ownership & Creation Time**: `id`, `userId`, and `createdAt` cannot be modified after document creation.
4. **Server Timestamps**: `createdAt` on creation and `updatedAt` on every creation/update must equal `request.time`.
5. **Privilege Escalation Prevention**: Users cannot self-assign `role: "admin"` (unless bootstrapped CEO email) or upgrade their own `active_plan` / `subscription_status` via client writes.
6. **Achievement Lock Integrity**: Once a `UserAchievement` has a non-null `unlockedAt` timestamp, updates cannot revert `unlockedAt` back to `null`.
7. **Strict Schema & Bounds**: Unknown shadow fields are rejected (`hasOnly`), all IDs match `^[a-zA-Z0-9_\\-]+$` with `size() <= 128`, and all strings and lists have explicit upper size bounds.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Write**: Creating `/users/u1/goals/g1` with `request.auth == null`.
2. **Unverified Email**: Creating `/users/u1/transactions/t1` with `email_verified: false`.
3. **Cross-Tenant Read/Write**: User `u2` reading or writing `/users/u1/transactions/t1`.
4. **Identity Spoofing**: User `u1` creating `/users/u1/goals/g1` with `userId: "u2"`.
5. **Privilege Escalation (Role)**: Non-CEO user `u1` creating `/users/u1` with `role: "admin"`.
6. **Privilege Escalation (Plan)**: Non-admin user `u1` updating `/users/u1` to set `active_plan: "premium"`.
7. **Shadow / Ghost Field**: User `u1` updating `/users/u1/goals/g1` with extra field `isAdminApproved: true`.
8. **ID Poisoning**: Creating `/users/u1/goals/../../evil` or an ID > 128 characters.
9. **Client Timestamp Spoofing**: Creating `/users/u1/transactions/t1` with a forged `updatedAt` != `request.time`.
10. **Immortal Field Mutation**: Updating `/users/u1/transactions/t1` to change `createdAt` or `userId`.
11. **Type / Size Poisoning**: Updating `/users/u1/goals/g1` with `name` > 200 chars or `amount: "100"` (string instead of number).
12. **Blanket List Scraping**: Listing `/users` as a non-admin or listing `/users/u1/goals` as `u2`.
