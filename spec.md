# Specification

## Summary
**Goal:** Create a standalone prank PhonePe-style UPI payment app page accessible from the main app.

**Planned changes:**
- Create `frontend/public/phonepay.html` as a fully self-contained page (inline CSS/JS, no build step) with a PhonePe-inspired purple/indigo design, header with logo and greeting, balance display, and quick action buttons (Send Money, Request, Scan QR, etc.)
- Implement a fake payment flow: send-money screen with recipient and amount fields, 2–3 second animated UPI processing screen, and a success screen showing a green checkmark, random transaction ID, amount, recipient, and timestamp
- Add Share (Web Share API with clipboard fallback) and Done buttons on the success screen
- Add a Prank Mode toggle on the home screen to switch between Success and Failure outcomes; failure screen shows a red X, "Payment Failed" heading, reason text (e.g. "Insufficient Funds"), and a Retry button
- Update `frontend/src/App.tsx` to add a visible link/button to `/phonepay.html` while keeping the existing particle-gestures experience accessible

**User-visible outcome:** Users can open a convincing prank PhonePe payment interface from the main app, enter a recipient and amount, and show friends either a fake success or failure payment screen complete with transaction ID and share functionality.
