/**
 * Payload-First Security TDD Specification for /contacts/{contactId}
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  existingOwnerId?: string;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read',
    operation: 'get',
    path: '/contacts/c1',
    auth: null,
    existingOwnerId: 'victim_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/contacts/c1',
    auth: { uid: 'attacker_uid', email_verified: true },
    existingOwnerId: 'victim_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unfiltered List Scraping',
    operation: 'list',
    path: '/contacts',
    auth: { uid: 'attacker_uid', email_verified: true },
    existingOwnerId: 'victim_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: false },
    payload: {
      name: 'Alice',
      phoneNumber: '+1 555-0100',
      location: 'Seattle, WA',
      category: 'Personal',
      notes: '',
      ownerId: 'user_1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: {
      name: 'Alice',
      phoneNumber: '+1 555-0100',
      location: 'Seattle, WA',
      category: 'Personal',
      notes: '',
      ownerId: 'victim_uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Ghost / Shadow Field Injection',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      name: 'Alice',
      phoneNumber: '+1 555-0100',
      location: 'Seattle, WA',
      category: 'Personal',
      notes: '',
      ownerId: 'user_1',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Phone Regex Poisoning',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      name: 'Alice',
      phoneNumber: '<script>alert(1)</script>',
      location: 'Seattle, WA',
      category: 'Personal',
      notes: '',
      ownerId: 'user_1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Oversized Location String DoW',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      name: 'Alice',
      phoneNumber: '+1 555-0100',
      location: 'A'.repeat(200),
      category: 'Personal',
      notes: '',
      ownerId: 'user_1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      name: 'Alice',
      phoneNumber: '+1 555-0100',
      location: 'Seattle, WA',
      category: 'Personal',
      notes: '',
      ownerId: 'user_1',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Owner Hijack on Update',
    operation: 'update',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    existingOwnerId: 'user_1',
    payload: {
      ownerId: 'attacker_uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable CreatedAt Tamper on Update',
    operation: 'update',
    path: '/contacts/c1',
    auth: { uid: 'user_1', email_verified: true },
    existingOwnerId: 'user_1',
    payload: {
      createdAt: '2021-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-User Delete',
    operation: 'delete',
    path: '/contacts/c1',
    auth: { uid: 'attacker_uid', email_verified: true },
    existingOwnerId: 'victim_uid',
    expected: 'PERMISSION_DENIED',
  },
];
