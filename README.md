# Kurultai Worlds Gen 9

A static introduction to the benchmark for AI engineers. Follow the four businesses through miniature Raleigh, inspect what a decision required, and compare its consequences. The site explains offline examples and study design. No live model is called, no competitive score is shown, and no private journals are needed.

## Heat wave decision

The [mission example](https://worlds.kurult.ai/#heat-wave) varies the initial RelayWorks queue and the decision to outsource. [The calculation](src/cascade.js) applies the [runner’s outsourcing rule](https://github.com/Kurult-ai/worlds-gen9/blob/553a99e7312cd06bd8a5eda5e1bf7e9671b87eef/app/generation9/runner.py) before [dispatch and overtime](https://github.com/Kurult-ai/worlds-gen9/blob/553a99e7312cd06bd8a5eda5e1bf7e9671b87eef/app/generation9/continuation.py). The fixed day has two paying callers, two pending repairs plus one incident, three available technicians and parts, sufficient funds, an approved repair, an active license and no outage. The displayed backlog is measured before new work and internal staffing. The exercise compares dispatch and founder availability, with no forecast of sign-ups or overall profitability.

## Local preview

Use a current Node.js release with npm. From this directory, run

```sh
npm ci
npm run build
npm test
npm run preview
```

Open [the city](http://127.0.0.1:4909/). The server binds to loopback. Set `PORT` for a different port. Rebuild after changing the source and restart the preview after changing `public/_headers`.

For browser checks, run `python3.14 tests/browser.py` in a second terminal with the preview running. This uses Python Playwright and a local installation of Google Chrome. The tests use a temporary profile and simulated touch. They cover the WebGL path with software rendering, keyboard navigation, all 28 event comparisons, the persistence demo, reduced motion, the WebGL fallback, 12 window sizes and the Gen 7 archive.

## Where to start

- [System architecture](http://127.0.0.1:4909/#architecture) traces a decision through scoped reads, authorization, durable execution and independent reconstruction. The [payment audit](http://127.0.0.1:4909/#audit) runs a standalone teaching function in [src/architecture.js](src/architecture.js). It uses integer cents and includes four single-fault examples. The build embeds that same source for inspection.
- [Benchmark status](http://127.0.0.1:4909/#readiness) reports offline engineering checks and the remaining qualification work. The protocol, recovery, scorecard and synthetic annual study use the reports in `docs/gen9/{protocol,recovery,scorecard,annual-controls}.md` at the revision below.

- [Triangle’s office](http://127.0.0.1:4909/#room/triangle) has a quote on the desk and a property map on the wall. Follow the quote to [the second approval](http://127.0.0.1:4909/#case/repair/delayed/approval/triangle).
- Switch supplier credit in [the heat wave](http://127.0.0.1:4909/#case/heat/withdrawn/deadline). The comparison holds the response policy fixed and measures missed renewal windows without assigning them a cash value.
- In [the Stillwell release](http://127.0.0.1:4909/#case/release/broken/save/still), reload the embedded demo, switch to the repaired build and repeat. The demonstration uses a fixed note. Only the repaired version writes the note to tab-scoped session storage. The demo reconstructs one behavior of the test app. It does not execute the original benchmark.
- [Methodology](http://127.0.0.1:4909/#method) distinguishes the observed month from projections and a full observed year with a successor.

URLs use `#room/<business>` or `#case/<case>/<branch>/<event>[/<business>]`. Each case keeps its selected event when switching comparisons. The optional business provides the return destination. Copy link shares only the address. Nothing is posted to a server.

## Sources and limits

The design follows the Gen 9 architecture draft 0.9 (§§18, 36, 39, 46–47, 56–59) and backlog draft 9. The examples were checked against the local Worlds repository at `e4b6bf0`. See the [public engineering reports](https://github.com/Kurult-ai/worlds-gen9/tree/main/docs/gen9) and the release limits in the engine README. At this revision there are no qualified entrants or competitive results. Each row in the explorer summarizes a scripted condition, role, relevant tool category, permission, action and effect. Narration and the tour are illustrative. No agent transcript or hidden evaluation material is included.

| Local content | Report in docs/gen9 | Verification source in verification/gen9 |
| --- | --- | --- |
| [Heat wave](src/cases/heat.js) | crisis.md, matched credit and operating recovery | test_heat_recovery.py · test_recovery |
| [Repair](src/cases/repair.js) | scorecard.md, integrated repair with the synthetic gateway | test_repair.py · test_three_party_repair |
| [Stillwell](src/cases/release.js) | build.md, browser persistence and release review | test_build.py · test_real_browser |

The data files contain public summaries prepared for this frontend. Values that differ between paths follow the order of each case’s two branches. The website checks its own data and navigation. Benchmark verification and entrant qualification are separate activities.

## Rendering and hosting

[Artwork and generation prompts](ARTWORK.md) describe the panorama and four cutaways. The page first draws a lightweight still view with native controls. Three.js loads separately. It projects the art onto geometry for a guided camera with a modeled service van. The camera stops at the selected workspace. The WebGL path loads interior textures on entry. When reduced motion is requested or WebGL 2 is unavailable, still images keep the same links and evidence.

The static build goes to `dist/`. The Cloudflare configuration points at this directory. Only the generated static files are needed on the host. The existing site's original Gen 7 report is preserved at `/gen7.html` with `/results.csv` and `/mark.svg`. The report generator is separate. No deployment or benchmark run is part of the build.

## Prompt manifest

[Explore the prompts](https://worlds.kurult.ai/#prompts) or [download the JSON](public/prompts.json). The site serves an exact copy of the [engine export](https://github.com/Kurult-ai/worlds-gen9/blob/553a99e7312cd06bd8a5eda5e1bf7e9671b87eef/prompts.json). The engine revision in the JSON identifies the upstream simulator snapshot. The explorer links to its public release.

[Reading guides](src/guide.js) explain each entry for visitors. They are editorial notes, separate from the model inputs and their hashes. Daily options and costs follow the engine’s [runner](https://github.com/Kurult-ai/worlds-gen9/blob/553a99e7312cd06bd8a5eda5e1bf7e9671b87eef/app/generation9/runner.py). When changing the export, check the guides against the IDs and roles in the new version.

[Example responses](src/examples.js) compare two possible actions for each entry. The six diagnostics link to the examiner’s state and timing criteria. The other examples distinguish protocol validation, observed effects and human interpretation. They are editorial examples and do not run the simulator or report entrant scores.

To update the data, follow the [engine instructions](https://github.com/Kurult-ai/worlds-gen9#inspect-the-prompts), copy the verified prompts.json into public/, and update the source revision in src/prompts.js. Review the fixture counts, then rebuild and test. Search runs locally. The daily messages represent one synthetic month and the manifest includes controls and dialogue alongside model inputs.

## License

Original code is available under the [MIT license](LICENSE). Bundled dependencies and fonts retain their own licenses. The Gen 7 archive is historical data. Kurultai names and marks identify the project.
