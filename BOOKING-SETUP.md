# Bookings setup (stays + tables)

1. **Supabase > SQL Editor**: open `supabase-bookings.sql`, change `YOUR-ADMIN-EMAIL@example.com` to the email you log in to Admin Studio with, run it.
2. **Emails (Resend)**: create a free account at resend.com, verify your sending domain, create an API key.
3. **Deploy the function** (Supabase CLI):
   ```
   supabase functions deploy booking-notify
   supabase secrets set RESEND_API_KEY=re_xxx MAIL_FROM="HIRIKETIYO <bookings@yourdomain.com>" ADMIN_NOTIFY_EMAIL=you@yourdomain.com
   ```
4. **Upload**: `stay.js`, `admin.html`, `ceylon.css`, `sw.js` (v68).
5. **Test**: make a booking on the Stay & Eat page with your own email. You should see the reference code on screen, get an email, and see the booking in Admin Studio > Bookings. Press Confirm: a second email goes to the customer.

If emails fail, the booking is still saved and Admin shows a warning, so you can WhatsApp the customer from the booking card.
