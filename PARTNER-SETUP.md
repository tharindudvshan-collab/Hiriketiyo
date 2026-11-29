# Partner applications: setup (about 15 minutes, once)

Flow: website form -> Supabase function `submit_partner_application` -> table `partner_applications`
-> (webhook) Edge Function `partner-notify` -> email to you + confirmation email to the applicant
-> you review it in Admin Studio > **Applications**.

## 1. Database
1. Open `supabase-partner-applications.sql`, replace `YOUR_ADMIN_EMAIL@example.com` with the email you log into Admin Studio with.
2. Supabase > SQL Editor > paste > Run. (Safe to run again.)
3. Check: Table Editor shows `partner_applications` and `hk_admins` (one row: you).

## 2. Email (Resend)
1. Create a free account at resend.com, add and verify your domain, create an API key.
2. Install the Supabase CLI, then in the project folder:
   ```
   supabase login
   supabase link --project-ref ojitwdejlhbvlnmsbwyy
   supabase secrets set RESEND_API_KEY=re_xxx FROM_EMAIL="HIRIKETIYO <hello@yourdomain.com>" OWNER_EMAIL=you@yourdomain.com WEBHOOK_SECRET=make-a-long-random-string
   supabase functions deploy partner-notify --no-verify-jwt
   ```
3. Supabase > Database > Webhooks > Create: table `partner_applications`, event **Insert**, type **Supabase Edge Functions**,
   function `partner-notify`, add an HTTP header `x-webhook-secret` with the same random string.

## 3. Website files
Upload together: `index.html`, `style.css`, `partner-apply.js`, `admin.html`, `sw.js` (VERSION `hiriketiyo-v58`).

## 4. Test
Send the form on Experiences > Become a local experience partner. You should get: the green "Application received" message,
a new row in Admin Studio > Applications, and two emails. Submit the same email + type again: no second row (duplicate guard).

## Safety built in
- The public website cannot read or write the table. It can only call the one function, which validates every field.
- Limits: 3 applications per email per day, 60 per hour for the whole site. A hidden field catches simple bots.
- Only accounts listed in `hk_admins` can read, change or delete applications.
- If saving fails, the visitor is offered the same details as a WhatsApp message (94717505506).
- Without step 2 the form still saves and Admin Studio still shows it; only the emails are missing.
