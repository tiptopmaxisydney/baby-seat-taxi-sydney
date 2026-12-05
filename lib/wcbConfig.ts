import { siteConfig } from "@/lib/siteConfig";

/**
 * Submits quote requests straight to the TipTop Ride dispatch backend
 * (booking.controller.ts `POST /booking/web/quote`, no auth), the same
 * endpoint used by the wheelchair-taxi-sydney sibling site. It creates a
 * real `quote_booking` record and returns a priced fare breakdown.
 *
 * The vehicle is picked at submit time from GET /vehicle/active/vehicles
 * (vehiclesUrl): the "Baby Seat Transfer" type staff set up in Nexus Pricing
 * when the seats/passengers fit it, otherwise the smallest vehicle that
 * fits the passengers (see pickQuoteVehicle in wcbBookingForm.ts). No ids
 * are hard-coded. bookingTransferType intentionally avoids "airport_transfer":
 * the backend's pricing step reads `arrival_date` instead of
 * `scheduled_date` for that type, and this form only collects one date field.
 */
export const wcbConfig = {
  apiUrl: "https://nexus1.tiptopride.com.au:3000/booking/web/quote",
  googleApiKey: siteConfig.googleMapsApiKey,
  vehiclesUrl: "https://nexus1.tiptopride.com.au:3000/vehicle/active/vehicles",
  bookingTransferType: "baby_seat_transfer",
  paymentMethod: "invoice",
  countryCode: "+61",
  places: {
    country: "au",
    center: { lat: -33.8688, lng: 151.2093 },
    pickupRadiusKm: 50,
    dropoffRadiusKm: 165,
    strict: true,
    requireSelection: true,
  },
  messages: {
    sending: "Getting your quote…",
    success: "Thank you. Your quote request has been received and our team will confirm your booking shortly.",
    error: "We could not submit your request. Please try again or call us directly.",
    address:
      "Please choose the pickup and dropoff addresses from the suggestions so we can confirm they are inside our service area.",
    outsideArea: "That address is outside our service area. Please call us and we will see what we can arrange.",
    required: "Please complete the highlighted fields before continuing.",
    email: "Please enter a valid email address so we can send your quote.",
    phone: "Please enter a valid contact phone number.",
  },
} as const;
