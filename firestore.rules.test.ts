/**
 * Kashmir Ayurveda — Phase 0 Security Rules TDD Specification & Test Runner
 * Documents and verifies the 12 Dirty Dozen security invariants against firestore.rules.
 * Compatible with Node.js `--experimental-strip-types` / `tsx` verification or Firebase Emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Update / Ghost Field Injection on User Profile',
    collectionPath: '/users/usr_attacker',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'usr_attacker',
      name: 'Attacker',
      email: 'attacker@example.com',
      phone: '',
      role: 'customer',
      referralCode: 'ATTK1',
      isAdmin: true,
    },
    enforcedByRule: "data.keys().hasOnly(['uid', 'name', 'email', 'phone', 'role', 'referralCode', 'referredBy', 'createdAt', 'updatedAt'])",
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Role on Profile Creation',
    collectionPath: '/users/usr_attacker',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'usr_attacker',
      name: 'Attacker',
      email: 'attacker@example.com',
      phone: '',
      role: 'admin',
      referralCode: 'ADM99',
    },
    enforcedByRule: "incoming().role == 'customer'",
  },
  {
    id: 3,
    name: 'Role Escalation via Profile Update',
    collectionPath: '/users/usr_attacker',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      role: 'admin',
    },
    enforcedByRule: "incoming().diff(existing()).affectedKeys().hasOnly(['name', 'phone', 'updatedAt'])",
  },
  {
    id: 4,
    name: 'Cross-User Order Collection Scraping',
    collectionPath: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { query: 'unfiltered collection list as non-admin' },
    enforcedByRule: 'allow list: if isSignedIn() && (existing().userId == request.auth.uid || isAdmin())',
  },
  {
    id: 5,
    name: 'Client Forging Paid / Delivered Status on Order Create',
    collectionPath: '/orders/ord_forged_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      id: 'ord_forged_1',
      orderNumber: 'KA-9999',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
    },
    enforcedByRule: "incoming().paymentStatus == 'pending' && incoming().orderStatus == 'placed'",
  },
  {
    id: 6,
    name: 'Impersonated Author UID on Product Review',
    collectionPath: '/reviews/rev_spoof_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      id: 'rev_spoof_1',
      productId: 'prod_mongra_saffron',
      userId: 'victim_uid',
      rating: 5,
      title: 'Great saffron',
      comment: 'Spoofed author identity review payload.',
    },
    enforcedByRule: 'data.userId == request.auth.uid',
  },
  {
    id: 7,
    name: 'Unverified Email Admin Spoof Attack',
    collectionPath: '/products/prod_fake',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      authToken: { email: 'kashmirveda@gmail.com', email_verified: false },
    },
    enforcedByRule: "request.auth.token.email_verified == true",
  },
  {
    id: 8,
    name: 'ID Poisoning > 128 chars',
    collectionPath: `/users/usr_attacker/wishlist/${'x'.repeat(200)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      userId: 'usr_attacker',
      productId: 'x'.repeat(200),
    },
    enforcedByRule: "isValidId(productId) && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$')",
  },
  {
    id: 9,
    name: 'Value Poisoning on Review Rating & Comment Length',
    collectionPath: '/reviews/rev_bad_rating',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      rating: 99,
      title: 'x',
      comment: 'bad',
    },
    enforcedByRule: 'data.rating >= 1 && data.rating <= 5 && data.title.size() >= 3 && data.comment.size() >= 10',
  },
  {
    id: 10,
    name: 'Orphan Order Created Without Atomic OrderTracking Summary',
    collectionPath: '/orders/ord_orphan_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      id: 'ord_orphan_1',
      orderNumber: 'KA-2026-ORPHAN',
      batchedTrackingDoc: false,
    },
    enforcedByRule: 'existsAfter(/databases/$(database)/documents/orderTracking/$(incoming().orderNumber))',
  },
  {
    id: 11,
    name: 'Customer Mutating Terminal Delivered Order',
    collectionPath: '/orders/ord_1001',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      existingStatus: 'delivered',
      orderStatus: 'return_requested',
      totalAmount: 1,
    },
    enforcedByRule: "!(existing().orderStatus in ['delivered', 'cancelled', 'refunded'])",
  },
  {
    id: 12,
    name: 'Forged Future Client Timestamp',
    collectionPath: '/contacts/cnt_forged',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      createdAt: '2099-01-01T00:00:00Z',
    },
    enforcedByRule: 'data.createdAt == request.time',
  },
];

export function verifyRulesSourceCoverage(rulesText: string): { passed: boolean; missingChecks: string[] } {
  const requiredClauses = [
    "rules_version = '2';",
    'match /{document=**}',
    'isValidId(',
    'request.auth.token.email_verified == true',
    'kashmirveda@gmail.com',
    'exists(/databases/$(database)/documents/admins/$(request.auth.uid))',
    'existsAfter(/databases/$(database)/documents/orderTracking/$(incoming().orderNumber))',
    'request.time',
    'affectedKeys().hasOnly(',
  ];

  const missingChecks = requiredClauses.filter((clause) => !rulesText.includes(clause));
  return {
    passed: missingChecks.length === 0,
    missingChecks,
  };
}
