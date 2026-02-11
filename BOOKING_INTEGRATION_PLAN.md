# Hair Engineer – iDoHair Studios Booking Integration Plan

## Constraints (Non-Negotiable)

- **Backwards compatibility:** All new schema fields are optional. Existing appointments, styles, and settings must continue to work. Old booking form and API usage must remain valid.
- **Do not touch auth:** No changes to `/admin/login`, NextAuth config, auth middleware, session handling, or any auth-related APIs. Admin panel continues to use existing auth only.

---

## Executive Summary

This document outlines the plan to integrate the **iDoHair Studios** appointment booking flow into the **Hair Engineer** project. The admin prefers the iDoHair flow because it provides:

- A visual, step-by-step booking experience (category → style → add-ons → schedule → checkout)
- Price variations per style (e.g., Shoulder vs Waist length)
- Optional add-on services (e.g., plucking, knot bleaching)
- Deposit-based payment (configurable %)
- Time slot selection in addition to date
- Clear receipt and success experience

---

## 1. Current State Comparison

### 1.1 Customer Side

| Feature | Hair Engineer (Current) | iDoHair Studios (Source) |
|--------|-------------------------|--------------------------|
| **Entry point** | Single form on homepage | Dedicated `/book` route |
| **Category selection** | Dropdown | Visual cards with images |
| **Style selection** | Dropdown (dependent on category) | Visual cards with images, search, trending badge |
| **Price variations** | Single price per style | Multiple (e.g., Shoulder/Midback/Waist) |
| **Add-on services** | None | Optional add-ons with categories |
| **Date selection** | DatePicker (dates only) | Calendar grid + fixed time slots |
| **Time selection** | Dropdown (if present) | Fixed slots: 08:00–17:00 |
| **Payment** | Full amount or default price | Deposit % (e.g., 22%) from system settings |
| **Success** | Modal | Dedicated `/book/success` page with receipt |

### 1.2 Admin Side

| Feature | Hair Engineer | iDoHair Studios |
|---------|---------------|----------------|
| **Appointments** | Yes | Yes |
| **Available dates** | Yes | Yes |
| **Hair styles** | Yes | Yes |
| **Add-on services** | No | Yes (AddOnServicesManager) |
| **System settings** | Yes (no deposit %) | Yes (deposit %, payment timeout) |
| **Academy** | Yes | No |

### 1.3 Backend / Models

| Component | Hair Engineer | iDoHair Studios |
|-----------|---------------|----------------|
| **Appointment** | No addOns, no time, no selectedVariation | addOns, time, selectedVariation, depositPercentage |
| **AddOnService** | Not present | Present |
| **HairStyle** | Basic (category, name, value, price) | priceVariations, variationLabel, imageUrl, duration, isTrending |
| **SystemSettings** | No depositPercentage | depositPercentage |
| **available-dates** | No month filter | Supports `?month=YYYY-MM` |
| **initialize-payment** | full amount | deposit amount, addOns, selectedVariation |

---

## 2. Integration Architecture

### 2.1 Routing Strategy

**Option A (Recommended):** Add a dedicated `/book` section while keeping the existing form as a fallback.

- `/book` – Category selection (entry)
- `/book/[category]` – Style selection with variations
- `/book/addons` – Add-on services
- `/book/schedule` – Date and time selection
- `/book/checkout` – Customer details and deposit payment
- `/book/success` – Booking receipt

**Option B:** Replace the current form entirely with the new flow.

- Add a “Book Appointment” button that links to `/book` instead of scrolling to the form.
- Deprecate or hide the inline `AppointmentForm` on the homepage.

### 2.2 Shared vs. New Code

- **Copy/adapt** from iDoHair:
  - `BookingCart.tsx` (context for booking state)
  - `book/*` pages
  - `StyleDetailModal.tsx`
  - `AddOnServicesManager.tsx`
  - `AddOnService` model and `/api/addon-services`
- **Extend** existing:
  - `Appointment` model
  - `initialize-payment` and `verify-payment`
  - `available-dates` API
  - `AdminPanel` (add Add-ons tab)
- **Branding:** Replace "i do hair studios" with "The Hair Engineer" (text, WhatsApp links, emails).

---

## 3. Detailed Implementation Plan

### Phase 1: Backend & Models

#### 1.1 Extend `Appointment` Model

**File:** `app/models/Appointment.ts`

Add fields:

