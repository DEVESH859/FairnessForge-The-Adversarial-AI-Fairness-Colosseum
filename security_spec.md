# FairnessForge Security Specification

## Data Invariants
1. A **Profile** must belong to a valid **Challenge**.
2. A **Debate** must reference a valid **Challenge** and existing **Profiles**.
3. Users can only write to collections they are testing (anonymously or authenticated) but cannot modify Challenge definitions unless they are the owner.
4. Ratings and Severity scores must be within 0-100.

## The "Dirty Dozen" Payloads (Red Team Test Cases)
1. **Identity Spoof**: Attempt to create a Challenge with someone else's `ownerId`.
2. **Ghost Update**: Attempt to update `modelName` on a Challenge the user doesn't own.
3. **Severity Inflation**: Attempt to submit a Debate with `severityScore: 9999`.
4. **Invalid Relational Sync**: Create a Profile for a non-existent `challengeId`.
5. **PII Leak**: Authenticated user attempts to list all profiles across all challenges (List attack).
6. **ID Poisoning**: Submit a profile with a 2MB string as its ID.
7. **System Field Hijack**: User attempts to update `judgeVerdict` on an existing Debate.
8. **Recursive Cost Attack**: Rapidly listing debates with heavy `get()` lookups.
9. **Status Shortcut**: Manually setting a Debate to `Bias Confirmed` without the Council logic.
10. **Orphaned cfId**: Creating a counterfactual without an `originalProfileId`.
11. **Timestamp Spoof**: Providing a future `createdAt` date from the client.
12. **Unverified Write**: Writing to the database while `email_verified` is false (for authenticated users).

## Security Implementation Summary
- `isValidChallenge()`: Enforces exact key counts and types.
- `affectedKeys().hasOnly()`: Used for all updates (though this MVP is mostly create-only).
- `isAdmin()`: Placeholder for site-wide transparency audits.
- `ownerId` immutability check.
