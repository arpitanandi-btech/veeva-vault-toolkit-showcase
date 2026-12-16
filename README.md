# Veeva Vault Toolkit: Showcase

**Arpita Nandi** · Veeva Vault and GxP systems

Three tools for the recurring work of running a Veeva Vault in a GxP environment:
**release impact assessment**, **periodic user access review** and **Vault health monitoring**.
Each tool connects to any Vault through the official Vault REST API and can be retrained after
every Veeva release and every business release.

This repository shows what the tools do: screenshots, a live demo and real output files
generated from fictional sample data. The source code is kept private and can be shown in a
walkthrough on request.

### ▶ [Open the live demo](https://arpitanandi-btech.github.io/veeva-vault-toolkit-showcase/)

No install needed: assess a Veeva release against the vault configuration, run and sign a user
access review, and run health checks with a trend, all in your browser on a simulated Vault.

## Use cases, GxP benefit and time saved

| Tool | Who uses it, and when | GxP reference | Estimated time saved |
|---|---|---|---|
| Release impact assessment | Vault admins and process owners, three times a year | Annex 11 §10, GAMP 5 | **2–3 days** per Veeva release |
| Periodic user access review | System owners and QA, quarterly per Vault | 21 CFR 11.10(d), Annex 11 §12 | **1–2 days** per Vault per review |
| Vault health monitor | Vault admins, daily or weekly | Annex 11 §11 | **2–3 hours** per Vault per week |

Time savings are estimates, not measurements at a client. The assumptions are given under each tool.

---

## 1. Release impact assessment

Reads **Veeva release notes** and matches every feature against the **real configuration of the connected Vault**, so the team decides only what matters for this Vault.

- Learns each Veeva release from the release notes (URL, pasted text or files)
- Rates every feature High, Medium or Low for this Vault and shows why it matched
- Separates auto-on features from features that must be enabled
- A decision and owner per feature, kept with the assessment
- Regression test scope: every Vault component the High and Medium features touch

![Impact assessment dashboard](screenshots/ri-01-assessment.png)

<details><summary>More screenshots</summary>

![Features with match, action and decision](screenshots/ri-02-features.png)
![Regression test scope](screenshots/ri-03-regression-scope.png)
![Release training](screenshots/ri-04-release-training.png)

</details>

Sample outputs: [`sample-outputs/01-release-impact`](sample-outputs/01-release-impact)

**When:** Three times a year, when the release notes are published and before the release reaches the sandbox.
**GxP benefit:** Every vendor change is assessed and decided before it reaches production, with documented evidence and a regression scope (Annex 11 §10; GAMP 5 supplier change management).
**Estimated time saved:** about 2–3 days per Veeva release. Assumes about 100 release features read and mapped to the vault by hand over 3–4 days, versus about 1 day to review and decide on the rated list.

## 2. Periodic user access review

Pulls users, security profiles, groups and permissions from the Vault and turns the **periodic user access review** into a signed record.

- Flags privileged, inactive, never logged in, disabled-but-licensed and service accounts
- A decision and comment per user, or for many filtered users at once
- Signing is blocked until every user has a decision
- Electronic sign-off with re-entry of the Vault password and a SHA-256 record hash
- Locked once signed; later approvals (for example QA) can still sign

![Access review dashboard](screenshots/ar-01-dashboard.png)

<details><summary>More screenshots</summary>

![Bulk decision on filtered users](screenshots/ar-02-bulk-decisions.png)
![Signed and locked review](screenshots/ar-03-signed-locked.png)

</details>

Sample outputs: [`sample-outputs/02-access-review`](sample-outputs/02-access-review)

**When:** Quarterly or half-yearly per Vault, and before inspections.
**GxP benefit:** Access is limited to authorised people and reviewed regularly, with an attributable, signed and locked record (21 CFR 11.10(d) and (g); Annex 11 §12).
**Estimated time saved:** about 1–2 days per Vault per review. Assumes about 300 users exported and checked by hand in Excel (2–3 days), versus about half a day to decide on the flagged users and sign.

## 3. Vault health monitor

Runs **health checks** against the Vault on a schedule and keeps the history, so problems are seen before users report them.

- Built-in checks: overdue workflow tasks, long-running workflows, documents past periodic review, missing document numbers, stale drafts, inactive licensed users
- Your own checks written as VQL queries with a threshold
- Health score, trend per check and delta against the business release baseline
- Schedule with alerts to Teams or Slack through a webhook
- Re-validates every check after each Veeva release

![Health dashboard](screenshots/hm-01-dashboard.png)

<details><summary>More screenshots</summary>

![Trend per check](screenshots/hm-02-trend.png)
![Built-in and VQL checks](screenshots/hm-03-checks.png)

</details>

Sample outputs: [`sample-outputs/03-health-monitor`](sample-outputs/03-health-monitor)

**When:** Daily or weekly on a schedule, and after every Veeva and business release.
**GxP benefit:** Supports periodic evaluation of the system and keeps a history of the results (Annex 11 §11).
**Estimated time saved:** about 2–3 hours per Vault per week. Assumes a weekly manual check of tasks, workflows, review dates and licences with reports and VQL (2–3 hours), versus a scheduled run with alerts.

---

## What's in this repository

| Folder | Content |
|---|---|
| `docs/` | The live demo website (served by GitHub Pages) |
| `screenshots/` | Screenshots of every tool |
| `sample-outputs/` | Reports produced by the tools from fictional sample data (HTML, Word, Excel, CSV), plus the sample inputs |

The `.html` reports open in any browser after download (or through the live demo). The Word and
Excel files open in Microsoft Office or LibreOffice.

## Built with

Python (standard library), Veeva Vault REST API (VQL, metadata, MDL, users, groups and
permissions), self-contained HTML/SVG reports, Word and Excel exports, end-to-end tests against a
mock Vault API.
Built with AI-assisted coding; requirements, rules, GxP design and test scenarios are my own.

## About the data

All vaults, users, records and release notes are fictional. These are
self-initiated portfolio projects, not client work. Not affiliated with or endorsed by Veeva
Systems. Veeva, Vault and Vault AI are trademarks of Veeva Systems Inc.

## Contact

Arpita Nandi · Veeva Vault and GxP systems · [github.com/arpitanandi-btech](https://github.com/arpitanandi-btech)

© 2026 Arpita Nandi. Shown for portfolio purposes; see [NOTICE](NOTICE).
