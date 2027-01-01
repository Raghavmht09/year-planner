# Year planner

A private planner and vision board for two people. Each person has their own planner and chooses which goals the other can see.

- **Pages:** Vite, hosted on Vercel
- **Sign-in:** Clerk, with Google
- **Data, photos and access rules:** Supabase
- **Keys:** only publishable ones. Access is enforced by the database rules in `supabase/schema.sql`, so the app needs no secret key.

## Set up (about 20 minutes)

### 1. Supabase
1. Create a new project for the planner. Pick a region near you, such as Mumbai.
2. Open **SQL Editor**, paste all of `supabase/schema.sql` and press **Run**.

### 2. Clerk
1. Create a new application and turn on **Google** as the only sign-in option.
2. Open Clerk's **Connect with Supabase** page (https://dashboard.clerk.com/setup/supabase), choose this application and activate it. Copy the **Clerk domain** it shows.
3. In Supabase, open **Authentication > Sign In / Providers > Third-Party Auth**, add **Clerk** and paste the domain.

### 3. GitHub
Create an empty **private** repository, then run this in the project folder:

```
git init -b main
git add .
git commit -m "Year planner"
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

### 4. Vercel
1. Import the repository. Vercel recognises Vite by itself.
2. Add these three environment variables, then deploy:

| Name | Where to find it |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk > API keys, starts with `pk_` |
| `VITE_SUPABASE_URL` | Supabase > Project Settings > Data API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase > Project Settings > API Keys, starts with `sb_publishable_` |

Never add a key that starts with `sk_` or `sb_secret_`.

### 5. Move your entries
1. In the old planner, open **Shelf > Wardrobe** and choose **Download a backup of everything**.
2. In the new one, sign in and choose **Bring in a backup**.
3. Add your photos again. Backups don't include them.

### 6. Invite your partner
1. Open your initial at the top right and choose **Create an invite link**.
2. Once they've joined, open a goal and choose **Share with …**. Nothing is shared until you do this.
3. In Clerk, set the access mode to **Invite-only** so nobody else can sign up.

## Good to know
- Clerk's development mode is meant for testing. To move to production later you need your own domain.
- Supabase's free plan has no automatic backups, so the planner reminds you once a month to save one.
- Keep backup files out of the repository. `.gitignore` already skips them.

## Work on it
```
npm install
cp .env.example .env     # fill in the three values
npm run dev
npm run test:db          # checks who can see and change what
```
