# CMS administration guide

Sign in at **`/admin`** (linked as "Staff sign in" in the footer). The admin is not indexed by search engines.

## Roles

| Role | Can manage |
| --- | --- |
| **Administrator** | Everything, including users, legal pages and backups |
| **Editor** | Pages & SEO (not legal), services, ventures, insights, media, enquiries |
| **Recruiter** | Job openings and applications (including private CV downloads) |

Permissions are enforced on the server for every page, action and file download — hiding a menu item is never the only protection.

## Content you can manage

| Menu | What it controls |
| --- | --- |
| **Pages & SEO** | Heading, introduction, body and SEO title/description of Home, About, What We Do, Ventures, Innovation, Leadership, Careers, Insights, Contact, **Privacy Policy** and **Terms** (legal pages are admin-only) |
| **Services** | The "capabilities" list on Home and What We Do (order, text, visibility) |
| **Ventures** | Venture name, tagline, description and **status** (Concept / Under development / Launched / Paused) |
| **Insights** | Articles: markdown-lite body, excerpt, author, publish date, SEO fields |
| **Careers** | Job openings (open/closed). With none open, the page invites general applications |
| **Enquiries** | Contact-form messages, with status (new/read/archived) |
| **Applications** | Job applications and private CV downloads, with pipeline status |
| **Media** | Image uploads (PNG/JPG/WebP ≤ 6 MB). Use the URL `/api/media/ID` |
| **Users** | Create users, assign roles, deactivate, reset passwords |
| **Backup** | JSON export and server backup instructions |

## Writing content

Body fields use a small, safe markdown subset:

```
## Section heading
### Sub-heading
Paragraph text with **bold**, *italic* and a [link](https://example.com).

- list item
- another item
```

Raw HTML is never rendered. Links must be `/relative`, `https://`, `http://` or `mailto:`.

## Publishing & freshness

Public pages are cached and refresh within ~5 minutes; saving in the admin also triggers an immediate refresh of the cached layout. Articles are visible only when **Published** is ticked and the publish date is not in the future (set a future date to schedule).

## Honesty rules for ventures

KAINOVATE does not claim clients, partners, funding, revenue or awards on this site. Keep it that way: only set a venture to **Launched** once it is genuinely live. ANBIZO ships as **Under development**.

## Security practices

* Passwords: ≥12 characters with upper-case, lower-case and a digit; stored as salted scrypt hashes.
* Sessions: random token in an HttpOnly, SameSite=Lax cookie (Secure over HTTPS); only a hash is stored server-side; 7-day expiry; deactivating a user ends access immediately.
* Login is rate-limited (per IP and per email).
* Uploaded files are validated by extension, size and file signature, renamed to random names and stored outside the web root.
* CVs are personal data — delete applications once the hiring process ends (Applications → Delete also removes the CV file).
