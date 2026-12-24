import Foundation

// Short, plain-language articles about low back pain. All free: education is part of
// self-care and is never behind the paywall.
//
// Content status: Draft 0.1, written for review. Nothing here diagnoses or recommends
// a specific treatment for a specific person; it describes what the evidence says in
// general and tells the reader when to see a clinician.

enum ArticleCategory: String, CaseIterable, Identifiable, Codable {
    case understanding, imaging, activity, sleep, nutrition, mood, flares, medicines, procedures, dailyLife

    var id: String { rawValue }

    var title: String {
        switch self {
        case .understanding: return "Understanding back pain"
        case .imaging: return "Scans and tests"
        case .activity: return "Staying active"
        case .sleep: return "Sleep"
        case .nutrition: return "Eating well"
        case .mood: return "Mood and stress"
        case .flares: return "Flare-ups"
        case .medicines: return "Medicines"
        case .procedures: return "Surgery and procedures"
        case .dailyLife: return "Work and daily life"
        }
    }

    var systemImage: String {
        switch self {
        case .understanding: return "brain.head.profile"
        case .imaging: return "waveform.path.ecg.rectangle"
        case .activity: return "figure.walk"
        case .sleep: return "bed.double"
        case .nutrition: return "fork.knife"
        case .mood: return "heart"
        case .flares: return "flame"
        case .medicines: return "pills"
        case .procedures: return "cross.case"
        case .dailyLife: return "briefcase"
        }
    }
}

struct ArticleSection: Hashable {
    let heading: String
    let body: String
}

struct Article: Identifiable, Hashable {
    let id: String
    let category: ArticleCategory
    let title: String
    let summary: String
    let minutes: Int
    let sections: [ArticleSection]
    /// Keys into `Sources` in AppServices, or plain citations.
    let sources: [String]
    /// One-line takeaway, also used as a "tip of the day".
    let keyPoint: String
}

enum EducationLibrary {
    static let version = "Draft 0.1 — not yet clinically reviewed"

    static func articles(in category: ArticleCategory) -> [Article] {
        all.filter { $0.category == category }
    }

    static func article(_ id: String) -> Article? {
        all.first { $0.id == id }
    }

    /// A different key point each day, stable for the whole day.
    static func tip(for date: Date, calendar: Calendar = .current) -> Article {
        let day = calendar.ordinality(of: .day, in: .era, for: date) ?? 0
        return all[day % all.count]
    }

    static func search(_ text: String) -> [Article] {
        let query = text.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !query.isEmpty else { return all }
        return all.filter { article in
            article.title.lowercased().contains(query)
                || article.summary.lowercased().contains(query)
                || article.sections.contains { $0.body.lowercased().contains(query) || $0.heading.lowercased().contains(query) }
        }
    }

