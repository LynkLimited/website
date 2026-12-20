# Waitlist endpoint contract

**Live backend (R104): a Google Sheet.** `waitlist-sheet/Code.gs` is a Google Apps Script web app
that implements this contract within what Apps Script allows: it always answers `200` with the
result in the body (section 1), and it cannot see IP addresses, so it limits sign-ups per minute
overall. Its set-up is in `waitlist-sheet/README.md`.

Handoff to the backend project. The site is a static export, so the endpoint is the only place a
phone number is handled. The site reads it from `NEXT_PUBLIC_WAITLIST_ENDPOINT`, which must be an
`https://` URL (no username or password). A production build fails without it (or with a non-https value). For a local build
without a backend, use `LYNK_PREVIEW=1 npm run build`; the form then shows "not connected" and sends nothing.

## 1. JSON request (JavaScript on)

`POST` with `Content-Type: text/plain;charset=utf-8` and the JSON below as the body, no cookies,
no referrer. Plain text makes it a simple request with no CORS preflight (Apps Script cannot answer
one); a backend should parse the body as JSON whatever the content type says. The site follows
redirects (Apps Script answers through one to `script.googleusercontent.com`).

```json
{
  "phone": "+250788123456",
  "consent": true,
  "locale": "en",
  "source": "hero",
  "hp": "",
  "elapsedMs": 5230
}
```

| Field       | Meaning                                                                          |
| ----------- | -------------------------------------------------------------------------------- |
| `phone`     | E.164, `+2507XXXXXXXX`. The site already checked it; validate again.             |
| `consent`   | Always `true`. Reject anything else.                                             |
| `locale`    | `en`, `rw` or `fr`. Validate against that list.                                  |
| `source`    | `hero` or `final`. Since R52 the page has one form and sends only `hero`; accept both. |
| `hp`        | Honeypot. Hidden from people; a non-empty value means a bot.                     |
| `elapsedMs` | Milliseconds from the visitor's first focus in the form to submit, or from navigation start when the form was filled before the page's script loaded (0 if never focused). |

### Responses

Each maps to a fixed, translated message in the site. **The site never displays response text**, and
it reads only the status code plus the exact strings below.

| Status          | Body                                         | Meaning                    |
| --------------- | -------------------------------------------- | -------------------------- |
| `201` or `200`  | `{ "status": "joined" }`                     | Joined                     |
| `200`           | `{ "status": "already_joined" }`             | Number is already listed   |
| `200`           | `{ "error": "invalid_phone" }`               | Bad number                 |
| `200`           | `{ "error": "consent_required" }`            | Consent missing            |
| `200`           | `{ "error": "rate_limited" }`                | Rate limited               |
| `422`           | `{ "error": "invalid_phone" }`               | Bad number                 |
| `422`           | `{ "error": "consent_required" }`            | Consent missing            |
| `429`           | none                                         | Rate limited               |
| `5xx` / network | none                                         | Generic error with a retry |

Any other status, or a `200`/`422` body with other values, is treated as a generic error.
One step only: no SMS code in v1. Send the confirmation SMS in the background.

## 2. Form POST (JavaScript off)

The `<form>` is `method="post"` in every build and never GET, with `action=<endpoint>` **only in live builds** (a disconnected preview has no `action`, and its phone input has no `name`, so no number is posted anywhere), so a number never
appears in a URL, history or log line. Without JavaScript the browser sends
`application/x-www-form-urlencoded`:

(A disconnected preview exists only in `LYNK_PREVIEW=1` builds. There, with JavaScript, a valid
submit shows the normal confirmation without any request and without storing anything, so the
whole flow can be reviewed; it shows no notice (R57).)

| Field      | Value                                                                      |
| ---------- | -------------------------------------------------------------------------- |
| `phone`    | As typed: `788123456`, `0788 123 456`, `+250 788-123-456`. Normalise it.   |
| `dialCode` | `+250`                                                                     |
| `consent`  | `on` when ticked, absent otherwise                                         |
| `locale`   | `en`, `rw` or `fr`                                                         |
| `source`   | `hero` (or `final`, which the site no longer sends; R52)                   |
| `hp`       | Honeypot, as above                                                         |

There is no `elapsedMs` in this form (no JavaScript to measure it).

**Response:** `303 See Other` to `{SITE}/{locale}/?joined=1#joined`, where `locale` comes from the
form and `{SITE}` is the site's fixed address, folder included: `https://lynklimited.github.io/website`
while it is on GitHub Pages (R103). The backend is on another origin, so a bare `/{locale}/` would
land on the backend itself. The hero then shows the confirmation through a CSS `:target` rule (a
static page cannot read the query string without JavaScript). On invalid input, redirect to
`{SITE}/{locale}/` (any message is up to the backend; the site has no no-JS error page).

### Abuse limits

- **Rate-limit per phone number and per IP.** The distinct `already_joined` response lets anyone
  test whether a number is on the list, and the limits also bound SMS abuse. A backend that cannot
  limit per IP answers `joined` for a repeat instead (the Google Sheet does, R104).
- **A redirect is followed** (R104: Apps Script always answers through one). The site still reads
  only the status code and the exact strings above.

## 3. Bot checks are server-side

The site does not block submission on the honeypot or on time. It sends `hp` and `elapsedMs` and the
server decides. Suggested: reject (or quietly accept and drop) when `hp` is non-empty. Treat a low
`elapsedMs` (under about 1500 ms) as **one bot signal, combined with `hp`**, never as the sole reason
to drop a sign-up: a real visitor on a slow connection can submit quickly once the script loads.
Checking in the browser would be trivially skipped.
Rate limiting, CAPTCHA and SMS also live in the backend. If a client-side bot widget is chosen, the
form has room for it.

## 4. Cross-origin settings

The site posts from the production and preview origins. On GitHub Pages (R103) the production
origin is `https://lynklimited.github.io` (an origin has no path, so the `/website` folder is not
part of it).

- Allow only those two origins in `Access-Control-Allow-Origin` (echo the matching origin, never `*`
  in production), with `Access-Control-Allow-Methods: POST, OPTIONS` and
  `Access-Control-Allow-Headers: Content-Type`. Answer the `OPTIONS` preflight with `204`.
- **No credentials**: the site sends `credentials: 'omit'`, so do not set
  `Access-Control-Allow-Credentials`, and do not set cookies.

## 5. Security requirements for the backend

- **No open redirect.** Build the redirect target only from a `locale` validated against
  `en|rw|fr` (`{SITE}/{locale}/?joined=1#joined`, `{SITE}` fixed in the backend's config). Never use any other request value, `Referer`, `Origin`
  or a `next` parameter in it.
- **CORS** limited to the production and preview origins, without credentials (section 4).
- **Never log full phone numbers.** Log at most the last 3 digits, or a salted hash.
- Serve over HTTPS only; the site refuses an `http://` endpoint.
- Store the phone number, consent, locale and signup time only, as the privacy notice says.
