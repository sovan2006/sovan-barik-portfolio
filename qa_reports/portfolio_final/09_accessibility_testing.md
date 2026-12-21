# Accessibility testing

**PASS (limited):** Duplicate bypass controls targeting `#root` and `#main` became one link targeting the focusable main landmark. The final HTTP suite enforces one main skip link and exactly one H1 on all 22 routes. The iframe and native dialogs have accessible names in the sampled UI; dismiss behavior passed with synthetic cancel. Source provides focus styles, inert passive frames, form labels and live status.

**Automated contrast remediation:** axe-core 4.10.3 at approximately 1071 CSS pixels reported white text on the homepage's light collaboration CTA (1.19:1) and orange text on the About case-study label (4.05:1). The CTA now explicitly uses dark ink, and the About label uses a lighter orange. Retest on `/`, `/about`, `/contact`, `/projects`, `/services`, `/blogs` and the DocuMind case study reported zero axe violations for the enabled WCAG A/AA tags; every scan still had incomplete `aria-valid-attr-value` and `color-contrast` checks. Embedded documents were excluded.

**BLOCKED:** trusted Tab/Escape and focus-trap traversal, assistive-technology verification and a complete contrast/target-size audit. Do not infer WCAG 2.2 AA conformance from these results.
