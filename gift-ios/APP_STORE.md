# Getting MerryCart into the App Store

The app is built and tested automatically on a GitHub cloud Mac (`.github/workflows/merrycart-ios.yml`).
Only the Apple account steps below need you, because Apple checks identity and takes payment.

## 1. Apple Developer Program (you, once)
Enrol at https://developer.apple.com/programs/enroll/ ($99/year). Skip this if your Stroke & Spine app's account is already active.
Note your **Team ID**: https://developer.apple.com/account → Membership details.

## 2. Create the app record (you, 2 minutes)
https://appstoreconnect.apple.com/apps → **+** → **New App**
- Platform: iOS · Name: **MerryCart – Christmas Gifts** · Language: English (U.S.)
- Bundle ID: **com.strokeandspine.merrycart** (if it isn't in the list, register it at https://developer.apple.com/account/resources/identifiers/add/bundleId)
- SKU: `merrycart-ios`

## 3. Let GitHub upload builds (you, 3 minutes)
1. https://appstoreconnect.apple.com/access/integrations/api → **Generate API Key**, name "GitHub", access **App Manager**. Download the `.p8` file (you can only download it once). Note the **Key ID** and **Issuer ID**.
2. https://github.com/strokeandspine/Stroke-and-Spine/settings/secrets/actions → **New repository secret**, four times:

| Name | Value |
|---|---|
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8` | the whole text of the `.p8` file |
| `APPLE_TEAM_ID` | Team ID |

3. https://github.com/strokeandspine/Stroke-and-Spine/actions/workflows/merrycart-ios.yml → **Run workflow**, tick **Upload a build to TestFlight**.
   The build appears in App Store Connect → TestFlight about 15 minutes later.

## 4. Store listing (copy and paste)

**Subtitle** (30): Gift finder, deals & fast ship

**Promotional text**: Running out of time? See which gifts still arrive before Christmas, from same-day delivery to instant e-gift cards.

**Description**:
MerryCart takes the stress out of Christmas shopping.

FIND THE RIGHT GIFT
Tell us who it's for (age, relationship, interests and budget) and get ranked ideas from Amazon, Walmart, Target, Best Buy and Etsy, with a short reason for each pick.

SPECIAL DEALS
See the biggest discounts, items at their lowest price in 30 days, and limited-time deals, all in one place.

ARRIVES IN TIME
Every gift shows when it will arrive. Sort by soonest delivery, filter to overnight and instant e-gift cards, and get reminders before each shipping deadline.

YOUR LIST, YOUR BUDGET
Add the people you're buying for with a budget for each, assign gifts, tick them off as you buy, and share your list.

CHECK OUT WHERE YOU TRUST
You buy on each retailer's own secure checkout. Add several Amazon items to your Amazon cart in one tap.

MerryCart is free. We earn a commission from qualifying purchases at no extra cost to you. As an Amazon Associate we earn from qualifying purchases.

**Keywords** (100): christmas,gifts,gift ideas,deals,secret santa,stocking stuffers,overnight,shopping list,presents,xmas

**Category**: Shopping · **Age rating**: 4+ (no objectionable content; links to retailer websites → answer "Unrestricted Web Access: No", the in-app browser only opens retailer product pages)

**Support URL**: https://merrycart.strokeandspine.workers.dev/support
**Privacy Policy URL**: https://merrycart.strokeandspine.workers.dev/privacy

**App Privacy** questionnaire: Data collected → **Product Interaction** (used for analytics/commission tracking), **not linked** to identity, **not used for tracking**. Nothing else.

**Screenshots**: 6.9" iPhone required. The workflow saves a simulator screenshot in the run's artifacts (`merrycart-ios-results`).

## 5. App Review notes (copy and paste)
> MerryCart is a gift-discovery app. It recommends products and links to retailers' own websites (Amazon, Walmart, Target, Best Buy, Etsy) where the user buys physical goods; links open in SFSafariViewController. We earn affiliate commission on purchases (disclosed in-app on every list and product). No account or login is required. All features can be tried immediately: Find → choose a relationship, age and budget → Find gifts.

## Before submitting
- [ ] Affiliate IDs set in Cloudflare (otherwise purchases earn nothing): `AMAZON_ASSOCIATE_TAG`, Impact/Awin templates. See `gift-app/README.md`.
- [ ] Real product feeds imported, so the "Preview: products and prices are examples" note disappears. **Apple rejects apps with placeholder content**, so this must be done before review.
- [ ] Support email filled in on `gift-app/public/support.html`.
