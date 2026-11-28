/* Neurointerventional calculators and grading systems */
(function (IR) {
  const o = IR.o;
  const yes = (id, label, pts, d) => ({ id, type: 'bool', label, pts, d });

  /* ---------------- Stroke ---------------- */
  const motor = [o(0, 'No drift'), o(1, 'Drift, does not hit bed'), o(2, 'Some effort against gravity'), o(3, 'No effort against gravity, falls'), o(4, 'No movement'), o(0, 'UN — amputation or joint fusion', 'Not scored; explain in the record')];
  IR.calc({
    id: 'nihss', title: 'NIHSS', subtitle: 'NIH Stroke Scale', cat: 'Neuro · Stroke', tags: ['stroke', 'evt', 'thrombectomy', 'deficit'],
    about: 'Standardised neurological examination of stroke severity (0–42). Score what the patient does on the first attempt; do not coach.',
    fields: [
      { id: 'q1a', type: 'choice', label: '1a. Level of consciousness', options: [o(0, 'Alert'), o(1, 'Not alert, arousable by minor stimulation'), o(2, 'Not alert, needs repeated or painful stimulation'), o(3, 'Reflex responses only or unresponsive')] },
      { id: 'q1b', type: 'choice', label: '1b. LOC questions (month, age)', options: [o(0, 'Both correct'), o(1, 'One correct', 'Also intubated, severe dysarthria or language barrier'), o(2, 'Neither correct')] },
      { id: 'q1c', type: 'choice', label: '1c. LOC commands (open/close eyes, grip)', options: [o(0, 'Both correct'), o(1, 'One correct'), o(2, 'Neither correct')] },
      { id: 'q2', type: 'choice', label: '2. Best gaze', options: [o(0, 'Normal'), o(1, 'Partial gaze palsy'), o(2, 'Forced deviation or total gaze paresis')] },
      { id: 'q3', type: 'choice', label: '3. Visual fields', options: [o(0, 'No visual loss'), o(1, 'Partial hemianopia'), o(2, 'Complete hemianopia'), o(3, 'Bilateral hemianopia or cortical blindness')] },
      { id: 'q4', type: 'choice', label: '4. Facial palsy', options: [o(0, 'Normal'), o(1, 'Minor (flattened nasolabial fold)'), o(2, 'Partial (lower face)'), o(3, 'Complete (upper and lower face)')] },
      { id: 'q5a', type: 'choice', label: '5a. Motor — left arm (10 s)', options: motor },
      { id: 'q5b', type: 'choice', label: '5b. Motor — right arm (10 s)', options: motor },
      { id: 'q6a', type: 'choice', label: '6a. Motor — left leg (5 s)', options: motor },
      { id: 'q6b', type: 'choice', label: '6b. Motor — right leg (5 s)', options: motor },
      { id: 'q7', type: 'choice', label: '7. Limb ataxia', options: [o(0, 'Absent', 'Also if paralysed or cannot understand'), o(1, 'Present in one limb'), o(2, 'Present in two limbs')] },
      { id: 'q8', type: 'choice', label: '8. Sensory', options: [o(0, 'Normal'), o(1, 'Mild to moderate loss'), o(2, 'Severe or total loss')] },
      { id: 'q9', type: 'choice', label: '9. Best language', options: [o(0, 'No aphasia'), o(1, 'Mild to moderate aphasia'), o(2, 'Severe aphasia'), o(3, 'Mute or global aphasia')] },
      { id: 'q10', type: 'choice', label: '10. Dysarthria', options: [o(0, 'Normal'), o(1, 'Mild to moderate'), o(2, 'Severe, unintelligible or mute'), o(0, 'UN — intubated or physical barrier')] },
      { id: 'q11', type: 'choice', label: '11. Extinction and inattention', options: [o(0, 'No abnormality'), o(1, 'Inattention in one modality'), o(2, 'Profound hemi-inattention or in more than one modality')] }
    ],
    compute(v, t) {
      const b = IR.band(t, [[0, 'No stroke symptoms', 'low'], [4, 'Minor stroke', 'low'], [15, 'Moderate stroke', 'mid'], [20, 'Moderate to severe stroke', 'high'], [42, 'Severe stroke', 'high']]);
      const lines = [];
      if (t >= 6) lines.push('NIHSS ≥6 meets the severity criterion used in the anterior-circulation EVT trials.');
      else lines.push('NIHSS <6: EVT for LVO is individualised; disabling deficits matter more than the number.');
      if (t >= 10) lines.push('NIHSS ≥10 meets ATTENTION/BAOCHE entry for basilar occlusion EVT.');
      return { score: t, unit: 'of 42', label: b.label, level: b.level, lines };
    },
    refs: ['Brott T et al. Stroke 1989;20:864–70.', 'Lyden P. Stroke 2017;48:513–9 (NIHSS training and use).']
  });

  IR.calc({
    id: 'aspects', title: 'ASPECTS', subtitle: 'Alberta Stroke Program Early CT Score', cat: 'Neuro · Stroke', tags: ['ct', 'core', 'mca', 'large core', 'evt'],
    about: 'Start at 10 and subtract 1 for each MCA region with early ischemic change (focal swelling or hypoattenuation) on non-contrast CT. Assess at the ganglionic level (C, L, IC, I, M1–M3) and the supraganglionic level (M4–M6).',
    fields: [
      { type: 'heading', label: 'Ganglionic level — tick regions with early ischemic change' },
      yes('c', 'C — Caudate', 1), yes('l', 'L — Lentiform nucleus', 1), yes('ic', 'IC — Internal capsule', 1), yes('i', 'I — Insular ribbon', 1),
      yes('m1', 'M1 — Anterior MCA cortex', 1), yes('m2', 'M2 — MCA cortex lateral to insular ribbon', 1), yes('m3', 'M3 — Posterior MCA cortex', 1),
      { type: 'heading', label: 'Supraganglionic level' },
      yes('m4', 'M4 — Anterior MCA territory above M1', 1), yes('m5', 'M5 — Lateral MCA territory above M2', 1), yes('m6', 'M6 — Posterior MCA territory above M3', 1)
    ],
    compute(v, t) {
      const s = 10 - t;
      let label, level, lines;
      if (s >= 6) { label = 'Small core (ASPECTS 6–10)'; level = 'low'; lines = ['Standard EVT window criterion (0–6 h, and 6–24 h with clinical-imaging mismatch selection).']; }
      else if (s >= 3) { label = 'Large core (ASPECTS 3–5)'; level = 'mid'; lines = ['EVT benefit shown within 24 h in SELECT2, ANGEL-ASPECT, RESCUE-Japan LIMIT, TENSION and TESLA, with higher symptomatic ICH rates. Most enrolled age <80 and NIHSS ≥6.']; }
      else { label = 'Very large core (ASPECTS 0–2)'; level = 'high'; lines = ['LASTE (2024) suggested functional benefit in selected patients; evidence is more limited — individualise.']; }
      return { score: s, unit: 'of 10', label, level, lines };
    },
    refs: ['Barber PA et al. Lancet 2000;355:1670–4.', 'Sarraj A et al. SELECT2. NEJM 2023;388:1259–71.', 'Huo X et al. ANGEL-ASPECT. NEJM 2023;388:1272–83.', 'Costalat V et al. LASTE. NEJM 2024.']
  });

  IR.calc({
    id: 'pcaspects', title: 'pc-ASPECTS', subtitle: 'Posterior circulation ASPECTS', cat: 'Neuro · Stroke', tags: ['basilar', 'vertebrobasilar', 'cta', 'evt'],
    about: 'Start at 10. Subtract 1 for each thalamus, cerebellar hemisphere and PCA territory, and 2 for any midbrain or pons involvement, on CTA source images, DWI or CT.',
    fields: [
      yes('lt', 'Left thalamus', 1), yes('rt', 'Right thalamus', 1), yes('lc', 'Left cerebellar hemisphere', 1), yes('rc', 'Right cerebellar hemisphere', 1),
      yes('lp', 'Left PCA territory (occipital)', 1), yes('rp', 'Right PCA territory (occipital)', 1), yes('mb', 'Any part of the midbrain', 2), yes('po', 'Any part of the pons', 2)
    ],
    compute(v, t) {
      const s = 10 - t;
      const lines = [s >= 6 ? 'Meets pc-ASPECTS ≥6 used for basilar EVT in ATTENTION and BAOCHE (ATTENTION required ≥8 if age ≥80).' : 'Below the pc-ASPECTS ≥6 threshold used in basilar EVT trials.'];
      return { score: s, unit: 'of 10', label: s >= 8 ? 'Favourable' : s >= 6 ? 'Intermediate' : 'Extensive posterior ischemia', level: s >= 8 ? 'low' : s >= 6 ? 'mid' : 'high', lines };
    },
    refs: ['Puetz V et al. Stroke 2008;39:2485–90.', 'Tao C et al. ATTENTION. NEJM 2022;387:1361–72.', 'Jovin TG et al. BAOCHE. NEJM 2022;387:1373–84.']
  });

  IR.grading({
    id: 'mtici', title: 'mTICI', subtitle: 'Modified Thrombolysis in Cerebral Infarction', cat: 'Neuro · Stroke', tags: ['reperfusion', 'thrombectomy', 'tici', 'angiography'], short: 'mTICI ',
    about: 'Angiographic reperfusion grade of the target downstream territory after thrombectomy. Successful reperfusion = 2b or better; excellent = 2c/3.',
    grades: [
      ['0', 'No perfusion', 'No antegrade flow beyond the occlusion.', 'high'],
      ['1', 'Minimal', 'Antegrade reperfusion past the occlusion with limited distal branch filling and little or slow distal reperfusion.', 'high'],
      ['2a', 'Partial, <50%', 'Antegrade reperfusion of less than half of the occluded target territory.', 'high'],
      ['2b', 'Partial, ≥50%', 'Antegrade reperfusion of half or more of the target territory. Successful reperfusion.', 'mid'],
      ['2c', 'Near-complete', 'Near-complete perfusion except slow flow or a few distal cortical emboli.', 'low'],
      ['3', 'Complete', 'Complete antegrade reperfusion of the territory with absence of visualised occlusion in all distal branches.', 'low']
    ],
    refs: ['Zaidat OO et al. Stroke 2013;44:2650–63.', 'Goyal M et al. Radiology 2014;273:358–63 (TICI 2c).']
  });

  IR.grading({
    id: 'etici', title: 'eTICI', subtitle: 'Expanded TICI', cat: 'Neuro · Stroke', tags: ['reperfusion', 'thrombectomy', 'tici'], short: 'eTICI ',
    about: 'Seven-step expansion of TICI used in core-lab adjudication (e.g. MR CLEAN Registry). Percentages refer to the reperfused share of the ischemic territory.',
    grades: [
      ['0', 'No reperfusion', '0% reperfusion.', 'high'],
      ['1', 'Thinning of the thrombus', 'Thrombus thinned without any reperfusion.', 'high'],
      ['2a', '1–49%', 'Reperfusion of 1–49% of the territory.', 'high'],
      ['2b50', '50–66%', 'Reperfusion of 50–66% of the territory.', 'mid'],
      ['2b67', '67–89%', 'Reperfusion of 67–89% of the territory.', 'mid'],
      ['2c', '90–99%', 'Near-complete reperfusion.', 'low'],
      ['3', '100%', 'Complete reperfusion.', 'low']
    ],
    refs: ['Liebeskind DS et al. J Neurointerv Surg 2019;11:433–8.']
  });

  IR.grading({
    id: 'asitn', title: 'ASITN/SIR collateral grade', subtitle: 'Angiographic collateral flow', cat: 'Neuro · Stroke', tags: ['collaterals', 'angiography', 'pial'], short: 'Grade ',
    about: 'Grades retrograde collateral filling of the ischemic territory on DSA, assessed through the late venous phase.',
    grades: [
      ['0', 'No collaterals', 'No collaterals visible to the ischemic site.', 'high'],
      ['1', 'Slow, to periphery', 'Slow collaterals to the periphery of the ischemic site with persistence of some of the defect.', 'high'],
      ['2', 'Rapid, partial', 'Rapid collaterals to the periphery with persistence of some of the defect and to only a portion of the ischemic territory.', 'mid'],
      ['3', 'Slow, complete', 'Collaterals with slow but complete angiographic filling of the ischemic bed by the late venous phase.', 'low'],
      ['4', 'Rapid, complete', 'Complete and rapid collateral filling of the entire ischemic territory by retrograde perfusion.', 'low']
    ],
    refs: ['Higashida RT et al. Stroke 2003;34:e109–37.']
  });

  IR.grading({
    id: 'tan', title: 'Tan collateral score', subtitle: 'Single-phase CTA collaterals', cat: 'Neuro · Stroke', tags: ['collaterals', 'cta'], short: 'Tan ',
    about: 'Compares collateral filling of the occluded MCA territory with the contralateral side on single-phase CTA. Good collaterals = 2–3.',
    grades: [
      ['0', 'Absent', 'No collateral filling of the occluded MCA territory.', 'high'],
      ['1', '≤50%', 'Collateral supply filling >0% and ≤50% of the occluded territory.', 'high'],
      ['2', '>50% to <100%', 'Collateral supply filling >50% but <100%.', 'mid'],
      ['3', '100%', 'Collateral supply filling 100% of the occluded territory.', 'low']
    ],
    refs: ['Tan IY et al. AJNR 2009;30:525–31.']
  });

  IR.grading({
    id: 'mpcta', title: 'Multiphase CTA collateral score', subtitle: 'Menon 0–5 scale', cat: 'Neuro · Stroke', tags: ['collaterals', 'cta', 'escape'], short: '',
    about: 'Pial collateral grade on 3-phase CTA, used in ESCAPE. Good 4–5, intermediate 2–3, poor 0–1. Poor collaterals predict rapid core growth.',
    grades: [
      ['5', 'No delay, normal or increased', 'No delay and normal or increased prominence and extent of pial vessels in the ischemic territory.', 'low'],
      ['4', 'One-phase delay', 'Delay of one phase in filling peripheral vessels, prominence and extent the same.', 'low'],
      ['3', 'Two-phase delay or reduced', 'Delay of two phases, or one-phase delay with a significantly reduced number of vessels.', 'mid'],
      ['2', 'Delay and reduced extent', 'Delay of two phases with decreased prominence and extent, or one-phase delay with some regions having no vessels.', 'mid'],
      ['1', 'Just a few vessels', 'Just a few vessels visible in any phase within the occluded territory.', 'high'],
      ['0', 'None', 'No vessels visible within the occluded territory in any phase.', 'high']
    ],
    refs: ['Menon BK et al. Radiology 2015;275:510–20.']
  });

  IR.grading({
    id: 'heidelberg', title: 'Heidelberg bleeding classification', subtitle: 'Hemorrhagic transformation after reperfusion', cat: 'Neuro · Stroke', tags: ['ich', 'hemorrhage', 'ecass', 'hi', 'ph', 'sich'], short: '',
    about: 'Radiological classification of intracranial hemorrhage after ischemic stroke treatment (extends ECASS HI/PH). Symptomatic ICH additionally needs clinical worsening (e.g. NIHSS ≥4 increase).',
    grades: [
      ['1a', 'HI1 — scattered petechiae', 'Scattered small petechiae, no mass effect.', 'low'],
      ['1b', 'HI2 — confluent petechiae', 'Confluent petechiae, no mass effect.', 'low'],
      ['1c', 'PH1', 'Hematoma within infarcted tissue occupying <30%, no substantive mass effect.', 'mid'],
      ['2', 'PH2', 'Hematoma occupying ≥30% of the infarcted tissue, with obvious mass effect.', 'high'],
      ['3a', 'Parenchymal hematoma remote from infarct', 'Hemorrhage outside the infarcted brain.', 'high'],
      ['3b', 'Intraventricular hemorrhage', '', 'high'],
      ['3c', 'Subarachnoid hemorrhage', '', 'mid'],
      ['3d', 'Subdural hemorrhage', '', 'mid']
    ],
    refs: ['von Kummer R et al. Stroke 2015;46:2981–6.']
  });

  IR.calc({
    id: 'mrs', title: 'mRS', subtitle: 'Modified Rankin Scale', cat: 'Neuro · Stroke', tags: ['outcome', 'disability', 'pre-stroke'], kind: 'grade',
    about: 'Global disability scale. Pre-stroke mRS 0–1 was required in most EVT trials; 90-day mRS 0–2 = functional independence.',
    fields: [{ id: 'g', type: 'choice', label: 'Select grade', nodefault: true, options: [
      o(0, '0 — No symptoms'), o(1, '1 — No significant disability', 'Able to carry out all usual activities despite some symptoms'),
      o(2, '2 — Slight disability', 'Able to look after own affairs without assistance, but unable to carry out all previous activities'),
      o(3, '3 — Moderate disability', 'Requires some help, but able to walk unassisted'),
      o(4, '4 — Moderately severe disability', 'Unable to attend to own bodily needs without assistance; unable to walk unassisted'),
      o(5, '5 — Severe disability', 'Bedridden, incontinent, requires constant nursing care'), o(6, '6 — Dead')] }],
    compute(v) { const g = v.g; return { score: g, unit: 'mRS', label: ['No symptoms', 'No significant disability', 'Slight disability', 'Moderate disability', 'Moderately severe disability', 'Severe disability', 'Dead'][g], level: g <= 2 ? 'low' : g <= 3 ? 'mid' : 'high', lines: [g <= 2 ? 'Functionally independent (mRS 0–2).' : 'Dependent (mRS 3–6).'] }; },
    refs: ['van Swieten JC et al. Stroke 1988;19:604–7.']
  });

  /* ---------------- Hemorrhage / SAH ---------------- */
  IR.calc({
    id: 'gcs', title: 'Glasgow Coma Scale', subtitle: 'GCS', cat: 'Neuro · Hemorrhage', tags: ['consciousness', 'trauma', 'coma'],
    about: 'Record the best response in each component.',
    fields: [
      { id: 'e', type: 'choice', label: 'Eye opening', options: [o(4, 'Spontaneous'), o(3, 'To sound'), o(2, 'To pressure'), o(1, 'None')] },
      { id: 'vb', type: 'choice', label: 'Verbal response', options: [o(5, 'Oriented'), o(4, 'Confused'), o(3, 'Words'), o(2, 'Sounds'), o(1, 'None'), o(1, 'T — intubated', 'Scored as 1 for the total; report as e.g. 8T')] },
      { id: 'm', type: 'choice', label: 'Motor response', options: [o(6, 'Obeys commands'), o(5, 'Localising'), o(4, 'Normal flexion (withdrawal)'), o(3, 'Abnormal flexion'), o(2, 'Extension'), o(1, 'None')] }
    ],
    compute(v, t) { const b = IR.band(t, [[8, 'Severe (≤8)', 'high'], [12, 'Moderate (9–12)', 'mid'], [15, 'Mild (13–15)', 'low']]); return { score: t, unit: 'of 15', label: b.label, level: b.level, lines: [`E${v.e} V${v.vb} M${v.m}`, t <= 8 ? 'GCS ≤8: consider airway protection.' : ''].filter(Boolean) }; },
    refs: ['Teasdale G, Jennett B. Lancet 1974;2:81–4.']
  });

  IR.calc({
    id: 'ichscore', title: 'ICH Score', subtitle: 'Spontaneous intracerebral hemorrhage', cat: 'Neuro · Hemorrhage', tags: ['ich', 'hemorrhage', 'mortality'],
    about: 'Estimates 30-day mortality after spontaneous ICH. Hematoma volume by ABC/2.',
    fields: [
      { id: 'gcs', type: 'choice', label: 'GCS', options: [o(0, '13–15'), o(1, '5–12'), o(2, '3–4')] },
      yes('vol', 'ICH volume ≥30 mL', 1), yes('ivh', 'Intraventricular extension', 1), yes('inf', 'Infratentorial origin', 1), yes('age', 'Age ≥80 years', 1)
    ],
    compute(v, t) { const m = [0, 13, 26, 72, 97, 100, 100][t]; return { score: t, unit: 'of 6', label: `${m}% 30-day mortality`, level: t <= 1 ? 'low' : t <= 2 ? 'mid' : 'high', lines: ['Original cohort mortality; do not use alone to limit care (self-fulfilling prophecy).'] }; },
    refs: ['Hemphill JC et al. Stroke 2001;32:891–7.']
  });

  IR.calc({
    id: 'abc2', title: 'ABC/2 hematoma volume', subtitle: 'Ellipsoid estimate', cat: 'Neuro · Hemorrhage', tags: ['ich', 'volume', 'hematoma'],
    about: 'A = largest diameter on the axial slice with the largest hematoma; B = largest diameter perpendicular to A on that slice; C = number of slices with hematoma × slice thickness (count slices with 25–75% of the largest area as half).',
    fields: [
      { id: 'a', type: 'number', label: 'A', unit: 'cm', step: 0.1 },
      { id: 'b', type: 'number', label: 'B', unit: 'cm', step: 0.1 },
      { id: 'c', type: 'number', label: 'C', unit: 'cm', step: 0.1 }
    ],
    compute(v) { const vol = v.a * v.b * v.c / 2; return { score: IR.round(vol, 1), unit: 'mL', label: vol >= 30 ? 'Volume ≥30 mL (ICH score +1)' : 'Volume <30 mL', level: vol >= 60 ? 'high' : vol >= 30 ? 'mid' : 'low', lines: [] }; },
    refs: ['Kothari RU et al. Stroke 1996;27:1304–5.']
  });

  IR.calc({
    id: 'hunthess', title: 'Hunt and Hess', subtitle: 'Aneurysmal SAH clinical grade', cat: 'Neuro · Hemorrhage', tags: ['sah', 'aneurysm', 'subarachnoid'], kind: 'grade',
    fields: [{ id: 'g', type: 'choice', label: 'Select grade', nodefault: true, options: [
      o(1, 'I — Asymptomatic or mild headache, slight nuchal rigidity'), o(2, 'II — Moderate to severe headache, nuchal rigidity, no deficit other than cranial nerve palsy'),
      o(3, 'III — Drowsy, confused or mild focal deficit'), o(4, 'IV — Stupor, moderate to severe hemiparesis, early decerebrate rigidity'), o(5, 'V — Deep coma, decerebrate rigidity, moribund')] }],
    compute(v) { return { score: ['', 'I', 'II', 'III', 'IV', 'V'][v.g], unit: 'H&H', label: v.g <= 3 ? 'Good grade' : 'Poor grade', level: v.g <= 2 ? 'low' : v.g === 3 ? 'mid' : 'high', lines: ['Add one grade for serious systemic disease or severe vasospasm on angiography (original description).'] }; },
    refs: ['Hunt WE, Hess RM. J Neurosurg 1968;28:14–20.']
  });

  IR.calc({
    id: 'wfns', title: 'WFNS grade', subtitle: 'World Federation of Neurosurgical Societies', cat: 'Neuro · Hemorrhage', tags: ['sah', 'aneurysm'],
    about: 'SAH grade from GCS and the presence of a major focal motor deficit.',
    fields: [
      { id: 'gcs', type: 'number', label: 'GCS', unit: '3–15', min: 3, max: 15, step: 1 },
      yes('def', 'Major focal deficit (aphasia, hemiparesis or hemiplegia)', 0)
    ],
    compute(v) {
      const g = v.gcs; if (g < 3 || g > 15) return { missing: ['GCS 3–15'] };
      const grade = g === 15 ? 1 : g >= 13 ? (v.def ? 3 : 2) : g >= 7 ? 4 : 5;
      return { score: ['', 'I', 'II', 'III', 'IV', 'V'][grade], unit: 'WFNS', label: grade <= 3 ? 'Good grade (I–III)' : 'Poor grade (IV–V)', level: grade <= 2 ? 'low' : grade === 3 ? 'mid' : 'high', lines: [grade === 1 && v.def ? 'Grade I by definition has no motor deficit; GCS 15 with deficit is not classified in the original scale.' : ''].filter(Boolean) };
    },
    refs: ['Teasdale GM et al. J Neurol Neurosurg Psychiatry 1988;51:1457.']
  });

  IR.grading({
    id: 'mfisher', title: 'Modified Fisher scale', subtitle: 'SAH blood burden and vasospasm risk', cat: 'Neuro · Hemorrhage', tags: ['sah', 'vasospasm', 'dci', 'ct'], short: 'mFS ',
    about: 'CT grade predicting symptomatic vasospasm. Thick = clot filling at least one cistern or fissure.',
    grades: [
      ['0', 'No SAH or IVH', '', 'low'],
      ['1', 'Thin SAH, no IVH', 'Focal or diffuse thin SAH. Symptomatic vasospasm ~24%.', 'low'],
      ['2', 'Thin SAH with IVH', 'Symptomatic vasospasm ~33%.', 'mid'],
      ['3', 'Thick SAH, no IVH', 'Symptomatic vasospasm ~33%.', 'mid'],
      ['4', 'Thick SAH with IVH', 'Symptomatic vasospasm ~40%.', 'high']
    ],
    refs: ['Frontera JA et al. Neurosurgery 2006;59:21–7.']
  });

  IR.calc({
    id: 'lindegaard', title: 'Lindegaard ratio', subtitle: 'TCD vasospasm vs hyperemia', cat: 'Neuro · Hemorrhage', tags: ['vasospasm', 'tcd', 'sah', 'doppler'],
    about: 'Mean MCA flow velocity divided by mean extracranial ICA velocity distinguishes vasospasm from hyperemia.',
    fields: [
      { id: 'mca', type: 'number', label: 'MCA mean velocity', unit: 'cm/s' },
      { id: 'ica', type: 'number', label: 'Extracranial ICA mean velocity', unit: 'cm/s' }
    ],
    compute(v) {
      const r = v.mca / v.ica; const lines = [];
      if (v.mca > 200) lines.push('MCA >200 cm/s: severe vasospasm range.'); else if (v.mca > 120) lines.push('MCA 120–200 cm/s: mild–moderate range.'); else lines.push('MCA ≤120 cm/s: normal range.');
      const lab = r > 6 ? 'Severe vasospasm' : r >= 3 ? 'Vasospasm (mild–moderate)' : 'Hyperemia or normal';
      return { score: IR.round(r, 1), unit: 'ratio', label: lab, level: r > 6 ? 'high' : r >= 3 ? 'mid' : 'low', lines };
    },
    refs: ['Lindegaard KF et al. Acta Neurochir 1989;100:12–24.']
  });

  /* ---------------- Aneurysm ---------------- */
  IR.calc({
    id: 'phases', title: 'PHASES', subtitle: '5-year rupture risk of unruptured aneurysm', cat: 'Neuro · Aneurysm', tags: ['aneurysm', 'unruptured', 'rupture risk'],
    about: 'Pooled cohort of 8382 patients. Applies to unruptured saccular aneurysms; not validated for treatment decisions on its own (see UIATS).',
    fields: [
      { id: 'pop', type: 'choice', label: 'Population', options: [o(0, 'North American, European (not Finnish)'), o(3, 'Japanese'), o(5, 'Finnish')] },
      yes('htn', 'Hypertension', 1), yes('age', 'Age ≥70 years', 1),
      { id: 'size', type: 'choice', label: 'Size (max diameter)', options: [o(0, '<7.0 mm'), o(3, '7.0–9.9 mm'), o(6, '10.0–19.9 mm'), o(10, '≥20 mm')] },
      yes('sah', 'Earlier SAH from another aneurysm', 1),
      { id: 'site', type: 'choice', label: 'Site', options: [o(0, 'ICA'), o(2, 'MCA'), o(4, 'ACA, Pcom or posterior circulation', 'ACA includes ACom')] }
    ],
    compute(v, t) {
      const risk = { 0: 0.4, 1: 0.4, 2: 0.4, 3: 0.7, 4: 0.9, 5: 1.3, 6: 1.7, 7: 2.4, 8: 3.2, 9: 4.3, 10: 5.3, 11: 7.2 };
      const r = t >= 12 ? 17.8 : risk[t];
      return { score: t, unit: 'points', label: `${r}% 5-year rupture risk`, level: r < 1.5 ? 'low' : r < 5 ? 'mid' : 'high', lines: ['95% CIs widen at higher scores. Also weigh growth, morphology (daughter sac, irregularity), symptoms and life expectancy.'] };
    },
    refs: ['Greving JP et al. Lancet Neurol 2014;13:59–66.']
  });

  IR.grading({
    id: 'raymond', title: 'Raymond–Roy occlusion', subtitle: 'Coiled aneurysm occlusion (modified)', cat: 'Neuro · Aneurysm', tags: ['coil', 'aneurysm', 'occlusion', 'mrrc'], short: 'RR ',
    about: 'Modified Raymond–Roy classification of aneurysm occlusion after coiling.',
    grades: [
      ['I', 'Complete obliteration', 'No contrast in the aneurysm or neck.', 'low'],
      ['II', 'Residual neck', 'Contrast in the neck only.', 'mid'],
      ['IIIa', 'Residual aneurysm — within coil interstices', 'Contrast within the coil mass; favours further thrombosis.', 'mid'],
      ['IIIb', 'Residual aneurysm — along the wall', 'Contrast outside the coil mass along the aneurysm wall; higher recurrence risk.', 'high']
    ],
    refs: ['Roy D et al. Stroke 2001;32:1998–2004.', 'Mascitelli JR et al. J Neurointerv Surg 2015;7:496–502.']
  });

  IR.calc({
    id: 'okm', title: 'O’Kelly–Marotta (OKM)', subtitle: 'Flow-diverter aneurysm filling', cat: 'Neuro · Aneurysm', tags: ['flow diverter', 'aneurysm', 'pipeline'],
    about: 'Two-part grade: degree of aneurysm filling (A–D) and contrast stasis (1–3).',
    fields: [
      { id: 'f', type: 'choice', label: 'Filling', options: [o('A', 'A — Total filling (>95%)'), o('B', 'B — Subtotal filling (5–95%)'), o('C', 'C — Entry remnant (<5%)'), o('D', 'D — No filling')] },
      { id: 's', type: 'choice', label: 'Stasis', options: [o('1', '1 — None: clears before capillary phase'), o('2', '2 — Moderate: clears before venous phase'), o('3', '3 — Significant: persists into venous phase and beyond')], showIf: v => v.f !== 'D' }
    ],
    compute(v) {
      const code = v.f === 'D' ? 'D' : v.f + v.s;
      return { score: code, unit: 'OKM', label: v.f === 'D' ? 'Complete occlusion' : v.f === 'C' ? 'Near-complete' : 'Residual filling', level: v.f === 'D' ? 'low' : v.f === 'C' ? 'mid' : 'info', lines: [] };
    },
    refs: ['O’Kelly CJ et al. Interv Neuroradiol 2010;16:133–7.']
  });

  /* ---------------- Vascular malformations ---------------- */
  IR.calc({
    id: 'spetzler', title: 'Spetzler–Martin + Lawton–Young', subtitle: 'Brain AVM surgical risk', cat: 'Neuro · Malformations', tags: ['avm', 'arteriovenous malformation', 'surgery', 'ponce'],
    about: 'Spetzler–Martin grade (I–V) plus the Lawton–Young supplementary grade. Supplemented score ≤6 predicts acceptable surgical risk.',
    fields: [
      { type: 'heading', label: 'Spetzler–Martin' },
      { id: 'size', type: 'choice', label: 'Nidus size', options: [o(1, 'Small (<3 cm)'), o(2, 'Medium (3–6 cm)'), o(3, 'Large (>6 cm)')] },
      yes('elo', 'Eloquent location (sensorimotor, language, visual cortex, hypothalamus, thalamus, internal capsule, brainstem, cerebellar peduncles, deep cerebellar nuclei)', 1),
      yes('deep', 'Deep venous drainage (any)', 1),
      { type: 'heading', label: 'Lawton–Young supplement' },
      { id: 'age', type: 'choice', label: 'Age', options: [o(1, '<20 years'), o(2, '20–40 years'), o(3, '>40 years')], nosum: true },
      { id: 'rupt', type: 'choice', label: 'Presentation', options: [o(1, 'Unruptured'), o(0, 'Ruptured')], nosum: true },
      { id: 'diff', type: 'choice', label: 'Nidus', options: [o(0, 'Compact'), o(1, 'Diffuse')], nosum: true }
    ],
    compute(v) {
      const sm = v.size + (v.elo ? 1 : 0) + (v.deep ? 1 : 0);
      const ly = v.age + v.rupt + v.diff;
      const supp = sm + ly; const ponce = sm <= 2 ? 'A' : sm === 3 ? 'B' : 'C';
      return { score: ['', 'I', 'II', 'III', 'IV', 'V'][sm], unit: 'SM grade', label: `Supplemented SM ${supp} (LY ${ly}) · Spetzler–Ponce ${ponce}`, level: supp <= 4 ? 'low' : supp <= 6 ? 'mid' : 'high',
        lines: [supp <= 6 ? 'Supplemented ≤6: surgical risk generally acceptable.' : 'Supplemented >6: high surgical risk; consider observation or other modalities.', ponce === 'A' ? 'Class A: microsurgery usually favoured.' : ponce === 'B' ? 'Class B: multimodal treatment.' : 'Class C: usually observation, except progressive deficits, aneurysms or repeated hemorrhage.'] };
    },
    refs: ['Spetzler RF, Martin NA. J Neurosurg 1986;65:476–83.', 'Lawton MT et al. Neurosurgery 2010;66:702–13.', 'Spetzler RF, Ponce FA. J Neurosurg 2011;114:842–9.']
  });

  IR.grading({
    id: 'cognard', title: 'Cognard classification', subtitle: 'Dural arteriovenous fistula', cat: 'Neuro · Malformations', tags: ['davf', 'fistula', 'cortical venous reflux', 'borden'], short: 'Type ',
    about: 'Classifies dAVF by drainage pattern. Cortical venous reflux (IIb and above) carries aggressive behaviour.',
    grades: [
      ['I', 'Antegrade sinus drainage', 'Drains into a sinus with normal antegrade flow. Benign.', 'low'],
      ['IIa', 'Retrograde sinus flow', 'Drains into a sinus with retrograde flow, no cortical venous reflux.', 'mid'],
      ['IIb', 'Antegrade sinus + CVR', 'Sinus drainage with antegrade flow plus reflux into cortical veins.', 'high'],
      ['IIa+b', 'Retrograde sinus + CVR', 'Retrograde sinus flow and cortical venous reflux.', 'high'],
      ['III', 'Direct cortical venous drainage', 'Drains directly into cortical veins without ectasia. ~40% hemorrhage.', 'high'],
      ['IV', 'Cortical drainage with venous ectasia', 'Venous ectasia >5 mm and 3× the draining vein diameter. ~65% hemorrhage.', 'high'],
      ['V', 'Perimedullary spinal drainage', 'Drainage into spinal perimedullary veins; progressive myelopathy.', 'high']
    ],
    refs: ['Cognard C et al. Radiology 1995;194:671–80.']
  });

  IR.grading({
    id: 'borden', title: 'Borden classification', subtitle: 'Dural arteriovenous fistula', cat: 'Neuro · Malformations', tags: ['davf', 'fistula', 'cognard'], short: 'Type ',
    grades: [
      ['I', 'Sinus or meningeal vein drainage only', 'Antegrade drainage into a dural sinus or meningeal vein. Usually benign.', 'low'],
      ['II', 'Sinus drainage with CVR', 'Drainage into a sinus with retrograde cortical venous reflux.', 'high'],
      ['III', 'Cortical venous drainage only', 'Direct drainage into subarachnoid veins. High hemorrhage risk.', 'high']
    ],
    refs: ['Borden JA et al. J Neurosurg 1995;82:166–79.']
  });

  IR.grading({
    id: 'barrow', title: 'Barrow classification', subtitle: 'Carotid-cavernous fistula', cat: 'Neuro · Malformations', tags: ['ccf', 'fistula', 'cavernous sinus'], short: 'Type ',
    grades: [
      ['A', 'Direct ICA–cavernous sinus', 'High-flow direct fistula, usually traumatic or ruptured cavernous aneurysm.', 'high'],
      ['B', 'Indirect, ICA dural branches', 'Dural branches of the ICA only.', 'mid'],
      ['C', 'Indirect, ECA dural branches', 'Dural branches of the ECA only.', 'mid'],
      ['D', 'Indirect, ICA and ECA dural branches', 'Most common indirect type.', 'mid']
    ],
    refs: ['Barrow DL et al. J Neurosurg 1985;62:248–56.']
  });

  /* ---------------- Carotid ---------------- */
  IR.calc({
    id: 'nascet', title: 'NASCET stenosis', subtitle: 'Carotid stenosis by angiography or CTA', cat: 'Neuro · Carotid', tags: ['carotid', 'stenosis', 'ecst', 'cea', 'cas'],
    about: 'NASCET % = (1 − narrowest residual lumen ÷ normal distal ICA diameter) × 100. Measure the distal ICA where the walls become parallel. Near-occlusion (distal collapse) is reported separately.',
    fields: [
      { id: 'n', type: 'number', label: 'Narrowest residual lumen', unit: 'mm', step: 0.1 },
      { id: 'd', type: 'number', label: 'Normal distal ICA diameter', unit: 'mm', step: 0.1 },
      { id: 'b', type: 'number', label: 'Estimated original lumen at stenosis (ECST, optional)', unit: 'mm', step: 0.1, optional: true }
    ],
    compute(v) {
      const p = (1 - v.n / v.d) * 100; const lines = [];
      if (v.b) lines.push(`ECST: ${IR.round((1 - v.n / v.b) * 100)}%`);
      lines.push(p >= 70 ? 'Severe (70–99%).' : p >= 50 ? 'Moderate (50–69%).' : 'Mild (<50%).');
      return { score: IR.round(Math.max(0, p)), unit: '% NASCET', label: p >= 70 ? 'Severe stenosis' : p >= 50 ? 'Moderate stenosis' : 'Mild stenosis', level: p >= 70 ? 'high' : p >= 50 ? 'mid' : 'low', lines };
    },
    refs: ['NASCET Collaborators. NEJM 1991;325:445–53.']
  });

  IR.calc({
    id: 'carotidus', title: 'Carotid duplex criteria', subtitle: 'SRU consensus 2003', cat: 'Neuro · Carotid', tags: ['carotid', 'ultrasound', 'doppler', 'psv'],
    about: 'Grades ICA stenosis from Doppler velocities. PSV and plaque estimate are primary; ICA/CCA ratio and EDV are supportive.',
    fields: [
      { id: 'psv', type: 'number', label: 'ICA peak systolic velocity', unit: 'cm/s' },
      { id: 'edv', type: 'number', label: 'ICA end-diastolic velocity', unit: 'cm/s', optional: true },
      { id: 'ratio', type: 'number', label: 'ICA/CCA PSV ratio', unit: 'ratio', step: 0.1, optional: true }
    ],
    compute(v) {
      let cat, level;
      if (v.psv < 125) { cat = '<50% stenosis'; level = 'low'; } else if (v.psv <= 230) { cat = '50–69% stenosis'; level = 'mid'; } else { cat = '≥70% stenosis (not near-occlusion)'; level = 'high'; }
      const lines = ['Near-occlusion: velocities may be high, low or undetectable with a markedly narrowed lumen on colour Doppler.'];
      if (v.ratio) lines.unshift(`Ratio ${v.ratio}: ${v.ratio < 2 ? 'supports <50%' : v.ratio <= 4 ? 'supports 50–69%' : 'supports ≥70%'}.`);
      if (v.edv) lines.unshift(`EDV ${v.edv}: ${v.edv < 40 ? 'supports <50%' : v.edv <= 100 ? 'supports 50–69%' : 'supports ≥70%'}.`);
      return { score: v.psv, unit: 'cm/s PSV', label: cat, level, lines };
    },
    refs: ['Grant EG et al. Radiology 2003;229:340–6.']
  });

  /* ---------------- Spine ---------------- */
  IR.calc({
    id: 'sins', title: 'SINS', subtitle: 'Spinal Instability Neoplastic Score', cat: 'Spine', tags: ['spine', 'metastasis', 'instability', 'vertebroplasty', 'kyphoplasty'],
    about: 'Assesses neoplastic spinal instability (0–18). Scores ≥7 warrant surgical consultation.',
    fields: [
      { id: 'loc', type: 'choice', label: 'Location', options: [o(3, 'Junctional (occiput–C2, C7–T2, T11–L1, L5–S1)'), o(2, 'Mobile spine (C3–C6, L2–L4)'), o(1, 'Semi-rigid (T3–T10)'), o(0, 'Rigid (S2–S5)')] },
      { id: 'pain', type: 'choice', label: 'Pain', options: [o(3, 'Mechanical pain', 'Worse with movement or loading, relieved by recumbency'), o(1, 'Occasional non-mechanical pain'), o(0, 'Pain-free')] },
      { id: 'bone', type: 'choice', label: 'Bone lesion', options: [o(2, 'Lytic'), o(1, 'Mixed lytic/blastic'), o(0, 'Blastic')] },
      { id: 'align', type: 'choice', label: 'Radiographic alignment', options: [o(4, 'Subluxation or translation'), o(2, 'De novo deformity (kyphosis or scoliosis)'), o(0, 'Normal')] },
      { id: 'col', type: 'choice', label: 'Vertebral body collapse', options: [o(3, '>50% collapse'), o(2, '<50% collapse'), o(1, 'No collapse with >50% of body involved'), o(0, 'None of the above')] },
      { id: 'post', type: 'choice', label: 'Posterolateral involvement (facet, pedicle or costovertebral joint)', options: [o(3, 'Bilateral'), o(1, 'Unilateral'), o(0, 'None')] }
    ],
    compute(v, t) { const b = IR.band(t, [[6, 'Stable', 'low'], [12, 'Potentially unstable (indeterminate)', 'mid'], [18, 'Unstable', 'high']]); return { score: t, unit: 'of 18', label: b.label, level: b.level, lines: [t >= 7 ? 'Surgical consultation recommended.' : 'Stable: consider augmentation/radiotherapy per symptoms.'] }; },
    refs: ['Fisher CG et al. Spine 2010;35:E1221–9.']
  });

  IR.grading({
    id: 'genant', title: 'Genant semiquantitative grade', subtitle: 'Vertebral compression fracture', cat: 'Spine', tags: ['osteoporosis', 'vcf', 'fracture', 'vertebroplasty'], short: 'Grade ',
    about: 'Visual grade of vertebral height loss (anterior, middle or posterior).',
    grades: [
      ['0', 'Normal', 'No height loss.', 'low'],
      ['0.5', 'Borderline', 'Deformity <20%.', 'low'],
      ['1', 'Mild', '20–25% height loss.', 'mid'],
      ['2', 'Moderate', '25–40% height loss.', 'mid'],
      ['3', 'Severe', '>40% height loss.', 'high']
    ],
    refs: ['Genant HK et al. J Bone Miner Res 1993;8:1137–48.']
  });

  IR.grading({
    id: 'asia', title: 'ASIA Impairment Scale', subtitle: 'Spinal cord injury (AIS)', cat: 'Spine', tags: ['spinal cord', 'injury', 'frankel'], short: 'AIS ',
    grades: [
      ['A', 'Complete', 'No sensory or motor function preserved in sacral segments S4–S5.', 'high'],
      ['B', 'Sensory incomplete', 'Sensory but not motor function preserved below the neurological level, including S4–S5; no motor function more than three levels below the motor level on either side.', 'high'],
      ['C', 'Motor incomplete', 'Motor function preserved below the level; more than half of key muscles below the level have grade <3.', 'mid'],
      ['D', 'Motor incomplete', 'Motor function preserved below the level; at least half of key muscles below the level have grade ≥3.', 'mid'],
      ['E', 'Normal', 'Sensory and motor function normal in a patient with prior deficits.', 'low']
    ],
    refs: ['ISNCSCI, American Spinal Injury Association, revised 2019.']
  });
})(window.IR);