```typescript
time: { type: String, required: false },
addOns: [{ name: String, price: Number }],
selectedVariation: { type: String, required: false },
depositPercentage: { type: Number, required: false },
```

#### 1.2 Create `AddOnService` Model

**File:** `app/models/AddOnService.ts` (new)

Copy from `idohairstudios/app/models/AddOnService.ts`:

- `name`, `description`, `price`, `category`, `isActive`

#### 1.3 Extend `HairStyle` Model

**File:** `app/models/HairStyle.ts`

Add:

- `priceVariations: [{ name, price }]`
- `variationLabel`
- `description`, `imageUrl`, `duration`, `isTrending`, `imagePosition`

#### 1.4 Extend `SystemSettings` Model

**File:** `app/models/SystemSettings.ts`

Add:

- `depositPercentage` (default: 22)

#### 1.5 Create Add-on Services API

**File:** `app/api/addon-services/route.ts` (new)

Copy from `idohairstudios/app/api/addon-services/route.ts` (GET, POST, PUT, DELETE).

---

### Phase 2: API Updates

#### 2.1 `available-dates` API

**File:** `app/api/available-dates/route.ts`

- Add `?month=YYYY-MM` support (as in iDoHair).
- Ensure response includes `maxAppointments` and `currentAppointments` for UI.

#### 2.2 `initialize-payment` API

**File:** `app/api/initialize-payment/route.ts`

- Accept `metadata.addOns`, `metadata.selectedVariation`, `metadata.depositPercentage`, `metadata.totalAmount`, `metadata.depositAmount`, `metadata.balanceDue`.
- Charge `depositAmount` instead of full amount when deposit is used.
- Store `addOns` and `selectedVariation` in `appointmentData`.

#### 2.3 `verify-payment` API

**File:** `app/api/verify-payment/route.ts`

- Update appointment with `addOns` and `selectedVariation` if needed.
- Ensure `paymentHistory` is stored correctly (array, not single object).

---

### Phase 3: Customer Booking Flow (Frontend)

#### 3.1 Layout & Provider

- **File:** `app/layout.tsx` – Wrap app with `BookingCartProvider`.
- **File:** `app/book/layout.tsx` – Add minimal layout for `/book` routes.

#### 3.2 Pages to Create

| Route | File | Description |
|-------|------|-------------|
| `/book` | `app/book/page.tsx` | Category selection (visual cards) |
| `/book/[category]` | `app/book/[category]/page.tsx` | Style selection (cards, search, trending) |
| `/book/addons` | `app/book/addons/page.tsx` | Add-on services (optional) |
| `/book/schedule` | `app/book/schedule/page.tsx` | Date + time selection |
| `/book/checkout` | `app/book/checkout/page.tsx` | Customer details + deposit payment |
| `/book/success` | `app/book/success/page.tsx` | Receipt page |

#### 3.3 Components to Add

| Component | Purpose |
|-----------|---------|
| `BookingCart.tsx` | Context for selected style, add-ons, date, time, customer details |
| `StyleDetailModal.tsx` | Modal for style details and variation selection |

#### 3.4 Branding Changes

- Replace `bookings.idohairstudios.com` with `bookings.hairengineer.com` (or similar) in checkout email.
- Replace WhatsApp links with Hair Engineer number: `+233 55 600 9078`.
- Replace "i do hair studios" with "The Hair Engineer" in success page and modals.

---

### Phase 4: Admin Panel Updates

#### 4.1 Add Add-ons Tab

- Add `addons` tab to `AdminPanel`.
- Add `AddOnServicesManager` component (copy from iDoHair and adapt imports/paths).

#### 4.2 Update Appointment Display

- Show `addOns`, `selectedVariation`, `time` in appointment rows/tables.
- Ensure `ClientDetailsModal` and `PaymentModal` can display add-ons and variation.

#### 4.3 Settings Tab

- Add `depositPercentage` field to system settings.
- Ensure `fetchSystemSettings` and `updateSystemSettings` handle it.

---

### Phase 5: Homepage Entry Point

#### 5.1 Update Homepage

- Change "Book Appointment Now" and "Book Your Appointment" to link to `/book` instead of scrolling to the form.
- Optionally keep the inline form as a simplified fallback or remove it.

#### 5.2 Navigation

- Add `/book` link in footer or header if desired.

---

## 4. Data Migration Considerations

