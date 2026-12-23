/* Spine procedure deep dives: vertebral augmentation, spinal injections, epidural blood patch / CSF leak treatment,
   fluoroscopic lumbar puncture and myelography. Condensed from society standards and trials; verify against current
   documents and local protocols. */
(function (IR) {

  /* ======================= Vertebroplasty / kyphoplasty ======================= */
  IR.proc({
    id: 'vpkp', title: 'Vertebroplasty and kyphoplasty', cat: 'Spine',
    summary: 'Percutaneous injection of PMMA cement into a painful fractured vertebral body (vertebroplasty), with or without prior balloon cavity creation (kyphoplasty); sacroplasty for sacral insufficiency fractures.',
    source: 'ACR–ASNR–ASSR–SIR–SNIS practice parameter for vertebral augmentation; CIRSE Standards of Practice (2017); sham-controlled and open-label RCTs 2009–2018',
    tags: ['vertebroplasty', 'kyphoplasty', 'vertebral augmentation', 'vp', 'kp', 'pvp', 'bkp', 'vcf', 'compression fracture', 'osteoporosis', 'osteoporotic', 'myeloma', 'metastasis', 'pmma', 'cement', 'sacroplasty', 'kummell', 'kümmell', 'spine'],
    related: ['genant', 'sins', 'odi', 'vertaug', 'vertebra', 'spinal', 'anticoag', 'sedation'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Painful osteoporotic or neoplastic vertebral compression fracture refractory to medical therapy'],
        ['Imaging marker', 'Marrow oedema on MRI STIR (or uptake on bone scan) at the level that matches the pain'],
        ['Access', 'Transpedicular (uni- or bipedicular) 10–13 G needles; parapedicular or costovertebral in the thoracic spine'],
        ['Material', 'PMMA bone cement; balloon tamp (kyphoplasty) or implant systems as alternatives'],
        ['Endpoint', 'Cement filling of the fracture from the anterior to the posterior quarter of the body, stopping at any leak'],
        ['Setting', 'Day case; moderate sedation or general anaesthesia; biplane fluoroscopy or CT; 30–60 min per level'],
        ['Expected result', 'Rapid pain relief in most selected patients; evidence from sham trials is mixed']
      ] } },
      { h: 'Indications', items: [
        '**Painful osteoporotic vertebral compression fracture** with pain that is severe (e.g. NRS ≥5–7/10), limits mobility or needs opioids, despite medical therapy; best evidence in fractures with oedema on MRI and symptoms of <6–8 weeks, but older non-healed fractures with oedema can respond.',
        'Hospitalised or bed-bound patients with acute fractures, in whom immobility carries a high risk (pneumonia, VTE, deconditioning).',
        '**Painful neoplastic fractures or lesions**: myeloma, osteolytic metastases, lymphoma; often combined with biopsy, ablation or radiotherapy. Assess stability with SINS.',
        '**Kümmell disease** (osteonecrosis with intravertebral cleft) and painful non-union.',
        '**Aggressive or symptomatic vertebral haemangioma** (with or without pre-operative use).',
        '**Sacroplasty**: painful sacral insufficiency or neoplastic fractures not settling with conservative care.'
      ] },
      { h: 'Contraindications', items: [
        '**Absolute**: active local or systemic infection (osteomyelitis, discitis, bacteraemia); uncorrectable coagulopathy; allergy to cement components; asymptomatic fracture or pain clearly improving with medical treatment.',
        '**Relative**: retropulsed fragment or epidural tumour with spinal canal compromise or myelopathy; posterior wall disruption (higher leak risk; consider kyphoplasty or high-viscosity cement); radicular pain from foraminal stenosis rather than the fracture.',
        'Vertebra plana (technically difficult; often still possible with careful planning); more than 3 levels in one session (cement and fat embolic load); pregnancy.',
        'Pain without imaging correlation (no oedema, healed fracture): look for another pain generator (facet, SI joint, discogenic).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        '**Clinical correlation**: midline pain with point tenderness or percussion pain at the level; document neurology, NRS and a disability score (ODI or Roland–Morris).',
        '**MRI** with STIR or fat-saturated T2 to confirm oedema and exclude malignancy, epidural extension or infection. Bone scan with SPECT/CT if MRI is contraindicated.',
        '**CT** of the levels to assess the posterior wall, pedicle size, fracture clefts and lytic destruction.',
        '**Bloods**: FBC, INR; manage anticoagulants and antiplatelets as a high bleeding-risk procedure under SIR 2019 guidance.',
        'Prophylactic antibiotic (e.g. cefazolin) is commonly given; some operators add antibiotic to the cement in immunocompromised patients.',
        'Plan biopsy at the same sitting if malignancy is possible (and in many centres for any first unexplained fracture).',
        'Start or review osteoporosis treatment (DXA, vitamin D, antiresorptive or anabolic therapy) and refer to a fracture liaison service.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Pedicle**: the main corridor. On the AP view the needle should not cross the medial pedicle cortex until, on the lateral view, the tip has passed the posterior vertebral body line; this protects the spinal canal.',
        '**Thoracic spine**: pedicles are smaller (especially T4–T8); a parapedicular or costovertebral approach between the rib head and pedicle gives a more medial trajectory. Avoid the pleura laterally.',
        '**Basivertebral venous plexus** drains through the posterior wall into the anterior internal (epidural) venous plexus; paravertebral and segmental veins drain to the azygos/hemiazygos and IVC. These are routes for venous cement leak and pulmonary cement embolism.',
        '**Segmental arteries** and the artery of Adamkiewicz (usually left, T9–L2) are at risk mainly with far-lateral needle paths.',
        '**Sacrum**: the S1–S3 sacral ala and the sacral foramina (S1 nerve roots) define the safe zone; CT guidance is preferred.'
      ] },
      { h: 'Technique', items: [
        'Prone positioning with bolsters; true AP (spinous process midway between pedicles, flat endplates) and true lateral views at each level. CT or CT-fluoroscopy is an alternative for difficult levels and the sacrum.',
        'Local anaesthetic down to the periosteum; 10–13 G bone needle advanced through the pedicle (or parapedicular) into the anterior third of the vertebral body. Unipedicular access with a medially angled needle often allows midline filling; use a second pedicle if filling is unilateral.',
        'Optional bone biopsy through the working cannula before cement.',
        '**Vertebroplasty**: mix PMMA to a thick “toothpaste” consistency, inject slowly under continuous lateral (and intermittent AP) fluoroscopy using small syringes or a cement delivery system. Typical volumes are 2–4 mL in the thoracic and 3–6 mL in the lumbar spine; volume correlates poorly with pain relief.',
        '**Kyphoplasty**: inflate a balloon tamp in each side to create a cavity (and sometimes partially restore height), then fill the cavity with higher-viscosity cement at lower pressure. Implant systems (vertebral body stent, intravertebral jack) are alternatives.',
        '**Stop injecting** when cement reaches the posterior quarter of the body, or at the first sign of leak into the epidural veins, foramen, disc or paravertebral veins. Pause and wait for the cement to thicken before resuming in a different direction.',
        'Reinsert the stylet and rotate the needle before withdrawal to avoid a cement tail along the tract.',
        '**Sacroplasty**: long-axis (from the S2–S3 level cephalad along the ala) or short-axis (posterior to anterior through each ala) approaches under CT or fluoroscopy; inject a few mL per ala.',
        'Supine bed rest for 1–2 h while the cement cures; mobilise once neurology is confirmed intact.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Cement leak (asymptomatic)', 'Common: up to ~40–70% on CT after vertebroplasty, lower after kyphoplasty', 'Mostly disc or paravertebral venous; no consequence'],
        ['Symptomatic leak (radiculopathy, cord compression)', '<1% osteoporotic; higher (~1–5%) in malignant fractures', 'Urgent CT; steroids; surgical decompression if cord compression'],
        ['Pulmonary cement embolism', 'Small asymptomatic emboli are frequent on CT; symptomatic is rare', 'Anticoagulation for symptomatic emboli; surgical retrieval exceptionally'],
        ['New adjacent-level fracture', '~10–25% within a year', 'Similar to the natural history of osteoporosis; treat the osteoporosis'],
        ['Infection (vertebral osteomyelitis)', '<1%', 'Higher in immunocompromised patients'],
        ['Rib, pedicle or transverse process fracture', 'Uncommon', 'Usually from prone positioning in severe osteoporosis'],
        ['Haematoma, transient pain increase', 'Uncommon', ''],
        ['Fat or marrow embolism, cardiovascular collapse', 'Very rare', 'Limit levels per session, especially in frail patients']
      ] } },
      { h: 'Evidence', items: [
        '**2009 sham-controlled trials** (Buchbinder; Kallmes INVEST, NEJM 2009) found no benefit over a sham procedure. Criticisms: fractures up to 12 months old, modest baseline pain, slow recruitment and crossover.',
        '**VERTOS II** (Klazen, Lancet 2010; acute fractures <6 weeks with oedema): vertebroplasty gave faster and greater pain relief than conservative care.',
        '**FREE** (Wardlaw, Lancet 2009): kyphoplasty improved quality of life at 1 month versus non-surgical care, with the difference narrowing at 12 months.',
        '**VAPOUR** (Clark, Lancet 2016; fractures <6 weeks, mostly inpatients): vertebroplasty superior to sham.',
        '**VERTOS IV** (Firanescu, BMJ 2018; fractures <9 weeks): no benefit over sham, with a large sham response.',
        '**CAFE** (Berenson, Lancet Oncol 2011): kyphoplasty improved function and pain in cancer-related fractures.',
        'Interpretation remains contested. The ASBMR task force (2019) advised against routine use for osteoporotic fractures, while US neuro-IR and radiology societies support it in carefully selected patients (acute, severe, refractory or hospitalised). Observational data suggest lower mortality than non-operative care but are confounded.'
      ] },
      { h: 'Follow-up', items: [
        'Review at about 2 weeks and 3 months with NRS and ODI. Many patients reduce or stop opioids within days.',
        'New or recurrent pain: repeat MRI to look for a new fracture (adjacent or remote) rather than assuming treatment failure.',
        'Osteoporosis: ensure treatment is started (antiresorptive or anabolic) and falls are addressed; this is the most important step to prevent further fractures.',
        'Malignant fractures: arrange radiotherapy or systemic therapy; augmentation treats pain and stability but not the tumour.'
      ] }
    ],
    refs: [
      'ACR–ASNR–ASSR–SIR–SNIS practice parameter for the performance of vertebral augmentation (current revision).',
      'Tsoumakidou G et al. CIRSE guidelines on percutaneous vertebral augmentation. Cardiovasc Intervent Radiol 2017.',
      'Buchbinder R et al. N Engl J Med 2009;361:557–68.',
      'Kallmes DF et al. N Engl J Med 2009;361:569–79.',
      'Klazen CA et al. VERTOS II. Lancet 2010;376:1085–92.',
      'Wardlaw D et al. FREE. Lancet 2009;373:1016–24.',
      'Clark W et al. VAPOUR. Lancet 2016;388:1408–16.',
      'Firanescu CE et al. VERTOS IV. BMJ 2018;361:k1551.',
      'Berenson J et al. CAFE. Lancet Oncol 2011;12:225–35.',
      'Ebeling PR et al. ASBMR task force report on vertebral augmentation. J Bone Miner Res 2019;34:3–21.'
    ]
  });

  /* ======================= Spinal injections ======================= */
  IR.proc({
    id: 'spinj', title: 'Spinal injections and radiofrequency ablation', cat: 'Spine',
    summary: 'Image-guided epidural steroid injections (interlaminar, transforaminal, caudal), facet joint and medial branch blocks with radiofrequency denervation, and sacroiliac joint injection and lateral branch ablation.',
    source: 'Spine Intervention Society practice guidelines; multisociety consensus on ESI safety (Rathmell 2015); FDA Drug Safety Communication (2014); multisociety facet guideline (Cohen 2020)',
    tags: ['esi', 'epidural', 'epidural steroid', 'tfesi', 'transforaminal', 'interlaminar', 'caudal', 'facet', 'medial branch', 'mbb', 'rfa', 'radiofrequency', 'rhizotomy', 'denervation', 'si joint', 'sacroiliac', 'radiculopathy', 'sciatica', 'back pain', 'neck pain', 'steroid', 'particulate', 'dexamethasone', 'spine'],
    related: ['odi', 'painresponse', 'spinal', 'vertebra', 'anticoag', 'contrast', 'vpkp'],
    sections: [
      { h: 'At a glance', table: { head: ['Procedure', 'Main target', 'Typical'], rows: [
        ['Transforaminal ESI', 'Radicular pain from disc herniation or foraminal stenosis', 'Fluoroscopy or CT; contrast under live or DSA imaging; non-particulate steroid in the cervical spine'],
        ['Interlaminar ESI', 'Radicular pain, multilevel or central stenosis', 'Loss-of-resistance; cervical only at C7–T1 or C6–C7'],
        ['Caudal ESI', 'Lumbosacral radicular pain, post-surgical spine', 'Via the sacral hiatus; large volume'],
        ['Medial branch block', 'Diagnosis of facet-mediated pain', '0.3–0.5 mL local anaesthetic per nerve; no steroid needed'],
        ['Medial branch RFA', 'Facet pain confirmed by blocks', 'Electrode parallel to the nerve, ~80–90 °C for 60–90 s; relief typically 6–12 months'],
        ['SI joint injection / lateral branch RFA', 'Sacroiliac joint pain', 'Intra-articular contrast arthrogram; RFA of L5 dorsal ramus and S1–S3 lateral branches']
      ] } },
      { h: 'Indications', items: [
        '**Epidural steroid injection (ESI)**: radicular pain (sciatica, cervical radiculopathy) from disc herniation or foraminal stenosis persisting despite conservative care, typically for 4–6 weeks or with severe pain. Effect is mainly short-term (weeks to a few months) and can bridge to recovery or surgery.',
        'Neurogenic claudication from central stenosis: weaker evidence (see LESS trial).',
        '**Facet (zygapophyseal) joint pain**: axial back or neck pain, often worse on extension and rotation, without radicular signs. Diagnosed by medial branch blocks; treated with radiofrequency denervation if blocks are positive. Intra-articular facet steroid has limited evidence.',
        '**Sacroiliac joint pain**: pain below L5 over the sulcus, positive provocation tests (≥3 of 5); diagnostic intra-articular injection, then lateral branch RFA for responders.',
        'Selective nerve root block as a diagnostic test before surgery to identify the symptomatic level.'
      ] },
      { h: 'Contraindications', items: [
        'Local or systemic infection; uncorrected coagulopathy. Follow the ASRA pain-procedure guidance on anticoagulants: interlaminar and transforaminal ESIs are intermediate risk (cervical interlaminar higher), facet and medial branch procedures low risk.',
        'Allergy to contrast, local anaesthetic or steroid (consider premedication or gadolinium-based contrast in small, dilute volumes; gadolinium is neurotoxic if injected intrathecally).',
        'Pregnancy (radiation); uncontrolled diabetes, recent steroid courses, or active peptic ulcer (relative, steroid side effects).',
        'Progressive neurological deficit, cauda equina syndrome or suspected malignancy or infection: these need urgent imaging and surgical review, not injection.',
        'Inability to lie still or communicate (use minimal or no sedation so the patient can report paraesthesia).'
      ] },
      { h: 'Safety: particulate steroid and the FDA warning', tone: 'warn', items: [
        '**FDA Drug Safety Communication (2014)**: injectable corticosteroids carry a warning that epidural injection may cause rare but serious neurological events, including loss of vision, stroke, paralysis and death. Epidural use is off-label; safety and effectiveness have not been established.',
        'The mechanism is thought to be inadvertent intra-arterial injection of **particulate steroid** (methylprednisolone acetate, triamcinolone acetonide, betamethasone suspensions) into a radicular or vertebral artery feeding the spinal cord or brainstem, causing embolic infarction.',
        '**Multisociety consensus (Rathmell 2015)**: use only non-particulate steroid (dexamethasone) for cervical transforaminal injections; dexamethasone is first-line for lumbar transforaminal injections (particulate may be considered in selected cases); perform cervical interlaminar ESI preferably at C7–T1 and not above C6–C7; review MRI before cervical ESI; inject contrast under real-time fluoroscopy and/or DSA before any transforaminal injectate; use extension tubing to avoid needle movement.',
        'Limit cumulative steroid exposure (many practices allow about 3–4 injections per year) and warn diabetic patients about hyperglycaemia for several days.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'History and exam establishing the pain generator: dermatomal radicular pain versus axial pain; red flags (fever, weight loss, cancer, trauma, progressive weakness, bladder or bowel change).',
        '**MRI** (or CT myelography) to correlate the level and side; review for epidural lipomatosis, prior surgery, and for cervical ESI the posterior epidural space size.',
        'Baseline NRS and disability score (ODI for lumbar, NDI for cervical) to measure response.',
        'Anticoagulant plan per ASRA pain guidance; blood glucose in diabetics.',
        'Consent covering pain flare, dural puncture headache, infection, haematoma, steroid effects and rare catastrophic neurological injury.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Neural foramen**: the exiting nerve runs just below the pedicle. The classic “safe triangle” for transforaminal needles lies below the pedicle and above the exiting nerve; the infraneural (Kambin’s triangle) approach targets the space above the lower disc and may avoid radicular arteries.',
        '**Radicular arteries** enter the foramen with the nerve, mainly in the anterior and superior foramen; a segmental medullary artery (including the artery of Adamkiewicz, usually left T9–L2 but variable down to the sacrum) can supply the cord. In the neck, vertebral and ascending/deep cervical artery branches enter the foramina.',
        '**Medial branch of the dorsal ramus** innervates the facet joints: each lumbar facet has dual supply from the medial branches at its own level and the level above. The lumbar target is the junction of the superior articular process and transverse process; L5 is blocked at the dorsal ramus over the sacral ala. The third occipital nerve supplies the C2–C3 joint.',
        '**Epidural space**: widest posteriorly in the lumbar spine (~5–6 mm) and narrow in the cervical spine (~1–3 mm, widest at C7–T1).',
        '**Sacroiliac joint**: the posterior inferior third of the joint is the usual intra-articular entry point; posterior joint innervation comes from the L5 dorsal ramus and S1–S3 lateral branches.'
      ] },
      { h: 'Technique', items: [
        '**Transforaminal ESI**: oblique fluoroscopic view; 22–25 G needle (blunt or curved-tip needles may reduce vascular penetration) to the target in the foramen. Under live fluoroscopy or DSA inject 0.5–1 mL non-ionic contrast through extension tubing to confirm epidural and perineural flow with no vascular pattern; then local anaesthetic (optional test dose) and steroid (e.g. dexamethasone 4–10 mg). S1 is approached through the posterior S1 foramen.',
        '**Interlaminar ESI**: midline or paramedian approach with a Tuohy needle; loss-of-resistance to saline or air, confirmed by contrast epidurogram in AP and lateral or contralateral oblique views; inject steroid with saline or local anaesthetic.',
        '**Caudal ESI**: needle through the sacrococcygeal ligament at the sacral hiatus, confirm epidural spread with contrast, larger injectate volume (10–20 mL) to reach L5–S1.',
        '**Medial branch block**: 22–25 G spinal needle to each target, 0.3–0.5 mL local anaesthetic (lidocaine or bupivacaine). Comparative blocks with two anaesthetics of different durations reduce false positives; thresholds for a positive block vary (≥50% to ≥80% relief) between guidelines and payers.',
        '**Medial branch RFA**: 16–22 G cannula placed parallel to the nerve along the target (lumbar: along the groove between the SAP and transverse process); sensory (50 Hz) and motor (2 Hz) stimulation to confirm position and exclude ventral root proximity; local anaesthetic, then lesion at about 80–90 °C for 60–90 s (or cooled or pulsed RF variants). Multiple lesions per level enlarge coverage.',
        '**SI joint injection**: contralateral oblique to open the posterior inferior joint; 22 G needle into the joint, contrast arthrogram, then local anaesthetic ± steroid (about 1–2 mL total). **Lateral branch RFA** (often cooled RF) lesions the L5 dorsal ramus and S1–S3 lateral branches lateral to the posterior sacral foramina.',
        'Observe for 20–30 min; record pain score before discharge (diagnostic blocks need a pain diary over the anaesthetic’s duration).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Vasovagal reaction', '~1–2%', ''],
        ['Transient pain flare or numbness', 'Common', 'Days; RFA neuritis or dysaesthesia in a few %'],
        ['Steroid effects', 'Common', 'Flushing, insomnia, hyperglycaemia, transient HPA suppression'],
        ['Intravascular needle position', '~5–20% of lumbar transforaminal injections', 'Detected with live contrast or DSA; reposition'],
        ['Dural puncture (interlaminar)', '~0.5–1%', 'Post-dural puncture headache; epidural blood patch if persistent'],
        ['Epidural abscess, discitis, meningitis', 'Very rare (<0.1%)', 'Aseptic technique; contaminated compounded steroid caused a 2012 fungal meningitis outbreak'],
        ['Epidural haematoma', 'Very rare', 'Higher with anticoagulants, cervical interlaminar'],
        ['Spinal cord or brainstem infarction, stroke, blindness', 'Very rare, catastrophic', 'Particulate steroid embolisation; see safety box'],
        ['Skin burn (RFA)', 'Rare', 'Grounding pad placement and integrity']
      ] } },
      { h: 'Evidence', items: [
        '**ESI for radicular pain from disc herniation**: systematic reviews show modest short-term (≤3 months) improvement in leg pain and function, larger with transforaminal than interlaminar approaches; little long-term benefit or effect on surgery rates.',
        '**LESS trial** (Friedly, NEJM 2014): in lumbar central stenosis, epidural steroid plus lidocaine was no better than lidocaine alone at 6 weeks.',
        '**MINT trials** (Juch, JAMA 2017): adding RF denervation to exercise for facet, SI or combined pain gave no clinically important improvement; criticised for patient selection and technique (single blocks, perpendicular electrode placement).',
        'Medial branch RFA after carefully selected positive blocks (parallel electrode placement) gives meaningful relief lasting about 6–12 months in observational and sham-controlled studies, and can be repeated as nerves regenerate.',
        'Cooled RF of the SI joint lateral branches has shown benefit over sham and conventional management in small RCTs.'
      ] },
      { h: 'Follow-up', items: [
        'Pain diary for diagnostic blocks; for therapeutic injections, review at about 2–6 weeks with NRS and ODI/NDI. Use the Pain response calculator (≥50% reduction substantial; ≥30% clinically important).',
        'Repeat ESI only if the previous injection gave meaningful relief lasting weeks; avoid routine series of injections.',
        'Combine with physiotherapy and an active exercise programme; injections are adjuncts, not stand-alone treatment.',
        'New weakness, fever, severe back pain or bladder change after an injection: urgent MRI for haematoma or abscess.'
      ] }
    ],
    refs: [
      'US Food and Drug Administration. Drug Safety Communication: serious neurologic problems after epidural corticosteroid injection for pain (April 2014).',
      'Rathmell JP et al. Safeguards to prevent neurologic complications after epidural steroid injections: consensus opinions from a multidisciplinary working group. Anesthesiology 2015;122:974–84.',
      'Bogduk N (ed.). Practice guidelines for spinal diagnostic and treatment procedures, 2nd ed. International Spine Intervention Society, 2013.',
      'Cohen SP et al. Consensus practice guidelines on interventions for lumbar facet joint pain from a multispecialty, international working group. Reg Anesth Pain Med 2020;45:424–67.',
      'Narouze S et al. Interventional spine and pain procedures in patients on antiplatelet and anticoagulant medications (second edition). Reg Anesth Pain Med 2018;43:225–62.',
      'Friedly JL et al. LESS. N Engl J Med 2014;371:11–21.',
      'Juch JNS et al. MINT. JAMA 2017;318:68–81.'
    ]
  });

  /* ======================= Epidural blood patch / CSF leak ======================= */
  IR.proc({
    id: 'ebp', title: 'Epidural blood patch and CSF leak treatment', cat: 'Spine',
    summary: 'Autologous epidural blood patch for post-dural puncture headache and spontaneous intracranial hypotension, targeted patching and fibrin glue, and localisation and treatment of CSF–venous fistulas.',
    source: 'ICHD-3 (2018); multidisciplinary consensus on PDPH (Uppal 2023) and SIH (Cheema 2023); CSF–venous fistula series',
    tags: ['ebp', 'blood patch', 'epidural blood patch', 'pdph', 'post dural puncture headache', 'post-dural puncture', 'sih', 'intracranial hypotension', 'csf leak', 'cvf', 'csf venous fistula', 'csf-venous fistula', 'fibrin glue', 'myelography', 'dsm', 'bern score', 'onyx', 'spine'],
    related: ['lpm', 'spinal', 'venous', 'iih', 'anticoag', 'contrast'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indications', 'Post-dural puncture headache (PDPH) not settling; spontaneous intracranial hypotension (SIH)'],
        ['Non-targeted patch', 'Lumbar interlaminar epidural injection of ~15–20 mL autologous blood (fluoroscopy optional for PDPH)'],
        ['Targeted patch', 'CT- or fluoroscopy-guided blood ± fibrin glue at the leak level (ventral, lateral or nerve-root sleeve)'],
        ['CSF–venous fistula', 'Localise with decubitus digital subtraction or CT myelography; treat with transvenous embolisation, surgery or targeted glue'],
        ['Expected result', 'PDPH: relief in most after 1–2 patches; SIH: non-targeted patch less effective, often repeated or targeted']
      ] } },
      { h: 'Indications', items: [
        '**PDPH**: headache within 5 days of a dural puncture (ICHD-3), typically orthostatic, with or without neck stiffness, tinnitus or hearing change, that is disabling or persists despite 24–48 h of conservative care (analgesia, hydration, caffeine). Early patching is reasonable when the headache is severe after large-bore (e.g. epidural needle) puncture.',
        '**Spontaneous intracranial hypotension**: orthostatic headache with low CSF pressure (<6 cmH₂O) or imaging evidence of CSF leak; complications such as subdural collections, brain sagging, cranial nerve palsies or cognitive change.',
        'Leaks after spinal surgery or trauma when conservative care fails.'
      ] },
      { h: 'Contraindications', items: [
        'Local or systemic infection, sepsis or bacteraemia (risk of seeding the epidural space); uncorrected coagulopathy.',
        'Patient refusal; relative: active malignancy with circulating tumour cells (leukaemia), HIV (not absolute), raised intracranial pressure from another cause.',
        'Headache not consistent with low pressure: consider other diagnoses (meningitis, cortical vein thrombosis, subdural haematoma, pre-eclampsia, migraine).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Characterise the headache (orthostatic, time from puncture, needle type). Red flags: focal deficit, seizures, fever, decreasing consciousness — image the brain.',
        '**Brain MRI with contrast** in suspected SIH: the **Bern score** combines pachymeningeal enhancement (2), venous sinus engorgement (2), suprasellar cistern ≤4.0 mm (2), subdural fluid (1), prepontine cistern ≤5.0 mm (1) and mamillopontine distance ≤6.5 mm (1); ≤2 low, 3–4 intermediate and ≥5 high probability of a spinal leak.',
        '**Spine MRI** (heavily T2-weighted, fat-saturated) for a spinal longitudinal extradural CSF collection (SLEC), which points to a dural tear (ventral or lateral). No SLEC with a positive brain MRI raises suspicion of a CSF–venous fistula.',
        '**Localisation**: dynamic or digital subtraction myelography (prone for ventral tears, lateral decubitus for lateral leaks and fistulas) or decubitus CT myelography; photon-counting CT where available.',
        'Leak classification (Schievink): type 1 ventral dural tear (often from a calcified disc–osteophyte “microspur”), type 2 lateral (nerve-root sleeve tear or meningeal diverticulum), type 3 CSF–venous fistula, type 4 indeterminate.',
        'Anticoagulant plan as for neuraxial procedures; FBC and INR as needed.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Epidural space**: blood spreads several segments cranially and caudally from a lumbar injection (more cranial than caudal) and compresses the thecal sac, raising CSF pressure quickly; later clot organisation seals the dural defect.',
        '**Nerve-root sleeves and meningeal diverticula** in the thoracic spine are the commonest sites of lateral leaks and CSF–venous fistulas.',
        '**CSF–venous fistula**: abnormal communication between a nerve-root sleeve or diverticulum and a paraspinal or foraminal vein draining to the azygos/hemiazygos or intercostal veins; usually thoracic, more often on the right in published series.',
        'Ventral leaks lie anterior to the cord and are hard to patch percutaneously; surgery may be needed.'
      ] },
      { h: 'Technique', items: [
        '**Non-targeted lumbar blood patch**: lateral or sitting position; Tuohy needle into the epidural space by loss-of-resistance at or one level below the puncture site. Draw blood aseptically from a peripheral vein and inject slowly about 15–20 mL (up to 20–30 mL in SIH), stopping early if back or radicular pain or pressure develops. Fluoroscopy with a small contrast epidurogram confirms position in difficult cases.',
        'Lie flat for 1–2 h afterwards; avoid heavy lifting and straining for a few days.',
        '**Targeted patch** (SIH or known leak): CT- or fluoroscopy-guided transforaminal or interlaminar needles at or near the leak; inject blood, and in some centres fibrin sealant, with contrast to confirm spread to the leak site. Multilevel thoracic patches are common when the leak is not found.',
        '**CSF–venous fistula**: transvenous embolisation (microcatheter via the femoral vein through the azygos or hemiazygos to the draining paraspinal vein, with liquid embolic such as Onyx), surgical ligation of the nerve-root sleeve or vein, or CT-guided fibrin glue occlusion.',
        'Ventral tears with a microspur, or failure of repeated patches, need neurosurgical repair.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Back pain or stiffness', 'Common (up to ~1 in 3)', 'Usually settles in days'],
        ['Radicular pain or paraesthesia', 'Uncommon', 'Stop injecting if it occurs'],
        ['Repeat dural puncture', '~1%', 'May worsen headache; repeat patch at another level'],
        ['Rebound intracranial hypertension', 'Common after successful SIH treatment (~10–30%)', 'Headache when lying down, nausea, visual blurring; acetazolamide; check for papilloedema'],
        ['Infection (epidural abscess, meningitis)', 'Very rare', 'Strict asepsis for both draws'],
        ['Arachnoiditis, cauda equina, subdural haematoma', 'Very rare', 'Intrathecal blood is the main risk'],
        ['Transvenous embolisation: non-target embolic, venous perforation', 'Uncommon', 'Mostly case series data']
      ] } },
      { h: 'Evidence', items: [
        '**PDPH**: the epidural blood patch is the most effective treatment; complete or partial relief after a first patch in roughly 60–90% depending on needle size and timing, with further success after a second patch. Prophylactic patching is not recommended routinely (Uppal 2023 consensus).',
        '**Atraumatic (pencil-point) needles** reduce PDPH incidence substantially compared with cutting needles (Nath, Lancet 2018).',
        '**SIH**: non-targeted high-volume patches relieve symptoms in roughly a third to two thirds after one or more attempts; targeted patching and treatment of the identified leak improve durable success. UK multidisciplinary consensus (Cheema 2023) sets out diagnostic and treatment pathways.',
        '**CSF–venous fistula** (first described by Schievink 2014): transvenous embolisation and surgical ligation have high rates of symptom resolution in single-centre series; rebound high pressure is frequent and treatable.'
      ] },
      { h: 'Follow-up', items: [
        'Review headache within 24–48 h; repeat a non-targeted patch if relief is incomplete, and investigate further if two patches fail.',
        'SIH: repeat brain MRI (Bern score) at about 1–3 months to confirm resolution of the signs; watch for rebound intracranial hypertension.',
        'Advise patients to report fever, worsening back pain, leg weakness or bladder symptoms urgently.'
      ] }
    ],
    refs: [
      'Headache Classification Committee of the International Headache Society. ICHD-3. Cephalalgia 2018;38:1–211.',
      'Uppal V et al. Consensus practice guidelines on postdural puncture headache from a multisociety, international working group. JAMA Netw Open 2023;6:e2325387.',
      'Cheema S et al. Multidisciplinary consensus guideline for the diagnosis and management of spontaneous intracranial hypotension. J Neurol Neurosurg Psychiatry 2023;94:835–43.',
      'Dobrocky T et al. Assessing spinal cerebrospinal fluid leaks in spontaneous intracranial hypotension with a scoring system based on brain MRI findings. JAMA Neurol 2019.',
      'Schievink WI, Moser FG, Maya MM. CSF–venous fistula in spontaneous intracranial hypotension. Neurology 2014;83:472–3.',
      'Brinjikji W et al. Transvenous embolization of CSF–venous fistulas. Neurology 2021.',
      'Nath S et al. Atraumatic versus conventional lumbar puncture needles. Lancet 2018;391:1197–204.'
    ]
  });

  /* ======================= Fluoroscopic lumbar puncture and myelography ======================= */
  IR.proc({
    id: 'lpm', title: 'Fluoroscopic lumbar puncture and myelography', cat: 'Spine',
    summary: 'Image-guided lumbar puncture for CSF sampling, opening pressure, drainage or intrathecal drug delivery, and conventional or CT myelography when MRI is contraindicated or for CSF leak localisation.',
    source: 'ACR–ASNR–SPR practice parameter for myelography and cisternography; contrast labelling for intrathecal use; PDPH consensus (Uppal 2023)',
    tags: ['lp', 'lumbar puncture', 'spinal tap', 'fluoroscopic lp', 'myelogram', 'myelography', 'ct myelogram', 'cisternography', 'opening pressure', 'csf', 'intrathecal', 'nusinersen', 'iohexol', 'iopamidol', 'pdph', 'atraumatic needle', 'spine'],
    related: ['ebp', 'iih', 'spinal', 'anticoag', 'hemostasis', 'contrast'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indications', 'Failed or difficult bedside LP; opening pressure; intrathecal drugs; myelography'],
        ['Level', 'L2–L3 to L4–L5 (below the conus, which usually ends at L1–L2); L5–S1 if needed'],
        ['Needle', '20–22 G spinal needle; atraumatic (pencil-point) needles reduce headache'],
        ['Contrast', 'Only non-ionic iodinated agents labelled for intrathecal use (e.g. iohexol, iopamidol)'],
        ['Opening pressure', 'Lateral decubitus, legs relaxed; adult normal ~6–25 cmH₂O'],
        ['Myelography', 'Contrast injection, table tilting and radiographs, then CT within a few hours'],
        ['Main complication', 'Post-dural puncture headache']
      ] } },
      { h: 'Indications', items: [
        '**Diagnostic CSF**: suspected meningitis or encephalitis, subarachnoid haemorrhage with negative CT beyond about 6 h, demyelination, cytology for malignancy, CSF biomarkers.',
        '**Pressure measurement and drainage**: idiopathic intracranial hypertension (opening pressure; therapeutic drainage), normal-pressure hydrocephalus tap test, low-pressure headache work-up.',
        '**Intrathecal therapy**: chemotherapy, nusinersen and other antisense drugs (often needing fluoroscopic or CT guidance in scoliosis or fused spines), baclofen trials.',
        '**Myelography / CT myelography**: spinal canal and root imaging when MRI is contraindicated or degraded by hardware; pre-operative planning; nerve-root avulsion; CSF leak localisation (dynamic, decubitus or digital subtraction myelography); cisternography for cranial CSF leaks.',
        'Failed bedside LP from obesity, degenerative change or prior surgery.'
      ] },
      { h: 'Contraindications', items: [
        '**Raised intracranial pressure with mass effect**, obstructive hydrocephalus or posterior fossa mass: risk of herniation. Image the brain first when there is reduced consciousness, focal deficit, papilloedema, new seizure or immunosuppression.',
        'Uncorrected coagulopathy or thrombocytopenia: follow local and SIR/ASRA neuraxial guidance (many centres use platelets ≥50 × 10⁹/L) and hold anticoagulants according to neuraxial intervals.',
        'Skin or soft-tissue infection at the puncture site; known spinal epidural abscess.',
        'Myelography: previous severe reaction to iodinated contrast (premedicate or choose another test); seizure disorder is relative (review threshold-lowering drugs). **Never inject ionic or non-intrathecal contrast** — inadvertent intrathecal ionic contrast can cause seizures, rhabdomyolysis and death.',
        'Spinal dysraphism or tethered cord at the planned level (choose a different level).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Clear clinical question and list of CSF tests (cell count, protein, glucose with paired serum glucose, Gram stain and culture, xanthochromia, cytology, oligoclonal bands) so the right volume is taken.',
        'Review prior spine imaging for level selection, scoliosis, fusion masses, conus position and canal stenosis.',
        'Bloods per local policy; anticoagulant and antiplatelet plan.',
        'Myelography: check the contrast label for the intrathecal dose and concentration; check renal function only if large volumes are planned; hydrate.',
        'Consent covering headache, back pain, radicular pain, infection, bleeding and (myelography) contrast reactions and seizures.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Conus medullaris** usually ends at L1–L2 in adults (can be lower); the cauda equina floats in the thecal sac below, so needles at L2–L3 and below are safer.',
        '**Interlaminar window**: largest at L5–S1 and L4–L5 on fluoroscopy; a slightly oblique or paramedian approach avoids degenerative spinous processes and facet hypertrophy.',
        '**Layers traversed**: skin, subcutaneous fat, supraspinous and interspinous ligaments (midline), ligamentum flavum, epidural space, dura and arachnoid.',
        '**Thecal sac** ends at about S2; C1–C2 lateral puncture is an alternative for cervical myelography when lumbar access fails, but risks the vertebral artery and cord.'
      ] },
      { h: 'Technique', items: [
        'Prone on the fluoroscopy table (or lateral decubitus if opening pressure is needed); localise the interlaminar space, mark the skin and infiltrate local anaesthetic.',
        'Advance a 20–22 G spinal needle (atraumatic where available, with an introducer) with the bevel parallel to the dural fibres for cutting needles; intermittent fluoroscopy to stay midline or paramedian. Feel the dural “give” and remove the stylet to look for CSF.',
        '**Opening pressure**: measure in the lateral decubitus position with legs extended and the patient relaxed; prone measurements can read higher. Adult normal about 6–25 cmH₂O; IIH diagnostic threshold >25 cmH₂O in adults (>28 cmH₂O in children).',
        'Collect CSF by passive drip into labelled tubes; replace the stylet before withdrawing the needle.',
        '**Myelography**: confirm subarachnoid position with a small test injection, then inject contrast (typically 10–15 mL of 180–300 mgI/mL non-ionic agent, within the labelled total iodine dose). Tilt the table to move contrast to the region of interest, take radiographs, keep the head elevated to limit intracranial contrast, and perform CT within a few hours.',
        '**CSF leak studies**: dynamic CT or digital subtraction myelography with the patient prone (ventral tears) or in lateral decubitus (lateral leaks, CSF–venous fistulas), sometimes after intrathecal saline to raise pressure.',
        'Observe for 1–2 h after myelography (longer if large contrast doses); bed rest does not prevent PDPH.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Post-dural puncture headache', '~10–30% with cutting needles; roughly halved with atraumatic needles', 'Conservative care, then epidural blood patch'],
        ['Back pain, radicular pain', 'Common, transient', ''],
        ['Vasovagal syncope', 'Occasional', ''],
        ['Contrast reaction, nausea, headache after myelography', 'Occasional', 'Seizures and encephalopathy are rare and dose-related'],
        ['Infection (meningitis, abscess)', 'Very rare', 'Mask and strict asepsis'],
        ['Spinal epidural or subdural haematoma', 'Very rare', 'Higher with coagulopathy or anticoagulants'],
        ['Cerebral herniation', 'Rare', 'Only with raised pressure and mass effect; image first'],
        ['Intracranial subdural haematoma, cranial nerve palsy', 'Rare', 'From CSF over-drainage or persistent leak']
      ] } },
      { h: 'Evidence', items: [
        '**Needle design** is the main modifiable factor for PDPH: atraumatic needles reduce PDPH (about 4% versus 11% in the Lancet 2018 meta-analysis), as well as the need for blood patches, with similar success rates.',
        'Smaller-gauge needles reduce headache but slow CSF flow and pressure measurement.',
        'Bed rest, hydration and positioning after LP do not prevent PDPH.',
        'CT myelography remains the reference standard for canal and root assessment when MRI is not possible, and dynamic or decubitus myelography is central to modern CSF leak localisation.'
      ] },
      { h: 'Follow-up', items: [
        'Advise patients about PDPH: if an orthostatic headache develops, use simple analgesia and caffeine, and contact the team if it persists beyond 24–72 h for consideration of an epidural blood patch.',
        'After myelography: avoid strenuous activity for 24 h; seek urgent review for fever, neck stiffness, confusion, seizures or new weakness.',
        'Report opening pressure and CSF results to the referring team promptly (e.g. IIH, suspected meningitis).'
      ] }
    ],
    refs: [
      'ACR–ASNR–SPR practice parameter for the performance of myelography and cisternography (current revision).',
      'Nath S et al. Atraumatic versus conventional lumbar puncture needles: a systematic review and meta-analysis. Lancet 2018;391:1197–204.',
      'Uppal V et al. Consensus practice guidelines on postdural puncture headache. JAMA Netw Open 2023;6:e2325387.',
      'Friedman DI, Liu GT, Digre KB. Revised diagnostic criteria for the pseudotumor cerebri syndrome in adults and children. Neurology 2013;81:1159–65.',
      'Patel IJ et al. SIR consensus guidelines for periprocedural management of thrombotic and bleeding risk, part II. J Vasc Interv Radiol 2019.'
    ]
  });

})(window.IR);
