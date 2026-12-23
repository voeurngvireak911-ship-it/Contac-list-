# Security Specification — Fieldbook Contact Directory

## 1. Data Invariants

1. **Public Directory Read Access (Bounded)**: Contact directory entries in `/contacts/{contactId}` are publicly readable (`get` with valid ID, `list` bounded by `request.query.limit <= 100`) so anyone can view the directory without signing in.
2. **Owner-Only Writes & Financial/Settings Isolation**: All write operations (`create`, `update`, `delete`) on `/contacts/{contactId}` strictly require `request.auth != null`, `request.auth.token.email_verified == true`, and ownership (`ownerId == request.auth.uid`). `/sales/{saleId}` and `/userSettings/{userId}` remain strictly private to the authenticated owner for all reads and writes.
3. **Strict Schema & Volumetric Bounds**: Incoming contact, sale, and user setting payloads must contain only their exact allowed fields with enforced `size()` and regex boundaries matching `firebase-blueprint.json`.
4. **Immutable Ownership & Temporal Integrity**: `ownerId` and `createdAt` are immutable after creation. `createdAt` on create and `updatedAt` on create/update must strictly match `request.time`.
5. **Document ID Hardening**: Single-document operations validate document IDs against `^[a-zA-Z0-9_\\-]+$` with max length 128.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Operation | Malicious Payload / Context | Expected Result |
|---|---------------|-----------|-----------------------------|-----------------|
| 1 | Unauthenticated Private Sale Read | `get /sales/s1` | `auth: null` | `PERMISSION_DENIED` |
| 2 | Unbounded Directory List Scraping | `list /contacts` | `auth: null`, no `limit` or `limit: 500` (> 100) | `PERMISSION_DENIED` |
| 3 | Unauthenticated Contact Write | `create /contacts/c1` | `auth: null` | `PERMISSION_DENIED` |
| 4 | Unverified Email Write | `create /contacts/c1` | `auth.token.email_verified: false` | `PERMISSION_DENIED` |
| 5 | Identity Spoofing | `create /contacts/c1` | `ownerId: "victim"` while `auth.uid: "attacker"` | `PERMISSION_DENIED` |
| 6 | Ghost / Shadow Field | `create /contacts/c1` | Valid fields + `isAdmin: true` | `PERMISSION_DENIED` |
| 7 | Phone Regex Poisoning | `create /contacts/c1` | `phoneNumber: "<script>alert(1)</script>"` | `PERMISSION_DENIED` |
| 8 | Oversized Location DoW | `create /contacts/c1` | `location: "A".repeat(500)` (> 160 chars) | `PERMISSION_DENIED` |
| 9 | Client Timestamp Forgery | `create /contacts/c1` | `createdAt: Timestamp(2020-01-01)` != `request.time` | `PERMISSION_DENIED` |
| 10 | Owner Hijack on Update | `update /contacts/c1` | Changing `ownerId` from `"owner"` to `"attacker"` | `PERMISSION_DENIED` |
| 11 | Cross-User Contact Update | `update /contacts/c1` | `auth.uid: "attacker"`, `doc.ownerId: "victim"` | `PERMISSION_DENIED` |
| 12 | Cross-User Delete | `delete /contacts/c1` | `auth.uid: "attacker"`, `doc.ownerId: "victim"` | `PERMISSION_DENIED` |

## 3. Verification Runner

See `firestore.rules.test.ts` for the structured test assertions covering all 12 adversarial payloads.