### 4.1 Existing Appointments

- Existing appointments will not have `addOns`, `selectedVariation`, or `time`.
- Admin UI should handle missing fields (e.g., show "—" or "N/A").

### 4.2 Hair Styles

- Existing HairEngineer styles may not have `priceVariations`, `imageUrl`, etc.
- Seed or update styles with:
  - `imageUrl` (Cloudinary or placeholder)
  - `priceVariations` where applicable
  - `description`, `duration`, `isTrending`

### 4.3 Add-on Services

- Create initial add-ons via admin or seed script (e.g., “Plucking & Knot Bleaching”, “Silk Closure”).

---

## 5. Dependency Checklist

| Package | iDoHair | Hair Engineer | Action |
|---------|---------|---------------|--------|
| `framer-motion` | Yes | Likely | Ensure present |
| `date-fns` | Yes | Likely | Ensure present |
| `react-hot-toast` | Yes | Yes | Keep |
| `react-datepicker` | Used in admin | Yes | Keep |
| `@heroicons/react` | Yes | Yes | Keep |

---

## 6. Testing Checklist

### 6.1 Customer Flow

- [ ] Category selection loads and links to correct category
- [ ] Style selection shows images, search, and trending
- [ ] Style with variations opens modal and selects correct price
- [ ] Add-ons can be selected/deselected; total updates
- [ ] Date selection shows available dates by month
- [ ] Time slots appear after date selection
- [ ] Checkout validates required fields
- [ ] Deposit percentage from settings is applied
- [ ] Paystack payment opens and completes
- [ ] Success page shows correct receipt
- [ ] Cart clears after successful booking

### 6.2 Admin Flow

- [ ] Add-ons CRUD works
- [ ] Appointments show add-ons and variation
- [ ] Deposit percentage saves in settings
- [ ] Available dates tab works with new API

### 6.3 Compatibility

- [ ] Existing appointments still display correctly
- [ ] Academy features unaffected
- [ ] Mobile responsiveness of new pages

---

## 7. Recommended Implementation Order

1. **Phase 1** – Models and add-on API  
2. **Phase 2** – API updates (available-dates, initialize-payment, verify-payment)  
3. **Phase 3** – `BookingCart` + `/book` pages (category → style → addons → schedule → checkout → success)  
4. **Phase 4** – Admin Add-ons tab and settings  
5. **Phase 5** – Homepage links and final branding

---

## 8. File Copy Reference

### From idohairstudios to hairengineer

| Source | Destination |
|--------|-------------|
| `app/lib/BookingCart.tsx` | `app/lib/BookingCart.tsx` |
| `app/book/*` | `app/book/*` |
| `app/components/StyleDetailModal.tsx` | `app/components/StyleDetailModal.tsx` |
| `app/components/AddOnServicesManager.tsx` | `app/components/AddOnServicesManager.tsx` |
| `app/models/AddOnService.ts` | `app/models/AddOnService.ts` |
| `app/api/addon-services/route.ts` | `app/api/addon-services/route.ts` |

### Files to Modify (not copy)

| File | Changes |
|------|---------|
| `app/layout.tsx` | Add `BookingCartProvider` |
| `app/models/Appointment.ts` | Add addOns, time, selectedVariation, depositPercentage |
| `app/models/HairStyle.ts` | Add priceVariations, imageUrl, etc. |
| `app/models/SystemSettings.ts` | Add depositPercentage |
| `app/api/available-dates/route.ts` | Add month filter |
| `app/api/initialize-payment/route.ts` | Support deposit, addOns, variation |
| `app/api/verify-payment/route.ts` | Handle new appointment fields |
| `app/components/AdminPanel.tsx` | Add addons tab, AddOnServicesManager |
| `app/page.tsx` | Update booking CTA to `/book` |

---

## 9. Risk Mitigation

- **Academy:** Do not touch academy routes/components beyond ensuring shared layout/auth still works.
- **Payments:** Keep existing Paystack config; only change what is sent to Paystack and stored in appointments.
- **Rollback:** Implement behind feature flag or route so the old form can be restored if needed.

---

## 10. Success Criteria

- Customers can complete the full booking flow: category → style (with variations) → add-ons → date/time → checkout → success.
- Admin can manage add-ons and see full appointment details (add-ons, variation, time).
- Deposit percentage is configurable and applied correctly.
- Existing appointments and academy features remain functional.
