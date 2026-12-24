# BioStack content review

**Scope:** every entry in `BioStack/Resources/catalog.json`: 110 supplements, 41 nootropics (27 overlap with supplements), 38 prescription and clinical references, 17 peptide references (21 including the GLP-1 drugs tagged into the Peptides section), the peptide guide, the research-product warning card and 9 safety resources.
**Date:** 24 December 2026
**Reviewer:** AI-assisted desk review (Claude), with web checks of the items listed in section 4.

> This is a pre-review, **not** a sign-off. It finds and fixes errors so that a licensed reviewer's time goes further. Before release, a pharmacist or physician (ideally with sports medicine or lifestyle medicine experience) must review and sign off on the content and record that in this file (section 7). App Store guideline 1.4.1 expects medical content to be backed by qualified review.

## 1. Method

1. Checked every dose against the usual reference ranges: NIH Office of Dietary Supplements fact sheets and upper limits (ULs), International Society of Sports Nutrition (ISSN) position stands, IOC consensus on supplements in elite athletes, and the US prescribing information for approved drugs.
2. Checked every evidence grade (A–D) against the best available evidence for the **outcome a typical user would expect**, not only for any outcome.
3. Checked safety notes for major interactions, upper limits, pregnancy, kidney and liver warnings, and child-poisoning risks.
4. Checked regulatory and sport (WADA) status for every prescription, nootropic and peptide entry, and searched the web for anything that may have changed since the content was written.
5. Checked that reference-only entries contain no doses, administration or sourcing information.

## 2. Corrections made

| Entry | Problem | Change |
|---|---|---|
| Vitamin D3 | Grade A overstated benefit for people who aren't deficient | Grade B; notes that VITAL and D-Health found no benefit for cancer, heart disease or fractures without deficiency, and that the A-level evidence is for correcting deficiency |
| Omega-3 (EPA + DHA) | Said atrial fibrillation risk rises above 3 g/day; trials show a signal above about 1 g/day | Corrected threshold; added VITAL (no clear primary-prevention benefit) and REDUCE-IT (benefit of 4 g prescription EPA in high-risk people) |
| Nicotinamide | Dose given as 500 mg; the ONTRAC trial used 500 mg twice daily | Dose corrected; result quantified (23% fewer non-melanoma skin cancers); distinguished from flushing niacin |
| NMN | Said US status "has changed over time" | FDA confirmed in September 2025 that NMN is lawful in supplements; notes the pending legal challenge |
| Melatonin | No product-quality warning | Added that US gummies tested at 74–347% of label content, and keep away from children |
| Ashwagandha | Incomplete cautions | Added autoimmune caution and restrictions in some European countries |
| Iron | No child-safety warning | Added that iron overdose is a leading cause of poisoning deaths in young children |
| Caffeine | Pregnancy wording unclear | Now "no more than 200 mg/day" in pregnancy |
| Creatine | Missing safety context | Added that it's the most studied sports supplement with a good safety record |
| Modafinil, armodafinil, adrafinil, phenylpiracetam | "Banned in sport" was too broad | Prohibited **in competition** (WADA S6 stimulants) |
| DHEA, testosterone therapy | Sport status vague or missing | Prohibited at all times (WADA S1); therapeutic use exemption noted for testosterone |
| Teriparatide / abaloparatide | Said "usually limited to two years" | FDA removed teriparatide's osteosarcoma boxed warning and relaxed the two-year limit in 2020; abaloparatide still generally two years |
| Elamipretide | Approval described briefly | Approved September 2025 (Forzinity) on knee-strength data with a required confirmatory trial; the pivotal trial's randomised portion missed its walking and fatigue endpoints |
| Orforglipron | Listed as investigational | FDA approved it in April 2026 (Foundayo) for weight management; moved to approved medicines; trial results and discontinuation rates updated |
| Approved peptides (bremelanotide, afamelanotide, setmelanotide, pramlintide, vosoritide, teduglutide, oxytocin, elamipretide, orforglipron) | Wrongly said "prohibited (WADA S0) outside approved use". S0 only covers substances **not approved** by any health authority | Now "not named on the Prohibited List; S0 doesn't apply to approved medicines; check Global DRO" |
| Thymosin alpha-1, Cerebrolysin | S0 doesn't clearly apply because they're approved in some countries | Status marked unclear, with a pointer to Global DRO |
| Kisspeptin | Classification stated without nuance | Prohibited for male athletes under S2 hormone-releasing factor rules; check Global DRO |
| Semaglutide | Didn't mention the tablet form | Notes weekly injections and daily tablets |
| Retatrutide | Only phase 2 data | Notes that phase 3 (TRIUMPH) results are being reported |

