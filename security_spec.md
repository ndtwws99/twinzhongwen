# Security Specification — TwinZhongwen Firestore

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: Every document under `/users/{userId}`, `/users/{userId}/customVocab/{wordId}`, and `/users/{userId}/studyHistory/{entryId}` is readable, listable, writable, and deletable **only** by the authenticated owner whose `request.auth.uid == userId`.
2. **Immutable Identity & Timestamps**: `uid` / `ownerId` and `createdAt` cannot change after creation. Server timestamps (`request.time`) are mandatory on create (`createdAt`, `updatedAt`) and update (`updatedAt`).
3. **Strict Schema & No Shadow Fields**: Every write passes a standalone `isValid*` helper checking required/allowed keys, types, numeric bounds, and string/list sizes. Updates additionally enforce `affectedKeys().hasOnly(...)`.
4. **Hardened IDs & Bounded Collections**: Document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` chars. Arrays (`masteredIds`, `completedDialogues`, `completedGrammar`) are strictly bounded with first-element string checks when non-empty.
5. **Immutable History Entries**: Study history records are append-only (no `update` allowed; owner may `delete` if clearing history).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice` (PII email leak attempt).
3. Authenticated user `bob` listing `/users/alice/customVocab`.
4. Authenticated user `alice` creating `/users/alice` with spoofed `uid: "bob"`.
5. Authenticated user `alice` creating `/users/alice` with an extra shadow field `isAdmin: true`.
6. Authenticated user `alice` updating `/users/alice` changing immutable `uid` or `createdAt`.
7. Authenticated user `alice` creating `/users/alice` with fake client `createdAt` instead of `request.time`.
8. Authenticated user `alice` creating `/users/alice/customVocab/bad$id!` (invalid ID regex).
9. Authenticated user `alice` creating `/users/alice/customVocab/w1` with `hanzi` > 40 chars or `level: 99`.
10. Authenticated user `alice` creating `/users/alice/customVocab/w1` with `ownerId: "bob"`.
11. Authenticated user `alice` updating `/users/alice/studyHistory/h1` (history entries are immutable).
12. Authenticated user `alice` creating `/users/alice/studyHistory/h1` with `type: "invalid_type"` or `xpEarned: 999999`.
