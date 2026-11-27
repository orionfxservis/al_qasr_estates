# Al-Qasr Estates — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **No PII in Public Listings**: `/properties/{propertyId}` never stores owner phone, email, or Emirates ID. Only published listings (`isPublished == true`) are publicly readable.
2. **Confidential CRM & Finance Isolation**: `/owners`, `/clients`, `/contracts`, `/staff`, `/transactions`, `/admins`, and reads on `/requirements` are strictly restricted to verified Admins (`email_verified == true` matching bootstrapped super-admin `imfaisalhussain@gmail.com` or an existing `/admins/{uid}` record).
3. **Requirement Submission Integrity**: Clients may create a document in `/requirements/{requirementId}` only with `status == 'new'`, strict schema keys (`hasOnly`), bounded string lengths, positive numeric budget, valid document ID regex, and server timestamp equality (`createdAt == request.time && updatedAt == request.time`).
4. **Immutable Audit Fields**: `createdAt` cannot be modified after creation (`incoming().createdAt == existing().createdAt`), and `updatedAt` must equal `request.time`.
5. **Terminal State Protection**: A rental contract with `status == 'terminated'` or a requirement with `status == 'closed'` cannot be modified by non-admin actors.
6. **Zero Blanket Reads / Zero `get()` in `list`**: No collection uses `allow read: if isSignedIn();` and no `allow list` rule executes `get()` or `exists()`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Requirement**: Creating `/requirements/req_1` with an extra ghost field `{ ..., "isVerified": true }`.
2. **Status Pre-Escalation on Requirement**: Creating `/requirements/req_2` with `status: "closed"` instead of `"new"`.
3. **Spoofed Client Timestamp**: Creating `/requirements/req_3` with a forged `createdAt` timestamp instead of `request.time`.
4. **ID Poisoning Attack**: Creating `/requirements/bad$id!with*1500chars...` violating `^[a-zA-Z0-9_\-]+$` or `<= 128` chars.
5. **Unauthenticated Owner PII Read**: Reading `/owners/owner_1` without verified admin privileges.
6. **Regular Signed-In User Reading Clients**: Authenticated non-admin user attempting `get` or `list` on `/clients`.
7. **Unverified Admin Email Spoof**: User with email `imfaisalhussain@gmail.com` and `email_verified: false` attempting to read `/transactions`.
8. **Self-Assigned Admin Escalation**: Regular user creating `/admins/{ownUid}` to escalate privileges.
9. **Unauthorized Inventory Creation**: Non-admin authenticated user creating a fake property in `/properties/fake_1`.
10. **Oversized String Denial-of-Wallet**: Creating `/requirements/req_4` with a 10,000-character `notes` field (> 1000 max).
11. **Value Poisoning on Property Update**: Attempting to update `priceAed` to a string `"free"` or negative number `-100`.
12. **Unpublished Property Scrape**: Unauthenticated client attempting to read a draft property where `isPublished == false`.
