# UNPUBLISHED DRAFT: Bulbuli Privacy Notice and Terms of Use

> **NOT FOR PUBLICATION.** Not legal advice and not reviewed by a lawyer. It describes what the source code does (see `DATA-INVENTORY.md`), not what has been verified on the live site. Fill every `[OWNER: …]`, confirm the live settings, and have a qualified lawyer check children's privacy law for each country before publishing.

Last updated: [OWNER: date]

## Part 1. Privacy Notice

### For children (short version)
- You can play without an account.
- Ask a grown-up before you sign in or send us a message.
- Do not type your full name, school, address or phone number anywhere.

### Who runs Bulbuli
Operator: [OWNER: legal name and postal address]
Contact for privacy questions: [OWNER: contact]
Countries the service is offered in: [OWNER: countries]
Minimum age to create an account: [OWNER: minimum age and how a parent's permission is obtained]

Bulbuli does not currently check a user's age or collect verified parental consent. Some sign-in buttons show a short sum for a grown-up; this is not age verification.

### What is collected when you play without an account
- **On your device:** game progress, XP, stars, badges, favorites, settings, names you type into games, code, drawings, beats and builds you make. This is kept in your browser's storage.
- **Sent to our database:** which games are started, finished or left, how long they lasted, scores and similar game details, favorite actions, and any "How was it?" answer (a reaction, optional tags and the language). No account id is attached for guests.
- **Feedback form:** the name you enter (optional), a star rating, category, your message, and your browser's description (user agent). Please do not include personal details.
- **Google Analytics:** see below.

### What is collected if you sign in
- Email address and password, or your Google sign-in details (which can include your name and picture).
- A profile: username, picture address, avatar choice, XP, level, badges, per-game statistics and when you last played.
- A record of each XP award, including typing-round details (length, correct characters, mistakes).
- Favorite games, game activity and "How was it?" answers linked to your account.

**Your first username** may be taken from your Google name or from the first part of your email address. You can change it on your dashboard.

### What other people can see
- **Leaderboards (Neon Velocity):** if a signed-in player saves a score with a name, the name, score, run details, cosmetic choices, replay and an internal account identifier can be read by anyone. Use a made-up nickname.
- **Certificates:** certificates are created automatically when a signed-in player qualifies. Each has a link that is **public by default**. Anyone with the link can see the badge, XP, date, code and, by default, the first word of the name. On the dashboard you can show initials, the full name or no name, or turn a link off. Changing your username later does not change the name already stored on a certificate. Downloaded or shared certificates are copies we cannot recall.

### Other companies
| Company | Why | What it receives |
|---|---|---|
| Supabase | sign-in and database | the account and game data above |
| Google Analytics | visitor statistics | information about visits and device, using Google's cookies or identifiers. Loaded without asking first. We switch off Google signals and ad personalisation |
| Google Fonts | lettering | your IP address and browser details when fonts load |
| Google (sign-in, profile picture) | only if you use Google | sign-in and picture requests |
| Netlify [OWNER: confirm host] | website hosting | technical request information |
| Sites you link in the HTML game | showing your picture | the request for that picture |

The app can read text aloud using your device's or browser's own voice; some voices may work online under that provider's terms. The app does not ask for camera, microphone or location.

[OWNER: state where Supabase and other data are stored and what safeguards apply to international transfers.]

### How long data is kept
- Account data: [OWNER: retention period]
- Game activity events: [OWNER: retention period, and enable a deletion job that enforces it]
- Feedback messages and ratings: [OWNER: retention period]
- Google Analytics: [OWNER: retention setting]
- Data in your browser stays until you clear your browser's site data. Signing out does not remove it.

### Your choices and rights
- Play without signing in.
- Clear browser storage and cookies.
- Change your username and certificate settings.
- To see, correct or delete data, contact [OWNER: contact]. There is no delete-account button in the app at present. [OWNER: how requests are verified, the time limit, and how parents make requests. Deleting an account removes its profile, XP, favorites, scores and certificates; activity and reaction records remain without the account link. Messages sent through the feedback form are not linked to an account and must be found by hand.]
- [OWNER: legal bases, rights and supervisory authority for each country.]

### Changes
[OWNER: how users and parents will be told about changes.]

## Part 2. Terms of Use

1. **Who may use Bulbuli.** Anyone can play. To make an account you must be at least [OWNER: minimum age] or have a parent's or guardian's permission [OWNER: method].
2. **Parents and guardians** are responsible for supervising a child's use and account.
3. **Names, messages and creations.** Do not use real full names or other personal details, and do not submit anything rude, harmful or unlawful. We may remove content and revoke certificates.
4. **XP, badges and leaderboards** are for fun. They have no money value, are not guaranteed to be accurate or permanent, and may be corrected or reset, including for cheating.
5. **Certificates** recognise activity in Bulbuli only. They are not academic or professional qualifications.
6. **Payments.** [OWNER: state whether anything is sold or advertised. Revise both documents before adding payments or ads.]
7. **Availability.** The service may change or stop. Progress stored only on a device can be lost.
8. **Ownership.** [OWNER: ownership of site content and of users' creations.]
9. **Liability and disputes.** [OWNER: lawyer-drafted wording; governing law.]
10. **Contact.** [OWNER: contact]

## Before publishing (owner checklist, not part of the notice)
- Decide whether Google Analytics and externally hosted fonts are acceptable for a children's service, or remove them or add consent; then update this text.
- Fix the name and public-certificate defaults (`XP-AND-DATA-HARDENING-PROPOSAL.md`), or keep the disclosures above.
- Confirm the manual feedback SQL is installed and who holds the admin password.
- Verify the unknowns in section 7 of the inventory.