    static let all: [Article] = [
        Article(
            id: "hurt-not-harm",
            category: .understanding,
            title: "Hurt doesn't always mean harm",
            summary: "Why back pain can be strong even when nothing is badly damaged.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "Pain is a protector",
                               body: "Pain is produced by your nervous system to protect you. It is real, but how much it hurts is not a reliable measure of how much damage there is. After an injury, the nervous system can stay on high alert, so ordinary movements keep hurting even after tissues have healed."),
                ArticleSection(heading: "Most back pain is not dangerous",
                               body: "Around 9 in 10 people with low back pain have no single structural cause that a scan or test can find. This is often called non-specific low back pain. It can be very painful, but it is rarely a sign of serious disease."),
                ArticleSection(heading: "What turns the volume up or down",
                               body: "Poor sleep, stress, worry, low mood, inactivity and fear of movement can all make the nervous system more sensitive. Gentle movement, good sleep, feeling in control and understanding your pain tend to turn it down."),
                ArticleSection(heading: "When to get checked",
                               body: "Use the warning-sign check in this app if you notice new numbness in the groin or saddle area, problems controlling your bladder or bowels, weakness in your legs, fever, unexplained weight loss, or pain after a serious fall or accident."),
            ],
            sources: ["Moseley & Butler, Explain Pain (2nd ed.), 2013", "Maher C et al., Lancet 2017;389:736–747"],
            keyPoint: "How much your back hurts is not a reliable measure of how much damage there is."
        ),
        Article(
            id: "acute-vs-chronic",
            category: .understanding,
            title: "Acute and chronic back pain",
            summary: "What to expect in the first weeks, and what changes if pain lasts.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "The first six weeks",
                               body: "Most new episodes of back pain improve a lot within 2 to 6 weeks. Staying as active as you can, using heat, and short-term over-the-counter medicine if it suits you are the usual first steps. Bed rest slows recovery."),
                ArticleSection(heading: "When pain lasts longer than 3 months",
                               body: "Pain that lasts more than 12 weeks is called chronic. It is common and it is not a sign that something has been missed. The focus shifts from finding a cause to improving what you can do: exercise, pacing, sleep, and skills for managing stress and mood."),
                ArticleSection(heading: "Recurrences are normal",
                               body: "Many people have more than one episode over their lifetime. A recurrence does not mean you have damaged your back again. Having a flare-up plan ready makes them less frightening."),
            ],
            sources: ["ACP guideline, Qaseem A et al., Ann Intern Med 2017", "NICE NG59, 2016 (updated 2020)"],
            keyPoint: "Most new episodes of back pain improve a lot within six weeks, and staying active helps."
        ),
        Article(
            id: "sciatica",
            category: .understanding,
            title: "Sciatica and leg pain",
            summary: "When back problems cause pain down the leg.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "What it is",
                               body: "Sciatica is pain that travels from the back or buttock down the leg, often below the knee, sometimes with tingling or numbness. It usually happens when a nerve root in the lower back is irritated, most often by a disc bulge."),
                ArticleSection(heading: "What usually happens",
                               body: "Most sciatica improves without surgery over weeks to a few months. Disc bulges often shrink on their own. Keeping moving and specific exercises can help while it settles."),
                ArticleSection(heading: "Get medical help urgently if",
                               body: "Your leg is getting weaker, your foot drags, you have numbness around the genitals or back passage, or you have trouble controlling your bladder or bowels. These need same-day assessment."),
            ],
            sources: ["NICE NG59, 2016 (updated 2020)", "Konstantinou K & Dunn KM, Spine 2008"],
            keyPoint: "Most sciatica settles without surgery, but new leg weakness or saddle numbness needs urgent care."
        ),
        Article(
            id: "imaging",
            category: .imaging,
            title: "What scans really show",
            summary: "Why 'degeneration' on an MRI is often normal.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "Changes are common in people without pain",
                               body: "Disc bulges, disc degeneration and facet joint changes appear on the scans of many people who have no back pain at all. In one large review, disc degeneration was seen in over a third of pain-free 20-year-olds and most pain-free 60-year-olds. Many findings are as normal as grey hair."),
                ArticleSection(heading: "When scans help",
                               body: "Imaging is useful when a doctor suspects a serious cause, when nerve symptoms are getting worse, or when surgery or an injection is being planned. For most back pain, guidelines recommend against routine scans in the first 6 weeks."),
                ArticleSection(heading: "Reading your report",
                               body: "Words like 'degenerative', 'wear and tear', 'bulge' or 'protrusion' can sound alarming. Ask your clinician which findings, if any, fit your symptoms. You can save your report in the History tab to bring to appointments."),
            ],
            sources: ["Brinjikji W et al., AJNR 2015;36:811–816", "Chou R et al., Lancet 2009;373:463–472"],
            keyPoint: "Disc bulges and 'degeneration' are common on scans of people with no pain at all."
        ),
        Article(
            id: "movement",
            category: .activity,
            title: "Why movement helps",
            summary: "Exercise is one of the best-supported treatments for back pain.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "The evidence",
                               body: "Exercise therapy reduces pain and improves function in chronic low back pain. No single type is clearly best, so the best exercise is the one you will keep doing: walking, swimming, cycling, yoga, Pilates, tai chi or a strengthening program."),
                ArticleSection(heading: "Some pain during exercise is OK",
                               body: "Use the traffic-light guide in the Exercise tab. Mild discomfort that settles within an hour or so is usually fine. Sharp pain, pain that spreads down the leg, or pain that is much worse the next day means you should do less next time."),
                ArticleSection(heading: "Walking",
                               body: "Walking is free, low-risk and has good evidence. A trial in 2024 found that a gradual walking program roughly halved the risk of a new episode of back pain. Start with what you can do comfortably and build up slowly."),
            ],
            sources: ["Hayden JA et al., Cochrane Database Syst Rev 2021", "Pocovi NC et al., Lancet 2024;404:134–144"],
            keyPoint: "The best exercise for back pain is the one you will keep doing. Walking counts."
        ),
        Article(
            id: "pacing",
            category: .activity,
            title: "Pacing: avoiding boom and bust",
            summary: "How to do more over time without paying for it the next day.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "The boom-and-bust cycle",
                               body: "On good days it is tempting to do everything, which often leads to a flare and several days of doing very little. Over time this cycle can shrink what you are able to do."),
                ArticleSection(heading: "Find your baseline",
                               body: "Pick an activity, such as walking, standing at the sink or gardening. Note how long you can do it on several days without a flare. Your baseline is a bit less than your average, so you can do it on a bad day too."),
                ArticleSection(heading: "Build slowly",
                               body: "Stick to your baseline for a week, then increase by about 10%. If you flare, drop back to the last level that worked. The pacing planner in Coping tools does the maths for you."),
            ],
            sources: ["Nielson WR et al., Clin J Pain 2013;29:461–468", "NICE NG59, 2016 (updated 2020)"],
            keyPoint: "Do about the same amount on good and bad days, then build up by about 10% a week."
        ),
        Article(
            id: "sleep",
            category: .sleep,
            title: "Sleep and back pain",
            summary: "Poor sleep and pain feed each other. You can break the loop.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "A two-way street",
                               body: "Pain makes it hard to sleep, and a bad night lowers your pain threshold the next day. Improving sleep is one of the most effective ways to reduce pain sensitivity."),
                ArticleSection(heading: "Habits that help",
                               body: "Keep the same wake-up time every day, even after a bad night. Get daylight in the morning. Avoid caffeine after early afternoon and alcohol in the evening. Use the bed only for sleep and sex. If you are awake for more than about 20 minutes, get up and do something calm in dim light until you feel sleepy."),
                ArticleSection(heading: "Comfortable positions",
                               body: "There is no single best position. Lying on your side with a pillow between your knees, or on your back with a pillow under your knees, often helps. A medium-firm mattress suits many people with back pain."),
                ArticleSection(heading: "When to ask for help",
                               body: "If your Insomnia Severity Index score stays in the moderate range or higher, ask about CBT for insomnia (CBT-I). It is the first-line treatment for long-term insomnia and works better long-term than sleeping tablets. Loud snoring with pauses in breathing should be checked for sleep apnea."),
            ],
            sources: ["Finan PH et al., J Pain 2013;14:1539–1552", "Qaseem A et al., Ann Intern Med 2016 (insomnia)", "Kovacs FM et al., Lancet 2003 (mattress firmness)"],
            keyPoint: "Keeping the same wake-up time every day is one of the most powerful sleep habits."
        ),
        Article(
            id: "eating-well",
            category: .nutrition,
            title: "Eating for a healthier back",
            summary: "Simple food habits that support recovery and general health.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "No miracle diet",
                               body: "No single food cures back pain. But an eating pattern built around vegetables, fruit, whole grains, beans, nuts, olive oil and fish, like the Mediterranean diet, is linked to lower levels of inflammation and better overall health."),
                ArticleSection(heading: "Easy wins",
                               body: "Aim for 5 or more servings of fruit and vegetables a day. Choose water instead of sugary drinks. Include some protein at each meal. Eat oily fish such as salmon or sardines about twice a week. Cut back on ultra-processed foods and processed meats."),
                ArticleSection(heading: "Weight",
                               body: "Carrying extra weight is linked to more back pain and slower recovery. Even modest weight loss can make daily activity easier. Talk to your doctor if you would like support."),
                ArticleSection(heading: "Supplements",
                               body: "Vitamin D is only helpful if you are low in it, which your doctor can check with a blood test. There is not enough evidence to recommend glucosamine, turmeric or other supplements specifically for back pain. Check with a pharmacist before starting any supplement, especially if you take blood thinners."),
            ],
            sources: ["Dragan S et al., Nutrients 2020 (diet and pain)", "Shiri R et al., Am J Epidemiol 2010 (obesity and LBP)", "US Dietary Guidelines for Americans 2020–2025"],
            keyPoint: "Water instead of sugary drinks and 5 servings of fruit and vegetables a day is a good start."
        ),
        Article(
            id: "surgery-nutrition",
            category: .nutrition,
            title: "Food, smoking and healing after surgery",
            summary: "How to give your body the best chance to heal.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "Protein",
                               body: "Wounds and bone need protein to heal. Include a protein food at each meal, such as eggs, dairy, fish, chicken, beans, lentils or tofu, unless your doctor has told you to limit protein."),
                ArticleSection(heading: "Nicotine slows bone healing",
                               body: "Smoking, vaping and other nicotine products reduce blood flow and greatly increase the chance that a spinal fusion does not heal. Stopping before surgery and staying stopped afterward is one of the most important things you can do. Free help is available at 1-800-QUIT-NOW (1-800-784-8669)."),
                ArticleSection(heading: "Alcohol",
                               body: "Alcohol can slow healing, worsen sleep, and is risky with some pain medicines, including acetaminophen and opioids. Follow your surgeon's advice."),
            ],
            sources: ["Berman D et al., Global Spine J 2017 (smoking and fusion)", "CDC Tips From Former Smokers / 1-800-QUIT-NOW"],
            keyPoint: "Stopping all nicotine is one of the best things you can do for a spinal fusion to heal."
        ),
        Article(
            id: "mood-pain",
            category: .mood,
            title: "Stress, mood and pain",
            summary: "Why feeling low or anxious can make pain worse, and what helps.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "The connection",
                               body: "Living with pain is stressful, and stress, worry and low mood make the nervous system more sensitive to pain. This is not 'all in your head'; it is how the brain and body work together."),
                ArticleSection(heading: "What helps",
                               body: "Psychological approaches such as cognitive behavioural therapy (CBT), acceptance and commitment therapy (ACT) and mindfulness have good evidence for chronic back pain. They teach skills to reduce the impact of pain on your life. The Coping tools in this app are based on these ideas."),
                ArticleSection(heading: "Get support",
                               body: "If your PHQ-9 or GAD-7 scores are in the moderate range or above, talk to your doctor. If you ever have thoughts of harming yourself, call or text 988 any time, day or night."),
            ],
            sources: ["Cherkin DC et al., JAMA 2016;315:1240–1249", "Hajihasani A et al., Clin J Pain 2019 (catastrophizing)"],
            keyPoint: "Stress and worry turn up the pain volume. Skills from CBT and mindfulness can turn it down."
        ),
        Article(
            id: "flare-plan",
            category: .flares,
            title: "Handling a flare-up",
            summary: "A calm, step-by-step plan for bad days.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "First, check for warning signs",
                               body: "Most flares are not dangerous. Run the warning-sign check if anything is new or different, such as leg weakness, numbness in the saddle area, bladder or bowel changes, or fever."),
                ArticleSection(heading: "Settle the pain",
                               body: "Keep moving gently, even short walks around the house. Change positions often. Try heat. Use over-the-counter medicine within the label limits if it suits you; the Medicines tab keeps track for you. Relaxed breathing can ease muscle guarding."),
                ArticleSection(heading: "Adjust, don't stop",
                               body: "Drop your exercises and activities back to an easier level for a few days rather than stopping completely. Most flares settle within a few days to two weeks."),
                ArticleSection(heading: "Write your plan now",
                               body: "It is easier to plan on a good day. Use 'My flare-up plan' in Coping tools to write down what helps you, so it is ready when you need it."),
            ],
            sources: ["NICE NG59, 2016 (updated 2020)", "Costa N et al., Pain 2019 (flares in LBP)"],
            keyPoint: "Most flares settle within days. Keep moving gently and drop back, rather than stopping."
        ),
        Article(
            id: "otc-medicines",
            category: .medicines,
            title: "Over-the-counter pain medicines",
            summary: "What they can and can't do, and how to use them safely.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "NSAIDs",
                               body: "Ibuprofen and naproxen (NSAIDs) have modest benefit for back pain. They can cause stomach bleeding, kidney problems and raise blood pressure and heart risk, especially at high doses or with long-term use. Use the lowest dose for the shortest time. Don't take two NSAIDs together."),
                ArticleSection(heading: "Acetaminophen",
                               body: "Acetaminophen (Tylenol) is gentle on the stomach, but studies show it does little for back pain on its own. It is in many cold, flu and sleep products, so it is easy to take too much by accident. Too much can cause serious liver damage."),
                ArticleSection(heading: "Topical options",
                               body: "Heat wraps have good evidence for short-term relief. Menthol, lidocaine patches and diclofenac gel are options some people find helpful."),
                ArticleSection(heading: "When to talk to a pharmacist or doctor",
                               body: "If you need pain medicine for more than 10 days, have kidney, liver, heart or stomach problems, are pregnant, take blood thinners, or drink 3 or more alcoholic drinks a day."),
            ],
            sources: ["Machado GC et al., BMJ 2015;350:h1225", "Enthoven WT et al., Cochrane 2016 (NSAIDs)", "FDA Drug Facts labels"],
            keyPoint: "Acetaminophen hides in many cold and sleep products, so count every source."
        ),
        Article(
            id: "opioids",
            category: .medicines,
            title: "Opioids and back pain",
            summary: "Why guidelines recommend caution.",
            minutes: 3,
            sections: [
                ArticleSection(heading: "Limited benefit",
                               body: "For most low back pain, opioids work little better than other medicines, and benefits fade over time. Guidelines recommend them only in specific situations and for short periods."),
                ArticleSection(heading: "Real risks",
                               body: "Risks include drowsiness, constipation, falls, dependence and overdose. The risk is higher with alcohol, sleeping tablets, benzodiazepines or sleep apnea."),
                ArticleSection(heading: "If you have been prescribed opioids",
                               body: "Don't stop suddenly after long-term use without your doctor's advice. Ask about naloxone, an emergency medicine that reverses overdose; it is available without a prescription in the US."),
            ],
            sources: ["CDC Clinical Practice Guideline for Prescribing Opioids for Pain, 2022", "Krebs EE et al., JAMA 2018 (SPACE trial)"],
            keyPoint: "For most back pain, opioids add little benefit and real risks."
        ),
        Article(
            id: "procedures-overview",
            category: .procedures,
            title: "Injections and surgery: when they help",
            summary: "Questions to ask before a procedure.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "Injections",
                               body: "Epidural steroid injections can give short-term relief of sciatica for some people. Radiofrequency ablation is an option for some people with facet joint pain confirmed by test injections. Benefits vary, and injections are usually combined with an exercise program."),
                ArticleSection(heading: "Surgery",
                               body: "Surgery helps most when there is a clear, specific problem that matches your symptoms, such as a disc pressing on a nerve with leg pain that has not settled, or spinal stenosis that limits walking. For back pain alone without a specific cause, surgery is usually not better than a good rehab program."),
                ArticleSection(heading: "Questions to ask",
                               body: "What is the goal of this procedure? What are the chances it helps someone like me, and for how long? What are the risks? What happens if I wait? What will recovery involve? Save the answers in your History tab."),
            ],
            sources: ["Chou R et al., Spine 2009 (APS guideline)", "Mannion AF et al., Spine 2013 (fusion vs rehab)"],
            keyPoint: "Before any procedure, ask: what are the chances it helps someone like me, and what if I wait?"
        ),
        Article(
            id: "work",
            category: .dailyLife,
            title: "Work, driving and daily life",
            summary: "Staying at or returning to work, sitting, lifting and travel.",
            minutes: 4,
            sections: [
                ArticleSection(heading: "Staying at work helps",
                               body: "Staying at work, or returning early with adjusted duties, usually leads to better recovery than staying off. Talk to your employer about temporary changes such as shorter shifts, lighter tasks or more breaks."),
                ArticleSection(heading: "No perfect posture",
                               body: "There is no single correct way to sit or stand. The best posture is your next one: change position often. At a desk, get up for a minute every 30 to 45 minutes."),
                ArticleSection(heading: "Lifting",
                               body: "Bending your back to lift is not dangerous for most people. Keep the load close, lift a weight you feel confident with, and build up gradually. After spinal surgery, follow your surgeon's lifting limits."),
                ArticleSection(heading: "Driving and travel",
                               body: "Don't drive while taking medicines that make you drowsy, or if pain stops you from braking quickly. On long trips, stop every hour or so to walk around."),
            ],
            sources: ["Saragiotto BT et al., JOSPT 2016 (posture)", "Swain CTV et al., J Biomech 2020 (lifting)", "NICE NG59, 2016 (updated 2020)"],
            keyPoint: "The best posture is your next one. Change position often."
        ),
    ]
}
