# blen. Liquid Glass design system

The lowercase SVG wordmark and its blue dot carry through to the navigation, the selected request stage, diagnostic progress and the selected builder node. Bricolage Grotesque Bold is used for editorial headings. Instrument Sans covers reading and controls. Both fonts are bundled with their license files.

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#F4F2ED` | Page background |
| Surface | `#FFFFFF` | Forms, records, tables and editor |
| Ink and muted ink | `#1B2528`, `#526164` | Text on light surfaces |
| Line and control boundary | `#D2D8D3`, `#778580` | Dividers and control edges |
| Blue, hover, selection | `#3154DF`, `#2443BD`, `#E5EAFF` | Actions and selection |
| Deep green and supporting text | `#173C38`, `#BCCFC8` | Featured example and closing inquiry |
| Mint and apricot | `#DCEBE3`, `#F2D2B8` | Process artifacts and source fragments |
| Success | `#23674E`, `#E3F1E9` | Confirmed results |
| Warning | `#80520D`, `#FFF0CF` | Review and pending |
| Error | `#B33432`, `#FCE9E7` | Errors and destructive controls |

The shared tokens and responsive overrides live in `src/app/blen.css`. Marketing content uses a container of up to 1280px. The builder uses a wider container and an opaque workspace. The marketing header switches to a disclosure menu before the navigation becomes crowded. Reading layouts use a narrow measure. Examples and service rows stack on phones.

The header, request inspection rim and optional canvas control cluster use translucent layers when supported. The inspection inset is solid. The footer’s **Reduce transparency** control persists a browser-local preference. The site also supports reduced transparency where exposed by the system, reduced motion and forced colors. Buttons and field outlines remain visible on the opaque baseline.

**One request in view** is a fictional equipment request. The default view shows Human review. Stage buttons can inspect each record directly. Playback starts on request, pauses offscreen, waits for approval at Human review, and records the sample outcome only inside the illustration. The mobile layout keeps the same controls and facts with a stationary record.

The diagnostic retains the five existing stages and links validation messages to their fields. It warns before an in-site link, locale change or reload would discard an unsaved assessment. The builder offers Steps, Canvas and Preview on phones, shares the same graph between them, and provides a keyboard-accessible inspector, explicit connection controls and nudge buttons.

The inquiry forms compose an email draft and expose copyable text. Local test save is a separate action. Checkout, dashboard and admin retain the existing test environment and ownership rules.

## Visual patterns and states

| Area | Layout and controls | State handling |
| --- | --- | --- |
| Homepage and Solutions | Editorial heading, working record, service rows, examples, preview index and closing inquiry | Visitor-controlled selection and playback. Illustrations identify their sample data. |
| Service and consulting pages | Breadcrumbs, audit or implementation excerpt, deliverables, current/proposed comparison and FAQ | Inquiry links keep the appropriate service and engagement in the URL. |
| Diagnostic and inquiries | Progress rail or mobile progress bar, solid form, error summary, assessment and follow-up | Inline errors link to their field. Email draft, local save and signed-in tracking are separate actions. |
| Builder | Toolbar, operation rail, canvas and inspector; Steps, Canvas and Preview on phones | Selected nodes, validation, unsaved/saving/saved feedback, synthetic data and confirmed test exports. |
| Marketplace and Ops | Filterable worksheet previews, product details, checkout and fictional incident desk | Clear filters, no results, test status, human review and traceable sample decisions. |
| Account, workspace and legal | Compact app header, workspace navigation, solid record lists and a narrow legal reading column | Account return links, authorized records, empty state guidance and review-draft labels. |
