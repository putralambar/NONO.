---
title: A minimal experiment log
category: Research methodology
tags: [Evaluation, Reproducibility]
updated: "2027-01-01"
summary: A short record to keep with a model run, from input versions to evaluation criteria.
---
## Before a run

Write down the question and the decision the experiment should inform. Assign a stable identifier to each input version and save the exact split procedure. Avoid copying restricted examples into a public log.

| Field | Record |
| --- | --- |
| Inputs | Source, license, version and exclusions |
| Split | Sampling unit, grouping rule and time boundaries |
| Model | Code revision, configuration and seed |
| Metrics | Definition, denominator and uncertainty |

## After a run

Keep failed configurations with a brief explanation. For each result, link the command, environment and output artifact. Check [[evaluation]] before summarizing performance.
