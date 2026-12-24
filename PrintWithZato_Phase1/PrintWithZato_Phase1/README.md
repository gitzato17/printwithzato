# PrintWithZato — Phase 1 Frontend Prototype

## What's included
- Responsive homepage and service pricing section
- Order form with customer details and document selection
- Live quotation calculator for B&W and colour printing
- Photocopy price-confirmation state
- Fixed pickup location: Bilik 323
- Preview confirmation modal
- Responsive mobile navigation

## Run in Visual Studio Code
1. Extract this ZIP file.
2. Open the `PrintWithZato_Phase1` folder in Visual Studio Code.
3. Install the **Live Server** extension (if you do not already have it).
4. Right-click `index.html` and select **Open with Live Server**.
5. The website should open in your browser.

You can also open `index.html` directly in a browser.

## Current prototype limitations
This is a frontend-only prototype. It does NOT:
- save orders to a database;
- upload files to secure cloud storage;
- display a live business DuitNow QR;
- verify payments;
- send WhatsApp messages;
- create real order records or customer tracking links.

The order submission modal explicitly indicates that it is a preview only.

## Configuration currently used
- B&W: RM0.20 single-sided / RM0.35 double-sided
- Colour: RM0.50 single-sided / RM0.90 double-sided
- Photocopy: price to be confirmed
- Pickup: Bilik 323
- Operating hours: Akan diberitahu
- Customer login: not required
- WhatsApp: admin notification only (planned for later phase)

## Next phase
Connect the order form to a backend, database and private file storage. Then implement admin authentication, payment verification and WhatsApp Cloud API notifications.
