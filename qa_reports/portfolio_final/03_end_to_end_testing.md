# End-to-end journeys

| Journey | Evidence | Status |
| --- | --- | --- |
| Recruiter | Browser: gallery → all projects → case study with architecture → back/forward. Repository and contact destinations returned HTTP success separately. | Partial; external tab not exercised |
| Demonstration | Browser: toggle interaction, expand existing iframe, cancel, refresh and inject error → capture fallback. | Portfolio controls PASS; remote interaction and exact scroll restoration not signed off |
| Internship | About and all seven attached resources returned 200 with PDF/JPEG content types. | HTTP PASS; actual viewer/tab closing untested |
| Contact | Two synthetic submits with intercepted API response produced one request, showed 503 recovery, retained input and re-enabled submit. | Recovery PASS; persistence BLOCKED |
| Mobile | Responsive checks at 320 and 390 CSS px; menu tested synthetically at default viewport. | Full touch journey not executed |

Make actions are JavaScript-driven and do not stand in for native pointer or keyboard input.
