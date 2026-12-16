# To do

Work agreed for after launch. Tick items off in the same commit that finishes them.

## Before 20 December (launch)

- [ ] Set up the Google Form and Sheet and fill in `src/config.ts` (README, Organiser handover, steps 1 to 4).
- [ ] Change `adminPasscode` and `adminPath` in `src/config.ts`; send them to executives only.
- [ ] Deploy (README step 7) and run the launch test (README step 8).
- [ ] Have someone who knows AWS proofread each room before it opens, especially the Track A lab steps.
- [ ] Try **Share image** on one Android phone and one iPhone.

## After launch

### Move the database to AWS (serverless)

Replace the Google Form and Sheet with DynamoDB, Lambda and API Gateway, deployed from a CloudFormation template kept in this repo. Agreed: launch on the Sheet, switch once the challenge has settled.

- [ ] Decide whose AWS account runs it and who is responsible for the bill; set a budget alert before deploying anything.
- [ ] Template: one DynamoDB table (participant id as key), one Lambda for writes and reads, an HTTP API with throttling and CORS limited to the site's address.
- [ ] Keep matric and phone in a separate private record that the public read never returns.
- [ ] Change `src/sync.ts` to send to the API instead of the Form; keep the offline queue.
- [ ] Executive dashboard reads from the API instead of the published CSV.
- [ ] Copy existing rows from the Sheet before switching.

### Restore progress on another device

Learners keep their rooms and badges when they change phone or clear the browser. Needs the AWS database above: a public Sheet cannot send private progress back safely.

- [ ] Give each learner a secret restore code (shown on My profile) that proves the progress is theirs.
- [ ] "Restore my progress" on the register page and on My profile.
- [ ] Decide what happens when two devices both have progress (keep the higher score per day).

## Smaller polish

- [ ] Curly apostrophes and quotes in the 12 room texts.
- [ ] Social share image for link previews on WhatsApp and LinkedIn.
- [ ] Design the "page not found" screen.
