# Dental Reach

[Open Dental Reach](https://coolcode.ca/dentalreach/). Compare the share of Canadian Dental Care Plan members who used their coverage, nationally, across regions and by age.

<!-- coolcode:guide -->
Choose a benefit period and a province to compare its share of members with an approved claim against Canada. Age groups are nationwide. The current benefit period allows less time to use coverage than a completed one. The archive looks for the same reporting month one year earlier.
<!-- /coolcode:guide -->

## What the measures mean

[Health Canada](https://www.canada.ca/en/services/benefits/dental/dental-care-plan/statistics.html) reports unique members enrolled, members with approved claims and participating providers. A member with several claims counts once. For each group, divide members with at least one approved claim by enrolled members within the same period and multiply by 100. The grid rounds that percentage to whole members per 100. The national line and regional order use unrounded values.

The source combines all three territories for privacy. National age categories cannot be cross-tabulated by region. Health Canada uses both “65 and over” and “65 and older” for the same group. Provider totals are published independently, some providers practise across regions, and suppressed counts stay suppressed. The tables cannot measure eligibility, unmet need or appointment availability.

Earlier approved-applicant series have different definitions. They remain separate. In particular, a 2024/25 claim count and applicant count do not establish a usage rate. The first archive edition includes the older figures available from Health Canada, with no invented monthly history. A prior-year comparison needs a captured edition with a reference month exactly one calendar year earlier and matching denominator. The CSV contains all member, use and applicant series for the selected edition. Provider and lifetime counts are available in its JSON.

Selections stay in the browser. The URL fragment includes the group, year, comparison view and edition. Opening an external source visits the publisher. The standard CoolCode navigation and metrics are enabled. Data adapted under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada), without endorsement.

## Expand or customize

1. In `config.json`, add a region or age such as `"Ontario"` to `shortcuts`. Every source group remains selectable. If Health Canada changes its categories or source address, revise `regions`, `ages`, `source` and any affected extraction rules together. Check definitions before matching periods.
2. With Python 3.11+ and curl, run `python3 -m pip install -r requirements.txt` and `python3 scripts/refresh.py`. This fetches the current HTML, checks both sets of national totals, coverage, claims and provider labels, then saves normalized JSON under `web/data/archive/`. The status index keeps each edition hash and original source checksum. Unchanged editions update only the successful check time. A revision within a month creates another edition. Failed validation keeps the published data in place.
3. Review `web/data/status.json`, run the checks below, and commit the configuration and archive together. Merge to main for GitHub Pages deployment. Keep `dist/` out of version control. For changes to scope update the [CoolCode catalogue and guide](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).

## Checks and preview

The build and data tests use checked-in files. Browsing a built page needs only HTTP serving.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server --directory dist 8000
```
