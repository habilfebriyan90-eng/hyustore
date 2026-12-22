# Security Specification — Piwwa•Hyustore

## 1. Data Invariants
- **Append-only public testimonials (`/testimonials/{testimonialId}`)**:
  - Visitors may read individual documents (`get`), list up to 100 documents (`list`), and create new validated reviews (`create`).
  - Visitors may NEVER update or delete any testimonial document (`allow update, delete: if false`).
  - Zero PII is stored: no email, phone number, address, or user credentials are accepted.
- **Strict schema enforcement (`isValidTestimonial`)**:
  - Keys must contain all and only: `['name', 'app', 'rating', 'comment', 'createdAt']`.
  - `name`: string, 1..50 chars.
  - `app`: string in exact allowlist of 17 catalog apps.
  - `rating`: integer, 1..5 inclusive.
  - `comment`: string, 3..300 chars.
  - `createdAt`: must strictly equal `request.time`.
- **Path ID hardening**: `testimonialId` must match `^[a-zA-Z0-9_\-]+$` and be 1..128 chars.
- **Query guard**: `list` requires `request.query.limit != null && request.query.limit <= 100`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow field injection**: `{ name: "A", app: "Netflix", rating: 5, comment: "Bagus!", createdAt: SERVER_TS, isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects).
2. **Oversized comment (>300 chars)**: `comment: "a".repeat(301)` -> `PERMISSION_DENIED`.
3. **Too-short comment (<3 chars)**: `comment: "ok"` -> `PERMISSION_DENIED`.
4. **Empty name**: `name: ""` -> `PERMISSION_DENIED`.
5. **Oversized name (>50 chars)**: `name: "x".repeat(51)` -> `PERMISSION_DENIED`.
6. **Out-of-range rating high**: `rating: 6` -> `PERMISSION_DENIED`.
7. **Out-of-range rating low / float**: `rating: 0` or `rating: 4.5` -> `PERMISSION_DENIED`.
8. **Spoofed timestamp**: `createdAt: new Date("2020-01-01")` -> `PERMISSION_DENIED`.
9. **Unlisted app name**: `app: "FakeApp"` -> `PERMISSION_DENIED`.
10. **Poisoned document ID**: `id: "bad/id with spaces!"` or 200-char string -> `PERMISSION_DENIED`.
11. **Unauthorized update**: Modifying any field on existing testimonial -> `PERMISSION_DENIED`.
12. **Unauthorized delete**: Deleting any existing testimonial -> `PERMISSION_DENIED`.
