# Matched loopback measurements

[See the final Technology font correction and 12-visit follow-up](../Checks.md#performance). The two original Technology rows per width below preserve the observed shift before the correction. The other seven routes match the final compiled files.

Three cold contexts per document, size and build. Group order A/B, B/A, A/B. Cells give median (minimum–maximum) unless stated. Equal rounded values appear once. 390 × 844 at DPR 2 with touch emulation and 1440 × 900 at DPR 1 with mouse input.

A is Gate A at `e591226a955062eccdf7e0962945f6cee0a9ccaf`. B is Horizon at `099bf260a0664bf3f2953e2432bb875733cf2e7a`. Chromium 156.0.8078.79, AMD EPYC 9V45 96-Core Processor, x64, Debian GNU/Linux 13 (trixie), CPU quota in microseconds 200000 100000. ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver-5.0.0). Loopback, no compression or throttling. Fresh context per route.

In two clean checkouts use npm ci --ignore-scripts and npm run build. Run node tests/serve.mjs for B. Use the same server with port 4326 replaced by 4342 for A. In B with CHROMIUM_PATH set, run the commands below on a quiet host.

~~~sh
node scripts/matched.mjs > visits.jsonl
node scripts/matched.mjs --report visits.jsonl > Comparison.md
~~~

The raw log records individual visits, including motion enabled by default, the active rendering path, image sizes, per-phase counters and long task timings. Headless Chromium uses default CPU speed. Fresh contexts can still share host and browser process caches. These small samples support a design comparison only.

## First view

Body includes the document and resource bodies, excluding headers. Visual KiB totals image file bodies. Nav spans the navigation request through load and font readiness. LCP and unexpected layout shifts cover the observed opening window only. Reading pages have 550 ms of observation after font readiness.

| Route | px | Build | Body KiB | Visual KiB | Nav ms | LCP ms | Max shift sum |
|---|---|---|---|---|---|---|---|
| / | 390 | A | 349 | 127 | 188 (132–273) | 240 (168–292) | 0 |
| / | 390 | B | 349 | 127 | 268 (213–272) | 248 (180–308) | 0 |
| / | 1440 | A | 572 | 350 | 206 (205–258) | 268 (244–344) | 0.00104 |
| / | 1440 | B | 572 | 350 | 214 (181–220) | 236 (212–316) | 0.00283 |
| /company/ | 390 | A | 227 | 107 | 229 (217–239) | 168 (148–248) | 0 |
| /company/ | 390 | B | 241 | 129 | 256 (253–270) | 244 (200–256) | 0 |
| /company/ | 1440 | A | 266 | 147 | 283 (187–298) | 252 (220–292) | 0.00068 |
| /company/ | 1440 | B | 280 | 168 | 231 (216–299) | 288 (280–308) | 0.00118 |
| /technology/ | 390 | A | 139 | 2 | 199 (190–227) | 164 (164–172) | 0 |
| /technology/ | 390 | B | 166 | 43 | 203 (167–212) | 192 (152–216) | 0 |
| /technology/ | 1440 | A | 139 | 2 | 211 (157–224) | 220 (176–224) | 0.03924 |
| /technology/ | 1440 | B | 271 | 148 | 243 (219–284) | 228 (204–272) | 0.07057 |
| /research/ | 390 | A | 187 | 80 | 166 (152–190) | 176 (160–188) | 0 |
| /research/ | 390 | B | 150 | 47 | 157 (151–247) | 160 (144–240) | 0 |
| /research/ | 1440 | A | 286 | 179 | 189 (181–197) | 204 (200–228) | 0.00093 |
| /research/ | 1440 | B | 315 | 213 | 222 (195–271) | 228 (200–296) | 0.00121 |
| /trust/ | 390 | A | 103 | 2 | 150 (134–178) | 108 (104–124) | 0 |
| /trust/ | 390 | B | 92 | 2 | 144 (128–144) | 124 (112–136) | 0 |
| /trust/ | 1440 | A | 103 | 2 | 129 (107–219) | 140 (120–192) | 0.00242 |
| /trust/ | 1440 | B | 92 | 2 | 180 (159–201) | 172 (140–196) | 0.00253 |
| /contact/ | 390 | A | 100 | 2 | 148 (131–200) | 116 (104–184) | 0 |
| /contact/ | 390 | B | 91 | 2 | 158 (112–223) | 104 (100–200) | 0 |
| /contact/ | 1440 | A | 100 | 2 | 203 (184–219) | 192 (172–204) | 0.00111 |
| /contact/ | 1440 | B | 91 | 2 | 160 (158–211) | 144 (116–188) | 0.00112 |
| /early-access/ | 390 | A | 94 | 2 | 157 (123–176) | 152 (104–160) | 0 |
| /early-access/ | 390 | B | 87 | 2 | 186 (126–196) | 136 (100–172) | 0 |
| /early-access/ | 1440 | A | 94 | 2 | 169 (164–188) | 148 (120–160) | 0.00316 |
| /early-access/ | 1440 | B | 87 | 2 | 153 (150–181) | 120 (108–160) | 0.00315 |
| 404 | 390 | A | 95 | 2 | 148 (140–158) | 124 (120–156) | 0 |
| 404 | 390 | B | 88 | 2 | 175 (174–219) | 140 (108–188) | 0 |
| 404 | 1440 | A | 95 | 2 | 126 (113–160) | 116 (100–144) | 0.00114 |
| 404 | 1440 | B | 88 | 2 | 151 (139–153) | 144 (120–148) | 0.00114 |