## 3. Checked and left unchanged

These were checked against standard references and found accurate: creatine, whey and casein protein, beta-alanine, citrulline, sodium bicarbonate, dietary nitrate (6–8 mmol ≈ 400–500 mg), carbohydrate and sodium intakes in endurance exercise, magnesium (350 mg supplemental UL), zinc (40 mg UL, copper deficiency), selenium (400 mcg UL), vitamin E (SELECT trial), vitamin C, B12, folate, potassium (99 mg US supplement limit), iodine, calcium, psyllium, plant sterols, red yeast rice (monacolin K, 2024 Japanese contamination outbreak), cocoa flavanols and multivitamins (COSMOS), berberine, green tea extract (liver injury, 800 mg EGCG), curcumin, 5-HTP (serotonin syndrome), huperzine A, ginkgo, bacopa, lutein and zeaxanthin (AREDS2), and all of the remaining prescription entries (metformin, GLP-1 drugs, SGLT2 inhibitors, acarbose, rapamycin, statins, ezetimibe, PCSK9 antibodies, bempedoic acid, aspirin after ASPREE, telmisartan, menopausal hormone therapy, levothyroxine, finasteride, minoxidil, PDE5 inhibitors, low-dose naltrexone, dasatinib + quercetin, stimulants, racetams, memantine, vinpocetine, phenibut, tianeptine).

## 4. Facts verified by web search during this review

| Claim | Finding |
|---|---|
| Elamipretide approval | FDA accelerated approval 19 September 2025 for Barth syndrome ([FDA](https://www.fda.gov/news-events/press-announcements/fda-grants-accelerated-approval-first-treatment-barth-syndrome)) |
| Orforglipron status | Approved by FDA in April 2026 as Foundayo ([Lilly](https://investor.lilly.com/news-releases/news-release-details/fda-approves-lillys-foundayotm-orforglipron-only-glp-1-pill)) |
| NMN status | FDA letters of 29 September 2025 say NMN is not excluded from supplements; a legal challenge is proceeding ([NutraIngredients](https://www.nutraingredients.com/Article/2025/09/30/fda-declares-nmn-lawful-in-dietary-supplements/)) |
| Omega-3 and atrial fibrillation | Meta-analysis of outcome trials: HR 1.25, risk greater above 1 g/day ([PubMed](https://ncbi.nlm.nih.gov/pubmed/34612056)) |
| Teriparatide label | 2020 label removed the osteosarcoma boxed warning and relaxed the two-year limit ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9465003)) |
| Thymosin alpha-1 in sport | No official USADA or WADA statement found; marked unclear |

## 5. Open items for the licensed reviewer

1. **Evidence grades.** The A–D grades are one reviewer's judgement. Confirm or adjust them, especially the C/D boundary for nootropics and adaptogens.
2. **WADA status.** The Prohibited List changes every 1 January. Re-check every sport entry against the 2027 list before release, especially GLP-1 drugs, teriparatide, thymosin alpha-1, Cerebrolysin and kisspeptin.
3. **Approval status.** Re-check orforglipron (including any type 2 diabetes approval), retatrutide, CagriSema and abaloparatide's label before release.
4. **NMN.** The outcome of the court challenge to FDA's 2025 decision.
5. **Dose units and wording.** Confirm that the dose text reads clearly for a lay audience. "Elemental" magnesium and iron, IU versus mcg for vitamin D, and DFE for folate are common sources of confusion.
6. **Pregnancy and breastfeeding.** Many entries don't mention them. Decide whether to add a standard line to every supplement entry or a single app-wide warning.
7. **Under-18s.** The app asks users to confirm they're 18 or older. Confirm that's enough for this content.
8. **Data app links.** Check every URL in the Data apps and Safety resources lists still resolves, especially the USADA Supplement 411 page.

## 6. Content rules this app follows

- Supplement entries give typical evidence-based dose ranges, timing, evidence grade and cautions.
- Prescription, unapproved nootropic and peptide entries are reference only: no doses, administration or sourcing.
- Unapproved "research use only" peptides, anabolic steroids and SARMs are not included. Logging an unlisted item shows the research-product warning card.
- Every entry is linked only to goals it has actually been studied for.

## 7. Sign-off (to be completed by the licensed reviewer)

| Name | Credentials and licence number | Date | Scope reviewed | Signature |
|---|---|---|---|---|
| | | | | |
