/* Non-vascular procedure deep dives: biopsy, drainage, nephrostomy, biliary, cholecystostomy, gastrostomy,
   paracentesis/thoracentesis and lymphatic interventions. Condensed from SIR/CIRSE/BTS/AASLD standards; verify against
   current documents and local protocols. */
(function (IR) {

  /* ======================= Image-guided percutaneous biopsy ======================= */
  IR.proc({
    id: 'biopsy', title: 'Image-guided percutaneous biopsy', cat: 'Non-vascular · Biopsy',
    summary: 'CT-, US- or fluoroscopy-guided core needle biopsy or fine-needle aspiration of solid organ, lung, bone, nodal and soft-tissue lesions, including random (medical) liver and renal biopsy.',
    source: 'SIR quality improvement guidelines for image-guided percutaneous needle biopsy (2010); SIR periprocedural haemostasis consensus (2019); BTS and CIRSE guidance',
    tags: ['biopsy', 'core', 'fna', 'fine needle', 'lung biopsy', 'liver biopsy', 'renal biopsy', 'kidney biopsy', 'bone biopsy', 'transjugular', 'ct guided', 'ultrasound guided', 'pneumothorax'],
    related: ['hemostasis', 'anticoag', 'sedation', 'collecting', 'hepatic', 'drain', 'para'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Tissue diagnosis, molecular/genomic profiling, staging, medical (parenchymal) liver or renal disease'],
        ['Guidance', 'US when visible (real time, no radiation); CT for lung, bone, deep retroperitoneum; cone-beam CT or fusion as needed'],
        ['Needle', 'Coaxial 17–19 G introducer with 18–20 G core needle; 20–25 G FNA'],
        ['Samples', 'Usually 2–4 cores; more for molecular testing (discuss with pathology)'],
        ['Bleeding risk (SIR 2019)', 'Solid organ, lung, renal: high risk; superficial nodes, thyroid, bone (non-spine): low risk'],
        ['Setting', 'Outpatient; local anaesthetic ± moderate sedation; 1–4 h observation'],
        ['Diagnostic yield', '~85–95% for most solid lesions; lower for small, necrotic or sclerotic lesions']
      ] } },
      { h: 'Indications', items: [
        'Suspected malignancy where tissue changes management (primary diagnosis, metastasis confirmation, recurrence).',
        'Molecular, immunohistochemical or genomic profiling for targeted therapy; re-biopsy at progression.',
        'Infection: culture of collections, bone (discitis/osteomyelitis) or nodes when blood cultures are negative.',
        '**Medical liver biopsy**: staging of fibrosis or unexplained liver dysfunction when non-invasive tests are inconclusive.',
        '**Medical renal biopsy**: nephrotic syndrome, unexplained AKI/CKD, transplant dysfunction.'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy or thrombocytopenia (see the Haemostasis thresholds calculator) — consider transjugular liver or renal routes.',
        'No safe window (interposed bowel, large vessels, pleura that cannot be avoided) or patient unable to cooperate/hold breath.',
        'Lung: severe emphysema/bullae near the path, FEV1 <35% predicted or contralateral pneumonectomy, pulmonary hypertension (relative).',
        'Suspected phaeochromocytoma (risk of hypertensive crisis: test metanephrines first), echinococcal cyst (relative), vascular lesion on imaging.',
        'Biopsy result will not change management.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Review all imaging; choose the most accessible, most PET-avid or least necrotic target with the shortest safe path.',
        'INR, platelets and haemoglobin per SIR 2019 risk category; plan anticoagulant and antiplatelet holds (see Anticoagulation).',
        'Agree sample requirements with pathology in advance (formalin vs saline vs RPMI for lymphoma flow cytometry, culture, molecular).',
        'Lung: spirometry if borderline; consent specifically for pneumothorax and chest drain. Renal: blood pressure control (<140/90 mmHg).',
        'Consent: bleeding, infection, pneumothorax, non-diagnostic sample, tract seeding (rare).'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Liver**: right lobe intercostal or subcostal approach, traversing ≥1–2 cm of normal parenchyma before the lesion to tamponade bleeding; avoid central hilar vessels and the gallbladder.',
        '**Kidney**: lower pole cortex for medical biopsy (away from hilar vessels); prone position. Avoid the collecting system.',
        '**Lung**: minimise pleural punctures and fissure crossings; avoid bullae and large vessels; dependent-side-down positioning after biopsy reduces pneumothorax.',
        '**Retroperitoneum/adrenal**: posterior paravertebral approach; hydrodissection can displace bowel or create a window.',
        '**Bone/spine**: transpedicular for vertebral bodies; avoid the neural foramen and the spinal canal.'
      ] },
      { h: 'Technique', items: [
        '**Plan** the trajectory on the planning scan; mark the skin; sterile prep; local anaesthetic down to the capsule or pleura.',
        '**Coaxial technique**: place the introducer at the lesion edge, confirm tip position, then take multiple cores through it with a single capsular/pleural puncture.',
        '**Real-time US** where possible; with CT use short breath-hold intervals and step-wise needle advancement.',
        'Use colour Doppler (US) to avoid vessels; consider contrast-enhanced US or fusion for lesions poorly seen on B-mode.',
        '**Tract embolisation** (gelatin sponge slurry or plugs) through the introducer on withdrawal in high-risk liver/renal biopsies; autologous blood patch or hydrogel plugs may reduce pneumothorax after lung biopsy.',
        '**Transjugular liver biopsy** for coagulopathy, ascites or when hepatic venous pressure gradient (HVPG) measurement is also required.',
        'Post-procedure imaging: chest radiograph or limited CT after lung biopsy; US for haematoma after renal/liver biopsy if symptomatic.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Pneumothorax (lung biopsy)', '~15–25%', 'Higher with emphysema, small/deep lesions, fissure crossing'],
        ['Pneumothorax needing chest drain', '~2–7%', 'Aspirate small symptomatic pneumothorax; drain if enlarging'],
        ['Haemoptysis / pulmonary haemorrhage', '~2–5% (usually self-limiting)', 'Place bleeding side down'],
        ['Major bleeding (liver)', '~0.5–1%', 'Usually within 6 h; consider angiography and embolisation'],
        ['Major bleeding (renal)', '~1–2%; transfusion ~1%', 'Macroscopic haematuria common and transient'],
        ['Air embolism (lung)', 'Very rare (<0.1%)', 'Place left side down / Trendelenburg, 100% O₂, hyperbaric therapy'],
        ['Tract seeding', 'Rare (<0.1–1%)', 'Coaxial technique limits risk'],
        ['Non-diagnostic sample', '~5–15%', 'Repeat biopsy or surgical sampling']
      ] } },
      { h: 'Evidence', items: [
        'SIR quality standards list diagnostic yield thresholds of ~70–90% depending on site, and major complication thresholds (e.g. chest tube after lung biopsy ≤ ~20% threshold in historical standards).',
        'Core biopsy outperforms FNA for histological subtyping, lymphoma and molecular testing.',
        'Tract sealing (gelatin slurry or hydrogel plugs) reduces pneumothorax and chest drain rates in comparative studies of lung biopsy.'
      ] },
      { h: 'Follow-up', items: [
        'Observation 1–4 h (lung: chest imaging at 1–3 h; liver/renal: vital signs, haemoglobin if suspicion).',
        'Discharge advice: chest pain, dyspnoea, haematuria, abdominal pain, fever.',
        'Ensure results are reviewed and communicated; arrange repeat biopsy for non-diagnostic or discordant results.'
      ] }
    ],
    refs: ['Gupta S et al. Quality improvement guidelines for percutaneous needle biopsy. J Vasc Interv Radiol 2010.', 'Patel IJ et al. SIR consensus guidelines for periprocedural management of thrombotic and bleeding risk, part II. J Vasc Interv Radiol 2019.', 'Rockey DC et al. AASLD position paper: liver biopsy. Hepatology 2009.']
  });

  /* ======================= Abscess / collection drainage ======================= */
  IR.proc({
    id: 'drain', title: 'Percutaneous abscess and collection drainage', cat: 'Non-vascular · Drainage',
    summary: 'Image-guided aspiration or catheter drainage of abscesses and fluid collections (abdomen, pelvis, chest, soft tissue), using Seldinger or trocar technique.',
    source: 'SIR quality improvement guidelines for percutaneous drainage/aspiration of abscess and fluid collections (2010); CIRSE standards',
    tags: ['drain', 'drainage', 'abscess', 'collection', 'seldinger', 'trocar', 'pigtail', 'pelvic abscess', 'transgluteal', 'transrectal', 'pancreatic', 'walled-off necrosis', 'empyema'],
    related: ['ctsi', 'abx', 'hemostasis', 'anticoag', 'biopsy', 'chole', 'para'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Infected or symptomatic collection ≥3 cm with a safe window'],
        ['Guidance', 'US and/or CT; fluoroscopy for catheter manipulation'],
        ['Catheter', '8–14 Fr locking pigtail; larger (14–20 Fr) for viscous pus or necrosis'],
        ['Technique', 'Trocar (direct) for large superficial collections; Seldinger for deep or small collections'],
        ['Bleeding risk (SIR 2019)', 'Low risk for superficial; high risk for deep abdominal/solid-organ collections'],
        ['Success', '~80–90% cure or temporise; lower for necrosis, fistula, fungal or tumour-related collections']
      ] } },
      { h: 'Indications', items: [
        'Suspected infected collection (fever, sepsis, rising inflammatory markers) or symptomatic sterile collection (pain, mass effect, obstruction).',
        'Diagnostic aspiration to distinguish infected from sterile fluid.',
        'Postoperative collections, diverticular abscess (>3–4 cm), appendiceal abscess, Crohn’s abscess, tubo-ovarian abscess, liver abscess (pyogenic), empyema.',
        'Infected pancreatic necrosis: step-up approach (percutaneous or endoscopic drainage before necrosectomy), ideally after ~4 weeks when walled off.'
      ] },
      { h: 'Contraindications', items: [
        'No safe access route; uncorrectable coagulopathy (relative).',
        'Small collections (<3 cm) often respond to antibiotics alone; aspiration only may suffice.',
        'Suspected echinococcal cyst (relative — PAIR technique in experienced hands), vascular lesion (pseudoaneurysm) mimicking a collection.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Contrast CT to define the collection, its relationship to bowel and vessels, and any fistula; US to confirm a liquid component.',
        'INR/platelets per risk category; manage anticoagulants.',
        'Start broad-spectrum antibiotics before drainage in septic patients (see Antibiotic prophylaxis); send samples for Gram stain, culture, ± cytology, amylase/creatinine/bilirubin as indicated.',
        'Consent: bleeding, bowel injury, sepsis/bacteraemia, catheter dislodgement, fistula, need for repeat procedures or surgery.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Pelvic collections**: transabdominal (anterior), **transgluteal** through the greater sciatic foramen close to the sacrum and below the piriformis (avoids sciatic nerve and gluteal vessels), or **transrectal/transvaginal** under endocavitary US.',
        '**Subphrenic**: subcostal approach preferred; intercostal routes risk pleural transgression and empyema.',
        '**Avoid**: inferior epigastric vessels (lateral to rectus sheath), bowel, bladder, solid organs (except when unavoidable for liver abscesses), intercostal neurovascular bundle (pass above the rib).',
        '**Pancreatic/retroperitoneal**: left anterior pararenal or retroperitoneal flank route avoids bowel and peritoneal contamination.'
      ] },
      { h: 'Technique', items: [
        '**Plan** the shortest safe extraperitoneal route where possible; sterile prep; local anaesthetic.',
        '**Trocar**: catheter on stiffening cannula and stylet advanced directly into large superficial collections under US.',
        '**Seldinger**: 18–19 G needle, aspirate to confirm, 0.035" guidewire coiled in the cavity, serial dilation, catheter placement.',
        'Aspirate to near-dryness; avoid aggressive irrigation of infected cavities initially (bacteraemia risk). Send samples.',
        'Secure the catheter (locking loop, skin suture, adhesive device); attach to gravity bag.',
        'Flush with 5–10 mL saline 1–3 times daily to maintain patency. Intracavitary tPA may help viscous or septated collections.',
        'Consider a sinogram (contrast injection) at follow-up to look for fistula or residual cavity.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Septic shock / bacteraemia', '~1–2%', 'Minimise manipulation; antibiotics before procedure'],
        ['Haemorrhage requiring transfusion', '~1%', 'Higher with transhepatic or transgluteal routes'],
        ['Bowel transgression / enteric fistula', '~1%', 'Often managed conservatively with drain left in place'],
        ['Pleural transgression / empyema', 'Rare', 'Avoid intercostal routes for subphrenic collections'],
        ['Catheter dislodgement or blockage', '~5–15%', 'Exchange over wire'],
        ['Recurrence', '~5–15%', 'Look for fistula, necrosis, tumour or foreign body']
      ] } },
      { h: 'Evidence', items: [
        'Percutaneous drainage replaced surgery as first-line therapy for most abdominal abscesses; success ~80–90% (SIR standards).',
        'Diverticular abscesses ≥3–4 cm: drainage allows elective one-stage surgery or avoids surgery.',
        'Infected pancreatic necrosis: the PANTER trial (van Santvoort, NEJM 2010) showed a step-up approach starting with percutaneous drainage reduced major complications or death versus open necrosectomy.'
      ] },
      { h: 'Follow-up', items: [
        'Daily drain output, flushing, clinical and laboratory response; adjust antibiotics to culture.',
        '**Remove** when output <10–20 mL/day of non-purulent fluid, clinical improvement and imaging shows collapse of the cavity.',
        'Persistent high output suggests fistula (bowel, pancreatic, biliary, urinary): sinogram, check fluid amylase/bilirubin/creatinine; manage the source.'
      ] }
    ],
    refs: ['Wallace MJ et al. Quality improvement guidelines for percutaneous drainage/aspiration of abscess and fluid collections. J Vasc Interv Radiol 2010.', 'van Santvoort HC et al. A step-up approach or open necrosectomy for necrotizing pancreatitis. N Engl J Med 2010.', 'Patel IJ et al. SIR periprocedural haemostasis consensus, part II. J Vasc Interv Radiol 2019.']
  });

  /* ======================= Percutaneous nephrostomy and ureteric stent ======================= */
  IR.proc({
    id: 'pcn', title: 'Percutaneous nephrostomy (PCN) and antegrade ureteric stent', cat: 'GU · Renal',
    summary: 'Image-guided decompression of an obstructed or leaking upper urinary tract, with antegrade ureteric stenting, nephroureteral catheters or access for stone surgery.',
    source: 'SIR quality improvement guidelines for percutaneous nephrostomy (2016); EAU urolithiasis guideline',
    tags: ['pcn', 'nephrostomy', 'hydronephrosis', 'pyonephrosis', 'obstruction', 'ureteric stent', 'ureteral stent', 'jj stent', 'nephroureteral', 'urinoma', 'urine leak', 'brodel', 'brödel'],
    related: ['collecting', 'renal', 'abx', 'hemostasis', 'anticoag', 'egfr', 'drain'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Infected obstructed kidney (emergency), obstruction with AKI, urine leak or fistula, access for stone or ureteric intervention'],
        ['Guidance', 'US for puncture; fluoroscopy for wire/catheter; CT for difficult anatomy'],
        ['Target', 'Posterior lower- or interpolar calyx, via the papilla, along the relatively avascular Brödel line'],
        ['Catheter', '8–10 Fr locking pigtail nephrostomy; 6–8 Fr ureteric stent'],
        ['Bleeding risk (SIR 2019)', 'High'],
        ['Technical success', '~95–98% with dilated systems; lower (~85%) for non-dilated']
      ] } },
      { h: 'Indications', items: [
        '**Obstructed infected kidney (pyonephrosis)**: urgent decompression — PCN or retrograde stent are equally effective; choose by availability and patient factors.',
        'Obstructive uropathy with AKI: malignant ureteric obstruction, stones, strictures, retroperitoneal fibrosis.',
        'Urinary diversion for leak or fistula (post-surgical, traumatic, malignant vesical/vaginal fistula).',
        'Access for percutaneous nephrolithotomy, antegrade stent placement, stricture dilation, foreign body retrieval or pyeloscopy.',
        'Diagnostic: Whitaker test, antegrade pyelography.'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy (relative in pyonephrosis where benefit outweighs risk).',
        'Severe uncontrolled hypertension; terminal illness where decompression will not change outcome (discuss goals of care).',
        'Unfavourable anatomy (retrorenal colon, interposed spleen/liver) — use CT guidance.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'US or CT to confirm hydronephrosis and plan the calyx; review renal function and potassium (dialysis may be needed before sedation in severe hyperkalaemia).',
        'INR/platelets; hold anticoagulants as per high-risk category.',
        '**Antibiotics**: all patients; broad-spectrum in suspected sepsis (see Antibiotic prophylaxis).',
        'Consent: bleeding/haematuria, sepsis, catheter dislodgement, injury to adjacent organs, pneumothorax with intercostal access.'
      ] },
      { h: 'Relevant anatomy', items: [
        'The kidney lies obliquely; posterior calyces point posterolaterally — a **posterolateral approach ~20–30° from vertical** (patient prone) traverses Brödel’s relatively avascular plane.',
        'Puncture **through a papilla into a calyx (end-on)**, not into the infundibulum or renal pelvis directly, to avoid the interlobar and segmental arteries.',
        'Upper-pole access often has to go above the 12th rib (supracostal): this risks crossing the pleura, and the risk is higher above the 11th rib.',
        'Retrorenal colon (~1–2%, more on the left and in thin patients) — check CT.',
        'See **Renal collecting system** anatomy for calyceal orientation and variants.'
      ] },
      { h: 'Technique', items: [
        'Prone or prone-oblique; sterile prep; local anaesthetic ± sedation.',
        '**Single-stick**: 18 G needle under US into a posterior lower or interpolar calyx; aspirate urine (send for culture); 0.035" wire coiled in the pelvis or down the ureter.',
        '**Two-stick**: 21–22 G needle into the pelvis for opacification, then targeted puncture of a posterior calyx under fluoroscopy (useful for non-dilated systems).',
        'In sepsis, **minimise contrast injection and manipulation**: decompress first, avoid over-distension.',
        'Dilate the tract and place an 8–10 Fr locking pigtail in the renal pelvis; secure to the skin.',
        '**Antegrade ureteric stent**: cross the obstruction with a hydrophilic wire and catheter, place a double-J stent; a safety nephrostomy may be left for 24–48 h. Primary stenting is often avoided in infection.',
        'Nephroureteral catheters for strictures or leaks requiring diversion with internal drainage.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Transient haematuria', 'Very common', 'Usually clears in 24–48 h'],
        ['Haemorrhage requiring transfusion', '~1–4%', 'Persistent or pulsatile bleeding: angiography for pseudoaneurysm or AV fistula'],
        ['Septic shock', '~1–9% in pyonephrosis', 'Minimise manipulation'],
        ['Pleural complications', '<1% (higher with supracostal access)', 'Pneumothorax, hydrothorax, empyema'],
        ['Bowel injury', '<0.5%', 'Colonic transgression: often conservative'],
        ['Catheter dislodgement / blockage', '~10–30% over time', 'Exchange or re-insertion through tract']
      ] } },
      { h: 'Evidence', items: [
        'SIR standards: technical success ~98% for dilated and ~85% for non-dilated systems; major complication rate ~4–5%.',
        'For obstructing infected stones, PCN and retrograde ureteric stenting are equivalent for drainage (EAU guideline); definitive stone treatment is deferred until infection resolves.'
      ] },
      { h: 'Follow-up', items: [
        'Monitor output, renal function and electrolytes (post-obstructive diuresis); continue antibiotics per culture.',
        'Routine catheter exchange every ~2–3 months; stents typically every 3–6 months (or per manufacturer).',
        'Plan internalisation (antegrade stent) or definitive treatment of the cause.'
      ] }
    ],
    refs: ['Pabon-Ramos WM et al. Quality improvement guidelines for percutaneous nephrostomy. J Vasc Interv Radiol 2016.', 'European Association of Urology. Guidelines on urolithiasis (current edition).', 'Patel IJ et al. SIR periprocedural haemostasis consensus, part II. J Vasc Interv Radiol 2019.']
  });

  /* ======================= PTBD ======================= */
  IR.proc({
    id: 'ptbd', title: 'Percutaneous transhepatic biliary drainage (PTBD) and stenting', cat: 'Non-vascular · Biliary',
    summary: 'Percutaneous transhepatic cholangiography with external, internal–external drainage or metal stent placement for biliary obstruction or leak when endoscopic (ERCP/EUS) access fails or is unsuitable.',
    source: 'SIR quality improvement guidelines for percutaneous transhepatic cholangiography, biliary drainage and stenting (2010); ESGE/ASGE guidance on malignant hilar obstruction',
    tags: ['ptbd', 'ptc', 'biliary drainage', 'cholangiography', 'cholangitis', 'jaundice', 'obstructive jaundice', 'biliary stent', 'hilar', 'klatskin', 'cholangiocarcinoma', 'bile leak', 'internal-external'],
    related: ['biliary', 'couinaud', 'hepatic', 'abx', 'hemostasis', 'anticoag', 'chole'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Biliary obstruction or leak not amenable to ERCP/EUS; complex hilar strictures; altered surgical anatomy (e.g. Roux-en-Y)'],
        ['Access', 'Right intercostal (mid-axillary, segment 5/6 ducts) or left subxiphoid (segment 3) under US/fluoroscopy'],
        ['Catheter', '8–10 Fr external or internal–external biliary drain'],
        ['Stent', 'Uncovered SEMS for malignant hilar; covered stents for distal malignant obstruction (avoid covering side branches)'],
        ['Bleeding risk (SIR 2019)', 'High'],
        ['Technical success', '~95–100% with dilated ducts; ~70–90% non-dilated']
      ] } },
      { h: 'Indications', items: [
        'Malignant biliary obstruction (cholangiocarcinoma, pancreatic, gallbladder, metastatic nodes) when endoscopic drainage fails, is not possible or for complex hilar (Bismuth III–IV) disease.',
        '**Acute cholangitis** unresponsive to antibiotics where ERCP is unavailable or failed.',
        'Benign strictures (post-surgical anastomotic, post-transplant) — percutaneous balloon dilation and long-term catheter remodelling.',
        'Bile leak after cholecystectomy or hepatic surgery; stones in surgically altered anatomy (percutaneous stone extraction).',
        'Pre-operative drainage of the future liver remnant before major hepatectomy (selected patients).'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy (relative); large-volume ascites (relative — drain first or use left-sided access).',
        'Multiple isolated segmental obstructions where effective drainage of functional liver is impossible (consider palliation goals).',
        'Contrast allergy is a relative issue (contrast rarely enters the bloodstream; premedicate if severe).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        '**MRCP or CT** to map the level (Bismuth classification for hilar lesions), identify which segments to drain (≥50% of functional liver volume for malignant hilar obstruction), atrophy and vascular involvement.',
        'INR, platelets, renal function, bilirubin; vitamin K for prolonged INR.',
        '**Antibiotics are mandatory** (biliary obstruction is colonised); broad Gram-negative and enterococcal cover.',
        'Discuss with surgery/oncology: resectability affects side and stent choice (avoid metal stents in potentially resectable disease).',
        'Consent: bleeding, cholangitis/sepsis, bile leak/peritonitis, pneumothorax, catheter problems, pancreatitis (with stent across papilla).'
      ] },
      { h: 'Relevant anatomy', items: [
        'Right ducts are accessed intercostally in the mid-axillary line below the pleural reflection (fluoroscopically below the 10th rib); left ducts (segment 3) by a subxiphoid route, easier to target under US and away from the pleura.',
        'Puncture a **peripheral duct** (not central) to reduce arterial and portal injury; bile ducts run with portal veins and hepatic arteries in the portal triads.',
        'Variant anatomy: right posterior duct draining into the left hepatic duct (~13–19%), trifurcation and others — see **Biliary tree** anatomy.',
        'Hilar strictures are classified by Bismuth–Corlette type I–IV.'
      ] },
      { h: 'Technique', items: [
        '**Puncture**: 21–22 G Chiba needle (US-guided left or fluoroscopic right), withdrawing slowly while injecting dilute contrast until a duct opacifies.',
        'Gently opacify (avoid over-distension in cholangitis — aspirate bile first).',
        'Select a suitable peripheral duct, then upsize with a 0.018" wire and coaxial transition system (e.g. AccuStick/Neff) to 0.035".',
        'Cross the obstruction with a hydrophilic wire/catheter into the duodenum and place an **internal–external drain** (side holes above and below the stricture). If not crossable or septic: external drain and re-attempt after 2–7 days.',
        '**Stenting** (same session or staged): uncovered SEMS for hilar malignancy (bilateral T- or Y-configuration as needed); covered SEMS for distal malignant obstruction; leave a safety catheter for 24–48 h if needed.',
        'Seal the tract (gelatin sponge) when removing catheters in coagulopathic patients.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Sepsis / cholangitis', '~2–10%', 'Antibiotics; minimise contrast pressure'],
        ['Haemobilia / haemorrhage', '~2–3%', 'Arterial: angiography and embolisation; portal/venous: upsize or reposition catheter'],
        ['Bile leak / biliary peritonitis', '~1–3%', 'Ensure side holes are inside the liver'],
        ['Pneumothorax / biliopleural fistula', '<1–2%', 'Avoid high intercostal access'],
        ['Pancreatitis', '~1–3% (stent across papilla)', ''],
        ['Catheter dislodgement / occlusion', '~10–20%', 'Routine exchange every 6–12 weeks'],
        ['30-day mortality', 'Varies, ~3–10% in malignant obstruction', 'Reflects underlying disease']
      ] } },
      { h: 'Evidence', items: [
        'SIR standards list major complication thresholds of ~10% for biliary drainage; procedure-related mortality ~1–2%.',
        'For malignant hilar obstruction, percutaneous drainage has higher technical success and fewer cholangitis episodes than endoscopic drainage in some comparative trials and meta-analyses; endoscopic routes avoid external catheters. Local expertise determines first-line choice.',
        'Draining ≥50% of functional liver volume improves survival and bilirubin response in hilar obstruction (retrospective data).'
      ] },
      { h: 'Follow-up', items: [
        'Monitor bilirubin (expect ~50% fall within 1–2 weeks), sepsis markers, catheter output (high output: replace electrolytes; capping internal–external drains once passing internally).',
        'Catheter flushing and exchange every 6–12 weeks or for blockage, leak or cholangitis.',
        'Metal stents: patency ~6–8 months in malignant disease; re-intervention for occlusion (tumour ingrowth/sludge).'
      ] }
    ],
    refs: ['Saad WEA et al. Quality improvement guidelines for percutaneous transhepatic cholangiography, biliary drainage, and percutaneous cholecystostomy. J Vasc Interv Radiol 2010.', 'Dumonceau JM et al. Endoscopic biliary stenting: indications, choice of stents and results. ESGE clinical guideline. Endoscopy 2018.', 'Patel IJ et al. SIR periprocedural haemostasis consensus, part II. J Vasc Interv Radiol 2019.']
  });

  /* ======================= Percutaneous cholecystostomy ======================= */
  IR.proc({
    id: 'chole', title: 'Percutaneous cholecystostomy', cat: 'Non-vascular · Biliary',
    summary: 'Image-guided gallbladder drainage for acute cholecystitis in patients too unwell or too high-risk for cholecystectomy, and for selected biliary obstruction.',
    source: 'Tokyo Guidelines 2018 (TG18); SIR quality improvement guidelines (2010); CHOCOLATE trial (2018)',
    tags: ['cholecystostomy', 'gallbladder', 'cholecystitis', 'acalculous', 'tokyo', 'tg18', 'perc chole', 'gallbladder drain'],
    related: ['biliary', 'ptbd', 'drain', 'abx', 'hemostasis', 'asa'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Acute cholecystitis (TG18 grade II–III) in high-risk surgical patients failing medical therapy; acalculous cholecystitis in critical illness'],
        ['Route', 'Transhepatic (preferred: less bile leak, earlier tract maturation) or transperitoneal'],
        ['Guidance', 'US ± fluoroscopy; CT for difficult anatomy'],
        ['Catheter', '8–10 Fr locking pigtail'],
        ['Bleeding risk (SIR 2019)', 'High'],
        ['Clinical response', '~85–90% within 72 h']
      ] } },
      { h: 'Indications', items: [
        '**Acute calculous cholecystitis** in patients unfit for urgent cholecystectomy (TG18 grade III with organ dysfunction, or grade II with high surgical risk, e.g. Charlson comorbidity index ≥6, ASA ≥3) not responding to antibiotics and supportive care.',
        '**Acalculous cholecystitis** in ICU patients.',
        'Gallbladder perforation with contained collection; empyema.',
        'Biliary decompression for distal obstruction when ERCP/PTBD is not possible and the cystic duct is patent (selected cases).'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy (relative; transperitoneal route avoids liver parenchyma).',
        'Interposed bowel; gallbladder completely filled with stones or tumour; large-volume ascites (relative).',
        'Patients fit for early laparoscopic cholecystectomy should have surgery (CHOCOLATE trial).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'US/CT confirming cholecystitis (wall thickening, distension, pericholecystic fluid, sonographic Murphy sign).',
        'Grade severity by Tokyo Guidelines 2018 and assess surgical risk.',
        'INR/platelets; antibiotics (already started for cholecystitis).',
        'Consent: bleeding, bile leak and peritonitis, vasovagal reaction (common), catheter dislodgement, long-term drain.'
      ] },
      { h: 'Relevant anatomy', items: [
        'The gallbladder bare area attaches to the inferior surface of segments 4b/5; a **transhepatic** route crosses the bare area for tamponade and fewer leaks.',
        'Transperitoneal puncture of the fundus is used when the liver route is unsafe (coagulopathy, liver disease) — higher risk of bile leak and dislodgement.',
        'Avoid the colon (hepatic flexure) and duodenum adjacent to the gallbladder.'
      ] },
      { h: 'Technique', items: [
        'Supine/left-anterior oblique; US-guided subcostal or low intercostal approach through 2–3 cm of liver.',
        '**Trocar** (direct) or **Seldinger** (18 G needle, 0.035" wire coiled in the gallbladder, dilate, place catheter).',
        'Aspirate bile for culture; avoid over-distension with contrast in the acute phase.',
        'Atropine available for vasovagal reactions.',
        'Secure the catheter; gravity drainage.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Catheter dislodgement', '~5–15%', 'Re-insertion through tract if mature'],
        ['Bile leak / biliary peritonitis', '~1–5%', 'Higher with transperitoneal route'],
        ['Haemorrhage', '~1–2%', ''],
        ['Vasovagal reaction', 'Common, transient', 'Atropine'],
        ['Recurrent cholecystitis after removal', '~10–20% (higher without later cholecystectomy)', ''],
        ['30-day mortality', 'High (~5–15%)', 'Reflects underlying illness']
      ] } },
      { h: 'Evidence', items: [
        '**CHOCOLATE trial** (Loozen et al., BMJ 2018): in high-risk patients with acute calculous cholecystitis who were still surgical candidates, laparoscopic cholecystectomy reduced major complications versus percutaneous drainage (12% vs 65%).',
        'Tokyo Guidelines 2018 recommend gallbladder drainage for high-risk grade II–III patients; EUS-guided gallbladder drainage is an alternative in expert centres.'
      ] },
      { h: 'Follow-up', items: [
        'Clinical response expected within 72 h; if not, re-image for catheter position, perforation or other diagnosis.',
        'Tract maturation ~3–6 weeks (longer if transperitoneal or immunosuppressed). **Cholangiogram** through the catheter before removal to confirm cystic duct patency.',
        'Interval cholecystectomy when fit; otherwise long-term catheter with exchanges, or percutaneous stone removal.'
      ] }
    ],
    refs: ['Okamoto K et al. Tokyo Guidelines 2018: flowchart for the management of acute cholecystitis. J Hepatobiliary Pancreat Sci 2018.', 'Loozen CS et al. Laparoscopic cholecystectomy versus percutaneous catheter drainage for acute cholecystitis in high risk patients (CHOCOLATE). BMJ 2018.', 'Saad WEA et al. Quality improvement guidelines for percutaneous transhepatic cholangiography, biliary drainage, and percutaneous cholecystostomy. J Vasc Interv Radiol 2010.']
  });

  /* ======================= Radiological gastrostomy ======================= */
  IR.proc({
    id: 'gtube', title: 'Radiologically inserted gastrostomy (RIG)', cat: 'GI · Enteral',
    summary: 'Fluoroscopic or CT-guided percutaneous gastrostomy (push or pull type), gastrojejunostomy and transgastric jejunostomy for enteral feeding or gastric decompression.',
    source: 'SIR quality improvement guidelines for percutaneous gastrostomy (2011); ESPGHAN/ESPEN and BSG enteral access guidance',
    tags: ['gastrostomy', 'rig', 'peg', 'g tube', 'gj tube', 'gastrojejunostomy', 'jejunostomy', 'feeding tube', 'enteral', 'gastropexy', 't-fastener', 'decompression'],
    related: ['hemostasis', 'anticoag', 'abx', 'sedation', 'drain'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Enteral nutrition expected for >4 weeks; venting gastrostomy for malignant bowel obstruction'],
        ['Advantage over PEG', 'No endoscopy; possible with oropharyngeal/oesophageal obstruction (head and neck cancer, ALS)'],
        ['Technique', 'Push (balloon-retained, with gastropexy) or pull (mushroom-retained, per-oral)'],
        ['Catheter', '12–20 Fr balloon or mushroom gastrostomy; GJ for aspiration risk or gastric outlet issues'],
        ['Bleeding risk (SIR 2019)', 'High'],
        ['Technical success', '~95–100%']
      ] } },
      { h: 'Indications', items: [
        'Dysphagia from neurological disease (stroke, ALS/MND, Parkinson’s), head and neck or oesophageal cancer, prolonged critical illness.',
        'Gastric decompression in malignant bowel obstruction (venting gastrostomy).',
        '**Gastrojejunostomy** for gastroparesis, recurrent aspiration or gastric outlet obstruction.'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy; no safe window (interposed colon or liver, high stomach under the costal margin).',
        'Large-volume ascites (relative: paracentesis and gastropexy), gastric varices, peritoneal carcinomatosis at the site, active peritonitis.',
        'Previous gastrectomy (consider direct jejunostomy).',
        'Ethics: in advanced dementia, tube feeding does not improve survival or aspiration — discuss goals of care.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Review CT/US for liver edge, colon position and gastric position; give oral barium or contrast the night before to opacify the colon (some centres).',
        'INR/platelets; hold anticoagulants per high-risk category.',
        'Nil by mouth; a nasogastric tube to insufflate the stomach (fine-bore NG can be placed under fluoroscopy if needed).',
        'Antibiotic prophylaxis (especially for pull technique); IV glucagon or hyoscine butylbromide to reduce peristalsis.',
        'Consent: bleeding, peritonitis, tube dislodgement, infection, leak, need for repeat procedures.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Target the **mid-body of the stomach, between the greater and lesser curves**, avoiding the gastroepiploic and left gastric vessels along the curvatures.',
        'Puncture **lateral to the rectus sheath** or through the lateral rectus, away from the inferior (superior) epigastric arteries.',
        'Avoid the transverse colon (inferior) and the left lobe of the liver (superior).',
        'See **Gastric arterial supply** anatomy.'
      ] },
      { h: 'Technique', items: [
        'Insufflate the stomach via NG tube with air (300–800 mL) to oppose it to the anterior abdominal wall; mark the liver edge with US.',
        '**Gastropexy**: 2–4 T-fasteners (or suture anchors) in a triangle or square around the planned site.',
        '**Push**: puncture centrally, wire into the stomach, serial dilation, place balloon-retained tube; confirm with contrast.',
        '**Pull**: puncture, catheterise retrograde up the oesophagus out of the mouth, pull a mushroom-retained tube down — more durable, lower dislodgement, but pharyngeal tumour seeding risk in head and neck cancer.',
        '**GJ**: direct the wire through the pylorus to beyond the ligament of Treitz before placing a GJ tube.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Minor (peristomal infection, leak, granulation, pain)', '~5–15%', 'Local care'],
        ['Tube dislodgement', '~5–15%', 'Within 2–4 weeks: tract immature — re-image, do not blindly replace'],
        ['Peritonitis', '~1%', 'Leak from immature tract or malposition'],
        ['Haemorrhage', '<1–2%', ''],
        ['Colonic injury / gastrocolic fistula', 'Rare', 'Can present late at tube change'],
        ['30-day mortality', '~2–10% (patient-related)', 'Higher in advanced illness']
      ] } },
      { h: 'Evidence', items: [
        'RIG and PEG have similar technical success; RIG is preferred when endoscopy is difficult (obstruction) and is associated with lower pharyngeal seeding risk in head and neck cancer.',
        'Meta-analyses show broadly similar 30-day mortality; tube-related complication and dislodgement rates are higher for push-type balloon tubes than pull-type tubes.'
      ] },
      { h: 'Follow-up', items: [
        'Start feeding after ~4–6 h (local protocols vary); flush regularly.',
        'Cut or remove T-fasteners after 2 weeks (or allow to dissolve per device).',
        'Balloon water checks weekly; balloon tube exchange every ~3–6 months.'
      ] }
    ],
    refs: ['Itkin M et al. Multidisciplinary practical guidelines for gastrointestinal access for enteral nutrition and decompression. J Vasc Interv Radiol 2011.', 'Patel IJ et al. SIR periprocedural haemostasis consensus, part II. J Vasc Interv Radiol 2019.']
  });

  /* ======================= Paracentesis, thoracentesis and tunnelled catheters ======================= */
  IR.proc({
    id: 'para', title: 'Paracentesis, thoracentesis and tunnelled drainage catheters', cat: 'Non-vascular · Drainage',
    summary: 'US-guided diagnostic and therapeutic drainage of ascites and pleural effusions, with indwelling tunnelled peritoneal or pleural catheters for recurrent malignant effusions.',
    source: 'AASLD practice guidance on ascites (2021); BTS guideline for pleural disease (2023); SIR haemostasis consensus (2019)',
    tags: ['paracentesis', 'thoracentesis', 'pleural tap', 'ascites', 'pleural effusion', 'large volume paracentesis', 'albumin', 'ipc', 'indwelling pleural catheter', 'pleurx', 'tunnelled catheter', 'tunneled', 'sbp'],
    related: ['childpugh', 'meld', 'tips', 'tipsp', 'hemostasis', 'drain', 'biopsy'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Paracentesis', 'US-guided, left lower quadrant lateral to the rectus; 5–8 Fr catheter or needle'],
        ['Albumin with LVP', '6–8 g per litre removed when >5 L drained (AASLD)'],
        ['Thoracentesis', 'US-guided, above the rib, posterior/mid-axillary; limit to ~1–1.5 L unless pressure monitored'],
        ['Tunnelled catheters', '15.5 Fr pleural or peritoneal catheter for recurrent malignant effusion or refractory ascites'],
        ['Bleeding risk (SIR 2019)', 'Low (paracentesis, thoracentesis); tunnelled catheters per local policy'],
        ['Labs', 'Routine INR/platelet correction not required for paracentesis in cirrhosis']
      ] } },
      { h: 'Indications', items: [
        '**Diagnostic paracentesis**: new ascites, any hospitalised cirrhotic with ascites, suspected SBP (PMN ≥250 cells/mm³), SAAG (≥1.1 g/dL = portal hypertension).',
        '**Large-volume paracentesis (LVP)**: tense or refractory ascites.',
        '**Thoracentesis**: diagnostic (Light’s criteria, cytology, pH), therapeutic for symptomatic effusion, hepatic hydrothorax.',
        '**Tunnelled pleural catheter (IPC)**: recurrent symptomatic malignant effusion, non-expandable (trapped) lung; also hepatic hydrothorax in selected non-TIPS candidates.',
        '**Tunnelled peritoneal catheter**: malignant ascites; refractory cirrhotic ascites in palliative care.'
      ] },
      { h: 'Contraindications', items: [
        'Paracentesis: disseminated intravascular coagulation or clinically evident fibrinolysis (relative); avoid overlying cellulitis, scars (adherent bowel), distended bowel or bladder.',
        'Thoracentesis: very small effusion (<1 cm depth on US), uncooperative patient, mechanical ventilation (relative), skin infection.',
        'Tunnelled catheters: active infection, loculated non-drainable fluid, short life expectancy where repeated taps are simpler (shared decision).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'US to confirm a safe fluid pocket and map vessels (colour Doppler for inferior epigastric artery and intercostal vessels).',
        'Paracentesis: cirrhotic coagulopathy (INR elevation) does not predict bleeding; correction is not routinely advised (AASLD).',
        'Thoracentesis: review anticoagulation per local policy; BTS supports US guidance for all pleural procedures.',
        'Consent: bleeding, infection, persistent leak, re-expansion pulmonary oedema, pneumothorax (thoracentesis), hypotension/circulatory dysfunction (LVP).'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Inferior epigastric artery** runs along the posterior rectus sheath — puncture **lateral** to the rectus (~two-thirds of the way from umbilicus to anterior superior iliac spine) or in the midline below the umbilicus.',
        '**Intercostal neurovascular bundle** lies in the costal groove at the inferior rib margin; posteriorly the artery is more tortuous and exposed — puncture **just above the rib** and lateral to ~6 cm from the midline (mid-scapular or mid/posterior axillary line).',
        'Avoid the spleen and liver at the lung bases (diaphragm moves with respiration).'
      ] },
      { h: 'Technique', items: [
        'US-guided site selection with real-time or marked technique; sterile prep; local anaesthetic.',
        '**Z-track** technique for paracentesis to reduce leak.',
        'LVP: drain to dryness; give 20–25% albumin 6–8 g/L removed if >5 L.',
        'Thoracentesis: stop for chest pain, persistent cough or dyspnoea; limit to ~1–1.5 L per sitting unless pleural pressure is monitored.',
        '**Tunnelled catheter**: exit site and subcutaneous tunnel, cuff ~1–2 cm from the exit site, peel-away sheath entry; patients or carers drain at home (e.g. every 1–3 days).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Persistent ascitic leak', '~1–5%', 'Z-track; skin suture'],
        ['Bleeding (paracentesis)', '<1% significant', 'Inferior epigastric injury: may need embolisation'],
        ['Post-paracentesis circulatory dysfunction', 'Up to ~70% without albumin after LVP', 'Albumin replacement'],
        ['Pneumothorax (thoracentesis)', '~1–6% (US-guided)', 'Drain rarely needed'],
        ['Re-expansion pulmonary oedema', '<1%', 'Limit volume; stop for symptoms'],
        ['IPC infection / empyema', '~2–5%', 'Antibiotics; catheter often salvaged'],
        ['IPC tract metastasis', 'Rare (higher in mesothelioma)', '']
      ] } },
      { h: 'Evidence', items: [
        'AASLD 2021 guidance supports albumin infusion after LVP >5 L and no routine correction of coagulopathy before paracentesis.',
        'TIME2 (Davies et al., JAMA 2012) and AMPLE trials: indwelling pleural catheters are as effective as talc pleurodesis for dyspnoea relief with shorter hospital stay.',
        'US guidance reduces pneumothorax after thoracentesis versus landmark technique.'
      ] },
      { h: 'Follow-up', items: [
        'Ascitic fluid: cell count, albumin (SAAG), total protein, culture in blood culture bottles, cytology if malignancy is suspected.',
        'Refractory ascites: consider TIPS evaluation (see TIPS) or transplant referral.',
        'IPC: spontaneous pleurodesis in ~40–50% over months — remove when drainage is <50 mL on three consecutive drains with no fluid on imaging.'
      ] }
    ],
    refs: ['Biggins SW et al. Diagnosis, evaluation, and management of ascites, spontaneous bacterial peritonitis and hepatorenal syndrome: 2021 practice guidance by the AASLD. Hepatology 2021.', 'Roberts ME et al. British Thoracic Society guideline for pleural disease. Thorax 2023.', 'Davies HE et al. Effect of an indwelling pleural catheter vs chest tube and talc pleurodesis (TIME2). JAMA 2012.', 'Patel IJ et al. SIR periprocedural haemostasis consensus, part II. J Vasc Interv Radiol 2019.']
  });

  /* ======================= Thoracic duct embolisation / lymphatic interventions ======================= */
  IR.proc({
    id: 'tde', title: 'Thoracic duct embolisation (TDE) and lymphatic interventions', cat: 'Lymphatic',
    summary: 'Intranodal lymphangiography, percutaneous transabdominal cannulation of the cisterna chyli/thoracic duct and embolisation for chylothorax, chylous ascites and lymphatic leaks.',
    source: 'Cope (1998) and Itkin series (2010); intranodal lymphangiography technique (Nadolski & Itkin 2012); dynamic contrast MR lymphangiography',
    tags: ['tde', 'thoracic duct', 'thoracic duct embolization', 'thoracic duct embolisation', 'chylothorax', 'chyle leak', 'chylous ascites', 'lymphangiography', 'lymphatic', 'cisterna chyli', 'lipiodol', 'lymphocele', 'plastic bronchitis'],
    related: ['thoracicduct', 'para', 'drain', 'hemostasis', 'contrast'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Traumatic (post-surgical) chylothorax with persistent high output; non-traumatic leaks; chylous ascites; lymphocele; plastic bronchitis'],
        ['Imaging', 'Intranodal lymphangiography (inguinal node, US-guided) with Lipiodol; DCMRL for mapping'],
        ['Access', 'Transabdominal 21–22 G needle into the cisterna chyli or thoracic duct under fluoroscopy'],
        ['Embolic', 'Microcoils plus n-butyl cyanoacrylate (NBCA) glue'],
        ['Technical success (cannulation)', '~65–75%; clinical success ~70–90% when cannulated'],
        ['Setting', 'Inpatient; moderate sedation or general anaesthesia; 2–4 h']
      ] } },
      { h: 'Indications', items: [
        '**Traumatic chylothorax** after oesophagectomy, cardiothoracic or neck surgery with persistent output (e.g. >500–1000 mL/day or failure of ~1 week of conservative measures: diet, octreotide, drainage).',
        'Non-traumatic chylothorax and chylous ascites (lymphatic malformations, lymphangiomatosis), after targeted mapping.',
        'Post-operative lymphocele or lymphatic leak (pelvic/retroperitoneal) — lymphangiography alone with Lipiodol may be therapeutic; sclerotherapy of lymphoceles.',
        'Plastic bronchitis and protein-losing enteropathy (selected, often congenital heart disease after Fontan).'
      ] },
      { h: 'Contraindications', items: [
        'Severe pulmonary insufficiency or right-to-left shunt (Lipiodol embolism risk; limit volume).',
        'Iodine/Lipiodol allergy (relative).',
        'Uncorrectable coagulopathy for transabdominal puncture (relative — needle crosses bowel and liver without significant consequence in most).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Confirm chyle: pleural triglycerides >110 mg/dL (1.24 mmol/L) or chylomicrons on lipoprotein electrophoresis.',
        'Quantify daily output; correct nutrition, fluid, electrolytes and lymphopenia.',
        '**Dynamic contrast-enhanced MR lymphangiography (DCMRL)** for leak localisation and anatomy, especially for non-traumatic leaks.',
        'Consent: failure to cannulate, chronic diarrhoea or leg swelling (rare), Lipiodol pulmonary embolism, glue migration.'
      ] },
      { h: 'Relevant anatomy', items: [
        'The **cisterna chyli** lies anterior to L1–L2, right of the aorta and posterior to the right crus; it continues as the **thoracic duct** through the aortic hiatus.',
        'The thoracic duct ascends right of midline behind the oesophagus, crosses to the left at ~T4–T6 and drains into the left venous angle (junction of the left internal jugular and subclavian veins).',
        'Variants are common (plexiform cisterna, duplicated ducts, absent cisterna in ~50%) — see **Thoracic duct** anatomy.'
      ] },
      { h: 'Technique', items: [
        '**Intranodal lymphangiography**: US-guided 25–26 G needle into the cortex/hilum of a bilateral inguinal node; slow hand injection of Lipiodol (typically up to ~6–10 mL per side) under intermittent fluoroscopy to opacify retroperitoneal lymphatics and the cisterna chyli.',
        '**Transabdominal access**: 21–22 G Chiba needle passed anteriorly through the abdomen (crossing bowel/liver is generally tolerated) into the opacified cisterna or duct.',
        'Advance a 0.018" wire up the thoracic duct, then a microcatheter (2–3 Fr) to the leak; perform lymphangiography to show the leak.',
        '**Embolise** with microcoils as a scaffold followed by NBCA glue (diluted with Lipiodol) from above the leak down to the cisterna.',
        'If cannulation fails: **needle disruption** of the cisterna/retroperitoneal lymphatics (less effective), or retrograde transvenous access via the left venous angle.',
        'Lymphangiography alone with Lipiodol has a therapeutic effect in low-output leaks.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Minor complications overall', '~2–5%', 'Transient abdominal pain, puncture-site issues'],
        ['Lipiodol pulmonary or cerebral embolism', 'Rare', 'Limit volume; caution with right-to-left shunt'],
        ['Glue migration (non-target)', 'Rare', ''],
        ['Chronic leg swelling / diarrhoea', 'Rare (~1–3%) long term', 'Collateral lymphatic drainage usually adequate'],
        ['Bowel or biliary injury from needle', 'Very rare', 'Fine needles are usually safe']
      ] } },
      { h: 'Evidence', items: [
        '**Cope C (JVIR 1998)**: first percutaneous transabdominal cisterna chyli catheterisation and embolisation.',
        '**Itkin M et al. (J Thorac Cardiovasc Surg 2010)**: 109 patients with traumatic thoracic duct leak — TDE achieved clinical success in ~70% of all patients and ~90% of those with successful embolisation.',
        '**Nadolski & Itkin (JVIR 2012)**: intranodal lymphangiography, replacing pedal lymphangiography, simplifying and shortening the procedure.',
        'TDE is now first-line before surgical duct ligation in many centres for high-output post-operative chylothorax.'
      ] },
      { h: 'Follow-up', items: [
        'Monitor chest drain output; resume normal diet once output falls; remove drain when output is low and non-chylous.',
        'Recurrence or failure: repeat lymphangiography, DCMRL, or surgical ligation.',
        'Chest radiograph or CT shows retained Lipiodol for months — note on reports.'
      ] }
    ],
    refs: ['Cope C. Diagnosis and treatment of postoperative chyle leakage via percutaneous transabdominal catheterization of the cisterna chyli. J Vasc Interv Radiol 1998.', 'Itkin M et al. Nonoperative thoracic duct embolization for traumatic thoracic duct leak: experience in 109 patients. J Thorac Cardiovasc Surg 2010.', 'Nadolski GJ, Itkin M. Feasibility of ultrasound-guided intranodal lymphangiogram for thoracic duct embolization. J Vasc Interv Radiol 2012.']
  });

})(window.IR);
