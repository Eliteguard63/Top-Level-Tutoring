# Top Level Tutoring | Spring 2027 campaign and website brief

Prepared December 23, 2026. Source: Kelley Bardwell, The Uptown Collective Media, Meta Advertising Audit & Strategic Recommendations (December 2026) and December 23 follow-up. This is a planning reference. Arie will run the campaign himself. No spend, ad launch, deployment or live test is authorized by this file.

## Business decisions

- Every hour costs $50, including the first. Retire all free or discounted offer language in old creative, forms, videos and confirmation pages. The audit predates the redesign.
- Request a Session is an inquiry. Arie follows up to confirm availability. Show in-person and online tutoring equally. Local meetings are in Folsom or El Dorado Hills. The ad radius does not promise travel.
- Arie Keuning is founder and lead tutor. Use authentic photography, no AI facial alterations, no implied tutor roster or guaranteed results.
- Website serves elementary through university. This paid campaign targets parents of school-age children. Collect adult contact details for parent ads and preserve K–8 guardian rules across the site.

## Kelley's recommendations

Start with one Leads campaign and one consolidated ad set around El Dorado Hills plus 50 miles. Use parent segments for children aged 6–8, 9–12 and 13–17 where available. Avoid extra interest or parent-age filters initially. Test 3–4 mobile creatives. Use a Higher Intent Meta Instant Form and personal follow-up through Leads Center. Defer nationwide targeting.

Suggested test budget, pending owner decision: $25/day for 30 days ($750 planned). Initially all goes to parent acquisition. Only after enough engagement, shift $5/day to retargeting within the same total, keeping $20/day for acquisition. Test 2–3 retargeting ads for prior visitors, social engagers, video viewers or form openers who did not submit. Exclude existing leads where practical.

Historical baseline through Dec 18: $153.91 spent, 8,748 impressions, 6,133 reached, 115 link clicks, 1.31% CTR, $1.34 CPC. Mixed campaign objectives. Paying student acquisition cost is unknown. The $0.33 CPC example had only seven clicks.

## Proposed website work

### 4A | Audit first

Compare the deployed Phase 3 release with the local repository. Identify actual analytics, consent behavior, current SEO metadata, indexing signals, performance and inquiry friction. Do not assume GA4, Search Console or ad account access. Separate code evidence, mocked results and outstanding live checks. Kelley's earlier audit found PageView working, website Lead unverified and a stale custom conversion. Recheck each independently.

Test the homepage request, student, parent and scheduling paths with mocked submissions and blocked analytics. Confirm one Lead per successful request, zero for errors, abandonment, direct thank-you visits or reloads. Check double-clicks and retries. Verify PageView counts and campaign parameter retention. Keep personal information, student details and free text out of analytics. Require separate permission for live delivery or Meta verification.

### 4B | Local discovery

Check realistic service-area wording, canonical URLs, indexable content, sitemap, robots directives, structured data and Google Business Profile consistency. Prioritize useful parent questions and actual local availability. Avoid duplicate location pages.

### 4C | Landing pages and inquiry experience

Prototype one mobile-friendly request form with visible pricing, founder credibility and genuine reviews nearby. Keep the readiness quiz optional. Preserve existing routes and tests until replacements are approved. Keep labs available without forcing interaction. Start with a parent-focused page and build subject pages according to actual demand. Native Meta ads use the Instant Form. Website pages serve search, referrals and later controlled website tests.

## Draft Meta Instant Form

**Request a math or science tutoring session**

One-on-one tutoring is $50 per hour, including your first session. Meet in Folsom or El Dorado Hills, or work online. Arie will follow up to discuss availability.

- Parent or guardian name, email and phone
- Student grade level
- Subject needing help
- In person, online or either
- ZIP code

Include a working privacy policy link and a review step. Avoid collecting a child's name, contact information or school records. Confirmation: “Thanks for reaching out. Arie will contact you to find a time. Your session is confirmed once you agree on a time together.” Offer an optional link to the STEM labs.

## Proposed creative tests

1. Confidence. “When homework stalls, where does the confusion start?” Use an authentic founder photo and minimal text.
2. Expertise. “Why does the ball keep accelerating at the top?” Show the projectile lab paused at the peak and explain gravity in a captioned vertical clip.
3. Local trust. Use a genuine, permission-cleared parent quote alongside the tutoring locations and price.
4. Meet Arie. Film a 15–30 second vertical 9:16 introduction with captions. “Hi, I’m Arie, founder of Top Level Tutoring. When a student gets stuck, I ask them to show me the last step that made sense. We start there and practice until they can explain it back. I tutor math and science locally and online for $50 an hour. Request a session below.”

## Measurement

Keep Meta Instant Form submissions separate from website inquiries. Do not trigger an extra website Lead on an optional post-submit visit. Use campaign, ad and form identifiers for native leads and UTMs for website links. Deduplicate follow-ups privately. Keep customer data outside Git.

Track new inquiry, contacted, qualified, scheduled, first paid session and repeat session. Qualified means a reachable family whose subject, format, availability and rate fit. Report spend, unique inquiries, qualified inquiries, paying students and collected revenue by source weekly. Divide spend by each stage count for the corresponding cost. Mark zero denominators unavailable. Compare first paid students by acquisition cohort and allow for follow-up time.

## Phase 4D | Approved website measurement

The first campaign in Kelley's brief uses a native Higher Intent Instant Form. Keep that campaign in Meta and use its own form, campaign and ad identifiers. Use an untagged link to the website after completion. Count a website inquiry only when the visitor separately submits the website form. Deduplicate families privately before reporting unique inquiries.

For later website destination tests, use all four lowercase tags below. Never place customer data in a link.

| Parameter | Accepted values |
| --- | --- |
| utm_source | facebook, instagram |
| utm_medium | paid_social |
| utm_campaign | spring_2027 |
| utm_content | confidence, expertise, local_trust, founder |

A matching visit replaces the prior labels in the tab. An incomplete, ambiguous or unsupported UTM set clears them. Untagged internal navigation keeps them for up to 30 minutes from the tagged visit. The first confirmed submission clears them. Storage restrictions, delays or tab changes can leave an inquiry unattributed. The labels describe the tagged link and cannot prove which platform delivered a visitor.

- Formspree receives websiteForm, inquiryType and available campaign labels. The form names are Homepage, Schedule Page, Regional Form, Parent Questionnaire and Student Questionnaire.
- The website explicitly sends Meta a Lead with the fixed form name only after a tutoring submission is confirmed. A general question still goes to Formspree. Page visits, retries without success and thank-you reloads generate no explicit Lead. Do not count these events as scheduled sessions or payments.
- Pixel PageViews still run on initial load. Turning off autoConfig does not establish consent or rule out account-side events or URL collection. Review automatic matching, event setup, the old custom conversion and the privacy wording before advertising.
- For an authorized live test, compare a synthetic inquiry in Formspree with Meta Test Events. Check one Lead after success, zero after reload and zero for a general question. Verify the K–8 rules with the receiving provider. Keep all contact data and provider screenshots out of Git.
