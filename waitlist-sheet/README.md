# Waitlist → Google Sheet

The website's waitlist form posts here (R104). `Code.gs` is a Google Apps Script web app bound to
the **Lynk waitlist** spreadsheet in Lynk's main Google account. Each sign-up becomes one row on the
**Waitlist** tab: when, the number (`+2507…`, kept as text), the site's language, and consent.
Nothing else is stored, and no number is ever written to the logs. `tests/unit/waitlist-sheet.test.ts`
runs this file against fakes of the Google services it uses.

## Live set-up (done 20 Dec 2026)

- Spreadsheet: **Lynk waitlist** (private to its owner; share it only with people at Lynk who need
  it, never "Anyone with the link").
- Script: **Lynk waitlist**, from the spreadsheet's Extensions → Apps Script. It asks only for
  access to this one spreadsheet (`@OnlyCurrentDoc`).
- Deployment: Web app, **Execute as: Me**, **Who has access: Anyone**. Its `/exec` address is the
  repository variable `NEXT_PUBLIC_WAITLIST_ENDPOINT` (Settings → Secrets and variables → Actions →
  Variables), which the GitHub Pages build reads.

## Changing the script

1. Change `Code.gs` here and run `npm test`.
2. In the Apps Script editor, replace the contents of `Code.gs` with this file and save.
3. Deploy → **Manage deployments** → the pencil on the web app → Version: **New version** → Deploy.
   The address stays the same. (Deploy → New deployment would make a new address, and the site would
   need the new one.)

## Answers

The site posts JSON as `text/plain` (a simple request: Apps Script cannot answer a CORS preflight),
follows Google's redirect to `script.googleusercontent.com`, and reads the body. Google always
answers `200`:

| Body                            | Meaning                                         |
| ------------------------------- | ----------------------------------------------- |
| `{"status":"joined"}`           | Added, already on the list, or a bot (`hp`)     |
| `{"error":"invalid_phone"}`     | Not a Rwandan mobile number                     |
| `{"error":"consent_required"}`  | Consent missing                                 |
| `{"error":"rate_limited"}`      | More than 60 sign-ups in the current minute     |
| `{"error":"busy"}` / `"server"` | Another sign-up held the lock, or Google failed |

A number that is already on the list gets the same `joined` answer and no second row, so nobody
can use the form to check whether someone else's number is listed (Apps Script cannot rate-limit
per person to contain that). The site still understands `already_joined`, for a future backend.

Without JavaScript the form posts here directly and gets a short page in its language that links
back to the site (`target="_top"`, as Apps Script pages need).

## Checking it

```sh
curl -sL -H 'Content-Type: text/plain' --data '{"phone":"12","consent":true}' "$ENDPOINT"
# {"error":"invalid_phone"}  (stores nothing)
```
