---
title: Deterministic analysis
figure: 1
kind: Research interest
caption: In this pair of test cases, the raised key marks the only input that changes.
summary: The same rule can flag two pieces of code even when only one accepts untrusted input. Which differences should change the result?
question: How could we test a warning?
---

Compare two controlled examples. Give one a fixed value and let the other accept it from outside. Keep the rest of the program and its settings the same.

An authorized adversarial test could check each prediction independently. If the two checks disagree, the useful result is the smallest example that reproduces the disagreement.
