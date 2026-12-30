# Matched loopback measurements

Three cold contexts per document, size and build. Group order A/B, B/A, A/B. Cells give median (minimum–maximum) unless stated. Equal rounded values appear once. 390 × 844 at DPR 2 with touch emulation and 1440 × 900 at DPR 1 with mouse input.

A is Gate A at `e591226a955062eccdf7e0962945f6cee0a9ccaf`. B is Horizon at `67ea29d388e1a2e794f51b2a384c57010cb97c62`. Chromium 156.0.8078.79, AMD EPYC 9V45 96-Core Processor, x64, Debian GNU/Linux 13 (trixie), CPU quota in microseconds 200000 100000. ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver-5.0.0). Loopback, no compression or throttling. Fresh context per route.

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
| / | 390 | A | 349 | 127 | 279 (278–347) | 252 (244–284) | 0 |
| / | 390 | B | 338 | 127 | 245 (215–295) | 232 (192–232) | 0 |
| / | 1440 | A | 572 | 350 | 294 (266–370) | 428 (348–516) | 0.00168 |
| / | 1440 | B | 561 | 350 | 223 (209–226) | 288 (260–308) | 0.00285 |
| /company/ | 390 | A | 227 | 107 | 333 (247–393) | 300 (256–304) | 0 |
| /company/ | 390 | B | 241 | 129 | 276 (256–314) | 236 (228–320) | 0 |
| /company/ | 1440 | A | 266 | 147 | 368 (304–414) | 356 (340–420) | 0.00069 |
| /company/ | 1440 | B | 281 | 168 | 326 (290–343) | 340 (332–400) | 0.00118 |
| /technology/ | 390 | A | 139 | 2 | 197 (193–232) | 196 (180–220) | 0 |
| /technology/ | 390 | B | 147 | 26 | 245 (187–387) | 196 (180–316) | 0 |
| /technology/ | 1440 | A | 139 | 2 | 223 (217–224) | 244 (216–264) | 0.03924 |
| /technology/ | 1440 | B | 174 | 52 | 382 (291–411) | 404 (296–404) | 0.02015 |
| /research/ | 390 | A | 187 | 80 | 244 (218–249) | 212 (164–248) | 0 |
| /research/ | 390 | B | 177 | 75 | 254 (189–339) | 200 (152–300) | 0 |
| /research/ | 1440 | A | 286 | 179 | 200 (181–249) | 216 (212–244) | 0.00093 |
| /research/ | 1440 | B | 235 | 134 | 275 (257–276) | 280 (248–296) | 0.00121 |
| /trust/ | 390 | A | 103 | 2 | 178 (159–201) | 144 (112–176) | 0 |
| /trust/ | 390 | B | 90 | 2 | 161 (143–212) | 136 (116–160) | 0 |
| /trust/ | 1440 | A | 103 | 2 | 206 (202–240) | 160 (132–164) | 0.00242 |
| /trust/ | 1440 | B | 90 | 2 | 263 (164–272) | 244 (120–260) | 0.00253 |
| /contact/ | 390 | A | 100 | 2 | 185 (140–213) | 128 (112–132) | 0 |
| /contact/ | 390 | B | 89 | 2 | 180 (174–192) | 168 (136–176) | 0 |
| /contact/ | 1440 | A | 100 | 2 | 172 (135–210) | 156 (140–188) | 0.00111 |
| /contact/ | 1440 | B | 89 | 2 | 200 (133–228) | 192 (104–216) | 0.00112 |
| /early-access/ | 390 | A | 94 | 2 | 171 (151–181) | 152 (128–168) | 0 |
| /early-access/ | 390 | B | 85 | 2 | 176 (171–194) | 148 (120–160) | 0 |
| /early-access/ | 1440 | A | 94 | 2 | 168 (165–212) | 156 (152–180) | 0.00315 |
| /early-access/ | 1440 | B | 85 | 2 | 225 (129–282) | 172 (120–196) | 0.00315 |
| 404 | 390 | A | 95 | 2 | 162 (153–210) | 132 (100–164) | 0 |
| 404 | 390 | B | 86 | 2 | 172 (140–204) | 116 (112–124) | 0 |
| 404 | 1440 | A | 95 | 2 | 179 (161–185) | 148 (136–148) | 0.00114 |
| 404 | 1440 | B | 86 | 2 | 178 (174–256) | 144 (120–196) | 0.00114 |

A had 19 long tasks across all windows. Largest observed task was 174 ms on /company/ at 390 px in run 2, starting 128 ms after navigation.

B had 13 long tasks across all windows. Largest observed task was 158 ms on /company/ at 1440 px in run 3, starting 45 ms after navigation.

