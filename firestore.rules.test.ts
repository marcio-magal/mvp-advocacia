/**
 * Security Rules Verification Spec (Dirty Dozen Payloads)
 * Reference test suite aligned with security_spec.md and firestore.rules.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read/write on /clients', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email admin spoof', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Non-admin authenticated user listing /clients', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection (isSuperAdmin) on create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Forged createdAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Impersonated createdBy UID != request.auth.uid', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Invalid benefitCategory outside 12 original values', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Path ID poisoning with invalid characters or > 128 chars', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Oversized notes string (> 2000 chars)', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Mutating immutable createdAt or createdBy on update', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Overwriting existing /cpfIndex entry on update', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Plaintext field in /vault/inss or mutating /history', expected: 'PERMISSION_DENIED' },
] as const;
