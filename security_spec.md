# Firestore Security Specification

## 1. Data Invariants
- `admins/{uid}`: Only verified administrators (`request.auth.token.email_verified == true` and matching bootstrap owner email or existing `admins/{uid}` document) can read/write admin privileges. Regular users can never self-assign admin status.
- `users/{uid}`: Contains customer PII (`email`, `phone`, `fullName`). Strictly restricted to `isOwner(uid)` or `isAdmin()` for `get`, and `isAdmin()` for `list`. No `role` or `isAdmin` field is allowed on user documents.
- `properties/{propertyId}`: Publicly readable property catalog; `create`, `update`, and `delete` restricted strictly to `isAdmin()`.
- `siteContent/{docId}`: Publicly readable website configuration; `create`, `update`, `delete` restricted strictly to `isAdmin()`.
- `membershipPlans/{planId}`: Publicly readable plans; `create`, `update`, `delete` restricted strictly to `isAdmin()`.
- `membershipPayments/{paymentId}`: Users may only create payment submissions with `userId == request.auth.uid`, `status == 'pending'`, and `createdAt == request.time`. Only admins may transition `status` (`approved` / `rejected`) and `adminNote`.
- `enquiries/{enquiryId}`: Users may create enquiries bound to their `userId == request.auth.uid`; only owner or admin can read/list them; only admin can update/delete.

## 2. Adversarial Payloads Tested ("Dirty Dozen")
1. Self-escalation by creating `users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED` (strict `hasOnly` schema check).
2. Creating `admins/{uid}` with unverified email (`email_verified: false`) -> `PERMISSION_DENIED`.
3. Reading another customer's `users/{otherUid}` document -> `PERMISSION_DENIED`.
4. Unfiltered `list` query on `users` by a regular user -> `PERMISSION_DENIED`.
5. Unauthenticated `create` on `properties/{id}` -> `PERMISSION_DENIED`.
6. Authenticated non-admin `update` on `siteContent/main` to hijack `upiId` -> `PERMISSION_DENIED`.
7. Creating `membershipPayments/{id}` with `status: "approved"` -> `PERMISSION_DENIED`.
8. Updating own `membershipPayments/{id}` from `pending` to `approved` -> `PERMISSION_DENIED`.
9. Creating `membershipPayments/{id}` with spoofed `userId != request.auth.uid` -> `PERMISSION_DENIED`.
10. Updating `membershipPayments/{id}` after terminal `approved` state as non-admin -> `PERMISSION_DENIED`.
11. Injecting oversized (`>128` chars or special chars) document ID on `properties/{id}` -> `PERMISSION_DENIED` (`isValidId`).
12. Shadow field injection (`isVerified: true`) on `enquiries/{id}` -> `PERMISSION_DENIED` (`hasOnly` check).
