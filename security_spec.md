# Security Specification — Fieldbook Contact Directory

## 1. Data Invariants

1. **PII Ownership Isolation**: Every contact document in `/contacts/{contactId}` contains Personally Identifiable Information (`name`, `phoneNumber`, `location`). Read (`get` and `list`), create, update, and delete access are strictly restricted to the verified owner (`resource.data.ownerId == request.auth.uid`).
2. **Verified Identity Enforcement**: All write operations (`create`, `update`, `delete`) require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Strict Schema & Volumetric Bounds**: Incoming contact payloads must contain only the exact 8 allowed fields (`name`, `phoneNumber`, `location`, `category`, `notes`, `ownerId`, `createdAt`, `updatedAt`) with enforced `size()` and regex boundaries matching `firebase-blueprint.json`.
4. **Immutable Ownership & Temporal Integrity**: `ownerId` and `createdAt` are immutable after creation. `createdAt` on create and `updatedAt` on create/update must strictly match `request.time`.
5. **Document ID Hardening**: Single-document operations validate `contactId` against `^[a-zA-Z0-9_\\-]+$` with max length 128.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Operation | Malicious Payload / Context | Expected Result |
|---|---------------|-----------|-----------------------------|-----------------|
| 1 | Unauthenticated Read | `get /contacts/c1` | `auth: null` | `PERMISSION_DENIED` |
| 2 | Cross-User PII Read | `get /contacts/c1` | `auth.uid: "attacker"`, `doc.ownerId: "victim"` | `PERMISSION_DENIED` |
| 3 | Unfiltered List Scraping | `list /contacts` | `auth.uid: "attacker"` querying without `ownerId == "attacker"` | `PERMISSION_DENIED` |
| 4 | Unverified Email Write | `create /contacts/c1` | `auth.token.email_verified: false` | `PERMISSION_DENIED` |
| 5 | Identity Spoofing | `create /contacts/c1` | `ownerId: "victim"` while `auth.uid: "attacker"` | `PERMISSION_DENIED` |
| 6 | Ghost / Shadow Field | `create /contacts/c1` | Valid fields + `isAdmin: true` | `PERMISSION_DENIED` |
| 7 | Phone Regex Poisoning | `create /contacts/c1` | `phoneNumber: "<script>alert(1)</script>"` | `PERMISSION_DENIED` |
| 8 | Oversized Location DoW | `create /contacts/c1` | `location: "A".repeat(500)` (> 160 chars) | `PERMISSION_DENIED` |
| 9 | Client Timestamp Forgery | `create /contacts/c1` | `createdAt: Timestamp(2020-01-01)` != `request.time` | `PERMISSION_DENIED` |
| 10 | Owner Hijack on Update | `update /contacts/c1` | Changing `ownerId` from `"owner"` to `"attacker"` | `PERMISSION_DENIED` |
| 11 | Immutable CreatedAt Tamper | `update /contacts/c1` | Modifying `createdAt` during update | `PERMISSION_DENIED` |
| 12 | Cross-User Delete | `delete /contacts/c1` | `auth.uid: "attacker"`, `doc.ownerId: "victim"` | `PERMISSION_DENIED` |

## 3. Verification Runner

See `firestore.rules.test.ts` for the structured test assertions covering all 12 adversarial payloads.
