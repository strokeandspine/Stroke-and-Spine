/* Vascular anatomy, variants and collateral pathways for interventional planning */
(function (IR) {
  const cow = `<svg viewBox="0 0 720 490" role="img" aria-labelledby="cowt"><title id="cowt">Schematic of the circle of Willis viewed from below, anterior at the top</title>
  <path class="svg-vessel" d="M335 130 L330 30"/><path class="svg-vessel" d="M385 130 L390 30"/>
  <path class="svg-vessel" d="M250 205 L340 130"/><path class="svg-vessel" d="M470 205 L380 130"/>
  <path class="svg-vessel comm" d="M340 130 L380 130"/>
  <path class="svg-vessel" d="M250 205 L95 195 L45 150"/><path class="svg-vessel" d="M470 205 L625 195 L675 150"/>
  <path class="svg-vessel" d="M225 275 L250 205"/><path class="svg-vessel" d="M495 275 L470 205"/>
  <path class="svg-vessel" d="M248 214 L195 232" style="stroke-width:3"/><path class="svg-vessel" d="M472 214 L525 232" style="stroke-width:3"/>
  <path class="svg-vessel comm" d="M250 205 L282 305"/><path class="svg-vessel comm" d="M470 205 L438 305"/>
  <path class="svg-vessel post" d="M360 315 L282 305 L170 350 L120 405"/><path class="svg-vessel post" d="M360 315 L438 305 L550 350 L600 405"/>
  <path class="svg-vessel post" d="M360 338 L255 360"/><path class="svg-vessel post" d="M360 338 L465 360"/>
  <path class="svg-vessel post" d="M360 315 L360 425"/>
  <path class="svg-vessel post" d="M360 392 L268 410" style="stroke-width:4"/><path class="svg-vessel post" d="M360 392 L452 410" style="stroke-width:4"/>
  <path class="svg-vessel post" d="M360 425 L318 455 L300 485"/><path class="svg-vessel post" d="M360 425 L402 455 L420 485"/>
  <path class="svg-vessel post" d="M318 455 L240 470" style="stroke-width:4"/><path class="svg-vessel post" d="M402 455 L480 470" style="stroke-width:4"/>
  <text class="svg-label" x="300" y="24">A2 (ACA)</text>  <text class="svg-label" x="343" y="120">AComm</text>
  <text class="svg-label" x="262" y="160">A1</text><text class="svg-label" x="440" y="160">A1</text>
  <text class="svg-label" x="70" y="220">MCA (M1)</text><text class="svg-label" x="575" y="220">MCA (M1)</text>
  <text class="svg-label" x="160" y="290">ICA</text><text class="svg-label" x="520" y="290">ICA</text>
  <text class="svg-small" x="150" y="245">Ophthalmic</text><text class="svg-small" x="520" y="250">Ophthalmic</text>
  <text class="svg-label" x="285" y="262">PComm</text><text class="svg-label" x="392" y="262">PComm</text>
  <text class="svg-label" x="300" y="300">P1</text><text class="svg-label" x="402" y="300">P1</text>
  <text class="svg-label" x="70" y="335">PCA (P2)</text><text class="svg-label" x="535" y="335">PCA (P2)</text>
  <text class="svg-small" x="232" y="378">SCA</text><text class="svg-small" x="462" y="378">SCA</text>
  <text class="svg-label" x="368" y="372">Basilar</text>
  <text class="svg-small" x="230" y="414">AICA</text><text class="svg-small" x="458" y="414">AICA</text>
  <text class="svg-small" x="190" y="474">PICA</text><text class="svg-small" x="486" y="474">PICA</text>
  <text class="svg-label" x="235" y="490">Vertebral</text><text class="svg-label" x="428" y="490">Vertebral</text>
  </svg>`;

  IR.anat({
    id: 'cow', title: 'Circle of Willis and variants', cat: 'Neuro · Arterial',
    summary: 'The main intracranial collateral ring and the variants that change stroke patterns and procedure planning.',
    figure: { svg: cow, caption: 'Schematic, viewed from below with anterior at the top. Red: anterior (carotid) circulation; cyan: posterior (vertebrobasilar) circulation; amber: communicating arteries. A complete, balanced circle is present in only ~20–50% of people.' },
    sections: [
      { h: 'Collateral role', items: [
        '**Primary collaterals**: AComm (left–right anterior) and PComm (anterior–posterior). They are the first line of support when an ICA or proximal vertebrobasilar segment occludes.',
        'ICA occlusion is tolerated when AComm and/or PComm are adequate; a carotid-T occlusion (ICA terminus with A1 and M1) disables both pathways and has poor collaterals.',
        'Assess before carotid sacrifice or balloon test occlusion: cross-filling via AComm on contralateral injection (with ipsilateral compression), and via PComm on vertebral injection (Allcock test).'
      ] },
      { h: 'Common variants', table: { head: ['Variant', 'Frequency', 'Significance'], rows: [
        ['Fetal (fetal-type) PCA', '~10–30%', 'PCA supplied mainly from the ICA via a large PComm with hypoplastic P1. ICA emboli can cause PCA-territory infarcts; vertebrobasilar injection will not show that PCA.'],
        ['Hypoplastic or absent A1', '~10%', 'Both A2s fed from one side; unilateral ICA occlusion can cause bilateral ACA infarcts.'],
        ['Hypoplastic or absent PComm', '~20–30% (often unilateral)', 'Limits anterior–posterior collateral flow.'],
        ['Azygos ACA', '<1%', 'Single A2 supplies both medial hemispheres; occlusion causes bilateral ACA infarction. Associated aneurysms.'],
        ['Duplicated or fenestrated AComm', '10–20%', 'Can complicate AComm aneurysm treatment.'],
        ['Artery of Percheron', '4–12%', 'Single thalamoperforator from one P1 supplying both paramedian thalami ± rostral midbrain; occlusion → bilateral thalamic infarcts.'],
        ['Accessory MCA / duplicated MCA', '~1–3%', 'Accessory MCA arises from the ACA; duplicated MCA from the ICA. Provides alternate supply in M1 occlusion.'],
        ['Infundibulum', '~7–15%', 'Conical (<3 mm) dilatation at PComm origin, a vessel arises from its apex — not an aneurysm.']
      ] } }
    ],
    refs: ['Osborn AG. Diagnostic Cerebral Angiography, 2nd ed.', 'Krabbe-Hartkamp MJ et al. Radiology 1998;207:103–11.']
  });

  IR.anat({
    id: 'segments', title: 'Intracranial arterial segments', cat: 'Neuro · Arterial',
    summary: 'Standard segment nomenclature for reporting and device planning.',
    sections: [
      { h: 'Internal carotid artery (Bouthillier)', table: { head: ['Segment', 'Course', 'Key branches'], rows: [
        ['C1 Cervical', 'CCA bifurcation to skull base (carotid canal)', 'None (normally)'],
        ['C2 Petrous', 'Carotid canal', 'Vidian artery, caroticotympanic artery'],
        ['C3 Lacerum', 'Over foramen lacerum to petrolingual ligament', 'None'],
        ['C4 Cavernous', 'Within cavernous sinus', 'Meningohypophyseal trunk, inferolateral trunk (ILT), McConnell capsular arteries'],
        ['C5 Clinoid', 'Between proximal and distal dural rings', 'None (occasionally ophthalmic)'],
        ['C6 Ophthalmic', 'Distal dural ring to PComm', 'Ophthalmic, superior hypophyseal arteries'],
        ['C7 Communicating', 'PComm to bifurcation', 'PComm, anterior choroidal']
      ] } },
      { h: 'Anterior, middle and posterior cerebral arteries', table: { head: ['Artery', 'Segments'], rows: [
        ['ACA', 'A1 ICA bifurcation to AComm (medial lenticulostriates; recurrent artery of Heubner from A1/A2 junction) · A2 AComm to genu (orbitofrontal, frontopolar) · A3 around genu (pericallosal/callosomarginal) · A4/A5 above corpus callosum, anterior and posterior to the coronal suture'],
        ['MCA', 'M1 sphenoidal (lateral lenticulostriates; early cortical branches; ends at bifurcation/trifurcation or limen insulae) · M2 insular · M3 opercular · M4 cortical'],
        ['PCA', 'P1 basilar tip to PComm (thalamoperforators) · P2 around midbrain (P2A crural, P2P ambient; medial and lateral posterior choroidal, thalamogeniculate) · P3 quadrigeminal · P4 calcarine and parieto-occipital'],
        ['Vertebral', 'V1 origin to C6 foramen transversarium · V2 C6 to C2 foramina · V3 C2 to dura (over C1 posterior arch) · V4 intradural to basilar (PICA, anterior spinal artery)'],
        ['Basilar', 'AICA (lower third), pontine perforators, SCA (just below the tip), terminating in the PCAs']
      ] } },
      { h: 'Reporting MeVO', items: ['Medium vessel occlusion: M2–M3, A1–A3, P1–P3 (diameter ~0.75–2 mm); distal vessel occlusion: M4, A4–A5, P4.'] }
    ],
    refs: ['Bouthillier A et al. Neurosurgery 1996;38:425–33.', 'Saver JL et al. Stroke 2020;51:2872–84 (MeVO definitions).']
  });

  IR.anat({
    id: 'ecaica', title: 'ECA–ICA and ECA–vertebral anastomoses', cat: 'Neuro · Collaterals',
    summary: 'Collateral routes after ICA or vertebral occlusion, and the dangerous anastomoses to respect during head and neck embolisation.',
    sections: [
      { h: 'ECA branches (proximal to distal)', items: ['Superior thyroid · ascending pharyngeal · lingual · facial · occipital · posterior auricular · maxillary · superficial temporal. (Mnemonic: “Some Anatomists Like Freaking Out Poor Medical Students”.)'] },
      { h: 'ECA → ICA (orbital route)', table: { head: ['ECA source', 'Route', 'Joins'], rows: [
        ['Facial → angular artery', 'Medial canthus', 'Dorsal nasal branch of ophthalmic'],
        ['Superficial temporal (frontal branch)', 'Forehead', 'Supraorbital / supratrochlear (ophthalmic)'],
        ['Maxillary → infraorbital', 'Orbital floor', 'Ophthalmic orbital branches'],
        ['Maxillary → anterior deep temporal', 'Temporal fossa', 'Lacrimal artery'],
        ['Middle meningeal → meningo-lacrimal / recurrent meningeal artery', 'Superior orbital fissure or foramen of Hyrtl', 'Lacrimal (ophthalmic). Ophthalmic artery may arise entirely from the MMA (~1–3%).'],
        ['Maxillary → sphenopalatine (nasal)', 'Nasal cavity', 'Anterior/posterior ethmoidal (ophthalmic)']
      ] } },
      { h: 'ECA → ICA (skull base route to the cavernous ICA)', table: { head: ['ECA source', 'Route', 'Joins'], rows: [
        ['Middle meningeal (cavernous branch)', 'Foramen spinosum', 'Inferolateral trunk (ILT)'],
        ['Accessory meningeal', 'Foramen ovale', 'ILT'],
        ['Artery of the foramen rotundum (maxillary)', 'Foramen rotundum', 'ILT'],
        ['Vidian artery (maxillary)', 'Vidian canal', 'Petrous ICA'],
        ['Ascending pharyngeal (superior pharyngeal/carotid branch)', 'Foramen lacerum', 'Petrous/cavernous ICA (C3–C4)'],
        ['Ascending pharyngeal (clival branches)', 'Clivus', 'Meningohypophyseal trunk'],
        ['Ascending pharyngeal (inferior tympanic)', 'Middle ear', 'Caroticotympanic artery (petrous ICA)']
      ] } },
      { h: 'ECA → vertebral', items: [
        '**Occipital artery** muscular branches ↔ vertebral muscular branches at C1–C2 — the most important ECA–vertebral route.',
        '**Ascending pharyngeal** (musculospinal and hypoglossal/odontoid arcade branches) ↔ vertebral at C1–C3.',
        'Subclavian branches: **ascending cervical** (thyrocervical) and **deep cervical** (costocervical) ↔ vertebral segmental branches — key in vertebral origin occlusion and subclavian steal.'
      ] },
      { h: 'Cranial nerve supply at risk during embolisation', table: { head: ['Nerve', 'Supply'], rows: [
        ['CN III, IV, V1, VI', 'ILT branches (via MMA, accessory meningeal, foramen rotundum artery)'],
        ['CN V2, V3', 'Artery of foramen rotundum; accessory meningeal; MMA'],
        ['CN VII', 'Petrous (petrosal) branch of MMA; stylomastoid artery (posterior auricular or occipital)'],
        ['CN IX, X, XI', 'Jugular branch of the neuromeningeal trunk (ascending pharyngeal)'],
        ['CN XII', 'Hypoglossal branch of the neuromeningeal trunk (ascending pharyngeal)'],
        ['Retina / vision', 'Ophthalmic via MMA (meningo-lacrimal) and other orbital anastomoses']
      ] } },
      { note: '**Safety rules.** Use particles ≥150–250 µm where cranial nerve supply is at stake, inject in flow control, re-run angiography during embolisation to unmask anastomoses that open as pressure changes, and stop before reflux.', tone: 'warn' }
    ],
    refs: ['Geibprasert S et al. AJNR 2009;30:1459–68 (dangerous extracranial–intracranial anastomoses).', 'Lasjaunias P, Berenstein A. Surgical Neuroangiography, vol 1.']
  });

  IR.anat({
    id: 'pial', title: 'Leptomeningeal (pial) collaterals and watersheds', cat: 'Neuro · Collaterals',
    summary: 'Secondary collaterals that sustain the penumbra in large vessel occlusion.',
    related: ['asitn', 'tan', 'mpcta'],
    sections: [
      { h: 'Pathways', items: [
        '**ACA → MCA** over the convexity (frontal and parietal): supports the MCA territory in M1 occlusion.',
        '**PCA → MCA** over the temporo-occipital and parietal region.',
        '**PCA → ACA** via splenial (posterior pericallosal) arteries around the corpus callosum.',
        'Cerebellar: SCA ↔ AICA ↔ PICA hemispheric anastomoses.',
        'Lenticulostriate and anterior choroidal territories have **no** meaningful collaterals — basal ganglia infarct early in M1 occlusion.'
      ] },
      { h: 'Watershed zones', items: [
        'External (cortical) border zones: ACA–MCA (frontal, “man-in-a-barrel” weakness) and MCA–PCA (parieto-occipital).',
        'Internal (deep) border zone: corona radiata/centrum semiovale between lenticulostriate and superficial medullary arteries — hemodynamic infarcts with ICA stenosis.'
      ] },
      { h: 'Determinants', items: ['Collateral status varies widely between individuals; worse with age, metabolic syndrome, hyperglycaemia and chronic hypertension. Poor collaterals predict fast core growth (“fast progressors”).', 'Hypotension during transfer or anaesthesia reduces collateral perfusion.'] }
    ],
    refs: ['Liebeskind DS. Stroke 2003;34:2279–84.']
  });

  IR.anat({
    id: 'embryonic', title: 'Persistent carotid–vertebrobasilar anastomoses', cat: 'Neuro · Collaterals',
    summary: 'Fetal connections that may persist and alter supply or create embolic routes.',
    sections: [
      { h: 'From cranial to caudal', table: { head: ['Anastomosis', 'Frequency', 'Course and relevance'], rows: [
        ['Persistent trigeminal artery', '0.1–0.6% (most common)', 'Cavernous ICA to basilar (between SCA and AICA). Saltzman type I: supplies distal basilar (PComms hypoplastic); type II: supplies SCAs, PCAs from PComms. Associated with aneurysms; risk in transsphenoidal surgery; CCF.'],
        ['Persistent otic artery', 'Very rare', 'Petrous ICA to basilar through the internal auditory canal.'],
        ['Persistent hypoglossal artery', '0.03–0.26%', 'Cervical ICA (C1–C3) through the hypoglossal canal to the basilar/vertebral. Ipsilateral vertebral often hypoplastic — carotid disease can cause posterior strokes.'],
        ['Proatlantal intersegmental artery', 'Rare', 'Type I from ICA, type II from ECA, joining the vertebral between occiput and C1.']
      ] } }
    ],
    refs: ['Luh GY et al. Radiographics 1999 (persistent carotid–basilar anastomoses).']
  });

  IR.anat({
    id: 'venous', title: 'Cerebral venous anatomy', cat: 'Neuro · Venous',
    summary: 'Sinuses, named cortical veins and the deep system relevant to CVT, dAVF and sinus stenting.',
    sections: [
      { h: 'Superficial system', items: [
        'Superior sagittal sinus → torcular → transverse → sigmoid → internal jugular vein. Right transverse sinus is dominant in ~50–60%; hypoplastic or atretic transverse segments are common and mimic thrombosis.',
        '**Vein of Trolard** (superior anastomotic): Sylvian region to SSS. **Vein of Labbé** (inferior anastomotic): Sylvian region to transverse sinus — preserve in transverse–sigmoid dAVF and in surgery; occlusion causes temporal venous infarction.',
        'Superficial middle cerebral (Sylvian) vein drains into the sphenoparietal or cavernous sinus.',
        'Arachnoid granulations: rounded filling defects in transverse sinuses; not to be confused with thrombus.'
      ] },
      { h: 'Deep system', items: [
        'Septal and thalamostriate veins join at the venous angle (foramen of Monro) to form the internal cerebral veins.',
        'Internal cerebral veins + basal veins of Rosenthal → vein of Galen → straight sinus (with the inferior sagittal sinus) → torcular.',
        'Deep venous thrombosis causes bilateral thalamic oedema; vein of Galen malformation in infants (median prosencephalic vein).'
      ] },
      { h: 'Cavernous sinus connections', items: ['Superior and inferior ophthalmic veins (anterior), sphenoparietal sinus, superior and inferior petrosal sinuses (posterior), basilar plexus, pterygoid plexus via emissary veins, intercavernous sinuses. Transvenous access to CCF or cavernous dAVF via the inferior petrosal sinus or superior ophthalmic vein.'] }
    ],
    refs: ['Osborn AG. Diagnostic Cerebral Angiography, 2nd ed.']
  });

  IR.anat({
    id: 'spinal', title: 'Spinal cord vascular supply', cat: 'Spine',
    summary: 'Radiculomedullary feeders, the artery of Adamkiewicz and danger zones for embolisation and aortic repair.',
    sections: [
      { h: 'Arterial supply', items: [
        '**Anterior spinal artery (ASA)**: single midline vessel from the vertebral arteries (V4) supplying the anterior two-thirds of the cord; reinforced by anterior radiculomedullary arteries.',
        '**Posterior spinal arteries**: paired, posterolateral, from vertebral or PICA; supply the posterior third (dorsal columns).',
        'Segmental arteries (intercostal, lumbar) give radicular branches; only some (6–10 total) become radiculomedullary feeders to the cord.',
        'Cervical cord: vertebral, ascending cervical and deep cervical arteries (artery of the cervical enlargement ~C5–C6).',
        'Thoracic cord (T4–T8) is a relative watershed with few feeders.'
      ] },
      { h: 'Artery of Adamkiewicz (arteria radicularis magna)', items: [
        'Dominant anterior radiculomedullary artery to the lumbar enlargement; arises **T9–T12 in ~75%**, left side in ~70–80%; range T5–L3.',
        'Angiographic “hairpin” turn as it joins the ASA.',
        'Relevance: intercostal or lumbar embolisation (hemoptysis, tumour, trauma), TEVAR coverage (consider CSF drainage), spinal dAVF.'
      ] },
      { h: 'Embolisation safeguards', items: [
        'Identify radiculomedullary branches on selective injection before embolising any segmental artery (bronchial/intercostobronchial trunks, lumbar, iliolumbar, lateral sacral).',
        'Use particles ≥300–500 µm; avoid liquid embolics and small particles where a spinal branch shares the pedicle.',
        'Spinal dAVF (type I): commonest spinal vascular malformation, lower thoracic, venous congestion myelopathy (Foix–Alajouanine); check the same and adjacent levels for a shared Adamkiewicz.'
      ] },
      { h: 'Venous drainage', items: ['Coronal venous plexus → radiculomedullary veins → epidural (Batson) venous plexus → azygos, lumbar and pelvic veins; valveless — route for metastasis and for spinal dAVF venous hypertension.'] }
    ],
    refs: ['Santillan A et al. Br J Radiol 2012 (vascular anatomy of the spinal cord).']
  });

  IR.anat({
    id: 'arch', title: 'Aortic arch types and variants', cat: 'Arterial · Thoracic',
    summary: 'Arch configuration determines catheter choice and difficulty of carotid or vertebral access.',
    sections: [
      { h: 'Arch type (by height of the brachiocephalic origin)', table: { head: ['Type', 'Definition', 'Access'], rows: [
        ['I', 'Great vessels arise at or above the outer curvature of the arch', 'Simple curves (Berenstein, vertebral, JB1)'],
        ['II', 'Brachiocephalic origin between the outer and inner curvature lines (within 1–2 CCA diameters)', 'Moderate; Simmons may help'],
        ['III', 'Brachiocephalic origin below the inner curvature (>2 CCA diameters)', 'Difficult; reverse curves (Simmons 2, VTK), consider radial or transcarotid access']
      ] } },
      { h: 'Branching variants', table: { head: ['Variant', 'Frequency', 'Notes'], rows: [
        ['Normal three-vessel arch', '~70–80%', 'Brachiocephalic, left CCA, left subclavian'],
        ['Common origin of brachiocephalic and left CCA (“bovine arch”)', '~13–27%', 'Misnomer; left CCA from the brachiocephalic trunk in ~7–9%. Harder left CCA catheterisation from femoral; easy from right radial.'],
        ['Left vertebral artery from the arch', '~3–6%', 'Between left CCA and left subclavian'],
        ['Aberrant right subclavian artery (arteria lusoria)', '0.5–2%', 'Last arch branch, retro-oesophageal; ± Kommerell diverticulum; right radial access goes behind the oesophagus'],
        ['Right-sided arch', '~0.1%', 'Mirror-image (congenital heart disease) or with aberrant left subclavian (vascular ring)'],
        ['Double aortic arch', 'Rare', 'Vascular ring']
      ] } }
    ],
    refs: ['Layton KF et al. AJNR 2006;27:1541–2.', 'Natsis KI et al. Surg Radiol Anat 2009;31:319–23.']
  });

  IR.anat({
    id: 'hepatic', title: 'Hepatic arterial anatomy (Michels)', cat: 'Hepatic · Arterial',
    summary: 'Variant hepatic arteries, hepatoenteric branches and parasitised supply for TACE and Y-90.',
    related: ['y90', 'bclc'],
    sections: [
      { h: 'Michels classification', table: { head: ['Type', 'Anatomy', 'Approx.'], rows: [
        ['I', 'Standard: CHA from celiac → PHA → RHA, LHA (MHA from either)', '55%'],
        ['II', 'Replaced LHA from left gastric', '10%'],
        ['III', 'Replaced RHA from SMA', '11%'],
        ['IV', 'Replaced RHA and replaced LHA', '1%'],
        ['V', 'Accessory LHA from left gastric', '8%'],
        ['VI', 'Accessory RHA from SMA', '7%'],
        ['VII', 'Accessory RHA and accessory LHA', '1%'],
        ['VIII', 'Replaced RHA + accessory LHA, or replaced LHA + accessory RHA', '2%'],
        ['IX', 'Entire CHA from SMA', '4.5%'],
        ['X', 'Entire CHA from left gastric', '0.5%']
      ] } },
      { h: 'Hepatoenteric arteries (non-target risk in Y-90/TACE)', items: [
        '**Gastroduodenal artery** and its supraduodenal/retroduodenal branches.',
        '**Right gastric artery** — origin variable (PHA, LHA, GDA, CHA); coil or avoid before Y-90.',
        '**Accessory left gastric** from the LHA (stomach).',
        '**Falciform (hepatic falciform) artery** from the MHA or LHA — periumbilical skin rash/pain; apply ice pack or coil.',
        '**Cystic artery** — cholecystitis risk; inject distal to it where possible.',
        'Phrenic and oesophageal branches from the LHA.'
      ] },
      { h: 'Extrahepatic tumour supply (parasitised)', items: [
        '**Right inferior phrenic artery** — most common (bare area, dome tumours). Origin from aorta or celiac.',
        'Omental (from gastroepiploic), internal mammary (anterior subdiaphragmatic tumours), intercostal, right renal capsular and adrenal arteries, cystic and gastric arteries.',
        'Suspect when part of a tumour does not stain or recurs at the periphery; cone-beam CT helps.'
      ] }
    ],
    refs: ['Michels NA. Am J Surg 1966;112:337–47.', 'Liu DM et al. J Vasc Interv Radiol 2005;16:911–35 (Y-90 angiographic considerations).']
  });

  IR.anat({
    id: 'mesenteric', title: 'Mesenteric collaterals', cat: 'GI · Arterial',
    summary: 'Celiac–SMA–IMA–internal iliac connections in occlusive disease and embolisation planning.',
    sections: [
      { h: 'Celiac ↔ SMA', items: [
        '**Pancreaticoduodenal arcades**: superior PDAs (from GDA) ↔ inferior PDAs (from SMA). Enlarged with celiac stenosis (median arcuate ligament); flow-related PDA aneurysms rupture regardless of size — treat.',
        '**Arc of Bühler**: direct embryological celiac–SMA connection (<4%), independent of the GDA.',
        'Dorsal pancreatic artery anastomoses.'
      ] },
      { h: 'SMA ↔ IMA', items: [
        '**Marginal artery of Drummond**: continuous peripheral arcade along the mesenteric colon border.',
        '**Arc of Riolan** (meandering mesenteric artery): central connection between the middle colic (SMA) and left colic (IMA). A large one signals SMA or IMA occlusion — preserve during aortic surgery.',
        'Watershed at the splenic flexure (Griffiths’ point) — vulnerable in low flow.'
      ] },
      { h: 'IMA ↔ internal iliac', items: [
        'Superior rectal (IMA) ↔ middle and inferior rectal (internal iliac/internal pudendal).',
        'Sudeck’s point: rectosigmoid watershed between the last sigmoid branch and the superior rectal artery.',
        'Relevance: EVAR with IMA coverage and bilateral internal iliac occlusion risks colonic ischemia; type II endoleak via IMA–Riolan.'
      ] },
      { h: 'Chronic mesenteric ischemia', items: ['Symptoms usually need ≥2 of 3 mesenteric vessels significantly diseased because of these collaterals. Endovascular SMA stenting is first line for most (ESVS 2017).'] }
    ],
    refs: ['Björck M et al. Eur J Vasc Endovasc Surg 2017;53:460–510 (ESVS mesenteric).', 'Walker TG. Semin Intervent Radiol 2009 (mesenteric vasculature and collateral pathways).']
  });

  IR.anat({
    id: 'renal', title: 'Renal arterial anatomy', cat: 'GU · Renal',
    summary: 'Segmental arteries, accessory renal arteries and safe puncture planes.',
    sections: [
      { h: 'Key points', items: [
        'Renal arteries arise at L1–L2; right passes behind the IVC. **Accessory renal arteries in ~25–30%** (polar or hilar), may arise from the iliac arteries — relevant to EVAR coverage, transplant donors and renal denervation.',
        'Main artery divides into anterior and posterior divisions; anterior gives apical, upper, middle and lower segmental arteries; posterior segmental supplies the posterior segment. Segmental arteries are **end arteries** — occlusion causes segmental infarction.',
        '**Brödel’s line** (relatively avascular plane) lies posterolateral; nephrostomy through a posterior calyx along it at ~30° from the sagittal plane minimises bleeding.',
        'Inferior adrenal and capsular arteries arise from the main renal artery and may supply RCC or perinephric haematomas.',
        'Fibromuscular dysplasia: mid-to-distal main renal artery “string of beads”; atherosclerosis: ostial.'
      ] }
    ],
    refs: ['Graves FT. Br J Surg 1954;42:132–9.', 'Sampaio FJ. Urol Clin North Am 2000;27:585–607.']
  });

  IR.anat({
    id: 'pelvic', title: 'Pelvic arterial anatomy', cat: 'GU · Pelvic',
    summary: 'Internal iliac divisions, prostatic and uterine supply and dangerous variants.',
    related: ['ipss', 'figo'],
    sections: [
      { h: 'Internal iliac artery', items: [
        '**Posterior division**: iliolumbar, lateral sacral, superior gluteal (largest).',
        '**Anterior division**: umbilical (→ superior vesical), obturator, inferior vesical (male) / uterine and vaginal (female), middle rectal, internal pudendal, inferior gluteal.',
        'Embolise the anterior division (not the main trunk proximally) in trauma when feasible to preserve gluteal supply; buttock claudication and ischemia after bilateral proximal occlusion.'
      ] },
      { h: 'Prostatic arteries (de Assis classification)', table: { head: ['Type', 'Origin', 'Approx.'], rows: [
        ['I', 'Common trunk with the superior vesical artery (anterior division)', '~29%'],
        ['II', 'Anterior division, separately below the superior vesical artery', '~19%'],
        ['III', 'Obturator artery', '~19%'],
        ['IV', 'Internal pudendal artery', '~26%'],
        ['V', 'Other: accessory pudendal, inferior gluteal, superior gluteal, duplicated origins', '~6%']
      ] } },
      { h: 'Uterine and ovarian', items: [
        'Uterine artery: first or second branch of the anterior division; horizontal then ascending tortuous course with cervicovaginal branch; crosses over the ureter (“water under the bridge”).',
        '**Utero-ovarian anastomoses** via the tubal and ovarian branches; ovarian arteries arise from the aorta below the renals (~L2) and may supply fibroids, particularly after prior surgery or with large fundal fibroids.',
        'Round ligament artery (from inferior epigastric) can supply fibroids.'
      ] },
      { h: 'Corona mortis', items: ['Anastomosis between obturator and external iliac/inferior epigastric vessels over the superior pubic ramus (arterial ~30%, venous more common). Source of bleeding in pelvic fractures not controlled by internal iliac embolisation — check the external iliac/inferior epigastric injection.'] },
      { h: 'Gluteal and pudendal', items: ['Accessory pudendal arteries (from obturator or vesical) can supply erectile tissue — avoid non-target embolisation in PAE.', 'Persistent sciatic artery (rare): continuation of the inferior gluteal into the thigh; aneurysm-prone.'] }
    ],
    refs: ['de Assis AM et al. J Vasc Interv Radiol 2015;26:87–93.', 'Darmanis S et al. J Anat 2007 (corona mortis prevalence).']
  });

  IR.anat({
    id: 'lowerlimb', title: 'Lower-limb arterial collaterals', cat: 'Arterial · PAD',
    summary: 'Collateral networks in aortoiliac, femoropopliteal and tibial disease.',
    related: ['abi', 'rutherford', 'wifi'],
    sections: [
      { h: 'Aortoiliac occlusion (Leriche)', items: [
        '**Parietal (Winslow) pathway**: subclavian → internal mammary → superior epigastric → inferior epigastric → external iliac.',
        '**Visceral pathway**: SMA/IMA → superior rectal → middle/inferior rectal → internal iliac.',
        'Lumbar and intercostal → deep circumflex iliac and iliolumbar → common femoral via circumflex branches.',
        'Internal iliac (gluteal, obturator) → medial and lateral circumflex femoral → profunda femoris.'
      ] },
      { h: 'Superficial femoral artery occlusion', items: [
        '**Profunda femoris** perforating branches and descending branch of the lateral circumflex femoral → genicular arteries → popliteal. The profunda is the key collateral: protect it during femoral access and endarterectomy.',
        'SFA origin and adductor canal (Hunter’s canal) are common sites of disease.'
      ] },
      { h: 'Popliteal and tibial', items: [
        'Genicular network (superior/inferior medial and lateral, middle) around the knee.',
        'Popliteal trifurcation: anterior tibial, then tibioperoneal trunk → posterior tibial and peroneal. Variants: high origin of the anterior tibial (~3–5%), trifurcation.',
        '**Peroneal artery** is often the last vessel patent in diabetic disease; it reconstitutes the dorsalis pedis (anterior perforating branch) and posterior tibial (communicating branch) above the ankle.',
        '**Pedal arch** (plantar arch from lateral plantar + deep plantar branch of dorsalis pedis) allows pedal-plantar loop techniques.'
      ] },
      { h: 'Angiosomes', items: ['Six foot angiosomes: anterior tibial (dorsum), posterior tibial (medial calcaneal, medial plantar, lateral plantar) and peroneal (lateral calcaneal, anterior perforating). Direct revascularisation of the wound angiosome may improve healing when feasible.'] }
    ],
    refs: ['Attinger CE et al. Plast Reconstr Surg 2006;117:261S–293S (angiosomes).', 'Kim D, Orron DE. Peripheral Vascular Imaging and Intervention.']
  });

  IR.anat({
    id: 'upperlimb', title: 'Upper-limb arteries and radial access', cat: 'Arterial · Access',
    summary: 'Subclavian steal pathways, palmar arches and radial access safety.',
    sections: [
      { h: 'Subclavian and steal', items: [
        'Proximal subclavian stenosis or occlusion → retrograde ipsilateral vertebral flow (subclavian steal), also via thyrocervical/costocervical collaterals and the scapular anastomosis (suprascapular, dorsal scapular, circumflex scapular).',
        'Coronary–subclavian steal after LIMA graft — treat symptomatic proximal subclavian stenosis.'
      ] },
      { h: 'Arm and hand', items: [
        'Brachial bifurcation into radial and ulnar at the elbow; **high radial origin** (from brachial or axillary) in ~10–15% — can cause loop or spasm.',
        'Radial recurrent, ulnar recurrent and interosseous arteries form the elbow collateral network.',
        'Superficial palmar arch (mainly ulnar) and deep palmar arch (mainly radial); complete arches in most, but variants are common.'
      ] },
      { h: 'Radial and distal radial access', items: [
        'Barbeau test (oximetry with radial and ulnar compression): types A–C allow access; type D (no recovery of ulnar flow within 2 min) suggests avoiding radial access.',
        'Radial artery diameter ≥2.0–2.5 mm for 5–6 Fr; sheathless or thin-wall sheaths reduce occlusion.',
        'Spasmolytic cocktail (verapamil 2.5–5 mg ± nitroglycerin 100–200 µg) and heparin 50 U/kg (max 5000 U) reduce spasm and occlusion.',
        'Distal radial (snuffbox) access preserves the forearm radial artery; patent hemostasis prevents radial artery occlusion.'
      ] }
    ],
    refs: ['Barbeau GR et al. Am Heart J 2004;147:489–93.', 'Rao SV et al. JACC Cardiovasc Interv 2014 (best practices for transradial angiography).']
  });

  IR.anat({
    id: 'bronchial', title: 'Bronchial and nonbronchial systemic arteries', cat: 'Thoracic',
    summary: 'Variant bronchial origins and collateral sources for hemoptysis embolisation.',
    sections: [
      { h: 'Bronchial artery origin', items: [
        'Usually from the descending thoracic aorta at **T5–T6** (within ±1 vertebral body of the left main bronchus on fluoroscopy).',
        'Ectopic origins (~20–30%): aortic arch, subclavian, internal mammary, thyrocervical, inferior phrenic, brachiocephalic.',
        'Right **intercostobronchial trunk** (ICBT) is the most constant vessel — can give the anterior spinal artery.'
      ] },
      { h: 'Cauldwell branching patterns', table: { head: ['Type', 'Pattern', 'Approx.'], rows: [
        ['I', 'Two left, one right (ICBT)', '~40%'],
        ['II', 'One left, one right (ICBT)', '~21%'],
        ['III', 'Two left, two right (one ICBT, one bronchial)', '~21%'],
        ['IV', 'One left, two right (one ICBT, one bronchial)', '~10%']
      ] } },
      { h: 'Nonbronchial systemic collaterals', items: ['Intercostal, internal mammary, inferior phrenic, thyrocervical and costocervical trunks, lateral thoracic, axillary, left gastric — enlarged with pleural thickening; must be embolised for durable control.'] }
    ],
    refs: ['Cauldwell EW et al. Surg Gynecol Obstet 1948;86:395–412.', 'Yoon W et al. Radiographics 2002;22:1395–409.']
  });

  IR.anat({
    id: 'portosystemic', title: 'Portosystemic collaterals', cat: 'Hepatic · Portal',
    summary: 'Varix pathways in portal hypertension and their endovascular targets.',
    related: ['meld', 'childpugh'],
    sections: [
      { h: 'Pathways', table: { head: ['Collateral', 'Portal side', 'Systemic side', 'Relevance'], rows: [
        ['Gastro-oesophageal varices', 'Left gastric (coronary) vein, short gastric veins', 'Oesophageal → azygos/hemiazygos', 'Variceal bleeding; coil left gastric vein during TIPS if varices persist'],
        ['Gastrorenal shunt', 'Posterior/short gastric veins, gastric fundal varices', 'Left inferior phrenic → left renal vein', 'Present in ~80–85% of fundal varices; BRTO/PARTO/CARTO route'],
        ['Splenorenal shunt', 'Splenic vein', 'Left renal vein', 'Spontaneous shunt; hepatic encephalopathy; may steal portal flow'],
        ['Paraumbilical vein (recanalised)', 'Left portal vein', 'Epigastric veins (caput medusae)', 'Seen on Doppler with hepatofugal flow; transjugular TIPS ignores it'],
        ['Rectal varices', 'Superior rectal (IMV)', 'Middle and inferior rectal (internal iliac)', 'Distinct from haemorrhoids'],
        ['Retroperitoneal (veins of Retzius)', 'Mesenteric veins', 'Lumbar, renal, gonadal veins', 'Surgical bleeding risk'],
        ['Gastrocaval / pericholecystic / ectopic stomal', 'Various', 'IVC / abdominal wall', 'Ectopic bleeding sites']
      ] } },
      { h: 'Portal vein anatomy', items: [
        'Main portal vein forms behind the pancreatic neck from SMV and splenic vein; IMV usually drains into the splenic vein (or SMV/confluence).',
        'Variants: trifurcation (~10%), right posterior branch from the main portal vein (~5–15%) — important for TIPS planning and portal vein embolisation.',
        'TIPS target: usually right hepatic vein to right portal vein, 1–2 cm from the bifurcation (intrahepatic portion).'
      ] }
    ],
    refs: ['Kiyosue H et al. Radiographics 2003 (gastric varices drainage anatomy).', 'Saad WE. Tech Vasc Interv Radiol 2013 (BRTO and portosystemic shunt anatomy).']
  });

  IR.anat({
    id: 'caval', title: 'Caval obstruction collaterals and compression syndromes', cat: 'Venous',
    summary: 'Venous collateral routes in SVC and IVC obstruction, May–Thurner and nutcracker.',
    related: ['villalta', 'ceap'],
    sections: [
      { h: 'SVC obstruction', items: [
        '**Azygos–hemiazygos** system (most important; flow reversal into azygos if obstruction is above its entry).',
        '**Internal mammary** → superior/inferior epigastric → external iliac → IVC.',
        '**Lateral thoracic / thoracoepigastric** → superficial epigastric → femoral vein.',
        '**Vertebral venous plexus** and small mediastinal veins. Hot spot in segment IVb of the liver (CT) from internal mammary–paraumbilical flow.',
        'Malignant SVC syndrome: stenting gives rapid relief and is first line for severe symptoms.'
      ] },
      { h: 'IVC obstruction', items: ['Ascending lumbar → azygos/hemiazygos; gonadal veins; vertebral venous plexus; superficial epigastric and abdominal wall veins; left renal vein → hemiazygos via retroaortic connections.'] },
      { h: 'Compression syndromes', items: [
        '**May–Thurner (iliac vein compression)**: right common iliac artery compresses the left common iliac vein against L5; left-sided DVT; IVUS ≥50% area reduction supports stenting.',
        '**Nutcracker**: left renal vein compressed between the SMA and aorta (anterior) or behind the aorta (posterior, retroaortic LRV); hematuria, flank pain, left gonadal/pelvic varices. Diameter ratio >5 (hilar vs aortomesenteric) and pressure gradient ≥3 mmHg are supportive.',
        'Venous thoracic outlet (Paget–Schroetter): subclavian vein compression at the costoclavicular space; thrombolysis then first-rib resection.'
      ] },
      { h: 'IVC variants', items: ['Left-sided IVC (0.2–0.5%), duplicated IVC (0.2–3%), azygos continuation (0.6%), circumaortic (~8%) or retroaortic (~2%) left renal vein. Check before filter placement.'] }
    ],
    refs: ['Kandpal H et al. AJR 2008 (imaging of SVC obstruction collaterals).', 'Bass JE et al. Radiographics 2000;20:639–52 (IVC variants).']
  });

  IR.anat({
    id: 'couinaud', title: 'Liver segments (Couinaud)', cat: 'Hepatic · Arterial',
    summary: 'Segment boundaries for targeted therapy, resection planning and portal vein embolisation.',
    sections: [
      { h: 'Segments', table: { head: ['Segment', 'Location', 'Notes'], rows: [
        ['I', 'Caudate lobe', 'Independent supply from both portal and arterial branches; drains directly into the IVC (spared in Budd–Chiari)'],
        ['II', 'Left lateral superior', 'Left of the falciform ligament / umbilical fissure'],
        ['III', 'Left lateral inferior', ''],
        ['IVa / IVb', 'Left medial superior / inferior', 'Between the falciform and the middle hepatic vein (Cantlie line)'],
        ['V', 'Right anterior inferior', 'Below portal plane, anterior to the right hepatic vein'],
        ['VI', 'Right posterior inferior', ''],
        ['VII', 'Right posterior superior', ''],
        ['VIII', 'Right anterior superior', '']
      ] } },
      { h: 'Landmarks', items: [
        'Hepatic veins divide the liver vertically: right HV (between right anterior and posterior sectors), middle HV (right vs left lobe — Cantlie line, GB fossa to IVC), left HV (left medial vs lateral).',
        'Portal bifurcation plane divides superior from inferior segments.',
        'Portal vein embolisation (right ± segment IV) for future liver remnant <20–30% (normal liver) or <40% (cirrhosis/chemotherapy-injured liver); hypertrophy is assessed at 3–6 weeks.'
      ] }
    ],
    refs: ['Couinaud C. Le foie: études anatomiques et chirurgicales. 1957.']
  });

  IR.anat({
    id: 'access', title: 'Common femoral access anatomy', cat: 'Arterial · Access',
    summary: 'Landmarks that keep femoral punctures out of trouble.',
    sections: [
      { h: 'Safe puncture', items: [
        'Target the **common femoral artery over the medial third of the femoral head**, below the inferior epigastric artery (which marks the inguinal ligament) and above the CFA bifurcation.',
        'High puncture (above the inferior epigastric) → retroperitoneal haematoma; low puncture (SFA/profunda) → pseudoaneurysm, AV fistula, closure device failure.',
        'Use ultrasound guidance plus fluoroscopic femoral head landmark; perform a femoral angiogram before closure devices.',
        'CFA bifurcation lies above the inferior femoral head border in ~25%.',
        'Femoral vein lies medial to the artery (NAVEL: nerve, artery, vein, empty space, lymphatics from lateral to medial).'
      ] },
      { h: 'Sizing quick reference', table: { head: ['French', 'Outer diameter'], rows: [['4 Fr', '1.33 mm'], ['5 Fr', '1.67 mm'], ['6 Fr', '2.00 mm'], ['7 Fr', '2.33 mm'], ['8 Fr', '2.67 mm'], ['10 Fr', '3.33 mm'], ['14 Fr', '4.67 mm'], ['24 Fr', '8.00 mm']] } }
    ],
    related: ['french'],
    refs: ['Seto AH et al. JACC Cardiovasc Interv 2010;3:751–8 (FAUST).']
  });
  IR.anat({
    id: 'genicular', title: 'Genicular arteries', cat: 'MSK · Knee',
    summary: 'The peri-articular arterial network of the knee, targeted in genicular artery embolisation.',
    related: ['gae', 'kl', 'lowerlimb'],
    sections: [
      { h: 'Branches', table: { head: ['Artery', 'Origin and course', 'GAE notes'], rows: [
        ['Descending genicular', 'Distal SFA in the adductor canal, about 10 cm above the joint; saphenous, articular and musculoarticular branches', 'Supplies superomedial synovium. The saphenous branch runs to the skin with the saphenous nerve — avoid it'],
        ['Superior medial genicular', 'Popliteal artery, curving around the medial femur above the condyle', 'Common target for medial compartment pain'],
        ['Superior lateral genicular', 'Popliteal artery, curving laterally above the lateral condyle under the biceps femoris', 'Suprapatellar and superolateral pain'],
        ['Middle genicular', 'Popliteal artery posteriorly, pierces the posterior capsule', 'Supplies cruciates and posterior synovium; rarely embolised'],
        ['Inferior medial genicular', 'Popliteal artery below the joint line, deep to the medial collateral ligament', 'Inferomedial pain, pes anserinus region'],
        ['Inferior lateral genicular', 'Popliteal artery along the lateral joint line, above the fibular head', 'Inferolateral and infrapatellar fat pad pain'],
        ['Anterior tibial recurrent', 'Anterior tibial artery just after it pierces the interosseous membrane', 'Inferolateral and infrapatellar supply'],
        ['Descending branch of the lateral circumflex femoral', 'Profunda femoris, along the vastus lateralis', 'Can contribute to superolateral and suprapatellar synovium'],
        ['Posterior tibial recurrent / circumflex fibular', 'Proximal tibial vessels', 'Minor contributors']
      ] } },
      { h: 'The patellar network', items: [
        'The genicular arteries form a rich anastomotic ring around the patella (superficial and deep) — embolised territory is backfilled, which is why proximal occlusion does not cause knee ischaemia.',
        'In osteoarthritis, the synovium and Hoffa fat pad develop hyperaemic neovessels with early venous drainage; these match the painful areas.',
        'The same network collateralises around a popliteal or distal SFA occlusion.'
      ] },
      { h: 'Angiographic tips', items: [
        'Antegrade CFA access gives the best catheter control. Run the distal SFA and popliteal artery in AP and lateral views; the descending genicular is best seen in a slight ipsilateral oblique.',
        'Cone-beam CT localises the blush to medial, lateral, suprapatellar or infrapatellar synovium and identifies skin branches.',
        'Expect variant origins: genicular arteries may share trunks (e.g. superior lateral and middle) or arise from the sural arteries.'
      ] }
    ],
    refs: ['Taslakian B et al. Cardiovasc Intervent Radiol 2024 (CIRSE GAE standards).']
  });
})(window.IR);
