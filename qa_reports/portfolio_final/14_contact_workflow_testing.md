# Contact and newsletter

Input validation tests cover email, required fields, length boundaries, whitespace, affirmative consent and honeypot rejection. HTTP checks confirm native POST markup, required newsletter consent, and GET returning 405. The synthetic contact recovery scenario replaced `window.fetch` for the API in an isolated preview frame: two immediate submits caused one intercepted call; the injected 503 message appeared, the draft was retained and the submit control became enabled.

**BLOCKED:** real contact storage, newsletter duplicate storage, real transient connection recovery and any delivery. `/api/health` returned 503 with `database=unconfigured`. No valid payload was sent to any actual endpoint. Production contract is storage, not delivery by email.
