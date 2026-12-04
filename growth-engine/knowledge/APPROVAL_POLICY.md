
# Approval policy

| Level | Scope | Authority |
|---|---|---|
| 0 | Public GET audits, diagnostics and data retrieval from a verified authorized property | Read-only |
| 1 | Isolated development, local testing, drafts, backlog and review PRs | Pilot development authorization |
| 2 | Production deploy, public publication, campaign scheduling, newsletters, major redesign or new service claims | Explicit approval scoped to the exact action or an owner-approved policy |
| 3 | Spend, subscriptions, DNS or hosting, auth, data deletion, legal changes, major migrations or access expansion | Explicit individual approval |

The job runner can perform Level 0 audits and write local operational state. It has no deploy, publication, inquiry submission, analytics write or credential management adapter. The Codex review step can propose and test Level 1 changes. It may create development PRs when branch deployment controls are known. Check client identity, version, destination and scope immediately before an externally visible action. Store approval evidence privately. A draft's approval state does not grant tool permissions.

The blen. pilot excludes Life Skills. Keep client databases and directories isolated. Record only public paths, sanitized issue codes, aggregate signals and report references. Leave secrets, raw customer records, unpublished assets and sensitive metrics in access-controlled storage.
