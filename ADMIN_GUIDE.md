# Portfolio admin

Open `/admin/login` on the approved HTTPS deployment. There is no signup or
password fallback. Auth.js verifies the Google response; sign-in requires a
verified email matching `sovanbarik07@gmail.com` and a matching Google subject.
The server grants that identity `SUPER_ADMIN` and checks it again on every
protected page and mutation. Sessions use secure Auth.js cookies and have a
one-hour absolute limit. Sign out from the workspace header when finished.
Google login in Make preview is not enabled.

## Editing and publishing

- **Overview** shows database counts for published projects, unread messages, and
  active consented subscribers. If PostgreSQL is unavailable, it shows no stats.
- **Projects** edits the eight existing case studies. The editor uses validated
  JSON. Existing slugs and the four featured slots are fixed to preserve public
  URLs and the homepage. Read the public case study before publishing changes.
- **Experience, Education, Skills, Certifications, Settings** edit their
  corresponding structured content. Settings does not change the sign-in email,
  original portrait, or bundled résumé.
- **Save draft** changes only the private working copy. **Publish changes**
  replaces the public copy and records the publication and audit entry. The
  shared catalog cache tag covers list pages and all existing detail URLs.
  Revision checks prevent silently overwriting a newer edit from another tab.
  History is read-only; to restore content, review and copy a prior snapshot
  into the editor, save as a draft, then publish it.
- **Messages** supports read/unread and reversible archive. **Subscribers**
  shows consent, legacy records without recorded consent, and unsubscribes.
  No mail delivery, CSV export, or automated campaign is enabled. Signups do not
  prove mailbox ownership. Subscribers receive a code on screen; legacy
  subscribers or anyone who loses a code can contact the owner.
- **Media** lists bundled files. Uploads and replacements are not available;
  do not store durable files in the application container.

When diagnosing a failed session or save, do not copy cookies, credentials,
contact text, unsubscribe codes, or email addresses into issue trackers.
