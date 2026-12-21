# Sovan Barik portfolio — QA executive summary

**Release verdict: NO-GO.** The inspected code builds and its automated suite passes. The authorized preview has no configured PostgreSQL instance, Make cannot verify production delivery without a deploy script, and essential browser/accessibility/performance coverage is incomplete. No deployment, push, merge, live form submission or AI inference was performed.

| Suite | Pass | Fail | Skip | Total |
| --- | ---: | ---: | ---: | ---: |
| Baseline without HTTP target | 8 | 0 | 5 | 13 |
| Baseline against Make development HTTP | 12 | 1 | 0 | 13 |
| Final against Make development HTTP | 15 | 0 | 0 | 15 |
| Final against isolated production HTTP | 15 | 0 | 0 | 15 |

The last two runs repeat the same 15 cases; they are not 30 distinct cases. The CSV tracks additional coverage and blockers separately. See [defects](defect_tracker.csv), [case matrix](test_case_matrix.csv), [JUnit](junit_results.xml) and [sign-off](18_final_qa_signoff.md).
