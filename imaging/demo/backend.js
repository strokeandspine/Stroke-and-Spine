// In-browser stand-in for server/app.js, used only by the standalone demo build.
// It reuses the same business rules (server/domain.js) and seed data, keeps state
// in memory, and saves it to this browser's localStorage so a refresh keeps it.
// It is a demo: no real security boundary exists when the "server" runs in the page.
/* global window */
(function () {
  'use strict';

  function createDemoBackend(D, SEED, opts) {
    const STORAGE_KEY = 'imaging-demo-v1';
    const MAX_AGE_MS = 12 * 3600 * 1000; // re-seed so open times stay in the future
    const now = () => new Date();
    const nowIso = () => now().toISOString();

    class HttpError extends Error { constructor(status, message, details) { super(message); this.status = status; this.details = details; } }
    const bad = (m, d) => new HttpError(400, m, d);
    const str = (v, max = 200) => (v === undefined || v === null ? '' : String(v).trim().slice(0, max));
    const bool = (v) => v === true || v === 'true' || v === 1;
    const clone = (o) => JSON.parse(JSON.stringify(o));

    async function sha(s) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('imaging-demo:' + s));
      return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
    }

    // ---------- state ----------
    let S = null;
    function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch { /* storage unavailable: keep in memory */ } }
    function load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (!s || !s.seededAt || Date.now() - Date.parse(s.seededAt) > MAX_AGE_MS) return null;
        return s;
      } catch { return null; }
    }

    function localDateString(d, tz) {
      return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    }
    function seedSlots(st, practice, days, rand) {
      const t = now();
      for (let day = 0; day < days; day++) {
        const date = localDateString(new Date(t.getTime() + day * 86400000), practice.tz);
        const weekday = new Date(date + 'T12:00:00Z').getUTCDay();
        if (weekday === 0) continue;
        const endHour = weekday === 6 ? 13 : 18;
        for (const m of practice.modalities) {
          const step = D.MODALITIES[m].slotMinutes;
          const equip = m === 'MRI' ? practice.equipment.find((e) => /MRI/i.test(e)) || null : m === 'CT' ? practice.equipment.find((e) => /CT/i.test(e)) || null : null;
          for (let mins = 7 * 60; mins + step <= endHour * 60; mins += step) {
            if (rand() > 0.3) continue;
            const hh = String(Math.floor(mins / 60)).padStart(2, '0'), mm = String(mins % 60).padStart(2, '0');
            const start = D.zonedToUtc(date, `${hh}:${mm}`, practice.tz);
            if (start <= t) continue;
            const duration = m === 'MRI' && rand() < 0.35 ? 60 : step;
            st.slots.push({ id: ++st.seq.slot, practice_id: practice.id, modality: m, equipment: equip, starts_at: start.toISOString(), duration_min: duration, status: 'open', created_at: t.toISOString() });
          }
        }
      }
    }
    async function seed() {
      let s = 42; const rand = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
      const st = { seededAt: nowIso(), me: null, seq: { practice: 0, slot: 0, user: 0, referral: 0, event: 0 },
        zips: {}, practices: [], prices: {}, slots: [], users: [], referrals: [], events: [], uploads: [] };
      for (const [zip, lat, lon, city, state] of SEED.zips) st.zips[zip] = { lat, lon, city, state };
      for (const p of SEED.practices) {
        const id = ++st.seq.practice;
        const { priceFactor, ...rest } = p;
        const practice = { ...rest, id, state: 'TX', tz: 'America/Chicago', accepts_insurance: !!p.accepts_insurance, accepts_self_pay: !!p.accepts_self_pay,
          accepts_medical_legal: !!p.accepts_medical_legal, offers_order_review: !!p.offers_order_review };
        st.practices.push(practice);
        st.prices[id] = {};
        for (const e of D.EXAMS) if (p.modalities.includes(e.modality)) st.prices[id][e.code] = Math.round((e.price * priceFactor) / 500) * 500;
        seedSlots(st, practice, 14, rand);
      }
      const hash = await sha(SEED.demoPassword);
      for (const u of SEED.users) {
        st.users.push({ id: ++st.seq.user, email: u.email, password_hash: hash, role: u.role, name: u.name, phone: u.phone || null, npi: u.npi || null,
          organization: u.organization || null, practice_id: u.practiceIndex !== undefined ? st.practices[u.practiceIndex].id : null, created_at: nowIso() });
      }
      return st;
    }

    const getPractice = (id) => S.practices.find((p) => p.id === Number(id)) || null;
    const getPrice = (pid, code) => (S.prices[pid] && S.prices[pid][code]) || null;
    const getSlot = (id) => S.slots.find((s) => s.id === Number(id)) || null;
    const publicUser = (u) => u && { id: u.id, email: u.email, role: u.role, name: u.name, phone: u.phone, npi: u.npi, organization: u.organization, practice_id: u.practice_id };
    const currentUser = () => S.users.find((u) => u.id === S.me) || null;

    function requireUser(ctx, ...roles) {
      if (!ctx.user) throw new HttpError(401, 'Please sign in.');
      if (roles.length && !roles.includes(ctx.user.role)) throw new HttpError(403, 'Your account type cannot do that.');
      return ctx.user;
    }
    function actorFor(user, ref) {
      if (!user) return null;
      if (user.role === 'practice' && user.practice_id === ref.practice_id) return 'practice';
      if (ref.created_by === user.id) return 'submitter';
      return null;
    }
    function loadReferral(id, user) {
      const ref = S.referrals.find((r) => r.id === Number(id));
      const actor = ref && actorFor(user, ref);
      if (!actor) throw new HttpError(404, 'Referral not found.');
      return { ref, actor };
    }
    function summary(r) {
      const exam = D.EXAM_BY_CODE[r.exam_code] || {};
      const p = getPractice(r.practice_id);
      const slot = r.slot_id ? getSlot(r.slot_id) : null;
      return {
        id: r.id, refCode: r.ref_code, status: r.status, statusLabel: D.STATUS_LABELS[r.status], pathway: r.pathway, pathwayLabel: D.PATHWAYS[r.pathway].label,
        payment: r.payment, paymentLabel: D.PAYMENTS[r.payment], priority: r.priority, examCode: r.exam_code, examName: exam.name, modality: r.modality,
        patientName: `${r.patient.firstName || ''} ${r.patient.lastName || ''}`.trim(), practiceId: r.practice_id, practiceName: p.name, practiceTz: p.tz,
        startsAt: slot ? slot.starts_at : null, flags: r.flags, createdAt: r.created_at, updatedAt: r.updated_at,
      };
    }
    function addEvent(referralId, userId, kind, status, text) {
      S.events.push({ id: ++S.seq.event, referral_id: referralId, user_id: userId, kind, status: status || null, text: text || null, created_at: nowIso() });
    }
    function refCode() {
      const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const b = crypto.getRandomValues(new Uint8Array(6));
      return 'IMG-' + Array.from(b, (x) => a[x % a.length]).join('');
    }

    // Same field cleaning as the server.
    const cleanPatient = (p = {}) => ({ firstName: str(p.firstName, 80), lastName: str(p.lastName, 80), dob: str(p.dob, 10), sex: str(p.sex, 20), phone: str(p.phone, 30),
      email: str(p.email, 120), address: str(p.address, 200), weightLb: str(p.weightLb, 5), language: str(p.language, 40), notes: str(p.notes, 1000) });
    const cleanOrder = (o = {}) => ({ physicianName: str(o.physicianName, 120), npi: str(o.npi, 10), practiceName: str(o.practiceName, 160), phone: str(o.phone, 30),
      fax: str(o.fax, 30), indication: str(o.indication, 2000), reason: str(o.reason, 2000),
      icd10: (Array.isArray(o.icd10) ? o.icd10 : String(o.icd10 || '').split(/[,\s]+/)).map((c) => str(c, 10).toUpperCase()).filter(Boolean).slice(0, 8),
      priorImaging: str(o.priorImaging, 500), sendReportTo: str(o.sendReportTo, 200) });
    const cleanInsurance = (i = {}) => ({ carrier: str(i.carrier, 120), memberId: str(i.memberId, 60), groupNumber: str(i.groupNumber, 60), subscriber: str(i.subscriber, 120), authNumber: str(i.authNumber, 60) });
    const cleanLegal = (l = {}) => ({ caseType: str(l.caseType, 30), injuryDate: str(l.injuryDate, 10), attorneyName: str(l.attorneyName, 120), firm: str(l.firm, 160),
      attorneyPhone: str(l.attorneyPhone, 30), attorneyEmail: str(l.attorneyEmail, 120), caseNumber: str(l.caseNumber, 60), claimNumber: str(l.claimNumber, 60),
      carrier: str(l.carrier, 120), adjuster: str(l.adjuster, 160), services: (Array.isArray(l.services) ? l.services : []).filter((s) => D.LEGAL_SERVICES[s]), notes: str(l.notes, 1000) });

    // ---------- routes ----------
    const routes = [];
    const route = (method, pattern, handler) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler });

    route('GET', '/api/meta', () => ({
      modalities: D.MODALITIES,
      exams: D.EXAMS.map((e) => ({ ...e, prep: D.prepFor(e.code), screening: D.screeningQuestions(e.modality, e.contrast).map(({ id, q }) => ({ id, q })) })),
      pathways: D.PATHWAYS, payments: D.PAYMENTS, caseTypes: D.CASE_TYPES, legalServices: D.LEGAL_SERVICES, statusLabels: D.STATUS_LABELS,
    }));

    route('GET', '/api/slots/search', (ctx) => {
      const q = ctx.query;
      const modality = str(q.get('modality'), 10).toUpperCase();
      if (!D.MODALITIES[modality]) throw bad('Choose a scan type.');
      const exam = q.get('exam') ? D.EXAM_BY_CODE[q.get('exam')] : null;
      if (exam && exam.modality !== modality) throw bad('That exam does not match the scan type.');
      const payment = str(q.get('payment'), 20);
      const equipment = str(q.get('equipment'), 40).toLowerCase();
      const radius = Math.min(Math.max(Number(q.get('radius')) || 25, 1), 250);
      const days = Math.min(Math.max(Number(q.get('days')) || 14, 1), 60);
      const sort = str(q.get('sort'), 20) || 'soonest';
      const zip = str(q.get('zip'), 5);
      const origin = zip ? S.zips[zip] : null;
      if (zip && !origin) throw bad(`The demo only has location data for Dallas–Fort Worth ZIP codes (for example 75201, 75093, 76011). Try one of those or leave ZIP blank.`);
      const fromDate = q.get('from') && !isNaN(Date.parse(q.get('from'))) ? new Date(q.get('from') + 'T00:00:00') : now();
      const start = new Date(Math.max(fromDate.getTime(), Date.now())).toISOString();
      const end = new Date(fromDate.getTime() + days * 86400000).toISOString();
      const results = [];
      for (const p0 of S.practices) {
        const p = { ...p0 };
        if (!p.modalities.includes(modality)) continue;
        if ((payment === 'insurance' && !p.accepts_insurance) || (payment === 'self_pay' && !p.accepts_self_pay) || (payment === 'medical_legal' && !p.accepts_medical_legal)) continue;
        let distance = null;
        if (origin) { distance = Math.round(D.haversineMiles(origin, p) * 10) / 10; if (distance > radius) continue; }
        let slots = S.slots.filter((s) => s.practice_id === p.id && s.modality === modality && s.status === 'open' && s.starts_at >= start && s.starts_at < end && s.duration_min >= (exam ? exam.minutes : 0))
          .sort((a, b) => a.starts_at.localeCompare(b.starts_at)).map((s) => ({ id: s.id, starts_at: s.starts_at, duration_min: s.duration_min, equipment: s.equipment }));
        if (equipment) slots = slots.filter((s) => (s.equipment || '').toLowerCase().includes(equipment) || (!s.equipment && p.equipment.some((e) => e.toLowerCase().includes(equipment))));
        if (!slots.length) continue;
        results.push({ practice: p, distance, price: exam ? getPrice(p.id, exam.code) : null, nextAvailable: slots[0].starts_at, openCount: slots.length, slots: slots.slice(0, 60) });
      }
      const by = { price: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity), distance: (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity) }[sort]
        || ((a, b) => a.nextAvailable.localeCompare(b.nextAvailable));
      results.sort(by);
      return { origin: origin ? { zip, city: origin.city } : null, results };
    });

    route('GET', '/api/practices', () => ({ practices: [...S.practices].sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({
      id: p.id, name: p.name, city: p.city, modalities: p.modalities, accepts_medical_legal: p.accepts_medical_legal, offers_order_review: p.offers_order_review,
      accepts_insurance: p.accepts_insurance, accepts_self_pay: p.accepts_self_pay })) }));

    route('GET', '/api/practices/:id', (ctx) => {
      const p = getPractice(ctx.params.id);
      if (!p) throw new HttpError(404, 'Practice not found.');
      return { practice: p, prices: { ...S.prices[p.id] } };
    });

    route('GET', '/api/slots/:id', (ctx) => {
      const s = getSlot(ctx.params.id);
      if (!s) throw new HttpError(404, 'That time is no longer available.');
      return { slot: { id: s.id, practice_id: s.practice_id, modality: s.modality, equipment: s.equipment, starts_at: s.starts_at, duration_min: s.duration_min, status: s.status } };
    });

    route('POST', '/api/auth/register', async (ctx) => {
      const b = ctx.body;
      const role = str(b.role, 20);
      if (!['patient', 'physician', 'attorney', 'practice'].includes(role)) throw bad('Choose an account type.');
      const email = str(b.email, 120).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad('Enter a valid email address.');
      if (String(b.password || '').length < 8) throw bad('Password must be at least 8 characters.');
      const name = str(b.name, 120);
      if (!name) throw bad('Name is required.');
      if (S.users.some((u) => u.email === email)) throw bad('An account with that email already exists.');
      const npi = str(b.npi, 10);
      if (role === 'physician' && !D.isValidNpi(npi)) throw bad('Enter a valid 10-digit NPI. For the demo you can use 1234567893.');
      let practiceId = null;
      if (role === 'practice') {
        const p = b.practice || {};
        const modalities = (Array.isArray(p.modalities) ? p.modalities : []).filter((m) => D.MODALITIES[m]);
        if (!str(p.name) || !str(p.zip, 5) || !modalities.length) throw bad('Practice name, ZIP and at least one modality are required.');
        const z = S.zips[str(p.zip, 5)];
        practiceId = ++S.seq.practice;
        S.practices.push({ id: practiceId, name: str(p.name, 160), address: str(p.address), city: str(p.city, 80), state: str(p.state, 2).toUpperCase(), zip: str(p.zip, 5),
          lat: z ? z.lat : null, lon: z ? z.lon : null, tz: 'America/Chicago', phone: str(p.phone, 30), email, hours: '', accreditation: '', description: '',
          modalities, equipment: [], accepts_insurance: true, insurance_notes: '', accepts_self_pay: true, accepts_medical_legal: false, legal_services: [], offers_order_review: false });
        S.prices[practiceId] = {};
        for (const e of D.EXAMS) if (modalities.includes(e.modality)) S.prices[practiceId][e.code] = e.price;
      }
      const user = { id: ++S.seq.user, email, password_hash: await sha(String(b.password)), role, name, phone: str(b.phone, 30) || null,
        npi: role === 'physician' ? npi : null, organization: str(b.organization, 160) || null, practice_id: practiceId, created_at: nowIso() };
      S.users.push(user);
      S.me = user.id;
      return { user: publicUser(user) };
    });

    route('POST', '/api/auth/login', async (ctx) => {
      const email = str(ctx.body.email, 120).toLowerCase();
      const u = S.users.find((x) => x.email === email);
      if (!u || u.password_hash !== await sha(String(ctx.body.password || ''))) throw new HttpError(401, 'Email or password is incorrect.');
      S.me = u.id;
      return { user: publicUser(u) };
    });
    route('POST', '/api/auth/logout', () => { S.me = null; return { ok: true }; });
    route('GET', '/api/auth/me', (ctx) => ({ user: publicUser(ctx.user) || null }));

    const MAGIC = { 'application/pdf': [0x25, 0x50, 0x44, 0x46], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/jpeg': [0xff, 0xd8, 0xff], 'image/heic': null, 'image/webp': [0x52, 0x49, 0x46, 0x46] };
    route('POST', '/api/uploads', (ctx) => {
      const user = requireUser(ctx);
      const b = ctx.body;
      const type = str(b.contentType, 60).toLowerCase();
      if (!(type in MAGIC)) throw bad('Upload a PDF, JPG, PNG, HEIC or WEBP file.');
      let bytes;
      try { bytes = Uint8Array.from(atob(String(b.data || '')), (c) => c.charCodeAt(0)); } catch { throw bad('The file could not be read.'); }
      if (!bytes.length) throw bad('The file is empty.');
      if (bytes.length > 5 * 1024 * 1024) throw bad('Files must be 5 MB or smaller.');
      const magic = MAGIC[type];
      if (magic && magic.some((v, i) => bytes[i] !== v)) throw bad('The file contents do not match its type.');
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
      const kind = ['rx', 'lop', 'other'].includes(b.kind) ? b.kind : 'other';
      const filename = str(b.filename, 120).replace(/[^\w.\- ()]/g, '_') || 'document';
      // The demo keeps only the file's details, not its contents.
      S.uploads.push({ id, owner_id: user.id, referral_id: null, kind, filename, content_type: type, size: bytes.length, created_at: nowIso() });
      return { upload: { id, kind, filename, size: bytes.length } };
    });

    route('POST', '/api/referrals', (ctx) => {
      const user = requireUser(ctx, 'patient', 'physician', 'attorney');
      const b = ctx.body;
      const exam = D.EXAM_BY_CODE[b.examCode];
      const input = { pathway: str(b.pathway, 20), payment: str(b.payment, 20), patient: cleanPatient(b.patient), order: cleanOrder(b.order),
        insurance: cleanInsurance(b.insurance), legal: cleanLegal(b.legal), selfPayAcknowledged: bool(b.selfPayAcknowledged) };
      if (input.pathway === 'physician') {
        input.order.physicianName = input.order.physicianName || user.name;
        input.order.npi = input.order.npi || user.npi || '';
        input.order.practiceName = input.order.practiceName || user.organization || '';
      }
      const priority = ['routine', 'urgent', 'stat'].includes(b.priority) ? b.priority : 'routine';
      const uploads = {};
      for (const k of ['rx', 'lop']) {
        const id = str(b.uploads && b.uploads[k], 64);
        if (!id) continue;
        const up = S.uploads.find((u) => u.id === id && u.owner_id === user.id && u.referral_id === null);
        if (!up) throw bad('One of the uploaded documents could not be found. Please upload it again.');
        uploads[k] = up;
      }
      const practice = getPractice(b.practiceId);
      const slot = b.slotId ? getSlot(b.slotId) : null;
      if (b.slotId && !slot) throw bad('That time is no longer available.');
      const price = exam && practice ? getPrice(practice.id, exam.code) : null;
      const errors = D.validateReferral(input, { role: user.role, exam, practice, slot, price, uploads });
      if (errors.length) throw bad('Please fix the following:', errors);

      const answers = {};
      for (const s of D.screeningQuestions(exam.modality, exam.contrast)) answers[s.id] = bool(b.screening && b.screening[s.id]);
      const flags = D.evaluateScreening(exam.modality, exam.contrast, answers);
      if (input.pathway === 'patient_selfpay' && !uploads.rx) flags.unshift('No order uploaded: physician order review required before scheduling is final.');
      if (priority !== 'routine') flags.unshift(`Priority: ${priority.toUpperCase()}`);
      const status = slot ? 'pending_review' : 'awaiting_scheduling';
      const t = nowIso();
      const ref = { id: ++S.seq.referral, ref_code: refCode(), created_by: user.id, pathway: input.pathway, payment: input.payment, status, priority,
        practice_id: practice.id, slot_id: slot ? slot.id : null, exam_code: exam.code, modality: exam.modality, patient: input.patient, order: input.order,
        insurance: input.payment === 'insurance' ? input.insurance : null, legal: input.payment === 'medical_legal' ? input.legal : null,
        screening: answers, flags, price_cents: input.payment === 'self_pay' ? price : null, created_at: t, updated_at: t };
      S.referrals.push(ref);
      if (slot) slot.status = 'held';
      for (const up of Object.values(uploads)) up.referral_id = ref.id;
      addEvent(ref.id, user.id, 'status', status, `Submitted as ${D.PATHWAYS[input.pathway].label.toLowerCase()} (${D.PAYMENTS[input.payment]}).`);
      return { referral: { id: ref.id, refCode: ref.ref_code, status } };
    });

    route('GET', '/api/referrals', (ctx) => {
      const user = requireUser(ctx);
      const status = str(ctx.query.get('status'), 30);
      const rows = S.referrals.filter((r) => (user.role === 'practice' ? r.practice_id === user.practice_id && (!status || r.status === status) : r.created_by === user.id));
      return { referrals: rows.sort((a, b) => b.updated_at.localeCompare(a.updated_at)).map(summary) };
    });

    route('GET', '/api/referrals/:id', (ctx) => {
      const user = requireUser(ctx);
      const { ref, actor } = loadReferral(ctx.params.id, user);
      const p = getPractice(ref.practice_id);
      const slot = ref.slot_id ? getSlot(ref.slot_id) : null;
      const sub = S.users.find((u) => u.id === ref.created_by);
      const events = S.events.filter((e) => e.referral_id === ref.id).map((e) => {
        const u = S.users.find((x) => x.id === e.user_id);
        return { kind: e.kind, status: e.status, text: e.text, created_at: e.created_at, user_name: u ? u.name : null, user_role: u ? u.role : null };
      });
      return { referral: {
        ...summary(ref), patient: ref.patient, order: ref.order, insurance: ref.insurance, legal: ref.legal, screening: ref.screening, priceCents: ref.price_cents,
        slot: slot ? { id: slot.id, starts_at: slot.starts_at, duration_min: slot.duration_min, equipment: slot.equipment } : null,
        practice: { id: p.id, name: p.name, address: p.address, city: p.city, state: p.state, zip: p.zip, phone: p.phone, tz: p.tz },
        prep: D.prepFor(ref.exam_code), cpt: (D.EXAM_BY_CODE[ref.exam_code] || {}).cpt,
        submitter: { name: sub.name, role: sub.role, email: sub.email, phone: sub.phone, organization: sub.organization, npi: sub.npi }, events,
        files: S.uploads.filter((u) => u.referral_id === ref.id).map((u) => ({ id: u.id, kind: u.kind, filename: u.filename, content_type: u.content_type, size: u.size })),
        actor, allowedTransitions: Object.keys(D.TRANSITIONS[ref.status] || {}).filter((to) => D.canTransition(ref.status, to, actor)),
      } };
    });

    route('POST', '/api/referrals/:id/status', (ctx) => {
      const user = requireUser(ctx);
      const { ref, actor } = loadReferral(ctx.params.id, user);
      const to = str(ctx.body.status, 30);
      const note = str(ctx.body.note, 2000);
      if (!D.canTransition(ref.status, to, actor)) throw bad(`You can't change this request from "${D.STATUS_LABELS[ref.status]}" to "${D.STATUS_LABELS[to] || to}".`);
      if ((to === 'needs_info' || to === 'declined') && !note) throw bad('Add a note explaining what is needed or why.');
      let slotId = ref.slot_id;
      if (to === 'confirmed' && !slotId) {
        const exam = D.EXAM_BY_CODE[ref.exam_code];
        const slot = getSlot(ctx.body.slotId);
        if (!slot || slot.practice_id !== ref.practice_id || slot.status !== 'open' || slot.modality !== ref.modality || slot.duration_min < exam.minutes || slot.starts_at <= nowIso())
          throw bad('Choose an open, future time for this exam at your practice.');
        slotId = slot.id;
      }
      if (to === 'confirmed') getSlot(slotId).status = 'booked';
      if ((to === 'declined' || to === 'cancelled') && ref.slot_id) {
        const s = getSlot(ref.slot_id);
        if (s && s.starts_at > nowIso()) s.status = 'open';
      }
      ref.status = to; ref.slot_id = slotId; ref.updated_at = nowIso();
      addEvent(ref.id, user.id, 'status', to, note);
      return { ok: true, status: to };
    });

    route('POST', '/api/referrals/:id/messages', (ctx) => {
      const user = requireUser(ctx);
      const { ref } = loadReferral(ctx.params.id, user);
      const text = str(ctx.body.text, 2000);
      if (!text) throw bad('Write a message first.');
      addEvent(ref.id, user.id, 'message', null, text);
      ref.updated_at = nowIso();
      return { ok: true };
    });

    route('GET', '/api/practice/profile', (ctx) => {
      const user = requireUser(ctx, 'practice');
      return { practice: getPractice(user.practice_id), prices: { ...S.prices[user.practice_id] } };
    });

    route('PUT', '/api/practice/profile', (ctx) => {
      const user = requireUser(ctx, 'practice');
      const b = ctx.body;
      const modalities = (Array.isArray(b.modalities) ? b.modalities : []).filter((m) => D.MODALITIES[m]);
      if (!str(b.name) || !modalities.length) throw bad('Practice name and at least one modality are required.');
      const p = getPractice(user.practice_id);
      const zip = str(b.zip, 5), z = S.zips[zip];
      Object.assign(p, {
        name: str(b.name, 160), address: str(b.address), city: str(b.city, 80), state: str(b.state, 2).toUpperCase(), zip,
        lat: z ? z.lat : p.lat, lon: z ? z.lon : p.lon, phone: str(b.phone, 30), email: str(b.email, 120), hours: str(b.hours, 120),
        accreditation: str(b.accreditation, 200), description: str(b.description, 1000), modalities,
        equipment: (Array.isArray(b.equipment) ? b.equipment : String(b.equipment || '').split(',')).map((e) => str(e, 60)).filter(Boolean).slice(0, 12),
        accepts_insurance: bool(b.accepts_insurance), insurance_notes: str(b.insurance_notes, 300), accepts_self_pay: bool(b.accepts_self_pay),
        accepts_medical_legal: bool(b.accepts_medical_legal), legal_services: (Array.isArray(b.legal_services) ? b.legal_services : []).filter((s) => D.LEGAL_SERVICES[s]),
        offers_order_review: bool(b.offers_order_review),
      });
      for (const [code, cents] of Object.entries(b.prices || {})) {
        const n = Math.round(Number(cents));
        if (D.EXAM_BY_CODE[code] && n > 0 && n < 10000000) S.prices[p.id][code] = n;
      }
      return { ok: true };
    });

    route('GET', '/api/practice/slots', (ctx) => {
      const user = requireUser(ctx, 'practice');
      const p = getPractice(user.practice_id);
      const f = ctx.query.get('from');
      const from = f && !isNaN(Date.parse(f)) ? D.zonedToUtc(f, '00:00', p.tz) : now();
      const days = Math.min(Math.max(Number(ctx.query.get('days')) || 7, 1), 31);
      const to = new Date(from.getTime() + days * 86400000).toISOString();
      const modality = str(ctx.query.get('modality'), 10);
      const live = ['pending_review', 'needs_info', 'confirmed', 'completed', 'no_show'];
      const slots = S.slots.filter((s) => s.practice_id === p.id && s.starts_at >= from.toISOString() && s.starts_at < to && (!modality || s.modality === modality))
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at)).map((s) => {
          const r = S.referrals.find((x) => x.slot_id === s.id && live.includes(x.status));
          return { ...s, referral_id: r ? r.id : null, ref_code: r ? r.ref_code : null, referral_status: r ? r.status : null };
        });
      return { tz: p.tz, slots };
    });

    route('POST', '/api/practice/slots', (ctx) => {
      const user = requireUser(ctx, 'practice');
      const p = getPractice(user.practice_id);
      const b = ctx.body;
      if (!p.modalities.includes(b.modality)) throw bad('Choose a modality your practice offers.');
      const re = /^\d{4}-\d{2}-\d{2}$/, te = /^\d{2}:\d{2}$/;
      if (!re.test(b.fromDate) || !re.test(b.toDate || b.fromDate)) throw bad('Choose a start and end date.');
      if (!te.test(b.startTime) || !te.test(b.endTime) || b.startTime >= b.endTime) throw bad('Choose a start time before the end time.');
      const interval = Math.round(Number(b.intervalMin) || D.MODALITIES[b.modality].slotMinutes);
      const duration = Math.round(Number(b.durationMin) || interval);
      if (interval < 5 || interval > 240 || duration < 5 || duration > 240) throw bad('Interval and length must be between 5 and 240 minutes.');
      const weekdays = Array.isArray(b.weekdays) && b.weekdays.length ? b.weekdays.map(Number) : [1, 2, 3, 4, 5];
      const equipment = str(b.equipment, 60) || null;
      const [sh, sm] = b.startTime.split(':').map(Number), [eh, em] = b.endTime.split(':').map(Number);
      const startMin = sh * 60 + sm, endMin = eh * 60 + em;
      const t = now();
      const pending = [];
      let skipped = 0;
      for (let d = new Date(b.fromDate + 'T12:00:00Z'), i = 0; d <= new Date((b.toDate || b.fromDate) + 'T12:00:00Z'); d = new Date(d.getTime() + 86400000), i++) {
        if (i > 92) throw bad('Create at most 3 months of slots at a time.');
        if (!weekdays.includes(d.getUTCDay())) continue;
        const date = d.toISOString().slice(0, 10);
        for (let m = startMin; m + duration <= endMin; m += interval) {
          const start = D.zonedToUtc(date, `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, p.tz).toISOString();
          if (start <= t.toISOString() || S.slots.some((s) => s.practice_id === p.id && s.modality === b.modality && s.starts_at === start && (s.equipment || '') === (equipment || ''))) { skipped++; continue; }
          if (pending.length >= 3000) throw bad('That would create more than 3,000 slots. Use a shorter date range.');
          pending.push({ practice_id: p.id, modality: b.modality, equipment, starts_at: start, duration_min: duration, status: 'open', created_at: t.toISOString() });
        }
      }
      for (const s of pending) S.slots.push({ id: ++S.seq.slot, ...s });
      return { created: pending.length, skipped };
    });

    route('DELETE', '/api/practice/slots/:id', (ctx) => {
      const user = requireUser(ctx, 'practice');
      const i = S.slots.findIndex((s) => s.id === Number(ctx.params.id) && s.practice_id === user.practice_id && s.status === 'open');
      if (i < 0 || S.referrals.some((r) => r.slot_id === S.slots[i].id)) throw bad('Only open slots with no requests attached can be removed.');
      S.slots.splice(i, 1);
      return { ok: true };
    });

    // ---------- dispatch ----------
    let ready = null;
    async function init(force) {
      S = (!force && load()) || await seed();
      save();
    }
    async function api(method, url, body) {
      if (!ready) ready = init(false);
      await ready;
      const u = new URL(url, 'https://demo.invalid');
      const match = routes.find((r) => r.method === method && r.re.test(u.pathname));
      try {
        if (!match) throw new HttpError(404, 'Not found.');
        const ctx = { params: u.pathname.match(match.re).groups || {}, query: u.searchParams, body: body || {}, user: currentUser() };
        const before = method === 'GET' ? null : JSON.stringify(S);
        let data;
        try { data = await match.handler(ctx); } catch (e) { if (before) S = JSON.parse(before); throw e; } // roll back like a transaction
        if (method !== 'GET') save();
        if (opts && opts.latencyMs) await new Promise((r) => setTimeout(r, opts.latencyMs));
        return { status: 200, data: clone(data) };
      } catch (e) {
        if (e instanceof HttpError) return { status: e.status, data: { error: e.message, details: e.details } };
        console.error(e);
        return { status: 500, data: { error: 'Something went wrong. Please try again.' } };
      }
    }
    async function reset() { ready = init(true); await ready; }
    return { api, reset };
  }

  window.createDemoBackend = createDemoBackend;
})();
