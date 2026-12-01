# Research Radar · UKRI + EU + ARIA

[简体中文](README.zh-CN.md)

[Open the online site in English](https://research-radar-ukri-eu-aria.sappyeel66.chatgpt.site/?lang=en) · [打开中文网站](https://research-radar-ukri-eu-aria.sappyeel66.chatgpt.site/?lang=zh)

The online site is currently available to the site owner's ChatGPT account.

Research Radar is a bilingual research funding workspace for exploring public project records from UKRI Gateway to Research, EU CORDIS and ARIA. You can compare projects and export evidence for analysis in ChatGPT.

© 2026 Xue Yong @ University of Liverpool · [xue.yong@liverpool.ac.uk](mailto:xue.yong@liverpool.ac.uk)

## Run locally

After cloning the repository, use Node.js 22.13 or later and run these commands from the project directory.

```bash
npm run install:ci
npm run dev -- --host 127.0.0.1 --port 3109
```

Open the app once the server starts. [Open Research Radar](http://127.0.0.1:3109)

The application server handles live searches, project details and evidence export. It needs internet access to fetch public records.

## Find and compare projects

1. Select UKRI, EU CORDIS or ARIA. Enter English keywords or choose a topic button.
2. Search across UKRI or select AHRC, BBSRC, EPSRC, ESRC, MRC, NERC, STFC or Innovate UK. The Research England entry links to its official allocations and funded projects.
3. Use the filters available for the selected source. UKRI and CORDIS offer start-year filters. ARIA offers programme and opportunity-space filters.
4. Open projects to view abstracts, public outputs and official records. Add up to eight projects to your analysis basket.
5. Open **ChatGPT analysis**, enter an optional question and select **Copy for ChatGPT**.
6. Select **Open ChatGPT** and paste the prompt and evidence into the conversation. If clipboard access is unavailable, Research Radar downloads the prompt as a file.

Export the current page as CSV or download the full evidence bundle. UKRI and CORDIS also offer annual statistics in JSON. The UKRI export identifies the funder for each project. Your browser stores the language preference and basket. Project titles, organisation names, abstracts and outputs retain the original wording from the public records.

## Search by researcher or organisation

- For UKRI, enter an English name under **Search by person name** or **Search by university / organisation**, select **Find** and choose an official record. You can combine both filters with funder, keyword, year, type and status.
- UKRI entries with distinct official IDs remain separate even when names match. You can page through candidates and open their official records. The organisation search prioritises candidates with registration or regional details. Results depend on the current funder filters and the public coverage of Gateway to Research.
- For CORDIS, enter a university or organisation's official name and select **Search organisation projects**. Results include projects it coordinates or participates in. Individual researcher filtering is unavailable for CORDIS.
- For ARIA, use the keyword box to search team member and organisation names listed in the public directory.
- Adding a researcher or organisation keeps the current project filters. Select **Include all years, types and statuses** to broaden the search. Select **×** next to a selected name to clear that filter.

## How to interpret the data

- The ARIA index uses the agency's funded projects and opportunity seeds pages. Results cover the public pages Research Radar reads, and it caches the index for about 30 minutes. Project amounts appear when ARIA publishes them explicitly and are shown in GBP. Annual trends use start dates from UKRI and CORDIS. ARIA's public project pages report dates inconsistently. ARIA project and funding opportunity links lead to official pages.
- UKRI annual counts come from the Gateway to Research API's year facet and cover public project records for the selected funders. Research Radar queries CORDIS separately for each year's complete matching count. Both annual series cover all matching results independently of pagination.
- The denominator for annual comparisons keeps the funder, project type, status, year and EU framework filters, while omitting keyword, researcher, university and coordinator filters.
- Years refer to project starts. Treat the current year's count as partial. Funding decision dates, actual spending and application success rates require separate data.
- UKRI groups projects by researcher ID and distinguishes lead and co-participant roles. Researchers with different IDs remain distinct, and projects without a researcher ID appear separately.
- CORDIS groups projects by coordinating organisation ID so you can view an organisation's coordinated projects across years. The group identifies the organisation.
- UKRI and ARIA report amounts in GBP. CORDIS reports EU contributions in EUR. Totals use the published amounts on the current page. Transferred projects may appear more than once.
- CORDIS uses `SIGNED` for the contract status. Check project dates separately for activity. The date at the top of the page is the latest update among the records on that page. An output date reflects its record update.
- Abstracts describe planned research. Consult full papers before drawing scientific conclusions from linked titles and metadata. Check other sources for outputs when a project record lists none.
- The basket holds up to eight projects and includes the first 18 outputs per project. The server retrieves evidence directly from each source when preparing the bundle.
- Use hand-picked projects, including projects from different sources, as examples. The bundle's annual statistics describe the selected source and current search filters.
- Search uses keywords. Enter English terms directly and try synonyms to check coverage.
- UKRI and CORDIS searches are cached for about 10 minutes. The app fetches records on demand. You can browse the first 10,000 results, while annual counts cover the full result set.
- Treat potential research opportunities as hypotheses. Check current funding strategies, open calls and relevant literature before applying.

## Development and tests

```bash
npm run build
node node_modules/typescript/bin/tsc --noEmit
node --test tests/investigators.test.mjs tests/language.test.mjs tests/entities.test.mjs
RADAR_TEST_BASE_URL=http://127.0.0.1:3109 node --test tests/catalogues-live.test.mjs
```

Start the local server before running the live API integration tests. The `/api/brief` endpoint prepares the prompt and evidence. Analysis takes place in the ChatGPT conversation you open.

## Official sources

- [UKRI Gateway to Research](https://gtr.ukri.org/)
- [UKRI Gateway to Research API](https://gtr.ukri.org/swagger)
- [UKRI councils](https://www.ukri.org/councils/)
- [Research England funding and projects](https://www.ukri.org/what-we-do/what-we-have-funded/research-england/)
- [CORDIS search guide](https://cordis.europa.eu/about/search)
- [CORDIS data services](https://cordis.europa.eu/about/services)
- [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/)
- [ARIA opportunity spaces and projects](https://aria.org.uk/opportunity-spaces)
- [ARIA funding opportunities](https://aria.org.uk/funding-opportunities)

Project records and exports retain their original source links.
