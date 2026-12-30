# Gate B · Build and supply chain

27 December 2026 · Restricted static candidate. The [Gate A audit](../studies/gate-a/Audit.md) and [baseline tree](../studies/gate-a/baseline-tree.tsv) remain historical evidence. This review retains the original visitor policies and closes the unexpected artifact gap. No hosting or account settings changed.

**30 December artwork follow-up.** The lock digest, scoped overrides, workflow and runtime dependencies are unchanged. The clean install rechecked the CycloneDX graph and returned zero npm advisories. The detailed archive, compatibility and repository-settings observations below belong to the 27 December audit. See [qualification](Checks.md) for the new build and [provenance](Provenance.md) for added drawings.

## Reproduce the checks

Use the pinned Node 26.15.1 and npm 11.21.3 on Linux. Prepare a clean checkout and run the following before the browser and fixture suites.

```sh
node scripts/inventory.mjs
npm ci --ignore-scripts --no-audit --no-fund
node scripts/advisories.mjs --test
node scripts/advisories.mjs --require-result
inventory=$(mktemp)
npm sbom --ignore-scripts --package-lock-only --sbom-format=cyclonedx > "$inventory"
node scripts/inventory.mjs --sbom "$inventory"
npm run check
./node_modules/.bin/tsc --noEmit
npm run build
node scripts/negative-controls.mjs
```

The [workflow](../.github/workflows/review.yml) repeats the build in a fresh output directory and compares sorted file digests. For the exact source tree use `git rev-parse HEAD HEAD^{tree}`. On Linux the comparable artifact digest is `find dist -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum`. Compare independent builds from the approved SHA before any later promotion. These checks are unsigned. They confer no deployment or release authority.

## Threats, controls and residual risk

| Boundary | Measured control | What still needs review |
| --- | --- | --- |
| Contributor to runner | [Preflight](../scripts/inventory.mjs) binds the lock, runtime pin, policy, mark, icon and notices to audited bytes. CI uses read-only contents, no checkout credential persistence or package cache, SHA-pinned actions and no deployment or upload. | A malicious change could alter both checker and inputs. Require independent review of workflows, generators, shaders, source and inventory changes. No secrets in checkouts, artifacts or reports. Escalate suspected leaks privately and rotate before considering separately approved history repair. |
| Build to static output | [Build guard](../scripts/check-build.mjs) permits eight HTML files, the approved public inventory and reachable Astro CSS, JavaScript and two exact local fonts. Checks navigation, fragments, local assets, restrictive policy bytes, noindex, closed release configuration, notices, crawler status, fixture markers and selected unsafe APIs. | The path and text checks target this generator’s output. Dynamic code, Markdown, obfuscated inputs and binary metadata still require human review. A successful check cannot establish absence of injection or secrets. |
| Visitor to contact | Only the two approved mail addresses are linked. No registration endpoint, third-party runtime calls or form collection. A visitor can initiate an email in their own software. | Confirm mailbox operators, safe intake, response handling, phishing and spam procedures. Review future processing, legal basis, consent, abuse limits, retention and transfers before any new intake. |
| Artifact to host | [Headers](../public/_headers) restrict execution and disable connections, forms, framing, sensitive permissions and referrer transmission. The site remains excluded from indexing. | Verify every actual HTTPS response, redirects, headers, errors, cache, logs and rollback under separate approval. Keep [release and disclosure plans](Launch.md) inactive. |

The [negative suite](../scripts/negative-controls.mjs) rejected 24 controlled mutations in a throwaway copy and accepted the restored digest. Cases include extra scripts, debug and map files, links, fixtures, sample credential patterns, external resources, inline handlers, forms, unauthorized indexing, altered policy and notice bytes, and a symlink. It never serves the mutated files.

Before updating [visitor media hashes](../scripts/visitor-media.json), verify each asset's creator, source, rights, metadata, rendering and accessibility. Regenerate deliberately with `node scripts/inventory.mjs --write-assets`, review the exact diff and rebuild. The checker restricts WebP chunk types. Inspect color profiles, JPEG and review media separately. Free or public access alone establishes no redistribution right.

## Dependency evidence and notices

