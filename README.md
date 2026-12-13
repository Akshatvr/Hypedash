# Hypedash website (ready-made HTML)

No build step. Vercel serves these files as they are.

## Go live
1. Create a GitHub repository.
2. Upload everything inside this folder, so `index.html` sits at the top level of the repository.
3. In Vercel: Add New > Project > import the repository. Framework preset: Other.
   Leave the build command and output directory empty. Click Deploy.

## Add your details (search and replace across all .html files)
- Email: replace `hello@hypedash.example` with your address.
- WhatsApp: replace `wa.me/?text=` with `wa.me/919999999999?text=` (your number, country code first),
  then delete the word `data-unset` from the same link.

## Make the contact form send email
Create a Resend account (https://resend.com), verify your domain, then add these in
Vercel > Settings > Environment Variables and redeploy:
`RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`.
