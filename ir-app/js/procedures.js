/* Procedure deep dives: selection, work-up, anatomy, technique, endpoints, complications, evidence and follow-up.
   Condensed from society standards and trials; verify against current documents and local protocols. */
(function (IR) {

  /* ======================= Genicular artery embolisation ======================= */
  IR.proc({
    id: 'gae', title: 'Genicular artery embolisation (GAE)', cat: 'MSK · Knee',
    summary: 'Transarterial embolisation of hyperaemic synovial neovessels for painful knee osteoarthritis and recurrent haemarthrosis after knee replacement.',
    source: 'CIRSE Standards of Practice on GAE (2024); prospective series and sham-controlled trials 2015–2025',
    tags: ['gae', 'genicular', 'knee', 'osteoarthritis', 'oa', 'embolization', 'embolisation', 'hemarthrosis', 'haemarthrosis', 'tka'],
    related: ['kl', 'painresponse', 'french', 'anticoag', 'genicular', 'access'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Moderate–severe knee OA pain (≥4/10 or ≥40/100 mm) despite ≥3 months of conservative treatment'],
        ['Radiographic grade', 'Kellgren–Lawrence 1–3 (KL 4: lower response)'],
        ['Access', 'Ipsilateral antegrade CFA (4–5 Fr); alternatives contralateral CFA, radial or pedal'],
        ['Embolic', 'Small particles 75–150 µm or 100–300 µm; imipenem–cilastatin (temporary) in Japanese practice'],
        ['Endpoint', 'Pruning of the abnormal hyperaemic blush, with antegrade flow preserved in the parent genicular artery'],
        ['Setting', 'Outpatient, local anaesthetic ± moderate sedation, 60–120 min'],
        ['Expected result', '~60–80% achieve ≥50% pain reduction at 6–12 months in single-arm studies']
      ] } },
      { h: 'Indications', items: [
        '**Symptomatic knee osteoarthritis**: moderate to severe pain (NRS ≥4/10 or VAS ≥40/100 mm), KL 1–3, refractory to or intolerant of at least 3 months of conservative therapy (analgesics/NSAIDs, physiotherapy, weight management, intra-articular injections).',
        'Patients who are not surgical candidates, wish to delay or avoid total knee arthroplasty (TKA), or are too young for arthroplasty.',
        '**Recurrent spontaneous haemarthrosis after TKA**: established indication with high technical and clinical success (~80–90% stop bleeding).',
        'Emerging or investigational: persistent pain after TKA, adhesive capsulitis of the shoulder, epicondylitis, plantar fasciitis, haemophilic arthropathy.'
      ] },
      { h: 'Contraindications', items: [
        'Absolute: active local or systemic infection, pregnancy, uncorrectable coagulopathy.',
        'Exclude other pain generators: inflammatory or crystal arthritis, septic arthritis, unstable meniscal tear with mechanical locking, referred hip or spine pain, malignancy.',
        'Relative: KL 4 with bone-on-bone disease, significant peripheral arterial disease (ABI <0.8 or prior stenting in the target leg), renal impairment, contrast allergy, prior knee surgery other than arthroscopy, BMI >40 (technically harder), smoking (skin ischaemia risk).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Clinical exam: map the painful areas — patient points to the spots (medial, lateral, suprapatellar, infrapatellar). Embolisation targets the matching compartment.',
        'Standing (weight-bearing) knee radiographs for KL grade; MRI if mechanical symptoms or to exclude other pathology (synovitis and bone marrow lesions are common in responders).',
        'Baseline scores: NRS/VAS pain plus a validated knee score (WOMAC or KOOS, licensing permitting).',
        'Pulses ± ABI; creatinine; coagulation if on anticoagulants (low-bleeding-risk access with ≤6 Fr).',
        'Consent should cover skin discoloration or ulceration, paresthesia, bone or muscle ischaemia, non-response, and the significant placebo response seen in sham-controlled trials.'
      ] },
      { h: 'Relevant anatomy', p: 'Six arteries form the peri-articular network; the synovium they supply becomes hyperaemic in OA. See the genicular anatomy page for detail.', table: { head: ['Artery', 'Origin', 'Territory'], rows: [
        ['Descending genicular', 'Distal SFA in the adductor canal', 'Medial knee: saphenous (skin), articular and musculoarticular branches; supplies superomedial synovium'],
        ['Superior medial genicular', 'Popliteal above the femoral condyles', 'Superomedial joint, medial femoral condyle'],
        ['Superior lateral genicular', 'Popliteal above the femoral condyles', 'Superolateral joint, suprapatellar recess'],
        ['Middle genicular', 'Popliteal, posteriorly', 'Cruciate ligaments, posterior capsule, intercondylar synovium (usually not embolised)'],
        ['Inferior medial genicular', 'Popliteal below the joint line', 'Inferomedial joint, medial tibial plateau, pes anserinus region'],
        ['Inferior lateral genicular', 'Popliteal at the joint line', 'Inferolateral joint, lateral meniscus region, infrapatellar fat pad'],
        ['Anterior tibial recurrent', 'Proximal anterior tibial', 'Inferior anterolateral knee, infrapatellar'],
        ['Descending branch of the lateral circumflex femoral', 'Profunda femoris', 'Superolateral anastomoses — occasional supply to the suprapatellar region']
      ] } },
      { h: 'Technique', items: [
        '**Access**: ultrasound-guided ipsilateral antegrade CFA puncture with a 4–5 Fr sheath (antegrade gives better control); contralateral up-and-over, radial or retrograde pedal access are alternatives.',
        '**Angiography**: DSA of the distal SFA and popliteal artery in AP and lateral projections (and oblique as needed). Cone-beam CT helps map hyperaemic areas and skin branches.',
        '**Look for** abnormal hyperaemic blush (neovascularity, early venous filling) in the painful compartment.',
        '**Select** each target genicular artery with a 1.7–2.4 Fr microcatheter; correlate with the patient’s pain map (some operators test with gentle pressure on the skin during contrast injection).',
        '**Embolise** with small aliquots of diluted particles (e.g. 75–150 µm or 100–300 µm microspheres, typically 0.1–1 mL of reconstituted embolic per vessel), injecting slowly under fluoroscopy. Japanese series use imipenem–cilastatin suspension, which acts as a transient embolic.',
        '**Endpoint**: disappearance or marked reduction of the abnormal blush (“pruned” synovial vessels) while the parent genicular artery keeps antegrade flow. Do not aim for stasis in the parent vessel.',
        '**Protect the skin**: avoid cutaneous branches (e.g. saphenous branch of the descending genicular); apply an ice pack over the treated area during embolisation to vasoconstrict skin branches.',
        '**Treat** all vessels supplying the painful areas (commonly 1–3 arteries). Bilateral knees are often staged.',
        'Haemostasis with manual compression or a closure device; ambulation after 2–4 h.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Transient skin discoloration', 'Common (10–65%, embolic-dependent)', 'Usually resolves in days to weeks'],
        ['Skin ulceration', 'Rare (<2%)', 'Wound care; avoid cutaneous branches and use ice'],
        ['Access-site haematoma', '~1–5%', 'Antegrade access raises the risk'],
        ['Plantar or focal paresthesia', 'Rare', 'Typically transient'],
        ['Transient increase in knee pain or effusion', 'Occasional', 'NSAIDs, ice'],
        ['Bone infarction / osteonecrosis', 'Very rare', 'Reported with permanent particles; avoid over-embolisation'],
        ['Non-target muscle ischaemia', 'Rare', '']
      ] } },
      { h: 'Evidence', items: [
        '**Okuno et al. (2015, 2017)**: first series (imipenem–cilastatin or particles) with marked WOMAC and VAS improvement sustained to 2–4 years in mild to moderate OA.',
        '**US and UK prospective studies** (Bagla 2020; Padia 2021; GENESIS, Little 2021): technical success >95%; ~60–80% achieved ≥50% pain reduction at 6–12 months; no serious adverse events beyond transient skin changes.',
        '**Sham-controlled RCTs** have reported mixed results, with a substantial placebo response in sham arms. Patient selection (synovitis, KL grade, pain distribution) is the main open question.',
        'GAE does not preclude later arthroplasty. Repeat embolisation is possible for recurrence.'
      ] },
      { h: 'Follow-up', items: [
        'Pain diary; clinic or phone review at 1 month, then 3, 6 and 12 months with NRS/VAS and WOMAC/KOOS.',
        'Response often builds over 1–3 months. Continue physiotherapy and weight management.',
        'Use the Pain response calculator: ≥50% reduction = clinical success; ≥30% = clinically important.'
      ] }
    ],
    refs: ['Taslakian B et al. CIRSE Standards of Practice on Genicular Artery Embolisation. Cardiovasc Intervent Radiol 2024.', 'Okuno Y et al. Cardiovasc Intervent Radiol 2015;38:336–43.', 'Okuno Y et al. J Vasc Interv Radiol 2017;28:995–1002.', 'Bagla S et al. J Vasc Interv Radiol 2020 (prospective US study).', 'Padia SA et al. J Vasc Interv Radiol 2021 (prospective multicentre study).', 'Little MW et al. GENESIS. Cardiovasc Intervent Radiol 2021.']
  });

  /* ======================= Uterine fibroid embolisation ======================= */
  IR.proc({
    id: 'ufe', title: 'Uterine fibroid embolisation (UFE)', cat: 'GU · Women’s health',
    summary: 'Bilateral uterine artery embolisation for symptomatic leiomyomas and adenomyosis with uterine preservation.',
    source: 'ACOG Practice Bulletin 228 (2021); SIR quality improvement guidelines; CIRSE standards of practice; EMMY, REST and FEMME trials',
    tags: ['ufe', 'uae', 'fibroid', 'leiomyoma', 'uterine', 'adenomyosis', 'embolization', 'embolisation'],
    related: ['figo', 'fibroidinfarct', 'volume', 'abx', 'pelvic'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Symptomatic fibroids (heavy menstrual bleeding, bulk/pressure, pain) or adenomyosis in a patient wanting uterine preservation'],
        ['Imaging', 'Contrast-enhanced pelvic MRI before treatment'],
        ['Access', 'Radial (increasingly common) or unilateral femoral, 4–5 Fr'],
        ['Embolic', 'Calibrated microspheres 500–700 then 700–900 µm, or non-spherical PVA 355–500 µm'],
        ['Endpoint', '“Pruned tree”: no flow in fibroid branches, slow antegrade flow in the uterine artery trunk (near-stasis)'],
        ['Stay', 'Same day or overnight; recovery 1–2 weeks'],
        ['Expected result', 'Bleeding improves in 85–95%; bulk symptoms in 80–90%; volume −40–60% at 6–12 months']
      ] } },
      { h: 'Indications', items: [
        'Symptomatic uterine leiomyomas: heavy or prolonged menstrual bleeding, iron-deficiency anaemia, pelvic pressure, urinary frequency, bloating, dysmenorrhoea or pain.',
        'Patients who prefer to keep the uterus or avoid surgery, or with high surgical risk (obesity, multiple prior laparotomies, refusal of transfusion).',
        'Adenomyosis (alone or with fibroids): good symptom control in most, slightly higher recurrence than fibroids.',
        '**ACOG (2021)**: UFE is a safe and effective option for appropriately selected premenopausal patients who wish to retain the uterus. Counsel those planning pregnancy on the limited data.'
      ] },
      { h: 'Contraindications', items: [
        'Absolute: pregnancy, active pelvic infection, known or suspected gynaecological malignancy (including leiomyosarcoma suspicion or atypical endometrial hyperplasia).',
        'Relative: wish for future pregnancy (myomectomy usually preferred if feasible), pedunculated subserosal fibroid with a narrow stalk (FIGO 7), large submucosal or intracavitary fibroid (FIGO 0) — consider hysteroscopic resection; postmenopausal patient with a growing fibroid; prior pelvic irradiation; immunosuppression; renal impairment; contrast allergy; uncorrectable coagulopathy.',
        'Very large uterus is not a contraindication, but expect less proportional shrinkage.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Gynaecology review (multidisciplinary counselling on all options), current cervical screening, pregnancy test.',
        'Endometrial sampling for abnormal bleeding at age ≥45, or younger with risk factors (obesity, unopposed oestrogen, failed medical management).',
        'CBC and ferritin (treat anaemia), creatinine, coagulation if indicated.',
        '**Contrast-enhanced MRI**: uterine and fibroid volumes, number, FIGO location, stalk width for subserosal lesions, enhancement (non-enhancing degenerated fibroids respond less), adenomyosis, ovarian artery prominence, and red flags for sarcoma (rapid growth, irregular margins, marked diffusion restriction, haemorrhage or necrosis with T2 heterogeneity, elevated LDH).',
        'Baseline symptom score (e.g. UFS-QOL, licensing permitting) and menstrual chart.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Uterine artery**: usually the first or second branch of the anterior division of the internal iliac artery (may share a trunk with the superior vesical or arise from the inferior gluteal or internal pudendal). Descending, transverse and ascending segments; crosses over the ureter near the cervix.',
        '**Cervicovaginal branch** from the transverse segment: catheter tip beyond it reduces vaginal and cervical non-target embolisation.',
        '**Ovarian arteries** arise from the aorta just below the renal arteries; they anastomose with the uterine artery via tubal and ovarian branches (utero-ovarian anastomoses). Large ovarian supply to fibroids is a main cause of incomplete infarction.',
        'Other collaterals: round ligament artery (inferior epigastric), vaginal and vesical arteries, and the contralateral uterine artery across the midline.'
      ] },
      { h: 'Technique', items: [
        '**Access**: left radial (5 Fr long catheter, faster ambulation and less post-procedure discomfort) or unilateral right CFA with a 4–5 Fr catheter. Contralateral internal iliac with a reverse curve (e.g. Roberts uterine catheter), ipsilateral with a Waltman loop.',
        '**Angiography**: internal iliac angiogram in contralateral oblique to open the uterine artery origin.',
        '**Microcatheter** (2.0–2.8 Fr) into the transverse or proximal ascending segment, beyond the cervicovaginal branch. Treat vasospasm with nitroglycerin 100–200 µg intra-arterially.',
        '**Embolise** slowly with free flow: tris-acryl gelatin microspheres 500–700 µm, upsizing to 700–900 µm, or PVA 355–500 µm. Adenomyosis: many operators start with 300–500 µm.',
        '**Endpoint**: “pruned tree” — fibroid branches no longer fill, the uterine artery trunk shows slow antegrade flow (near-stasis). Over-embolising the trunk adds pain without benefit; under-embolising leaves viable fibroid.',
        'Repeat on the other side. **Aortogram** at the renal level if one uterine artery is small, the uterus is large, there is prior pelvic or tubal surgery, or for repeat UFE — to find ovarian supply. Embolising the ovarian artery needs separate counselling (ovarian function).',
        '**Analgesia**: pre-emptive superior hypogastric nerve block (SHNB) under fluoroscopy, NSAIDs (e.g. ketorolac), opioid PCA or oral regimen, antiemetics. Single-dose cefazolin is common.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Post-embolisation syndrome', 'Expected (most patients)', 'Pain, low-grade fever, nausea, malaise for 2–7 days. Not an infection'],
        ['Fibroid passage / expulsion', '~2–10%', 'Submucosal and intracavitary fibroids; cramping, discharge; hysteroscopic removal if stuck'],
        ['Prolonged vaginal discharge', '~2–10%', 'Usually self-limiting; check for infection and fibroid passage'],
        ['Endometritis / pyomyoma', '~1–2%', 'Antibiotics; hysterectomy if sepsis does not settle'],
        ['Premature ovarian insufficiency / amenorrhoea', '<2% under 45; higher (up to ~15%) over 45', 'Age-dependent; mention in consent'],
        ['Hysterectomy for complication', '<1%', ''],
        ['Non-target embolisation (bladder, labial, buttock, ovarian)', 'Rare', 'Microcatheter position beyond the cervicovaginal branch reduces risk'],
        ['VTE, death', 'Very rare (~1 in 10,000 deaths)', 'Encourage early mobilisation']
      ] } },
      { h: 'Evidence', items: [
        '**EMMY** (UFE vs hysterectomy): about two-thirds of the UFE group avoided hysterectomy at 10 years; quality of life comparable.',
        '**REST** (UFE vs surgery): similar quality of life at 12 months, shorter recovery after UFE; more reinterventions over 5 years.',
        '**FEMME** (UFE vs myomectomy): slightly better UFS-QOL after myomectomy at 2 years; both effective.',
        'Long-term reintervention after UFE is about 15–30% at 5–10 years, lower with complete fibroid infarction.',
        'Pregnancy after UFE is possible; some series report higher miscarriage, caesarean and postpartum haemorrhage rates — counsel individually.'
      ] },
      { h: 'Follow-up', items: [
        'Phone call next day; clinic at 2–4 weeks.',
        'Contrast-enhanced MRI at 3–6 months: percentage of fibroid infarction (use the Fibroid infarction calculator) and volume change. ≥90% infarction predicts durable results.',
        'Repeat MRI and assessment for recurrent symptoms; look for ovarian supply before repeat UFE.'
      ] }
    ],
    refs: ['ACOG Practice Bulletin No. 228: Management of Symptomatic Uterine Leiomyomas. Obstet Gynecol 2021;137:e100–e115.', 'Dariushnia SR et al. J Vasc Interv Radiol 2014;25:1737–47 (SIR quality improvement guidelines for UAE).', 'de Bruijn AM et al. EMMY 10-year follow-up. Am J Obstet Gynecol 2016;215:745.e1–12.', 'Edwards RD et al. REST. NEJM 2007;356:360–70.', 'Daniels J et al. FEMME. NEJM 2020;383:440–51.', 'Pelage JP et al. Radiology 2004;230:803–9.']
  });

  /* ======================= Prostate artery embolisation ======================= */
  IR.proc({
    id: 'pae', title: 'Prostate artery embolisation (PAE)', cat: 'GU · Prostate',
    summary: 'Minimally invasive treatment of lower urinary tract symptoms from benign prostatic hyperplasia, urinary retention and prostatic haematuria.',
    source: 'AUA BPH guideline (2023 amendment); SIR/CIRSE standards; NICE IPG611 (2018); randomised trials vs TURP and sham',
    tags: ['pae', 'prostate', 'bph', 'luts', 'retention', 'hematuria', 'haematuria', 'embolization', 'embolisation'],
    related: ['ipss', 'paeresponse', 'volume', 'abx', 'pelvic'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Moderate–severe LUTS from BPH (IPSS ≥8, often ≥12–18; QoL ≥3) despite or intolerant of medication; retention; prostatic haematuria'],
        ['Gland size', 'Usually ≥40 mL (best evidence 40–150+ mL; large glands do well)'],
        ['Planning', 'Pelvic CTA for arterial mapping and atherosclerosis; cone-beam CT during the procedure'],
        ['Access', 'Femoral or left radial, 5 Fr; 1.7–2.4 Fr microcatheter'],
        ['Embolic', 'Microspheres 100–300 µm or 300–500 µm (or PVA 100–300 µm)'],
        ['Endpoint', 'Near-stasis in the prostatic arteries with a prostatic parenchymal blush; bilateral treatment'],
        ['Expected result', 'IPSS −10 to −15 points, QoL −2 to −3, Qmax +3 to +5 mL/s, volume −20–35% at 12 months']
      ] } },
      { h: 'Indications', items: [
        'Moderate to severe LUTS due to BPH that persist despite, or are not tolerated with, medical therapy (alpha-blockers, 5-alpha-reductase inhibitors, PDE5 inhibitors), or patient preference to avoid medication or surgery.',
        'Large glands (>80–100 mL) where TURP is less suitable; patients who prioritise ejaculatory and erectile function; anticoagulated or high-surgical-risk patients.',
        'Acute or chronic urinary retention with catheter dependence (catheter-free rate ~60–80% in series).',
        'Refractory prostatic haematuria (including after radiotherapy or biopsy).',
        '**AUA (2023)**: PAE may be offered to appropriately selected patients after counselling that symptom improvement is generally less than with TURP and similar procedures.'
      ] },
      { h: 'Contraindications', items: [
        'Absolute: active urinary tract infection, untreated prostate cancer suspected on PSA/MRI (unless palliative), uncorrectable coagulopathy.',
        'LUTS not caused by BPH: detrusor underactivity or neurogenic bladder (urodynamics if in doubt), urethral stricture, bladder neck contracture, large bladder diverticula or stones.',
        'Relative: severe tortuosity or atherosclerosis of the iliac arteries (check on CTA), renal impairment, contrast allergy, prior pelvic radiation.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Urology evaluation; IPSS with QoL question (use the IPSS calculator); IIEF for sexual function.',
        'PSA (age- and volume-adjusted); prostate MRI ± biopsy if elevated or suspicious to exclude cancer.',
        'Uroflowmetry (Qmax), post-void residual; urodynamics for retention or suspected bladder dysfunction.',
        'Prostate volume on TRUS or MRI (median lobe noted — large intravesical median lobes may respond less).',
        '**Pelvic CTA** (thin slices, arterial phase) to identify prostatic artery origins (de Assis types), atherosclerosis and anastomoses.',
        'Urine culture; antibiotic prophylaxis per local practice.'
      ] },
      { h: 'Relevant anatomy', table: { head: ['de Assis type', 'Prostatic artery origin', 'Approx.'], rows: [
        ['I', 'Common trunk with the superior vesical artery', '~29%'],
        ['II', 'Anterior division of the internal iliac, below the superior vesical artery', '~19%'],
        ['III', 'Obturator artery', '~19%'],
        ['IV', 'Internal pudendal artery', '~26%'],
        ['V', 'Other: accessory pudendal, inferior gluteal, or duplicated (two prostatic arteries per side in ~8–10%)', '~6%']
      ] } },
      { h: 'Anastomoses that matter', items: [
        'Intraprostatic: central gland branches (target) and peripheral/capsular branches; cross-over to the contralateral lobe.',
        '**Middle and inferior rectal arteries** → rectal ischaemia or bleeding.',
        '**Accessory pudendal and penile arteries** → glans or penile ischaemia.',
        '**Vesical arteries** → bladder wall ischaemia (rare but serious).',
        'Protect with coils (proximal protective embolisation of the anastomotic branch) or advance the microcatheter distal to it.'
      ] },
      { h: 'Technique', items: [
        '**Access**: CFA (contralateral then ipsilateral with a Waltman loop or reverse curve) or left radial; 5 Fr catheter into the internal iliac anterior division.',
        '**Projection**: ipsilateral anterior oblique 25–35° with 10–15° caudocranial angulation to open the prostatic artery origin; a Foley catheter with dilute contrast in the balloon marks the bladder base.',
        '**Cone-beam CT** from the microcatheter position confirms prostatic enhancement and excludes rectal, bladder or penile enhancement before embolising.',
        '**Embolise** with microspheres 100–300 µm or 300–500 µm, injecting slowly. **PErFecTED technique**: embolise from the proximal prostatic artery to near-stasis, then advance into the intraprostatic branches and embolise again.',
        '**Endpoint**: near-stasis with persistent prostatic parenchymal blush and no reflux into non-target branches. Treat both sides — unilateral PAE gives less benefit.',
        'Vasospasm: nitroglycerin 100–200 µg intra-arterially. Radiation dose can be high: collimate and use low-frame fluoroscopy.',
        'Most patients go home the same day, with or without a catheter (keep one if they had retention before).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Post-PAE syndrome', 'Common', 'Dysuria, frequency, perineal discomfort, low-grade fever for 3–7 days; NSAIDs ± short steroid course'],
        ['Haematuria, haematospermia, minor rectal bleeding', '~5–20%', 'Self-limiting'],
        ['Urinary tract infection', '~2–8%', 'Antibiotics'],
        ['Transient acute urinary retention', '~2–7%', 'Temporary catheter'],
        ['Reduced ejaculate volume', 'Occasional', 'Much less retrograde ejaculation than TURP'],
        ['Bladder, rectal or penile ischaemia', 'Rare (<1%)', 'Prevented by CBCT and protective coiling'],
        ['Access-site complications', '~1–2%', '']
      ] } },
      { h: 'Evidence', items: [
        '**PAE vs sham** (Pisco 2020): significantly greater IPSS improvement with PAE at 6 months.',
        '**PAE vs TURP**: Gao 2014 and Carnevale 2016 found similar IPSS improvement; Abt 2018 (BMJ) found PAE inferior to TURP for Qmax and some functional measures, with fewer adverse events and better sexual function preservation.',
        '**UK-ROPE registry** (Ray 2018): supported PAE as an option; led to NICE approval with standard arrangements (IPG611).',
        'Durability: around 20–25% need further treatment by 3–5 years; repeat PAE or surgery remain possible.'
      ] },
      { h: 'Follow-up', items: [
        'Review at 1 month, then 3, 6 and 12 months: IPSS and QoL, Qmax, PVR, IIEF; prostate volume at 6–12 months.',
        'Trial without catheter at 2–4 weeks for retention patients.',
        'Keep or taper medication according to symptoms. Use the PAE follow-up response calculator to report change.'
      ] }
    ],
    refs: ['Sandhu JS et al. AUA guideline: management of LUTS attributed to BPH (2023 amendment). J Urol 2024.', 'NICE Interventional Procedures Guidance IPG611: Prostate artery embolisation for LUTS caused by BPH (2018).', 'Pisco JM et al. Eur Urol 2020;77:354–62.', 'Abt D et al. BMJ 2018;361:k2338.', 'Gao YA et al. Radiology 2014;270:920–8.', 'Ray AF et al. UK-ROPE. BJU Int 2018;122:270–82.', 'de Assis AM et al. J Vasc Interv Radiol 2015;26:87–93.']
  });
})(window.IR);
