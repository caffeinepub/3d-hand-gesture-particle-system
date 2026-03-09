# Prank Payment App

## Current State
No existing prank payment app in this project context.

## Requested Changes (Diff)

### Add
- A prank payment app that mimics a successful UPI/PhonePe-style payment screen
- Input form: recipient name, amount, UPI ID, and optional note
- "Make Payment" button that triggers an animated payment flow
- Payment processing animation (loading spinner with steps: "Initiating...", "Verifying...", "Processing...")
- Success screen with green checkmark, transaction ID, timestamp, and amount
- Confetti or celebratory animation on success
- "New Transaction" button to reset and prank again
- Share/screenshot prompt after success

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan
1. Build React frontend with two views: payment form and success screen
2. Payment form: fields for recipient name, amount, UPI ID, note
3. Animated payment processing overlay with step-by-step status updates
4. Success screen: checkmark animation, transaction details, fake transaction ID
5. Add "New Transaction" button to reset the app
6. Style to closely mimic PhonePe / BHIM UPI look and feel (purple/green scheme)
7. Add deterministic data-ocid markers on all interactive elements
