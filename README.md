# Year planner

A private planner and vision board for two people. Each person has their own planner and chooses which goals the other can see.

Live at https://my-2027-year.vercel.app

- **Pages:** Vite, hosted on Vercel
- **Sign-in:** Clerk, with Google
- **Data, photos and access rules:** Supabase
- **Keys:** only publishable ones. Access is enforced by the database rules in `supabase/schema.sql`, so the app needs no secret key.

## Set up (about 20 minutes)

### 1. Supabase
1. Create a new project for the planner. Pick a specific region near you, such as Mumbai, because it can't be changed later. This project runs in Seoul. Leave the **Data API** on.
2. Open **SQL Editor**, paste all of `supabase/schema.sql` and press **Run**. Supabase warns about destructive operations because the script replaces its own access rules. That is expected.

### 2. Clerk
1. Create a new application. Turn **Email** off and leave **Google** on as the only sign-in option.
2. Open Clerk's **Connect with Supabase** page (https://dashboard.clerk.com/setup/supabase), choose this application and **Development**, then **Activate Supabase integration**. This adds `role: authenticated` to session tokens. Copy the **Clerk domain** it shows.
3. In Supabase, open **Authentication > Sign In / Providers > Third-Party Auth**, add **Clerk** and paste the domain.

### 3. GitHub
Create an empty repository, then run this in the project folder. This one is public. It holds no keys or entries, and the database rules are safe to read. If yours is private, Vercel Hobby deploys only commits whose email belongs to the GitHub account linked to your Vercel account.

```
git init -b main
git add .
git commit -m "Year planner"
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

### 4. Vercel
1. Import the repository. Vercel recognises Vite by itself.
2. Under **Environment Variables**, paste the contents of your `.env` into the first **Key** box, set each one to **Production**, then create the project and deploy:

| Name | Where to find it |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk > API keys, starts with `pk_` |
| `VITE_SUPABASE_URL` | Supabase > the project's home page, or Integrations > Data API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase > Settings > API Keys, starts with `sb_publishable_` |

Never add a key that starts with `sk_` or `sb_secret_`.

3. To change the address, open the project's **Domains** page and edit it. Share only the production address, because the address of a single deployment asks for a Vercel login. Every push to `main` deploys.

### 5. Move your entries
1. In the old planner, open **Shelf > Wardrobe** and choose **Download a backup of everything**.
2. In the new one, sign in and choose **Bring in a backup**. If you've already started a planner, open your initial at the top right and use the up arrow beside **Backup**. Entries with the same ID are replaced, so save a copy first with the down arrow.
3. Add your photos again. Backups don't include them.

### 6. Invite your partner
1. Open your initial at the top right and choose the share icon beside **Invite your partner**.
2. Once they've joined, open a goal and choose **Share with …**. Nothing is shared until you do this.
3. In Clerk, open **Configure > Access mode** and choose **Invite-only** so nobody else can sign up. Until then, anyone with the address can start their own empty planner.

## Two looks
Each person picks their own look, **Mountain** or **Sea**, on the first screen or under their initial at the top right. It is saved with their planner, so it follows them to every device.

- `public/moontide.js` and `public/moontide.css` hold the screens and layout both looks share, plus the sea's colours.
- The sea's picture is `public/sea.js` with `public/sea/`. The mountain's picture is `public/peak.js` with `public/peak/`, and its colours are in `public/peak.css`.
- Day and night follow the clock in both looks: night from 6:30 pm to 5:30 am. The button at the top right changes it until the next dawn or dusk.
- Sound is `public/sound.js`. The browser makes every sound itself, so there are no audio files. It also holds `Swell`, the clock that the waves in `public/sea.js` follow, so load it first.
- Script order in `index.html`: wheel, data, app, loop, sound, sea, peak, moontide, motion, setup, account.
- `public/setup.js` is the first-time setup. It shows once, and saves only when its steps are done.
- Two accounts see Trading and Seva on the Shelf; everyone else sees Hobby and Helping. `ours` in `src/cloud.js` decides which.
- The screens are shared. Words that differ use `tx('mountain words', 'sea words')`.
- `public/motion.js` holds all movement for both looks. Keep it after `moontide.js` and before `setup.js`.
- Borrowed work and its licences are in `THIRD_PARTY.md`.
- No database change is needed for it.
- The sign-in page shows the look last used on that device, and Mountain on a new one.
- Only the main habits, three at most, move the climb or the tide. On a low day, any one of them fills it.

## Good to know
- Clerk's development mode is meant for testing. To move to production later you need your own domain.
- The app needs the full `@clerk/clerk-js` build. The `/no-rhc` build leaves out Clerk's bot protection, and every new sign-up is then refused. Refusals appear in Clerk under **Logs**.
- Clerk signs people out after 7 days on the free plan.
- After you stop sharing a goal, the other person's open page may show it until they return to the page or reload it, and a photo link already loaded can work for up to 12 hours.
- Supabase pauses a free project after a week without use. Resume it from the dashboard.
- Supabase's free plan has no automatic backups, so the planner reminds you once a month to save one.
- Keep backup files out of the repository. `.gitignore` already skips them.

## Work on it
```
npm install
cp .env.example .env     # fill in the three values
npm run dev
npm run test:db          # checks who can see and change what
npm run test:day         # checks that only the main habits fill a day
```
