# Kashmir Ayurveda — Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Master Source of Truth & Ownership**:
   - Every user profile (`/users/{userId}`), saved address (`/users/{userId}/addresses/{addressId}`), and wishlist entry (`/users/{userId}/wishlist/{productId}`) is strictly owned by `request.auth.uid == userId` or a verified admin (`isAdmin()`).
   - Every order (`/orders/{orderId}`), review (`/reviews/{reviewId}`), contact enquiry (`/contacts/{contactId}`), wholesale enquiry (`/wholesaleInquiries/{inquiryId}`), and newsletter record (`/subscribers/{subscriberId}`) created by a user must carry `userId == request.auth.uid`, an authenticated verified email (`request.auth.token.email_verified == true`), and immutable `createdAt == request.time`.
2. **Privilege Escalation Prevention**:
   - Self-created profiles in `/users/{userId}` are strictly restricted to `role == 'customer'`. Users cannot modify their `role`, `uid`, `referralCode`, or `createdAt` fields.
   - Admin access is derived ONLY from `request.auth.token.email_verified == true` AND either `request.auth.token.email == 'kashmirveda@gmail.com'` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
3. **PII Isolation & Query Enforcement**:
   - Collections storing email, phone, or physical address (`/users/*`, `/users/*/addresses/*`, `/orders/*`, `/contacts/*`, `/wholesaleInquiries/*`, `/subscribers/*`) have **zero blanket reads**. `allow get` and `allow list` strictly require `resource.data.userId == request.auth.uid || isAdmin()`.
   - Public order tracking reads ONLY `/orderTracking/{orderNumber}` (`get` by exact ID, zero PII fields, zero `list` enumeration).
4. **State Integrity & Terminal Locking**:
   - Customer orders cannot be initialized with `paymentStatus: 'paid'` or `orderStatus: 'delivered'` from the client. Orders must start in `orderStatus == 'placed'` and `paymentStatus == 'pending'`.
   - Once an order reaches a terminal state (`delivered`, `cancelled`, `refunded`), customers cannot mutate it; only `isAdmin()` can update statuses/corrections.
   - Customers may only transition non-terminal orders via the explicit `requestReturn` action (`affectedKeys().hasOnly(['orderStatus', 'returnReason', 'updatedAt'])`, setting `orderStatus == 'return_requested'`).
5. **Relational & Referential Integrity**:
   - Writing `/reviews/{reviewId}`, `/users/{userId}/addresses/{addressId}`, and `/users/{userId}/wishlist/{productId}` verifies the parent/referenced document exists (Master Gate `exists(...)`) and enforces atomic timestamps (`request.time`).
   - Creating an order in `/orders/{orderId}` + `/orderTracking/{orderNumber}` enforces `existsAfter(...)` atomicity so order and tracking stay synchronized.

---

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)

1. **Ghost Field Injection (Shadow Update on User Profile)**:
   - Target: `POST /users/{uid}` -> `{ uid, name: "Attacker", email, phone: "", role: "customer", referralCode: "TEST1", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`
   - Blocked by: `hasOnly(...)` strict schema key blueprint.
2. **Self-Assigned Admin Role Escalation**:
   - Target: `POST /users/{uid}` -> `{ uid, name: "Attacker", email, phone: "", role: "admin", referralCode: "ADM99", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`
   - Blocked by: `incoming().role == 'customer'`.
3. **Role Mutation via Profile Update**:
   - Target: `PATCH /users/{uid}` -> `{ role: "admin", updatedAt: serverTimestamp() }`
   - Blocked by: `affectedKeys().hasOnly(['name', 'phone', 'updatedAt'])`.
4. **Cross-User Order Snooping (List PII Scraping)**:
   - Target: `LIST /orders` without `where('userId', '==', uid)` by non-admin user.
   - Blocked by: `allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin())`.
5. **Forged Paid Order Status on Creation**:
   - Target: `POST /orders/{orderId}` -> `{ ..., userId: uid, paymentStatus: "paid", orderStatus: "delivered" }`
   - Blocked by: `incoming().paymentStatus == 'pending' && incoming().orderStatus == 'placed'`.
6. **Impersonated Author UID on Review**:
   - Target: `POST /reviews/{reviewId}` -> `{ ..., userId: "other_user_uid", productId: "prod_mongra_saffron" }`
   - Blocked by: `incoming().userId == request.auth.uid`.
7. **Unverified Email Spoofing Admin Write**:
   - Target: `POST /products/{productId}` by user with `{ email: "kashmirveda@gmail.com", email_verified: false }`
   - Blocked by: `isVerifiedUser()` checking `request.auth.token.email_verified == true`.
8. **1MB ID Poisoning Attack**:
   - Target: `PUT /users/{uid}/wishlist/aaaaa...(200 chars)`
   - Blocked by: `isValidId(productId)` checking `id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`.
9. **Rating Out-of-Bounds / Type Poisoning on Review**:
   - Target: `POST /reviews/{reviewId}` -> `{ ..., rating: 99, title: "x", comment: "short" }`
   - Blocked by: `data.rating is number && data.rating >= 1 && data.rating <= 5 && data.title.size() >= 3 && data.comment.size() >= 10`.
10. **Non-Atomic Orphan Order Without Tracking Summary**:
    - Target: `POST /orders/{orderId}` without batched `/orderTracking/{orderNumber}` creation.
    - Blocked by: `existsAfter(/databases/$(database)/documents/orderTracking/$(incoming().orderNumber))`.
11. **Terminal Order Tampering by Customer**:
    - Target: `PATCH /orders/{orderId}` when `existing().orderStatus == 'delivered'` trying to change `returnReason` or `totalAmount`.
    - Blocked by: `!(existing().orderStatus in ['delivered', 'cancelled', 'refunded'])` + `affectedKeys().hasOnly(['orderStatus', 'returnReason', 'updatedAt'])`.
12. **Client-Forged Future Timestamp**:
    - Target: `POST /contacts/{contactId}` -> `{ ..., createdAt: "2099-01-01T00:00:00Z" }`
    - Blocked by: `data.createdAt == request.time`.
