# SSSZ Store - Phase 1

## Local setup

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Generate an admin password hash:

   ```bash
   node -e "console.log(require('bcryptjs').hashSync('YOUR_STRONG_PASSWORD', 12))"
   ```

4. Generate a session secret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Set these environment variables before starting the app:

   - `ADMIN_USERNAME`: the one admin username you choose.
   - `ADMIN_PASSWORD_HASH`: the bcrypt hash generated above, not the plain password.
   - `SESSION_SECRET`: the random secret generated above.
   - `NODE_ENV=production` when deployed over HTTPS.

6. Start the app with `npm start`.

## Routes

- Public storefront: `/`
- Admin login: `/admin`
- Admin dashboard: `/admin/dashboard`

## Deployment

On your hosting provider, connect this GitHub repository and configure the environment variables above in the provider's dashboard. Use `npm install` as the install command and `npm start` as the start command. The app is not live until a hosting provider has deployed it and the environment variables are configured.

Never commit real passwords, password hashes, or session secrets to Git.
