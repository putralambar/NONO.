---
title: Reading a model evaluation
category: Research methodology
tags: [Evaluation, Classification]
updated: "2027-01-01"
summary: Three questions to ask before comparing headline accuracy.
publications: [news2026]
---
## Identify the test population

What will the model encounter after deployment? A random split can place near-duplicates of the same story in both training and test sets. For a news classifier, group related stories before splitting and keep an additional sample from a later period.

## Read the denominator

Record the number of examples behind each score. When two models differ by one percentage point on a sample of 100, that difference can come from a single correct decision. Compare their errors on the same items before interpreting the gap.

## Trace the split

Record the sampling dates, grouping key and preprocessing steps in a [[research-log]]. Fit preprocessing only on the training data.[^split]

[^split]: This includes any transformation that learns statistics from examples, such as a vocabulary threshold.
