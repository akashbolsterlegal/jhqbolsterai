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
| Member benefit | Member Benefit | Experience Bolster.AI for Yourself. |
| Footer: logo and blurb, Quick Links, Get in Touch | | Tagline only (bottom right) |

The page shows Version 1 of the Word file's copy. To switch to Version 2, set `COPY_VERSION = "2"` in `src/content.js`.

The header shows at the top of the page and slides away on scroll. At 1080px and below the links move into the menu button.

## Words that are not from the Word file

These are the only ones, and each was asked for by name or is needed for the form to work:

- Navigation labels: Home, About
- Form: Attorney First Name, Attorney Last Name, Phone Number (optional), Service Type, and the options Medical Demand, Request for Records (RFR), Medical Summary
- "Create your account and start your trial." and the button "Start Your Trial"
- Footer: the blurb, Quick Links, Get in Touch details and the copyright line, copied from the footer screenshot the team supplied. Quick Links open the main website's pages.
- Dropdown placeholder "Select", the form's error messages, and the thank-you card ("Thank you." / "Your details have been received.")

## Where things live

| To change | Edit |
| --- | --- |
| All page copy, nav links, form labels, Service Type options, footer | `src/content.js` |
| Page structure and markup | `src/render.js` |
| Tokens, layout, motion | `public/css/styles.css` |
| Menu, header, reveals | `public/js/page.js` |
| Form validation, submit, thank-you card | `public/js/form.js` |
| Saving signups, server-side checks | `server.js` |

Accent words: wrap words in `*asterisks*` in `src/content.js` to show them in the brand gradient. In the offer label, `|` marks where the badge changes from white to red.

If the Service Type options change, update both `serviceTypes` in `src/content.js` and `SERVICE_TYPES` in `server.js`.

## The form

Fields: Attorney First Name, Attorney Last Name, Work Email, Law Firm, Phone Number (optional), Service Type (Medical Demand, Request for Records (RFR), Medical Summary).

- Fields are checked in the browser and again on the server.
- A hidden honeypot field catches bots: they see success, nothing is stored.
- Signups are appended to `data/trial-signups.csv` (created on the first signup, not committed to git).
- UTM parameters, the page address and the referrer are saved with each signup.

The form does not create an account in the Bolster.AI product. It records the request. To connect it to the real signup, change `saveLead` in `server.js`.

## Open items

- **RFR wording**: shown as "Request for Records (RFR)". Confirm this is the full form the team uses.
- **Service Type descriptions**: not supplied. Add them to `serviceTypes` in `src/content.js`; the description then shows under the dropdown.
- **Thank-you wording**: placeholder, see the list above.
- **Work Email**: kept from the Word file's field list. It was not in the written field list.
