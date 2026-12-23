# Release review and disclosure draft

**Inactive.** This document grants no testing permission and establishes no operational policy. [Candidate settings](../review/launch.json) sit outside the visitor build. No deployment process reads them. Changing a field cannot activate anything. The current preview must continue to deny indexing and exclude forms and external data collection.

The corporate site can be reviewed for its own release independently of future products. Define the exact public scope, including whether to retain the closed Early access destination. Remove or qualify any language that could suggest an available service. Approve all synthetic examples, social crops and email instructions. The current static review has no optional storage or tracking that calls for a consent banner. Revisit consent with counsel if hosting, email, embedded content or analytics changes.

## Separate release review

1. Require a demonstrable milestone, a named release owner, approved [public claims](Claims.md), design sign-off, a reviewed artifact and a rollback rehearsal. Keep signup and email delivery out of scope.
2. Establish the legal entity, jurisdictions and controller. Review applicable data protection and electronic communications rules, including Tunisia’s Organic Law 2004-63 and GDPR where applicable. Resolve any declarations, authorizations, legal bases, notices, processor contracts, hosting and mail logs, international transfers, retention, deletion and rights handling. Check IP addresses, request paths, referrers and access to logs. Reassess consent against actual processing. The static preview introduces no optional tracking.
3. Verify host ownership and existing routes before any change. Review the candidate origin, trailing slashes and redirects individually. Preserve unrelated services. Test the final host for HTTPS, direct 200 responses, approved one-hop permanent redirects, missing resources and a genuine 404 for unknown pages.
4. Keep the restrictive [headers](../public/_headers). Verify CSP, framing, permissions, referrer and MIME protections on real responses, including errors. Check asset paths, caching and rollback. Reassess TLS policy against all affected hosts before extending it.
5. In a separately approved release only, generate absolute self-canonicals and a sitemap from approved indexable paths. Exclude errors, drafts, fixtures and redirects. Check the 1200 × 630 share card, titles, descriptions and image alternatives. Reconcile robots rules, meta directives and response headers per route. Index controls cannot protect sensitive content. Search submission requires separate approval.
6. Require explicit release authorization. If verification fails, restore the previous artifact and routing, invalidate affected caches and recheck status codes, privacy controls and existing services.

## Coordinated vulnerability disclosure policy — draft only

- **Reporting.** For an issue noticed during ordinary use, send a brief description, affected public location and potential impact to security@nebulavisory.com. Omit credentials, private files, personal data and sensitive evidence. Agree on a suitable protected channel before exchanging further detail.
- **Boundaries.** A report grants no authorization to assess any system. Any testing would require prior written owner approval specifying assets, methods, timing, stop conditions and a responsible contact. Stop if scope becomes unclear, unexpected data appears or service availability is at risk. Keep only necessary evidence.
- **Proposed handling.** A designated reviewer would confirm ownership, restrict access to the report, assess impact, coordinate with affected owners and check any remediation. Agree on disclosure timing, redaction and optional credit with the reporter. Define retention and deletion before accepting sensitive material.
- **Prerequisites.** Approve legal wording, intake ownership, backup staffing, escalation, evidence handling and communications before adopting the policy. No safe harbor, reward, response deadline or remediation commitment is offered.

## Future security.txt

Follow [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116). No file is served by this build. Before publication, verify mailbox ownership and monitored delivery under separate authorization, approve a public disclosure policy and assign a renewal owner.

| Field | Proposed value or check |
| --- | --- |
| Contact | `mailto:security@nebulavisory.com` after verification |
| Canonical | `https://nebulavisory.com/.well-known/security.txt` |
| Policy | Use the approved public policy’s absolute HTTPS URL once available. Never link this draft |
| Expires | Generate an RFC 3339 UTC timestamp ending in `Z`, 180 days from issue. Revalidate contact and policy at least 30 days before expiry |

Verify the exact HTTPS URL returns 200, UTF-8 plain text, a matching canonical URL and valid unexpired fields. Limit scope to the serving domain. Arrange monitoring and renewal before enabling publication.
