# Bolster.AI: JHQ member landing page

Landing page for the JHQ member offer.

**Content rule:** page copy comes from `Bolster AI- JHQ signup page content.docx`, word for word. Nothing is taken from the website or anywhere else, except what the team asks for by name (see the list below). The UI / UX guide is used for the look and structure only (colours, type, radii, shadows, motion, header behaviour), never for content.

## Run it

```powershell
node server.js
```

Then open http://localhost:4310. There is nothing to install. Set `PORT` to use another port. Restart the server after changing content or styles.

People on the same network can open it at `http://<this PC's IP address>:4310` while the server is running.

## What is on the page

| Section | Nav link | Word file heading |
| --- | --- | --- |
| Header: logo, nav pill, Start Your Trial | | |
| Hero: dark band with the offer badge and heading; the account form overlaps the band | Home | Intelligent Legal Support at Every Stage of Your Case. |
| Benefit cards + mission panel | About | More Than AI. A Better Way to Work. / Your Time Belongs Where It Matters Most. |
| Member benefit | Member Benefit | Experience Bolster Legal AI for Yourself. |
| Footer: logo and blurb, Quick Links, Get in Touch | | Tagline only (bottom right) |

The page shows Version 1 of the Word file's copy. To switch to Version 2, set `COPY_VERSION = "2"` in `src/content.js`.

The header shows at the top of the page and slides away on scroll. At 1080px and below the links move into the menu button.

## Words that are not from the Word file

These are the only ones, and each was asked for by name or is needed for the form to work:

- Navigation labels: Home, About
- Form: Attorney First Name, Attorney Last Name, Phone Number (not required; the label shows no "(optional)"), Service Type (a dropdown with checkboxes, placeholder "Select"), and the options All, Records for Retrieval (RFR), Medical Summary, Demands, Other
- "Create your account and start your trial." and the button "Start Your Trial"
- Footer: the blurb, Get in Touch details and the copyright line, copied from the footer screenshot the team supplied. Quick Links are the same as the top menu (Home, About, Member Benefit) and jump to this page's sections; no link on the page leads to another site.
- The form's error messages, and the thank-you title "Thank you."
- Footer: "Built on Legal Expertise. Powered by MILO", as the team asked.
- The section after the hero, "Multilayered Intelligence for Legal Operations", with "We use" above it, as the team asked. The rest of each word fades out and the letters glide together into M I L O, then it opens again, while it is on screen (`page.milo` in `src/content.js`); for visitors who prefer reduced motion it stays open.
- The name "Bolster Legal AI" in place of the Word file's "Bolster.AI", everywhere on the page (text, page title, logo alt text, copyright), as the team asked.
- Thank-you message, as the team asked: "Our executive will get in touch with you soon to guide you through the platform."

## Where things live

| To change | Edit |
| --- | --- |
| All page copy, nav links, form labels, Service Type options, footer | `src/content.js` |
| Page structure and markup | `src/render.js` |
| Tokens, layout, motion | `public/css/styles.css` |
| Menu, header, reveals | `public/js/page.js` |
| Form validation, submit, thank-you card | `public/js/form.js` |
| Saving signups, server-side checks | `server.js` |
| Sending signups to the Google Sheet | `src/sheets.js`, `google-sheets/apps-script.gs` |
| Settings (port, data folder, Google Sheet link and secret) | `.env` (copy from `.env.example`) |

Accent words: wrap words in `*asterisks*` in `src/content.js` to show them in the brand gradient. In the offer label, `|` marks where the badge changes from white to red.

If the Service Type options change, update both `serviceTypes` in `src/content.js` and `SERVICE_TYPES` in `server.js`.

## The form

Fields: Attorney First Name, Attorney Last Name, Email, Law Firm, Phone Number (not required), Service Type (a dropdown with checkboxes: All, Records for Retrieval (RFR), Medical Summary, Demands, Other).

- Service Type: open the dropdown and tick one or more; at least one is required. The closed box shows the picks, e.g. "RFR, Demands" or "All, Other". **All** ticks Records for Retrieval (RFR), Medical Summary and Demands (not Other), and unticks when one of them is unticked.
- Ticking **Other** shows a required "Please specify the service" box.
- The choices are saved in the one Service type column, for example `Medical Summary, Demands`, `All` (all three services) or `All, Other: Deposition summaries`.

- Fields are checked in the browser and again on the server.
- A hidden honeypot field catches bots: they see success, nothing is stored.
- On this PC, signups are appended to `data/trial-signups.csv` (created on the first signup, not committed to git).
- Signups are also added to a Google Sheet, once that is set up (next section).
- On Vercel, files can't be written, so the signups file is off there and the Google Sheet is the only place signups are kept.
- The visitor sees the thank-you card only after the signup is kept: in the file, the Sheet, or both. If neither works, they see "Something went wrong" and can try again.
- UTM parameters, the page address and the referrer are saved with each signup, and every tracking column is always filled:
  - Tagged link (`?utm_source=…`): the tags as given; tags left out are `none`.
  - No tags, from another website: source is that site (for example `linkedin.com`); medium is `organic` for search engines, `referral` for other sites.
  - No tags and no other website (typed, bookmarked, or opened from WhatsApp or an email app, which usually hide where the click came from): source `direct`, medium `none`.
  - Campaign, content and term are only known from tags, so they are `none` without them. Referrer is `none` when there is none.

The form does not create an account in the Bolster.AI product. It records the request. To connect it to the real signup, change `storeLead` in `server.js`.

## Google Sheets

Each signup can be added as a row in a Google Sheet. The script is in `google-sheets/apps-script.gs`.

1. Create a Google Sheet (any name). Leave the first tab empty: the header row is added on the first signup.
2. In the Sheet, open **Extensions > Apps Script**. Delete the sample code, paste in the whole of `google-sheets/apps-script.gs`, and save.
3. Open **Project Settings** (the gear icon) **> Script properties > Add script property**. Name it `SECRET` and give it a long random value of your own. Save.
4. Click **Deploy > New deployment**. Choose type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, then **Deploy**. Approve the permission prompt with your Google account.
5. Copy the **Web app URL** (it ends in `/exec`).
6. In the project folder, copy `.env.example` to `.env` and fill in:
   - `GOOGLE_SHEETS_WEBHOOK_URL=` the Web app URL
   - `GOOGLE_SHEETS_SECRET=` the same value you saved as `SECRET`
7. Restart the server. It prints `Google Sheet: connected` when both values are set.

To check the script is live, open the Web app URL in a browser: it shows `{"ok":true,...}`.

- "Anyone" access is needed so the server can reach the script. The secret is what stops other people adding rows, so keep it private. `.env` is never committed to git.
- On this PC, if the Sheet cannot be reached, the visitor still sees the thank-you card, the signup is still in the CSV file, and the error is printed in the server window.
- On Vercel, add the same two values under **Project > Settings > Environment Variables** (`GOOGLE_SHEETS_WEBHOOK_URL` and `GOOGLE_SHEETS_SECRET`), then redeploy. Without them, or if the Sheet cannot be reached, the form shows an error, because Vercel has nowhere else to keep the signup.
- After changing the script, use **Deploy > Manage deployments > Edit > Version: New version** so the same URL runs the new code.

## Open items

- **Service Type descriptions**: not supplied. Add them to `serviceTypes` in `src/content.js`; the description then shows under that checkbox.
- **Email**: kept from the Word file's field list (labelled "Email" on the form). It was not in the written field list.
