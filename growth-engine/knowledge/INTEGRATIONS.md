
# Integration and measurement inventory

| System | Evidence and current capability | Next requirement |
|---|---|---|
| GitHub | Repository, branches, duplicate PR search and local auth verified. PR CI checks configuration, skills, tests, dependency advisories and build. | Observe CI on the review PR. |
| Cloudflare Pages | Production commit, project and branch controls read through the existing authenticated session. | Review production changes separately. |
| Website | HTTP and browser observations, read-only form presence and CTA checks, lab measurements and private screenshots. | Repeat CLS under consistent conditions and add field metrics when eligible. |
| Search Console | Public sitemap and crawler eligibility verified, search data and indexed coverage unavailable. | Property ownership, sitemap evidence and minimum read-only API access. [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) |
| GA4 | No GA4 implementation located in current source and no property access confirmed. | Owner-approved property, consent review and instrumentation evidence before reading aggregate reports. [GA4 Data API](https://developers.google.com/analytics/devguides/reporting/data/v1) |
| Metricool | Connector brand discovery succeeded. No blen. brand was present. | Authorize the exact blen. brand and LinkedIn organization. Verify scopes and analytics first. |
| D1 inquiries | Production stores receipts. The audit never reads customer records or posts live forms. | Authorized aggregate counts and qualification process. Decide separately whether notifications are needed. |
| Canva and video | Platform-compatible asset specifications and private copy drafts available. | Approve the creative direction before building platform assets. No connected template or recording software was exercised. |

Use lowercase `utm_source`, `utm_medium=organic_social`, `utm_campaign=<campaign-id>` and `utm_content=<asset-id>`. Keep query parameters away from canonical URLs. Define accepted inquiries as unique recorded receipts. The owner marks qualification based on a clear relevant need and ability to continue. Only calculate conversion rate when the denominator and attribution window are measured. Start with at least two equivalent observation periods, track unknown attribution explicitly, and report observations with their sources and confidence.

For future analytics retrieval use read-only OAuth access scoped to the exact approved property. Keep report inputs aggregate. Keep tokens out of shell output, configuration, CI artifacts and reports. The current signal import schema provides a common intake path while integrations are unavailable.
