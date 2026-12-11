# Screenshot placeholders

This folder is reserved for real screenshots of the running application. Add the files below using
these exact names so the root README table stays accurate.

| File | View | What to capture |
| --- | --- | --- |
| `01-login.png` | Desktop | Login page with the split brand panel and form |
| `02-register.png` | Desktop | Registration form, ideally showing a validation message |
| `03-dashboard.png` | Desktop | Dashboard hero, search panel and event cards |
| `04-search-filters.png` | Desktop | Filled search/filter form with filtered results |
| `05-booking-modal.png` | Desktop | Booking modal with a ticket count above 1 and the total price |
| `06-my-bookings.png` | Desktop | Bookings list showing confirmed and cancelled statuses |
| `07-admin-events.png` | Desktop | Admin console with stats, event table and action buttons |
| `08-mobile-dashboard.png` | Mobile | Dashboard on a narrow viewport, including the mobile menu |

## Capture tips

1. Start the backend and frontend from the root README setup instructions.
2. Register/sign in as a normal attendee for screenshots 1–6 and as the seeded admin for 7.
3. Seed the sample events first (`npm run seed:events` in `backend/`) so the dashboard has content.
4. Use a desktop viewport around 1440×900 and a mobile viewport around 390×844.
5. Avoid showing real email addresses, tokens or other personal data. The seeded admin email can be
   blurred or replaced with a demo address.
6. Capturing a toast or a `Sold out` / `Started` badge makes the screenshots more informative.