A had 14 long tasks across all windows. Largest observed task was 105 ms on /company/ at 1440 px in run 2, starting 108 ms after navigation.

B had 8 long tasks across all windows. Largest observed task was 136 ms on /company/ at 1440 px in run 3, starting 45 ms after navigation.

## Work and frame cadence

Home intro samples the first six seconds after readiness. Playback also covers the natural end of each opening. Entry jumps to the premise and includes 750 ms of setup. Scroll then drives all four chapters over six seconds. Company startup observes 3.35 s after controls appear. Opening, 20-step rotation and reassembly include settling time.

Task share uses renderer main-thread tasks divided by elapsed time. Display counts use headless Chromium Display::FrameDisplayed trace events. Callback gaps use independent animation requests. These are browser measurements. Hardware screen presentation, energy and GPU memory remain unmeasured. Gaps include deliberate holds. Long tasks give count and largest duration across three visits.

| px | Build | Phase | Duration ms | Task ms | Task % | Display count | Display p95 ms | Callback p95 ms | Callback gaps >50 ms | Long tasks · max ms |
|---|---|---|---|---|---|---|---|---|---|---|
| 390 | A | intro | 6004 (6003–6008) | 547 (456–558) | 9.1 (7.6–9.3) | 360 (356–360) | 18.6 (18.1–18.7) | 16.8 (16.7–16.8) | 1 (0–1) | 1 · 65 |
| 390 | B | intro | 6004 (6003–6006) | 331 (330–419) | 5.5 (5.5–7.0) | 361 (360–362) | 17.8 (17.8–18.4) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | A | playback | 9351 (9328–9359) | 776 (644–793) | 8.3 (6.9–8.5) | 535 (528–540) | 18.1 (17.9–18.3) | — | — | 1 · 65 |
| 390 | B | playback | 6069 (6039–6234) | 354 (353–444) | 5.8 (5.7–7.3) | 364 (364–372) | 17.8 (17.8–18.4) | — | — | 0 |
| 390 | A | entry | 754 (754–755) | 53 (47–68) | 7.0 (6.2–9.0) | 1 | 0.0 | 16.8 (16.7–16.8) | 0 | 1 · 58 |
| 390 | B | entry | 754 (753–773) | 16 (13–28) | 2.2 (1.7–3.6) | 2 (2–4) | 16.3 (9.0–17.9) | 16.7 | 0 | 0 |
| 390 | A | scroll | 6031 (6028–6042) | 1637 (1585–2014) | 27.1 (26.3–33.3) | 360 (349–360) | 23.9 (22.9–24.1) | 16.8 (16.7–16.8) | 0 (0–1) | 2 · 67 |
| 390 | B | scroll | 6032 (6025–6033) | 725 (710–832) | 12.0 (11.8–13.8) | 359 | 18.3 (17.3–18.9) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | A | intro | 6005 (6003–6009) | 432 (431–442) | 7.2 (7.2–7.3) | 288 (249–305) | 28.9 (26.8–32.6) | 33.4 | 2 (2–3) | 0 |
| 1440 | B | intro | 6004 (6004–6005) | 347 (298–388) | 5.8 (5.0–6.5) | 358 (358–359) | 19.9 (19.7–20.1) | 16.8 | 1 | 0 |
| 1440 | A | playback | 9333 (9326–9348) | 640 (635–690) | 6.9 (6.8–7.4) | 467 (429–485) | 28.4 (26.2–31.2) | — | — | 0 |
| 1440 | B | playback | 6206 (6122–6214) | 369 (327–410) | 5.9 (5.3–6.7) | 367 (366–369) | 19.8 (19.7–20.0) | — | — | 0 |
| 1440 | A | entry | 754 (754–845) | 85 (73–94) | 11.1 (9.7–11.3) | 1 | 0.0 | 16.8 (16.7–16.8) | 1 | 3 · 85 |
| 1440 | B | entry | 755 (753–755) | 21 (17–33) | 2.7 (2.3–4.4) | 2 (2–3) | 21.3 (10.4–40.5) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | A | scroll | 6025 (6024–6038) | 2696 (2665–2773) | 44.6 (44.2–46.0) | 359 (358–359) | 18.5 (18.5–19.3) | 16.8 | 0 | 0 |
| 1440 | B | scroll | 6030 (6022–6033) | 1366 (1325–1432) | 22.7 (22.0–23.8) | 359 (358–359) | 19.1 (18.6–20.1) | 16.8 | 0 | 0 |
| 390 | A | startup | 3360 (3359–3360) | 128 (124–137) | 3.8 (3.7–4.1) | 51 (47–54) | 18.7 (17.4–21.0) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | B | startup | 3357 (3354–3360) | 127 (119–143) | 3.8 (3.5–4.3) | 41 (40–42) | 17.4 (17.3–17.4) | 16.7 | 0 | 0 |
| 390 | A | open | 1908 (1900–1914) | 143 (140–147) | 7.5 (7.3–7.7) | 51 | 20.7 (19.9–20.9) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | B | open | 1896 (1895–1919) | 195 (180–250) | 10.3 (9.5–13.1) | 51 | 18.5 (17.8–21.3) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | A | drag | 1815 (1813–1828) | 113 (106–130) | 6.2 (5.9–7.1) | 58 | 18.8 (18.3–32.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | B | drag | 1810 (1809–1823) | 227 (224–281) | 12.5 (12.4–15.4) | 63 | 18.3 (17.8–18.8) | 16.8 | 0 | 0 |
| 390 | A | close | 1460 (1448–1461) | 130 (107–132) | 9.0 (7.3–9.1) | 55 | 19.2 (18.7–20.5) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | B | close | 1453 (1450–1459) | 162 (148–176) | 11.1 (10.2–12.1) | 52 | 18.7 (18.3–20.2) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | A | startup | 3356 (3356–3358) | 172 (154–183) | 5.1 (4.6–5.5) | 53 (52–54) | 17.8 (17.4–23.3) | 16.8 (16.7–16.8) | 0 (0–1) | 0 |
| 1440 | B | startup | 3357 (3355–3358) | 178 (178–306) | 5.3 (5.3–9.1) | 43 (42–45) | 18.0 (17.9–21.9) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | A | open | 1894 (1882–1928) | 192 (185–219) | 10.2 (9.6–11.6) | 52 (51–52) | 22.8 (21.8–23.4) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | B | open | 1894 (1882–1896) | 289 (287–304) | 15.3 (15.2–16.0) | 51 | 20.1 (18.3–20.5) | 16.7 (16.7–16.8) | 0 (0–1) | 0 |
| 1440 | A | drag | 1792 (1791–1798) | 212 (205–217) | 11.8 (11.4–12.1) | 66 (66–67) | 18.1 (17.7–18.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | B | drag | 1794 (1791–1806) | 429 (412–441) | 23.7 (23.0–24.6) | 71 (70–71) | 18.1 (18.0–18.3) | 16.7 | 0 | 0 |
| 1440 | A | close | 1430 (1429–1432) | 196 (160–199) | 13.7 (11.2–13.9) | 54 (54–55) | 19.3 (19.1–20.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | B | close | 1444 (1431–1445) | 264 (254–288) | 18.3 (17.6–20.1) | 53 (52–53) | 18.4 (18.0–18.6) | 16.7 (16.7–16.8) | 0 | 0 |

## Recovery and input

Company click times span input event to next animation opportunity, in open / close order. Home extra measures any additional bytes through the last chapter. The two idle counts sum page callbacks over settled and offscreen windows respectively. Home samples 1.6 s after a 2.6 s settle and Company samples 600 ms after startup. Both sample one second away. Heap is renderer JS usage after explicit garbage collection.

| Route | px | Build | Path · canvas px | Home extra KiB | Sphere first callback ms | Click ms | Calls rest / away | JS heap MiB |
|---|---|---|---|---|---|---|---|---|
| / | 390 | A | canvas2d · 708×590 | 0 | — | — | 0 / 0 | 2.9 |
| / | 390 | B | blend · 708×590 | 300 | — | — | 0 / 0 | 2.6 |
| / | 1440 | A | canvas2d · 960×800 | 0 | — | — | 0 / 0 | 2.8 |
| / | 1440 | B | blend · 960×800 | 963 | — | — | 0 / 0 | 2.6 |
| /company/ | 390 | A | canvas2d · 540×540 | — | 191 (187–192) | 29 / 31 (30–31) | 0 / 0 | 2.2 |
| /company/ | 390 | B | canvas2d · 760×456 | — | 235 (205–247) | 31 (31–32) / 30 (29–32) | 0 / 0 | 2.2 |
| /company/ | 1440 | A | canvas2d · 792×792 | — | 250 (219–308) | 14 (13–15) / 17 | 0 / 0 | 2.2 |
| /company/ | 1440 | B | canvas2d · 949×569 | — | 204 (194–286) | 13 (12–14) / 20 (19–20) | 0 / 0 | 2.2 |
