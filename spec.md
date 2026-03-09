# Prank PhonePe App

## Current State
A prank PhonePe payment app exists (PrankPhonePe.tsx) with a single payment flow: fill in recipient name/amount, animate processing, show success screen.

## Requested Changes (Diff)

### Add
- **QR Code Transfer mode**: Show a fake PhonePe-style QR scanner screen. After a short "scanning" animation, show the scanned merchant/contact name and proceed to success.
- **Mobile Number / UPI ID Transfer mode**: Input screen where user enters a 10-digit mobile number or UPI ID, shows "Verifying" animation, then proceeds to payment amount entry and success screen.
- **Mode selector on home**: Two tabs/cards at top — "QR Code" and "Send to Number" — to pick the transfer method.
- Convincing PhonePe UI: purple branding, PhonePe logo text, UPI reference number, bank name, timestamp on success screen.

### Modify
- Replace existing single-flow app with the two-mode flow above.
- Success screen should show correct context (QR merchant name vs entered number/name).

### Remove
- Old single-mode generic payment form (replaced by the two new modes).

## Implementation Plan
1. Redesign App entry: mode picker with "QR Code" and "Send to Number" cards.
2. QR mode: animated camera viewfinder with scan line, fake QR decode after 2s, show merchant name confirmation, amount entry, pay button, processing animation, success screen.
3. Number mode: mobile/UPI input, verify animation, amount + note entry, pay button, processing animation, success screen.
4. Shared success screen component: PhonePe purple, tick animation, amount, recipient, UPI ref, timestamp, bank name, "Done" button to reset.
5. Add deterministic data-ocid markers on all interactive elements.
