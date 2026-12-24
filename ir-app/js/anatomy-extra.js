/* Non-vascular and visceral anatomy for interventional planning: biliary tree, renal collecting system, lymphatics,
   gonadal and adrenal veins, portal vein variants, gastroduodenal supply and vertebral anatomy for augmentation.
   Condensed from anatomical series and society standards; verify against current references. */
(function (IR) {

  const biliary = `<svg viewBox="0 0 720 470" role="img" aria-labelledby="bilt"><title id="bilt">Schematic of the biliary tree viewed from the front, patient right on the left of the image</title>
  <path d="M60 150 C 90 40 330 20 470 40 C 600 55 690 90 680 150 C 670 200 560 230 470 250 C 380 270 300 280 230 290 C 120 300 40 250 60 150 Z" style="fill:none;stroke:var(--line);stroke-width:2"/>
  <path class="svg-vessel post" d="M120 120 C 170 150 220 175 270 195"/>
  <path class="svg-vessel post" d="M215 60 C 235 110 255 160 270 195"/>
  <path class="svg-vessel post" d="M270 195 L340 215"/>
  <path class="svg-vessel post" d="M600 75 L525 120"/><path class="svg-vessel post" d="M630 170 L525 120"/>
  <path class="svg-vessel post" d="M525 120 C 450 150 390 190 340 215"/>
  <path class="svg-vessel post" d="M440 85 L425 165" style="stroke-width:4"/>
  <path class="svg-vessel post" d="M340 215 L340 300"/>
  <path class="svg-vessel comm" d="M340 300 C 310 310 278 330 256 352"/>
  <ellipse cx="200" cy="345" rx="62" ry="30" transform="rotate(20 200 345)" style="fill:none;stroke:var(--warn);stroke-width:3"/>
  <path class="svg-vessel post" d="M340 300 C 345 350 355 390 372 425"/>
  <path class="svg-vessel comm" d="M372 425 C 450 410 540 395 640 370"/>
  <circle cx="372" cy="428" r="7" style="fill:var(--warn)"/>
  <text class="svg-label" x="70" y="104">Right posterior duct</text><text class="svg-small" x="70" y="88">segments 6, 7</text>
  <text class="svg-label" x="160" y="34">Right anterior duct</text><text class="svg-small" x="300" y="34">segments 5, 8</text>
  <text class="svg-label" x="218" y="232">Right hepatic duct</text>
  <text class="svg-label" x="545" y="66">Segment 2</text><text class="svg-label" x="560" y="200">Segment 3</text>
  <text class="svg-small" x="450" y="80">Segment 4</text>
  <text class="svg-label" x="440" y="185">Left hepatic duct</text>
  <text class="svg-small" x="352" y="238">Confluence</text>
  <text class="svg-label" x="352" y="262">Common hepatic duct</text>
  <text class="svg-label" x="250" y="300">Cystic duct</text>
  <text class="svg-label" x="140" y="398">Gallbladder</text>
  <text class="svg-label" x="372" y="352">Common bile duct</text>
  <text class="svg-label" x="480" y="430">Pancreatic duct</text>
  <text class="svg-small" x="300" y="455">Ampulla (papilla)</text>
  </svg>`;

  const collecting = `<svg viewBox="0 0 720 470" role="img" aria-labelledby="colt"><title id="colt">Schematic of the renal collecting system in coronal view and an axial view showing Brödel's line and a posterior calyx approach</title>
  <path d="M170 60 C 80 60 50 150 55 230 C 60 320 90 400 170 400 C 230 400 262 340 248 290 C 238 265 222 250 222 230 C 222 210 238 195 248 170 C 262 120 230 60 170 60 Z" style="fill:none;stroke:var(--line);stroke-width:2"/>
  <path class="svg-vessel post" d="M240 236 L180 150 L135 112"/><path class="svg-vessel post" d="M180 150 L168 100"/>
  <path class="svg-vessel post" d="M236 240 L110 210"/><path class="svg-vessel post" d="M236 244 L112 268"/>
  <path class="svg-vessel post" d="M240 248 L180 330 L135 352"/><path class="svg-vessel post" d="M180 330 L172 372"/>
  <path class="svg-vessel post" d="M236 240 C 255 245 266 262 268 300 L 274 455" style="stroke-width:9"/>
  <text class="svg-label" x="184" y="92">Upper-pole calyces</text>
  <text class="svg-small" x="68" y="196">Interpolar</text>
  <text class="svg-label" x="60" y="430">Lower-pole calyces</text>
  <text class="svg-label" x="282" y="246">Pelvis</text>
  <text class="svg-small" x="282" y="304">UPJ</text>
  <text class="svg-label" x="284" y="420">Ureter</text>
  <text class="svg-label" x="70" y="40">Coronal</text>
  <line x1="365" y1="30" x2="365" y2="450" style="stroke:var(--line);stroke-width:1"/>
  <text class="svg-label" x="390" y="40">Axial (anterior at top)</text>
  <circle cx="640" cy="390" r="32" style="fill:none;stroke:var(--muted);stroke-width:2"/>
  <text class="svg-small" x="623" y="440">Spine</text>
  <ellipse cx="490" cy="240" rx="95" ry="52" transform="rotate(40 490 240)" style="fill:none;stroke:var(--line);stroke-width:2"/>
  <line x1="545" y1="170" x2="440" y2="318" style="stroke:var(--warn);stroke-width:2;stroke-dasharray:6 5"/>
  <path class="svg-vessel post" d="M505 222 L548 190" style="stroke-width:8"/>
  <path class="svg-vessel post" d="M505 222 L440 196"/>
  <path class="svg-vessel post" d="M505 222 L478 282"/>
  <line x1="400" y1="430" x2="474" y2="292" style="stroke:var(--fg);stroke-width:3"/>
  <path d="M476 288 L463 297 L470 283 Z" style="fill:var(--fg)"/>
  <text class="svg-small" x="380" y="174">Anterior calyx</text>
  <text class="svg-small" x="500" y="300">Posterior calyx</text>
  <text class="svg-small" x="560" y="188">Pelvis (hilum)</text>
  <text class="svg-label" x="392" y="110">Anterior division</text><text class="svg-small" x="392" y="126">(most of the kidney)</text>
  <text class="svg-label" x="560" y="335">Posterior division</text>
  <text class="svg-label" x="560" y="150">Brödel’s line</text>
  <text class="svg-small" x="400" y="455">Needle: posterolateral</text>
  </svg>`;

  IR.anat({
    id: 'biliary', title: 'Biliary tree and variants', cat: 'Non-vascular · Biliary',
    summary: 'Segmental bile duct drainage, the common confluence variants and the landmarks used for transhepatic access.',
    figure: { svg: biliary, caption: 'Schematic, frontal view with the patient’s right on the left. Cyan: bile ducts; amber: cystic duct, gallbladder and pancreatic duct. The classic pattern shown is present in only about 55–65% of people.' },
    related: ['ptbd', 'chole', 'couinaud', 'hepatic', 'biopsy'],
    sections: [
      { h: 'Segmental drainage', table: { head: ['Duct', 'Drains', 'Notes'], rows: [
        ['Right posterior duct (RPD)', 'Segments 6 and 7', 'Usually hooks over the right anterior duct (“Hjortsjö crook”) to join it from the left side'],
        ['Right anterior duct (RAD)', 'Segments 5 and 8', 'More vertical course; the usual target for right-sided access is a peripheral segment 6/7 or 5/8 branch'],
        ['Right hepatic duct', 'Right liver', 'Short (often <1 cm) — the reason right-sided hilar disease isolates sectoral ducts early'],
        ['Left hepatic duct', 'Segments 2, 3 and 4', 'Long extrahepatic course (2–3 cm) under segment 4, which makes left-sided drainage and stenting across hilar strictures easier'],
        ['Caudate (segment 1) ducts', 'Caudate lobe', 'Drain into the right and/or left ducts near the confluence; usually not separately drained'],
        ['Common hepatic duct → common bile duct', 'Whole liver', 'CBD begins at the cystic duct junction; normal calibre ≤6 mm (slightly larger with age and after cholecystectomy)']
      ] } },
      { h: 'Confluence variants', table: { head: ['Pattern', 'Approximate frequency', 'IR significance'], rows: [
        ['Typical: RPD + RAD form the RHD, which joins the LHD', '55–65%', 'A single right drain usually decompresses the whole right liver'],
        ['Trifurcation: RPD, RAD and LHD join together', '~10%', 'A hilar stricture separates three systems'],
        ['RPD drains into the LHD (“crossover”)', '~10–20% (most common variant)', 'Left-sided drain may also decompress segments 6/7; right drain into the RAD will not'],
        ['RPD or RAD drains into the CHD', '~5–10%', 'Low insertion: at risk at cholecystectomy; may need a separate drain'],
        ['Aberrant right duct into the cystic duct', '~1–2%', 'Injured during cholecystectomy; bile leak despite a secured cystic stump'],
        ['Accessory (subvesical) ducts of Luschka', 'Variable, up to ~10%', 'Source of bile leak after cholecystectomy from the gallbladder fossa']
      ] } },
      { h: 'Cystic duct variants', items: [
        '**Low or medial insertion**: the cystic duct runs parallel to the CHD and joins it low or on its medial (left) side — beware when cannulating the cystic duct or placing a CBD stent.',
        '**Parallel course** can mimic a dilated CBD on cholangiography.',
        'Spiral valves of Heister make retrograde cystic duct cannulation difficult; a transcholecystic approach to the CBD is possible once a cholecystostomy tract has matured.'
      ] },
      { h: 'Hilar strictures — Bismuth–Corlette', table: { head: ['Type', 'Extent', 'Drainage implication'], rows: [
        ['I', 'CHD, >2 cm below the confluence', 'Single drain or stent'],
        ['II', 'Confluence involved; right and left ducts communicate', 'Single drain usually adequate'],
        ['IIIa', 'Confluence plus right hepatic duct', 'Left-sided drainage often preferred'],
        ['IIIb', 'Confluence plus left hepatic duct', 'Right-sided drainage often preferred'],
        ['IV', 'Confluence plus both right and left ducts (or multifocal)', 'Often bilateral drainage; aim to drain ≥50% of functional liver volume']
      ] } },
      { h: 'Transhepatic access landmarks', items: [
        '**Right approach**: mid-axillary line, below the costophrenic recess on fluoroscopy (usually the 10th–11th intercostal space) to avoid the pleura; needle directed horizontally toward T11–T12, aiming for a peripheral duct.',
        '**Left approach**: subxiphoid, ultrasound-guided puncture of a segment 3 duct (anterior and caudal, easiest to see); segment 2 ducts lie more cranial and posterior.',
        'Puncture **peripheral** ducts: the hepatic artery and portal vein branches run with the ducts in the portal triads and enlarge toward the hilum, so central punctures carry more risk of haemobilia and arterial injury.',
        'Drain the **functional** liver: atrophic or portal-vein-occluded segments contribute little to bilirubin clearance and are prone to cholangitis if opacified but not drained.',
        'Avoid opacifying ducts that will not be drained in hilar obstruction — contaminated, undrained segments cause cholangitis.'
      ] },
      { note: '**Pitfall.** Ducts are in the portal triad with the portal vein and hepatic artery. Post-procedural haemobilia after PTBD usually comes from an arterial pseudoaneurysm or arterioportal/arteriobiliary fistula; if bleeding persists after catheter exchange or upsizing, obtain hepatic angiography (pull the drain over a wire to unmask the culprit).', tone: 'warn' }
    ],
    refs: ['Mortelé KJ, Ros PR. Anatomic variants of the biliary tree: MR cholangiographic findings and clinical applications. AJR 2001.', 'Bismuth H, Corlette MB. Surg Gynecol Obstet 1975;140:170–8.', 'Vienne A et al. Gastrointest Endosc 2010 (drainage of >50% liver volume in hilar strictures).']
  });

  IR.anat({
    id: 'collecting', title: 'Renal collecting system and nephrostomy access', cat: 'GU · Renal',
    summary: 'Calyceal orientation, the relatively avascular plane of Brödel and the landmarks for safe percutaneous nephrostomy.',
    figure: { svg: collecting, caption: 'Left: coronal schematic of calyces, pelvis and ureter. Right: axial schematic, anterior at the top. Amber dashed: Brödel’s relatively avascular plane between the anterior and posterior arterial divisions; black arrow: posterolateral needle path into a posterior calyx.' },
    related: ['pcn', 'renal', 'ablation', 'biopsy', 'nephrometry', 'aastkidney'],
    sections: [
      { h: 'Orientation', items: [
        'The kidneys lie in the perirenal space at T12–L3, the left slightly higher than the right. The upper poles are more medial and posterior than the lower poles, and the hila face anteromedially.',
        'Because of this rotation the **posterior calyces point posterolaterally** toward the patient’s back — they are the target for nephrostomy.',
        'Typically 7–14 minor calyces drain into 2–3 major calyces (upper, interpolar, lower). Polar calyces are often compound (several papillae into one calyx).',
        'With the patient prone, injected air rises into the **posterior (non-dependent) calyces**, and contrast settles into the anterior ones — a quick way to identify a posterior calyx.'
      ] },
      { h: 'Brödel’s line and the renal arteries', items: [
        'The main renal artery divides into an **anterior division** (apical, upper, middle and lower segmental arteries, supplying most of the kidney) and a **posterior division** (posterior segmental artery).',
        'The boundary between their territories, **Brödel’s line**, lies just posterior to the lateral convex border. It is relatively avascular, and a posterolateral puncture along a posterior calyx traverses it.',
        'Segmental arteries are end arteries; interlobar arteries run alongside the infundibula. Entering **through the papilla into the calyx** (end-on) avoids the larger vessels; punctures directly into an infundibulum or the pelvis risk major bleeding.',
        'The posterior segmental artery can cross behind the upper-pole infundibulum or pelvis — another reason to avoid direct pelvic or upper-pole infundibular punctures.'
      ] },
      { h: 'Choosing the entry', table: { head: ['Entry', 'Use', 'Watch for'], rows: [
        ['Subcostal, lower- or interpolar posterior calyx', 'Default for drainage nephrostomy', 'Retrorenal colon (~1–2% overall; more on the left, lower pole, thin patients)'],
        ['Supracostal (above the 12th rib)', 'Upper-pole access for stones or a straight line to the UPJ', 'Pleural transgression; hydro- or pneumothorax risk rises above the 11th rib'],
        ['Upper pole, any approach', 'Staghorn calculi, PCNL', 'Spleen (left) and liver (right) in expiration; check on CT'],
        ['Anterior or direct pelvic puncture', 'Avoid', 'Higher bleeding risk, tract instability']
      ] } },
      { h: 'Ureter', items: [
        'The ureter has three physiological narrowings where stones lodge: the **pelviureteric junction (PUJ/UPJ)**, the **pelvic brim** where it crosses the iliac vessels, and the **vesicoureteric junction (VUJ/UVJ)**.',
        'It runs on psoas, medial to the transverse process tips, and is crossed anteriorly by the gonadal vessels.',
        'Retrocaval (circumcaval) right ureter is rare but makes antegrade stenting difficult.'
      ] },
      { h: 'Variants that change the approach', table: { head: ['Variant', 'Frequency', 'Significance'], rows: [
        ['Duplex collecting system', '~1%', 'Weigert–Meyer rule: the upper-moiety ureter inserts inferomedially (ectopic, ureterocele, obstruction); the lower-moiety ureter inserts laterally and refluxes. Each moiety may need its own drain.'],
        ['Bifid pelvis or partial duplication', 'Common (~10%)', 'Usually no consequence'],
        ['Horseshoe kidney', '~1 in 400', 'Isthmus at L3–L4 below the IMA; calyces point posteriorly or medially, so access is more medial and often upper-pole; multiple aberrant arteries'],
        ['Pelvic or ectopic kidney', '~1 in 1000', 'Bowel often overlies — CT-guided or laparoscopic-assisted access'],
        ['Transplant kidney', '—', 'Iliac fossa, anterior calyces are the most superficial; puncture a lateral or anterior upper- or interpolar calyx']
      ] } },
      { note: '**Bleeding.** Transfusion is needed in about 1–4% after nephrostomy. Persistent or delayed haematuria, or a falling haemoglobin, suggests a pseudoaneurysm or arteriovenous fistula — renal angiography (with the tube removed over a wire) and superselective coil embolisation.', tone: 'warn' }
    ],
    refs: ['Sampaio FJ. Renal anatomy: endourologic considerations. Urol Clin North Am 2000.', 'Brödel M. The intrinsic blood-vessels of the kidney and their significance in nephrotomy. Johns Hopkins Hosp Bull 1901.', 'Pabon-Ramos WM et al. SIR quality improvement standards for percutaneous nephrostomy. J Vasc Interv Radiol 2016.']
  });

  IR.anat({
    id: 'thoracicduct', title: 'Thoracic duct and central lymphatics', cat: 'Lymphatic',
    summary: 'Course, variants and access routes for lymphangiography and thoracic duct embolisation.',
    related: ['tde', 'para', 'caval'],
    sections: [
      { h: 'Course', items: [
        '**Cisterna chyli**: a lymphatic confluence at about T12–L2, right of the aorta and behind the right crus. It receives the lumbar and intestinal trunks. It is a discrete sac in only some people; in others there is a plexus of trunks.',
        'The duct ascends through the aortic hiatus between the aorta and the azygos vein, on the right of the midline in the posterior mediastinum.',
        'At about **T4–T6** it crosses to the left behind the oesophagus and ascends along the left side of the oesophagus to the root of the neck.',
        'It arches 3–4 cm above the clavicle and drains into the **left venous angle** (junction of the left internal jugular and subclavian veins), often via several terminal branches. It has valves along its course and at the termination.',
        'Diameter 2–5 mm. Flow is 1.5–2.5 L/day, more after fatty meals.',
        'The right lymphatic duct (right head, neck, arm and right thorax) drains separately into the right venous angle.'
      ] },
      { h: 'Variants', table: { head: ['Variant', 'Significance'], rows: [
        ['Classic single-channel course', 'Present in only about half of people'],
        ['Duplicated or plexiform segments', 'Embolising one channel may not stop a leak; image the whole duct'],
        ['Right-sided or bilateral termination', 'Leak after right neck dissection; retrograde access from the right venous angle'],
        ['No discrete cisterna chyli (retroperitoneal plexus)', 'Target the largest retroperitoneal lymphatic for transabdominal puncture'],
        ['Ductal level at the oesophagectomy field (T5–T8)', 'Typical site of injury in post-oesophagectomy chylothorax']
      ] } },
      { h: 'Diagnosis of chyle leak', items: [
        'Pleural fluid triglyceride >110 mg/dL (1.24 mmol/L) supports chylothorax; <50 mg/dL makes it unlikely; chylomicrons confirm it.',
        'Output >1 L/day in a postoperative leak predicts failure of conservative treatment (diet, octreotide) and favours early intervention.',
        'MR lymphangiography (dynamic contrast via intranodal gadolinium) maps leaks and abnormal lymphatic flow non-invasively.'
      ] },
      { h: 'IR access routes', items: [
        '**Intranodal lymphangiography**: ultrasound-guided 25–26 G needle into the cortex of a bilateral inguinal lymph node; slow hand or pump injection of ethiodised oil (Lipiodol) under intermittent fluoroscopy until the cisterna chyli fills. Lipiodol alone treats some low-output leaks.',
        '**Transabdominal antegrade TDE**: 21–22 G Chiba needle through the abdomen into the cisterna chyli or a large retroperitoneal lymphatic, then a 0.018 inch wire and microcatheter into the duct; embolise with microcoils and n-butyl cyanoacrylate (glue) at and below the leak.',
        '**Retrograde transvenous**: catheterise the duct from the left venous angle (arm or jugular approach) when antegrade access fails.',
        '**Thoracic duct disruption**: needle maceration of retroperitoneal lymphatics when the duct cannot be catheterised.'
      ] },
      { note: '**Lipiodol limits.** Keep the oil volume as low as needed and avoid it in patients with a right-to-left shunt or severe lung disease — oil emboli reach the lungs and, with a shunt, the brain.', tone: 'warn' }
    ],
    refs: ['Cope C. Diagnosis and treatment of postoperative chyle leakage via percutaneous transabdominal catheterization of the cisterna chyli. J Vasc Interv Radiol 1998.', 'Itkin M et al. Nonoperative thoracic duct embolization for traumatic thoracic duct leak: experience in 109 patients. J Thorac Cardiovasc Surg 2010.', 'Nadolski GJ, Itkin M. Feasibility of ultrasound-guided intranodal lymphangiogram for thoracic duct embolization. J Vasc Interv Radiol 2012.']
  });

  IR.anat({
    id: 'gonadal', title: 'Gonadal veins', cat: 'Venous',
    summary: 'Testicular and ovarian vein drainage, collaterals that cause recurrence, and left renal vein variants that alter the anatomy.',
    related: ['varicocele', 'pelvicvenous', 'caval', 'renal', 'pelvic'],
    sections: [
      { h: 'Drainage', table: { head: ['Vein', 'Termination', 'Catheter approach'], rows: [
        ['Left gonadal (testicular/ovarian)', 'Left renal vein, at a near right angle, about 3 cm lateral to the aorta', 'Femoral or jugular; reverse curve (Cobra, Simmons, Bern) from the renal vein'],
        ['Right gonadal', 'Anterolateral IVC just below the right renal vein (~90%); right renal vein (~10%)', 'Acute downward angle — jugular or brachial access is easier'],
        ['Pampiniform plexus → testicular vein', 'Forms at the deep inguinal ring', 'Embolise from above the inguinal ring upward'],
        ['Ovarian plexus → ovarian vein', 'Runs in the suspensory (infundibulopelvic) ligament', 'Communicates with uterine and internal iliac tributaries']
      ] } },
      { h: 'Why varicoceles and pelvic venous reflux are left-sided', items: [
        'Longer course, right-angled entry into a higher-pressure left renal vein, and absent or incompetent valves (more frequent on the left).',
        'About 90% of varicoceles are left-sided; isolated right varicocele should prompt imaging for a retroperitoneal mass or situs anomaly.',
        '**Nutcracker**: compression of the left renal vein between the SMA and aorta (anterior) or, with a retroaortic renal vein, between the aorta and spine (posterior). Gonadal reflux may then be a collateral pathway — embolising it can worsen renal venous hypertension, so measure the renal–caval gradient first.'
      ] },
      { h: 'Collaterals that cause recurrence', items: [
        'Duplicated gonadal vein trunks or parallel channels, often joining low in the pelvis.',
        'Communications with retroperitoneal, renal capsular, ureteric and lumbar veins.',
        'Anastomoses with the external pudendal, cremasteric and internal iliac (vesical, uterine) systems.',
        'Venography should run the whole length from the renal vein to the inguinal ligament (Valsalva helps) so that all channels are shown and occluded.'
      ] },
      { h: 'Left renal vein variants', table: { head: ['Variant', 'Frequency', 'Significance'], rows: [
        ['Retroaortic left renal vein', '~2–3%', 'Gonadal vein enters it posteriorly and low; posterior nutcracker'],
        ['Circumaortic left renal vein', '~2–9%', 'Gonadal vein usually drains into the lower retroaortic limb'],
        ['Duplicated IVC / left IVC', '~0.2–3%', 'Left gonadal vein drains into the left IVC; IVC filter planning too']
      ] } },
      { h: 'Embolisation pointers', items: [
        'Occlude from just above the inguinal ligament (at or above the superior pubic ramus) to a few centimetres below the renal vein, with coils or plugs plus a sclerosant (foam or liquid) to fill side channels.',
        'During sclerosant injection, Valsalva slows antegrade flow and manual compression over the inguinal canal keeps the agent out of the pampiniform plexus (less phlebitis and pain).',
        'The gonadal arteries arise from the aorta below the renal arteries and are not affected by venous embolisation.'
      ] }
    ],
    refs: ['Halpern J et al. Varicocele embolization: a review. Asian J Androl 2016.', 'Kurklinsky AK, Rooke TW. Nutcracker phenomenon and nutcracker syndrome. Mayo Clin Proc 2010;85:552–9.', 'Antignani PL et al. Int Angiol 2019 (pelvic venous disorders consensus).']
  });

  IR.anat({
    id: 'adrenal', title: 'Adrenal arteries and veins (AVS)', cat: 'GU · Renal',
    summary: 'Triple arterial supply, asymmetric venous drainage and the anatomy and interpretation of adrenal vein sampling.',
    related: ['renal', 'caval', 'gonadal'],
    sections: [
      { h: 'Arteries', table: { head: ['Artery', 'Origin'], rows: [
        ['Superior adrenal arteries', 'Inferior phrenic artery (several small branches)'],
        ['Middle adrenal artery', 'Aorta, near the coeliac or SMA level (may be absent)'],
        ['Inferior adrenal artery', 'Renal artery (or an accessory renal artery)']
      ] } },
      { h: 'Veins', table: { head: ['Vein', 'Anatomy', 'Sampling notes'], rows: [
        ['Right adrenal vein', 'Single, very short (usually <1 cm), enters the posterior IVC at about T11–T12, often just above the renal veins; shares a trunk with an accessory hepatic vein in about 10%', 'Hardest to catheterise. Shaped catheters (e.g. Mikaelsson, SIM, dedicated AVS curves) pointing posteriorly; gentle contrast to avoid rupture. CT before AVS shows the orifice.'],
        ['Left adrenal vein', 'Joins the left inferior phrenic vein to form a common trunk that enters the superior edge of the left renal vein, lateral to the aorta', 'Catheterise the common trunk (Simmons or Cobra via the renal vein); sample from the trunk, not the phrenic vein']
      ] } },
      { h: 'Adrenal vein sampling (primary aldosteronism)', items: [
        '**Indication**: confirmed primary aldosteronism in a patient who would accept adrenalectomy, to distinguish unilateral (adenoma, unilateral hyperplasia) from bilateral disease. CT alone is unreliable, especially after age ~35–40.',
        'Correct hypokalaemia and stop mineralocorticoid antagonists if possible before sampling (follow local protocol).',
        'Sample both adrenal veins and a peripheral vein (IVC below the renal veins or iliac) for aldosterone and cortisol; simultaneous or sequential, with or without cosyntropin (ACTH) stimulation.',
        'Rapid intraprocedural cortisol assays improve right-sided success.'
      ] },
      { h: 'Interpretation', table: { head: ['Index', 'Calculation', 'Typical threshold'], rows: [
        ['Selectivity index (SI)', 'Adrenal vein cortisol ÷ peripheral cortisol', '≥2 unstimulated; ≥3–5 with cosyntropin (confirms the catheter was in the adrenal vein)'],
        ['Lateralisation index (LI)', '(Aldosterone/cortisol) dominant side ÷ (aldosterone/cortisol) non-dominant side', '≥4 with cosyntropin (≥2–4 unstimulated) suggests unilateral disease; ≤3 suggests bilateral'],
        ['Contralateral suppression index', '(Aldosterone/cortisol) non-dominant side ÷ peripheral (aldosterone/cortisol)', '<1 supports unilateral disease, useful when the LI is borderline']
      ] } },
      { note: '**Complications** of AVS are uncommon (~0.5–1%): adrenal vein rupture, adrenal haematoma or infarction, and venous thrombosis — mostly from forceful contrast injection into the right adrenal vein. Use small, hand-controlled injections.', tone: 'warn' },
      { h: 'Arterial interventions', items: [
        'Adrenal haemorrhage (trauma, anticoagulation) and hypervascular adrenal tumours or metastases can be embolised via all three arterial sources.',
        'Embolisation or ablation of a phaeochromocytoma (or an unrecognised one) can release catecholamines — screen for phaeochromocytoma before adrenal ablation and give alpha-blockade first if present.'
      ] }
    ],
    refs: ['Funder JW et al. The management of primary aldosteronism: an Endocrine Society clinical practice guideline. J Clin Endocrinol Metab 2016;101:1889–916.', 'Rossi GP et al. An expert consensus statement on use of adrenal vein sampling for the subtyping of primary aldosteronism. Hypertension 2014;63:151–60.', 'Daunt N. Adrenal vein sampling: how to make it quick, easy, and successful. Radiographics 2005.']
  });

  IR.anat({
    id: 'portalvar', title: 'Portal vein anatomy and variants', cat: 'Hepatic · Portal',
    summary: 'Portal vein branching patterns, their relationship to the hepatic veins for TIPS, and portal vein thrombosis grading.',
    related: ['tips', 'tipsp', 'portosystemic', 'couinaud', 'hepatic', 'meld', 'childpugh'],
    sections: [
      { h: 'Normal anatomy', items: [
        'Formed behind the pancreatic neck at about L1–L2 by the **superior mesenteric and splenic veins** (the IMV usually joins the splenic vein, sometimes the SMV or the confluence). The left gastric (coronary) vein drains into the portal or splenic vein.',
        'The main portal vein runs 6–8 cm in the hepatoduodenal ligament, posterior to the CBD and hepatic artery, and divides at the hilum.',
        'The **right portal vein** is short and divides into anterior (segments 5, 8) and posterior (segments 6, 7) branches.',
        'The **left portal vein** has a transverse portion, then turns anteriorly as the umbilical portion in the Rex recess, supplying segments 2, 3 and 4; the caudate receives small branches from both.'
      ] },
      { h: 'Branching variants', table: { head: ['Pattern', 'Approximate frequency', 'Significance'], rows: [
        ['Type I: conventional bifurcation (right and left)', '~65–80%', 'Standard right-sided TIPS target'],
        ['Type II: trifurcation (right anterior, right posterior, left)', '~8–10%', 'No single right portal trunk; right portal vein embolisation needs both branches'],
        ['Type III: right posterior branch arises first from the main portal vein', '~5–13%', 'Easily missed at PVE and at right hepatectomy'],
        ['Type IV: right anterior branch arises from the left portal vein', '~4–6%', 'Left-sided TIPS or PVE alters right liver flow; living donor implications'],
        ['Absent right or left portal vein, preduodenal portal vein, congenital absence (Abernethy)', 'Rare', 'Recognise on CT before planning']
      ] } },
      { h: 'TIPS geometry', items: [
        'The right hepatic vein usually lies **posterior and superior** to the right portal vein: from the right hepatic vein the needle is turned **anteriorly and caudally**, 2–4 cm from the hepatic vein–IVC junction.',
        'The bifurcation is often partly **extrahepatic**; aim 1–2 cm peripheral to it in the right portal vein to keep the puncture inside the liver capsule and avoid haemoperitoneum.',
        'Alternatives when the right hepatic vein is unsuitable: middle hepatic vein to left or right portal vein, an inferior right hepatic vein (present in a minority), or a direct intrahepatic portocaval shunt (DIPS) through the IVC.',
        'Ultrasound-guided transcaval or transhepatic portal targeting, a marker wire or CO₂ wedged portography help when the portal vein is small or thrombosed.'
      ] },
      { h: 'Portal vein thrombosis — Yerdel grade', table: { head: ['Grade', 'Extent'], rows: [
        ['1', 'Partial thrombosis <50% of the portal vein lumen, with or without minimal SMV extension'],
        ['2', '>50% occlusion, including total portal vein occlusion, with or without minimal SMV extension'],
        ['3', 'Complete portal and proximal SMV thrombosis; distal SMV patent'],
        ['4', 'Complete portal and proximal and distal SMV thrombosis']
      ] } },
      { h: 'Portal hypertension landmarks', items: [
        'HVPG = wedged hepatic venous pressure − free hepatic venous pressure. Normal 1–5 mmHg; ≥10 mmHg is clinically significant portal hypertension; ≥12 mmHg risk of variceal bleeding.',
        'After TIPS, a portosystemic gradient below 12 mmHg (or a ≥50% reduction) is the usual target for variceal bleeding; lower targets raise the encephalopathy risk.'
      ] }
    ],
    refs: ['Covey AM et al. Incidence, patterns, and clinical relevance of variant portal vein anatomy. AJR 2004.', 'Yerdel MA et al. Portal vein thrombosis in adults undergoing liver transplantation. Transplantation 2000;69:1873–81.', 'Boyer TD, Haskal ZJ. AASLD practice guideline: the role of TIPS in the management of portal hypertension. Hepatology 2010.']
  });

  IR.anat({
    id: 'gastric', title: 'Gastroduodenal arterial supply (GI bleeding)', cat: 'GI · Bleeding',
    summary: 'Arterial supply of the stomach and duodenum, the pancreaticoduodenal arcades, and why duodenal bleeds need embolisation across the bleeding point.',
    related: ['gib', 'gibe', 'gbs', 'rockall', 'aims65', 'mesenteric', 'hepatic'],
    sections: [
      { h: 'Coeliac trunk', items: [
        'Arises at T12–L1 and usually divides into the **left gastric, splenic and common hepatic arteries** (classic pattern in most people; hepatosplenic, gastrosplenic and coeliacomesenteric trunks are variants).',
        'The left gastric artery arises from the aorta directly in a few percent, and gives a replaced or accessory left hepatic artery in about 10–25% (see Michels on the hepatic page).'
      ] },
      { h: 'Gastric arteries', table: { head: ['Artery', 'Origin', 'Supplies'], rows: [
        ['Left gastric (LGA)', 'Coeliac trunk', 'Lesser curve and cardia; oesophageal branches to the gastro-oesophageal junction (Mallory–Weiss, lesser-curve ulcer)'],
        ['Right gastric (RGA)', 'Proper or common hepatic artery, or the left hepatic or GDA (variable)', 'Distal lesser curve and pylorus; anastomoses with the LGA'],
        ['Right gastroepiploic (RGEA)', 'Gastroduodenal artery', 'Distal greater curve'],
        ['Left gastroepiploic (LGEA)', 'Splenic artery (distal)', 'Proximal greater curve'],
        ['Short gastric arteries', 'Splenic artery or its terminal branches', 'Fundus'],
        ['Posterior gastric artery', 'Mid splenic artery (in about half)', 'Posterior fundus and body']
      ] } },
      { h: 'Gastroduodenal artery and pancreaticoduodenal arcades', items: [
        'The **GDA** arises from the common hepatic artery and descends **behind the first part of the duodenum** — erosion by a posterior duodenal ulcer is the classic arterial upper GI bleed.',
        'Branches: posterior superior pancreaticoduodenal (often the first), supraduodenal, then terminal anterior superior pancreaticoduodenal and right gastroepiploic arteries.',
        'The **anterior and posterior pancreaticoduodenal arcades** connect the GDA with the inferior pancreaticoduodenal arteries from the SMA (or first jejunal artery) — a coeliac–SMA collateral.',
        'Because of this dual supply, embolising only proximal to a duodenal bleeding point lets it refill from the SMA: **embolise across the bleeding segment (back door and front door)**, or fill the segment with glue.',
        'With coeliac stenosis (e.g. median arcuate ligament), arcade flow reverses and enlarges; pancreaticoduodenal artery aneurysms then form and can rupture at small size — treat them.'
      ] },
      { h: 'Embolisation pointers', items: [
        'Upper GI bleeding is usually from the GDA (duodenal ulcer) or LGA (gastric ulcer, Mallory–Weiss); the stomach tolerates embolisation well because of its rich collateral supply.',
        'Endoscopic clips mark the bleeding site and guide empirical embolisation when angiography is negative — empirical GDA or LGA embolisation is reasonable for an endoscopically proven source.',
        'Contrast extravasation is seen only when bleeding is ≥0.5–1 mL/min; CTA first localises the source and the arterial anatomy.',
        'Lower GI: superselective embolisation at the vasa recta level with microcoils or particles (≥300–500 µm) or glue keeps ischaemia uncommon; see the mesenteric anatomy page for SMA/IMA branches and collaterals (marginal artery, arc of Riolan).',
        'Previous gastric or duodenal surgery and the replaced right hepatic artery (from the SMA) change the supply — review CT.'
      ] },
      { note: '**Pitfall.** Avoid reflux of embolic into the common or proper hepatic artery when embolising the GDA close to its origin, and look for a replaced hepatic artery before sacrificing the GDA in patients with coeliac stenosis.', tone: 'warn' }
    ],
    refs: ['Michels NA. Blood supply and anatomy of the upper abdominal organs. Lippincott, 1955.', 'Loffroy R, Guiu B. Role of transcatheter arterial embolization for massive bleeding from gastroduodenal ulcers. World J Gastroenterol 2009.']
  });

  IR.anat({
    id: 'vertebra', title: 'Vertebral body and pedicle (augmentation)', cat: 'Spine',
    summary: 'Pedicle dimensions, needle approaches, fluoroscopic landmarks and the venous anatomy behind cement leakage.',
    related: ['vpkp', 'vertaug', 'genant', 'sins', 'spinal', 'odi'],
    sections: [
      { h: 'Pedicle size by level', table: { head: ['Level', 'Typical transverse pedicle width', 'Approach'], rows: [
        ['Upper thoracic T1–T3', 'About 5–8 mm', 'Transpedicular is often possible; small gauge (13–15 G)'],
        ['Mid thoracic T4–T8', 'Narrowest, about 4–6 mm', 'Parapedicular (extrapedicular) through the costovertebral junction is often needed'],
        ['Lower thoracic T9–T12', 'About 6–10 mm', 'Transpedicular or parapedicular'],
        ['Lumbar L1–L5', 'About 8–18 mm, widest at L5', 'Transpedicular (bipedicular or unipedicular); posterolateral at L5 with steep pedicles'],
        ['Sacrum', '—', 'Sacroplasty: short-axis (posterior) or long-axis (from S1 downward) through the alae']
      ] } },
      { h: 'Fluoroscopic landmarks (transpedicular)', items: [
        'Square the endplates (no double contour) and align the spinous process midway between the pedicles on the AP view.',
        'Entry at the **upper outer quadrant of the pedicle “eye”** (about 10 o’clock on the left, 2 o’clock on the right).',
        '**Safety rule**: on the AP view the needle tip must not cross the **medial cortex of the pedicle** before, on the lateral view, it has passed the **posterior vertebral body line** — otherwise it is in the spinal canal.',
        'Target the junction of the anterior and middle thirds of the vertebral body near the midline (unipedicular) or each hemivertebra (bipedicular).',
        'The exiting nerve root lies just below the pedicle in the foramen; an inferior pedicle breach puts it at risk.'
      ] },
      { h: 'Other approaches', items: [
        '**Parapedicular (thoracic)**: between the lateral pedicle wall and the rib head — larger working angle, risk of pneumothorax and segmental artery injury.',
        '**Posterolateral (lumbar)**: lateral to the pedicle into the body; watch the exiting root, lumbar segmental artery and psoas.',
        '**Anterolateral cervical (C3–C7)**: between the carotid sheath laterally and the trachea and oesophagus medially; transoral or lateral approaches for C2.'
      ] },
      { h: 'Veins and cement leakage', items: [
        'The **basivertebral vein** leaves the posterior vertebral body centrally through the basivertebral foramen into the anterior internal (epidural) venous plexus (Batson). Cement entering it can reach the canal.',
        'Segmental (lumbar and intercostal) veins drain the lateral body into the azygos, hemiazygos, ascending lumbar veins and IVC — the route of pulmonary cement embolism.',
        'Cortical defects, endplate fractures and intravertebral clefts direct leaks into the disc, paravertebral tissue or veins.',
        'Leaks are common on CT (often 30–70% after vertebroplasty, fewer with kyphoplasty) but mostly asymptomatic; symptomatic leaks are uncommon (around 1%).',
        'Use cement in a doughy, high-viscosity phase, inject under continuous or frequent lateral fluoroscopy, and stop at the posterior quarter of the body or at any leak.'
      ] },
      { h: 'Fracture features that matter', table: { head: ['Feature', 'Significance'], rows: [
        ['Posterior wall fracture or retropulsion', 'Relative contraindication; cement can push fragments into the canal'],
        ['Intravertebral cleft (vacuum, Kümmell disease)', 'Fill the cleft; good height restoration but cement can be mobile'],
        ['Vertebra plana (<1/3 height)', 'Technically difficult; parapedicular approach may help'],
        ['Bone marrow oedema on STIR / positive bone scan', 'Predicts pain response in osteoporotic fractures'],
        ['Pathological fracture with epidural tumour', 'Consider ablation first; assess stability with SINS']
      ] } },
      { h: 'Nerves and arteries', items: [
        'The **basivertebral nerve** (from the sinuvertebral nerve) enters with the basivertebral vessels and innervates the endplates; it is the target of basivertebral nerve ablation for vertebrogenic (Modic type 1 or 2) low back pain.',
        'Segmental arteries run around the waist of each vertebral body; the artery of Adamkiewicz usually arises on the left at T9–T12 — relevant to parapedicular and posterolateral approaches (see Spinal arterial anatomy).'
      ] }
    ],
    refs: ['Barr JD et al. SIR, ASNR, AANS/CNS, SNIS and ACR multisociety position statement on percutaneous vertebral augmentation. J Vasc Interv Radiol 2014;25:171–81.', 'Fischgrund JS et al. Eur Spine J 2018 (basivertebral nerve ablation RCT).']
  });

})(window.IR);
