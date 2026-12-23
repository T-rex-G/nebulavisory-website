---
title: Deterministic analysis & adversarial testing
figure: 1
verb: Challenge
kind: Research interest
caption: Several code paths meet at a shared library. An authorized test can help establish which path reaches the affected function.
summary: A rule can identify the same relationship every time it sees the same code. Whether that relationship creates an exposure in a running system is a separate question.
question: Can a request reach the affected function?
---

Two services depend on a library with a known defect. One uses the affected function. The other includes the library only in a build step. A version match alone cannot tell the teams which service to prioritize.

We’re interested in combining repeatable checks of code and build evidence with authorized adversarial testing. An agent could propose a path to examine. Independent validation would need to account for the actual settings, the limits of the test and anything left unobserved.