The [package lock](../package-lock.json) retains SHA-256 `1f5e156d36d8f71cff8b55740392d0f9b658a0c6c9013a9cb79d4e86560321e7`. A fresh [npm CycloneDX export](https://docs.npmjs.com/cli/v11/commands/npm-sbom/) matched the [enriched SBOM](../studies/gate-a/baseline.cdx.json). Comparison normalizes creation time, UUID and npm's checkout-dependent display name and removes only added evidence properties and the manually recorded GSAP license from the comparison copy. All component versions, dependency edges, registry references, hashes and package URLs remain checked.

- **382 lock rows**, 12 direct, 370 transitive, 100 optional, 379 distinct components. Independently checked the SHA-512 of all 376 registry archives and read package and notice records without executing them. Six bundled entries inherit parent integrity. All 382 versions and license declarations matched. There were 24 prepare declarations, no explicit preinstall, install or postinstall commands and one optional install flag for fsevents. Root license or notice material was present on 326 rows. Resolve the 56 remaining rows separately before any distribution of package sources or binaries.
- **Fresh advisory review** found zero known vulnerabilities across this locked graph. The [advisory gate](../scripts/advisories.mjs) includes development and optional packages because some are bundled. High or critical findings block. Incomplete results explicitly warn locally and fail CI and required checks. The maintainer must review each affected path, exploitability and mitigation. Record owner, deadline and expiry for any proposed exception. No automatic waivers. Test the full graph again after every update.
- **SVG chain.** Resolving without the two scoped overrides in a disposable lock restored css-select 6.0.0, css-what 7.0.0 and domutils 3.2.2. npm then reported five affected entries, two high and three moderate. Keep css-select 7.0.0 and css-what 8.1.0 under SVGO 4.1.0 pending compatible upstream adoption. The [actual adapter and nine SVG selectors](../review/selectors.mjs) passed. These cross-major overrides require retesting at each update.
- **Runtime and compatibility.** [Node's release index](https://nodejs.org/dist/index.json) matched the [26 LTS schedule](https://github.com/nodejs/Release/blob/main/schedule.json), maintenance from 20 October 2027 and planned end 30 April 2029. Registry integrity matched all twelve direct dependencies. Nine direct versions matched latest. Retain TypeScript 6.0.3 because checker 0.9.12 accepts only majors 5 and 6. Hold Fontsource 6 until a new font and rights comparison. Vite 8.4.5 and Astro 7.5.3 share Rolldown 1.5.1. Retain this graph over the previously measured duplicate path with Vite 8.4.6. Revisit [resolution evidence](Stack.md) on updates.
- **Distribution.** See the [asset register](Provenance.md). The build checks both Latin font files and [OFL notices](../public/licenses/), Tailwind MIT notice and original GSAP and CSSPlugin banners. The [GSAP terms](https://gsap.com/community/standard-license/) cover integrated website use, require proprietary notices and restrict competing visual animation builders. No standalone vendor source or competing builder. Keep build tools outside deployment. Review MIT, Apache, MPL, BSD, ISC and applicable native component obligations before any broader distribution. No blanket license or ownership assignment.

## Workflow and owner decisions

The [review workflow](../.github/workflows/review.yml) targets pushes and pull requests for the current creative branch and main. A public repository and matching owner are required. Pull requests also require a public head. No privileged fork event or manual launch trigger. GitHub’s checkout 7.0.1 and setup-node 7.2.0 release refs matched the exact pins. Local YAML and shell validation and a public/private/missing visibility matrix checked design intent only. Verify each intended event in GitHub before requiring it. No hosted PR claim. Check exact commit status and every job, including the public cost guard. A skipped check is insufficient.

Before Stage 2 changes, GitHub reported a public personal repository, 535,988 KiB, unprotected main and creative heads, no visible rulesets, applicable rules or required checks. Gate A contained 380 tracked paths totaling 109,987,203 bytes, 73 commits ahead of main. Workflow defaults, CodeQL default setup and dependency alert endpoints returned 403. Secret scanning, push protection, access recovery, billing and audit access remain unverified. The [earlier governance and retention proposals](../studies/gate-a/Audit.md) still require founder review.

Do not enable owner enforcement, CODEOWNERS, an organizational transfer, external storage, disclosure publication, automated updates or scanning without approval. Verify contributors and chain of title privately with counsel. Maintain independent review without creating a self-approval deadlock. Evaluate weekly npm and Actions pull requests without automerge, a pinned dependency review with read-only contents and a separate CodeQL job with narrowly scoped security event permissions after cost and access review.