## Work and frame cadence

Home intro samples the first six seconds after readiness. Playback also covers the natural end of each opening. Entry jumps to the premise and includes 750 ms of setup. Scroll then drives all four chapters over six seconds. Company startup observes 3.35 s after controls appear. Opening, 20-step rotation and reassembly include settling time.

Task share uses renderer main-thread tasks divided by elapsed time. Display counts use headless Chromium Display::FrameDisplayed trace events. Callback gaps use independent animation requests. These are browser measurements. Hardware screen presentation, energy and GPU memory remain unmeasured. Gaps include deliberate holds. Long tasks give count and largest duration across three visits.

| px | Build | Phase | Duration ms | Task ms | Task % | Display count | Display p95 ms | Callback p95 ms | Callback gaps >50 ms | Long tasks · max ms |
|---|---|---|---|---|---|---|---|---|---|---|
| 390 | A | intro | 6005 (6003–6006) | 776 (652–787) | 12.9 (10.9–13.1) | 361 (348–361) | 18.8 (18.2–19.9) | 16.7 (16.7–16.8) | 0 (0–2) | 0 |
| 390 | B | intro | 6006 (6003–6010) | 407 (342–411) | 6.8 (5.7–6.8) | 360 (360–362) | 18.1 (17.6–18.4) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | A | playback | 9342 (8847–9386) | 1111 (922–1239) | 11.9 (10.4–13.2) | 532 (523–533) | 18.2 (18.1–19.0) | — | — | 1 · 64 |
| 390 | B | playback | 6209 (6130–6211) | 430 (369–436) | 6.9 (5.9–7.1) | 370 (369–373) | 18.1 (17.6–18.4) | — | — | 0 |
| 390 | A | entry | 757 (755–768) | 66 (63–83) | 8.7 (8.4–10.8) | 1 | 0.0 | 16.8 (16.7–16.8) | 0 | 1 · 59 |
| 390 | B | entry | 758 (754–760) | 25 (21–31) | 3.3 (2.8–4.1) | 2 (2–3) | 16.9 (11.3–17.1) | 16.7 | 0 | 0 |
| 390 | A | scroll | 6025 (6023–6032) | 2106 (2071–2441) | 35.0 (34.4–40.5) | 356 (345–360) | 25.2 (18.3–25.6) | 16.7 (16.7–16.8) | 0 (0–3) | 4 · 64 |
| 390 | B | scroll | 6033 (6024–6047) | 856 (752–1049) | 14.2 (12.5–17.4) | 357 (355–357) | 18.8 (18.3–20.1) | 16.8 | 1 (0–1) | 2 · 79 |
| 1440 | A | intro | 6005 (6003–6005) | 496 (458–550) | 8.3 (7.6–9.2) | 265 (230–279) | 32.2 (29.1–37.4) | 33.4 | 3 | 1 · 52 |
| 1440 | B | intro | 6004 (6003–6010) | 376 (368–545) | 6.3 (6.1–9.1) | 359 (358–359) | 20.2 (19.3–20.8) | 16.8 | 1 (0–1) | 0 |
| 1440 | A | playback | 8866 (8834–9340) | 725 (719–903) | 8.2 (8.1–9.7) | 435 (405–450) | 31.3 (28.0–33.6) | — | — | 1 · 52 |
| 1440 | B | playback | 6217 (6210–6219) | 404 (397–569) | 6.5 (6.4–9.2) | 369 (368–370) | 20.2 (19.2–20.7) | — | — | 0 |
| 1440 | A | entry | 756 (755–756) | 96 (95–120) | 12.7 (12.6–15.9) | 2 (2–3) | 12.7 (10.5–109.5) | 16.8 (16.7–16.8) | 1 | 3 · 105 |
| 1440 | B | entry | 755 (754–755) | 32 (24–40) | 4.2 (3.2–5.3) | 2 | 16.5 (10.7–27.0) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | A | scroll | 6031 (6021–6036) | 3280 (3095–3503) | 54.4 (51.3–58.2) | 355 (354–356) | 19.2 (19.1–20.5) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | B | scroll | 6032 (6032–6033) | 1307 (1260–1368) | 21.7 (20.9–22.7) | 358 (358–359) | 19.1 (19.0–19.2) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | A | startup | 3360 (3359–3361) | 155 (149–167) | 4.6 (4.4–5.0) | 49 (49–50) | 17.6 (17.4–17.7) | 16.7 (16.7–16.8) | 0 (0–1) | 0 |
| 390 | B | startup | 3358 (3358–3362) | 168 (163–195) | 5.0 (4.8–5.8) | 38 (38–44) | 18.9 (18.4–29.7) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | A | open | 1907 (1902–1999) | 179 (160–184) | 8.9 (8.4–9.7) | 51 (50–51) | 19.8 (19.4–22.0) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | B | open | 1912 (1906–1940) | 333 (325–383) | 17.5 (16.8–20.1) | 51 | 20.0 (19.8–20.7) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | A | drag | 1821 (1804–1939) | 158 (118–190) | 8.7 (6.5–9.8) | 58 (58–61) | 19.6 (18.1–30.2) | 16.7 (16.7–16.8) | 0 | 0 |
| 390 | B | drag | 1824 (1818–1881) | 410 (376–441) | 22.5 (20.7–23.5) | 63 (63–64) | 18.1 (17.7–18.2) | 16.8 (16.7–16.8) | 0 | 0 |
| 390 | A | close | 1448 (1447–1450) | 164 (134–187) | 11.3 (9.3–12.9) | 56 (52–56) | 19.0 (18.8–19.1) | 16.8 (16.7–16.8) | 0 (0–1) | 0 |
| 390 | B | close | 1452 (1447–1460) | 186 (160–186) | 12.8 (11.0–12.9) | 52 | 18.8 (17.2–19.3) | 16.7 | 0 | 0 |
| 1440 | A | startup | 3357 (3356–3364) | 246 (212–272) | 7.3 (6.3–8.1) | 53 (52–57) | 20.3 (20.1–20.8) | 16.8 (16.7–16.8) | 0 | 0 |
| 1440 | B | startup | 3362 (3360–3364) | 199 (187–331) | 5.9 (5.6–9.8) | 42 (39–44) | 18.5 (18.0–20.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | A | open | 1897 (1891–1905) | 215 (197–271) | 11.3 (10.4–14.3) | 51 (51–52) | 19.5 (18.8–22.7) | 16.7 (16.7–16.8) | 0 (0–1) | 0 |
| 1440 | B | open | 1897 (1888–1899) | 487 (414–487) | 25.7 (21.8–25.8) | 51 | 21.6 (20.2–22.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | A | drag | 1803 (1801–1807) | 252 (233–253) | 14.0 (12.9–14.0) | 66 | 18.8 (18.7–19.3) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | B | drag | 1813 (1799–1824) | 722 (717–765) | 39.6 (39.5–42.5) | 71 (70–71) | 18.6 (18.6–20.7) | 16.8 | 0 | 0 |
| 1440 | A | close | 1449 (1430–1452) | 214 (205–233) | 14.8 (14.3–16.0) | 55 (53–55) | 20.4 (18.5–21.4) | 16.7 (16.7–16.8) | 0 | 0 |
| 1440 | B | close | 1442 (1442–1455) | 290 (280–345) | 19.9 (19.4–23.9) | 53 | 19.3 (18.8–19.6) | 16.7 (16.7–16.8) | 0 | 0 |

## Recovery and input

Company click times span input event to next animation opportunity, in open / close order. Home extra measures any additional bytes through the last chapter. The two idle counts sum page callbacks over settled and offscreen windows respectively. Home samples 1.6 s after a 2.6 s settle and Company samples 600 ms after startup. Both sample one second away. Heap is renderer JS usage after explicit garbage collection.

| Route | px | Build | Path · canvas px | Home extra KiB | Sphere first callback ms | Click ms | Calls rest / away | JS heap MiB |
|---|---|---|---|---|---|---|---|---|
| / | 390 | A | canvas2d · 708×590 | 0 | — | — | 0 / 0 | 2.9 |
| / | 390 | B | blend · 708×590 | 212 | — | — | 0 / 0 | 2.6 |
| / | 1440 | A | canvas2d · 960×800 | 0 | — | — | 0 / 0 | 2.8 |
| / | 1440 | B | blend · 960×800 | 568 | — | — | 0 / 0 | 2.6 |
| /company/ | 390 | A | canvas2d · 540×540 | — | 300 (189–329) | 30 (25–30) / 31 (30–31) | 0 / 0 | 2.2 |
| /company/ | 390 | B | canvas2d · 760×456 | — | 228 (218–282) | 29 (29–37) / 30 | 0 / 0 | 2.3 |
| /company/ | 1440 | A | canvas2d · 792×792 | — | 261 (247–316) | 10 (8–13) / 16 (15–16) | 0 / 0 | 2.2 |
| /company/ | 1440 | B | canvas2d · 949×569 | — | 282 (232–298) | 13 (12–14) / 18 (18–20) | 0 / 0 | 2.2 |
