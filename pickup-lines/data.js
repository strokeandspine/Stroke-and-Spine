// Opening Line — line library.
// Each line is "CODE|text". CODE = tone letter + heat digit, plus optional "*" for humor.
//   Tone:  c = Classy, w = Witty (always humorous), p = Professional / low-key, k = Casual & playful
//   Heat:  1 = Clean, 2 = Flirty, 3 = Suggestive, 4 = Steamy (adults only, adult settings)
// "max" on a place or situation caps the heat level it allows.
// [name] is replaced with the user's first name.

window.OL_DATA = {
HEAT: [
  { id: 1, label: "Clean", hint: "Friendly, zero innuendo" },
  { id: 2, label: "Flirty", hint: "Warm, clear interest" },
  { id: 3, label: "Suggestive", hint: "Innuendo, confident" },
  { id: 4, label: "Steamy", hint: "Direct desire, adults only" }
],
TONES: [
  { id: "c", label: "Classy" },
  { id: "w", label: "Witty" },
  { id: "p", label: "Professional" },
  { id: "k", label: "Casual & playful" }
],

ENV_GROUPS: [
  { title: "Everyday", items: ["coffee", "grocery", "bookstore", "dogpark", "laundromat", "transit", "farmers", "travel"] },
  { title: "School & work", items: ["school", "college", "work", "networking", "volunteer"] },
  { title: "Fitness & outdoors", items: ["gym", "yoga", "dance", "hiking", "beach", "golf", "ski"] },
  { title: "Food & drink", items: ["restaurant", "bar", "hotelbar", "winery", "cooking"] },
  { title: "Nightlife & events", items: ["club", "houseparty", "karaoke", "comedy", "festival", "casino", "wedding", "sports", "carshow", "museum", "cruise"] },
  { title: "Online", items: ["datingapp", "dm"] },
  { title: "Adult venues", items: ["swingers", "strip"] }
],

ENVS: {
coffee: { label: "Coffee shop", max: 3, note: "If she's on a laptop, keep it to one sentence and let her decide whether to keep talking.", lines: [
  "c1|What are you reading? It looks better than whatever I'm pretending to work on.",
  "c1|I see you here most mornings. I figured it's time I said hello. I'm [name].",
  "w1|I need a recommendation. I've ordered the same drink here for two years like a coward.",
  "w1|You've got that second-coffee-of-the-day look. Same. Want to compare notes?",
  "p1|Mind if I share this table? It's the only one with an outlet.",
  "k1|Iced coffee in December? Bold. I respect it.",
  "k1|Okay, what is that? It looks way better than mine.",
  "c2|Would you like to grab coffee sometime? Somewhere we're not both staring at laptops.",
  "k2|I'd like to buy your next coffee. And maybe the one after that.",
  "w2|You're very distracting for a place where people come to concentrate.",
  "k3|Fair warning: I'm going to keep finding reasons to sit closer to you." ] },
grocery: { label: "Grocery store", max: 2, note: "Ask for genuine help. People like being the expert, and it's a natural opener.", lines: [
  "c1|You look like you know what you're doing. What would you make with this?",
  "w1|I have no idea how to pick a ripe avocado. You look like an expert. Help me out?",
  "w1|Your cart is so organized. Mine looks like a raccoon did my shopping.",
  "p1|Do you know where they keep the spices? I've done three laps.",
  "k1|What are you making tonight? That looks good.",
  "k2|Judging by that cart, you can cook. I'd love to find out over dinner.",
  "w2|I came in for milk. I'm leaving with a crush. That wasn't on the list." ] },
bookstore: { label: "Bookstore / library", max: 2, note: "A book recommendation is the easiest ask in the world, and it tells you a lot about her.", lines: [
  "c1|What's the best book you've read this year? You look like you'd have a good answer.",
  "c1|That's one of my favorites. What made you pick it up?",
  "w1|I'm judging books by their covers again. Please stop me.",
  "w1|If you recommend a book and I hate it, you owe me a coffee. If I love it, I owe you one.",
  "p1|Have you read anything else by this author? I'm trying to figure out where to start.",
  "k1|Fiction or nonfiction person? This tells me everything I need to know.",
  "k2|I came in for one book. Now I'd like your number too.",
  "c2|I'd love to hear you talk about that book over a glass of wine." ] },
dogpark: { label: "Dog park", max: 2, note: "Talk to the dog first. It's the most natural opener there is.", lines: [
  "c1|Your dog has excellent taste. She went straight for mine. What's her name?",
  "w1|Our dogs are clearly hitting it off. We should get to know each other, for their sake.",
  "p1|What breed is she? She's beautiful.",
  "k1|How old is he? He has so much energy.",
  "w2|I'm going to need your number for a playdate. For the dogs. Mostly.",
  "k2|Our dogs moved fast. I'm thinking we follow their lead: dinner this weekend?" ] },
laundromat: { label: "Laundromat", max: 2, note: "Everyone's stuck waiting. Light, self-aware humor works best here.", lines: [
  "w1|Be honest: do you separate whites and colors, or are you living dangerously like me?",
  "w1|I've watched my socks spin for ten minutes. You're a much better view. Hi.",
  "p1|Do you know which dryers actually work? I've lost two dollars already.",
  "k1|Thirty-five minutes left. Want to grab a coffee next door while we wait?",
  "k2|You make laundry day look a lot better than it has any right to." ] },
transit: { label: "Train / bus", max: 2, note: "She can't easily walk away, so keep it very light and let her end it. Save the ask for when your stop comes up.", lines: [
  "c1|What are you listening to? You've been smiling at it for three stops.",
  "w1|Same train every morning, and I've never said hi. That ends today. Hi.",
  "p1|Do you know if this one stops downtown?",
  "k1|Long commute? This line is always a mess.",
  "c2|This is my stop, and I'd regret not saying it: I'd love to take you to dinner. Here's my number." ] },
farmers: { label: "Farmers market", max: 2, note: "Ask what's good. Vendors and shoppers love talking about food.", lines: [
  "c1|What are you making with those? You look like you have a plan.",
  "w1|I'm buying vegetables to feel like an adult. Any idea what to do with kale?",
  "p1|Have you tried this vendor before? I can't decide.",
  "k1|Okay, those flowers are perfect. Who are they for?",
  "k2|You have great taste in peaches. I'd like to see what else you're good at picking. Brunch?" ] },
travel: { label: "Airport / travel", max: 3, note: "Delays and lines give you time. Keep it relaxed and don't trap someone who can't walk away.", lines: [
  "c1|Where are you headed? You look like someone with a good story.",
  "w1|Our flight's delayed. I'd call it fate, but it's probably just the airline.",
  "p1|Is this gate still boarding? I'm a little lost.",
  "k1|Business trip or vacation?",
  "k2|If you're not in a rush, let me buy you a drink before boarding.",
  "c2|If you're in town for a few days, I'd love to show you the best spot for dinner.",
  "k3|I hope we're seated next to each other. Fair warning, I'll want the whole flight to get to know you." ] },

school: { label: "School (18+)", max: 1, note: "Adults only: night classes, trade school, grad programs. You'll see her every week, so keep it light and low-pressure.", lines: [
  "c1|I've been meaning to say hi all week. I'm [name]. What made you sign up for this class?",
  "c1|You always ask the question everyone else is thinking. I'd love to hear more of your take over coffee.",
  "w1|I'll trade you my notes for your honest opinion on whether any of this is on the test.",
  "w1|I need a study partner who actually does the reading. Word is that's you.",
  "p1|Want to compare notes before the exam? I learn better talking it through.",
  "p1|We keep ending up in the same group, so I figured I should introduce myself properly. I'm [name].",
  "k1|Real talk: did you follow any of that? Because I'm lost.",
  "k1*|A few of us are grabbing food after this. Come save me from their conversation." ] },
college: { label: "College", max: 3, note: "Campus life gives you repeat chances. A friendly hello today makes a bolder ask easier next week.", lines: [
  "c1|You looked like the only person in that lecture who was actually listening. What's your major?",
  "c1|I'm heading to the coffee place across campus. Walk with me?",
  "w1|Unscientific survey: best food on campus that doesn't come from a vending machine. Go.",
  "w1|I'd ask your major, but I'd rather guess. Something with a lot of reading and strong opinions?",
  "w1|My group project partner ghosted me. Would you be my emotional-support classmate?",
  "p1|Is there room in your study group? I'd like to join.",
  "k1|This party's playlist is questionable. What would you put on?",
  "k2|You look like you know where the good part of this party is. Show me?",
  "c2|I came here to study. You're making that very difficult.",
  "k2|Fair warning: if you keep smiling at me like that, I'm asking for your number.",
  "k3|Forget the party. Let's go somewhere we can actually hear each other." ] },
work: { label: "Work", max: 2, note: "Know your company policy. Never pursue someone you manage. Make one clear, easy-to-decline ask. If it's a no, it's a no for good, and you stay professional.", lines: [
  "c1|I've really enjoyed working with you on this. Would you want to grab dinner sometime, outside of work?",
  "c1|You handled that meeting better than anyone in the room. I'd like to buy you a drink and hear how you do it.",
  "p1|I'd like to get to know you outside the office. No pressure at all. If you'd rather keep it professional, I completely understand.",
  "p1|A few of us are getting drinks Friday. I'd really like it if you came.",
  "k1|This week's been brutal. Up for a drink after work?",
  "w1|If we keep running into each other in the break room by accident, we might as well do it on purpose.",
  "w2|I've officially run out of work reasons to stop by your desk. So: coffee?",
  "k2*|You're the only person here who laughs at my jokes. That's a dangerous amount of power." ] },
networking: { label: "Networking event", max: 2, note: "Lead with business, let the personal follow. Exchange cards first, then ask about meeting outside the event.", lines: [
  "p1|What brings you here tonight? I'm trying to meet at least one person who isn't selling me something.",
  "c1|You're the most interesting person I've talked to all night. Can I get your card?",
  "w1|I've done six elevator pitches tonight. Can we talk about literally anything else?",
  "k1|Is it just me, or are these name tags the worst part of every event?",
  "c2|I'd love to continue this conversation somewhere without a lanyard. Dinner this week?" ] },
volunteer: { label: "Volunteer event", max: 2, note: "Respect the cause. Chat while you work side by side, and save the ask for the end.", lines: [
  "c1|What got you involved with this group? I'm [name], it's my first time.",
  "w1|I signed up to help and immediately got outworked by you. Teach me your ways.",
  "p1|Do you volunteer here often? I'd like to come back.",
  "k1|Same shift next week? I'll bring the coffee.",
  "c2|Anyone who gives up a Saturday for this is worth getting to know better. Lunch after?" ] },

gym: { label: "Gym", max: 3, note: "Never interrupt a set. Catch her between sets, at the water fountain, or on the way out. Headphones in usually means not now.", lines: [
  "c1|I don't want to interrupt your workout, so I'll be quick. I'm [name], and I'd like to take you for a smoothie sometime.",
  "c1|I see you here every morning. That kind of discipline is impressive.",
  "w1|Settle a debate: is leg day real, or did someone invent it to sell squat racks?",
  "w1|I've been 'resting between sets' for five minutes working up the nerve to say hi.",
  "p1|Your deadlift form is really solid. Did you work with a coach?",
  "k1|Want to be gym buddies? I need someone to shame me into showing up.",
  "w2|I came over to ask for a spot. Mostly I wanted an excuse to talk to you.",
  "k2|You make it really hard to focus on my reps.",
  "c2|You clearly work hard for that. Let me buy you dinner so you can refuel.",
  "k3|You've got me breaking a sweat, and I haven't even started my workout." ] },
yoga: { label: "Yoga class", max: 3, note: "Respect the practice. Talk before or after class, never during. The lobby and the walk out are your moments.", lines: [
  "c1|That was a great class. Do you come to this one often? I'm [name].",
  "c1|You have a calm about you that I'm trying very hard to learn in there.",
  "w1|I came for inner peace and got a hamstring cramp. Want to get tea and tell me what I did wrong?",
  "p1|Can you recommend other teachers here? I'm new and trying to find the right class.",
  "k1*|Post-class smoothie? I've earned it, mostly by surviving.",
  "w2|Pretty sure I lost my balance because I was looking at you.",
  "k3|Flexible, calm and gorgeous. I'm one for three and could use private lessons." ] },
dance: { label: "Dance class", max: 3, note: "Partner rotation is built in. Be a great partner first; the conversation comes easily after.", lines: [
  "c1|You're a fantastic dancer. How long have you been taking classes?",
  "w1|Apologies in advance for your toes. I'm still learning which foot is which.",
  "p1|Would you be my partner for the practice round? You clearly know the steps.",
  "k1|Want to hit the social dance after class? I need the practice.",
  "c2|I've been hoping the rotation would land on you all night.",
  "k3|If you dance like that in class, I'd love to see you on a real dance floor." ] },
hiking: { label: "Hiking / outdoors", max: 2, note: "Trail etiquette first. A summit or a scenic overlook is the natural spot to talk.", lines: [
  "c1|Is this your first time on this trail? The view at the top is worth it.",
  "w1|You passed me on that hill like I was standing still. I'm choosing to be impressed, not embarrassed.",
  "p1|Do you know if the loop trail is open? I'm deciding whether to keep going.",
  "k1|Want a picture with the view? I'll take it, and I promise I'm good at this.",
  "k2|Hiking partner wanted: must be faster than me and willing to wait. Interested?" ] },
beach: { label: "Beach / pool", max: 3, note: "Don't hover over someone lying down. Compliment something other than the swimsuit first.", lines: [
  "c1|That book looks like the perfect beach read. Any good?",
  "w1|I'm seriously considering stealing your umbrella. You picked the best spot on the beach.",
  "p1|Would you watch my stuff for a minute? I'll return the favor.",
  "k1|Volleyball game starting down there. Want to join our team?",
  "k2|You and the sunset, both stealing the show.",
  "c2|Let me buy you a drink at the beach bar. It's too nice a day not to.",
  "k3|Careful, it's getting hot out here, and I'm not just talking about the weather." ] },
golf: { label: "Golf course / range", max: 2, note: "Never talk during a swing. The clubhouse or the 19th hole is your opening.", lines: [
  "c1|Great swing. How long have you been playing?",
  "w1|I'm here to lose balls and dignity. You look like you're here to actually play.",
  "p1|Would you want to join our group? We're a person short.",
  "k1|First round of the year? Same. Let's keep each other honest on the scorecard.",
  "k2|Drinks at the clubhouse after? Loser buys. I'll probably be buying." ] },
ski: { label: "Ski resort", max: 3, note: "Chairlift rides are short, built-in conversations. Make the most of them.", lines: [
  "c1|What's your favorite run up here? I'm still figuring this mountain out.",
  "w1|I'm a professional at falling gracefully. Any tips on the staying-upright part?",
  "p1|Is the north lift running today?",
  "k1|Hot chocolate at the lodge after this run?",
  "k2|Après-ski drink? I'll warm you up with a hot toddy.",
  "k3|After a cold day out there, I can think of better ways to warm up than the fireplace." ] },

restaurant: { label: "Restaurant", max: 3, note: "Don't interrupt a meal for long. A short compliment on your way out, or your number left with the server, is the classic move.", lines: [
  "c1|What are you having? You look like someone who orders well.",
  "w1|I'm about to order. Is there anything here I'll regret, or should I just copy you?",
  "w1|My food is taking forever, so I'm using the time to be brave. Hi.",
  "p1|Excuse me, what's that dish? It looks fantastic.",
  "p1|If you're ever back here, I'd love to share a table. Here's my number.",
  "k1|Solo dinner? Me too. Want to make it a table for two?",
  "c2|I didn't want to interrupt your dinner, but I'd kick myself if I didn't tell you that you look stunning tonight.",
  "c2|I'd love to take you to dinner. Somewhere we're actually sitting at the same table.",
  "k2|I've been trying not to look over here all night. I've failed every time.",
  "k3|Skip dessert here. I know somewhere better for it." ] },
bar: { label: "Bar", max: 4, note: "Approach from the front or side, never from behind. Ask before buying a drink, and let her order it from the bartender.", lines: [
  "c1|I'd like to buy you a drink, but I'd like to know your name first.",
  "w1|I was told to come up with a clever line. I didn't, so: hi, I'm [name].",
  "w1|My friends bet I wouldn't come talk to you. Help me win for about five minutes?",
  "w1|What are you drinking? I want to judge you a little, then order the same thing.",
  "p1|Is this seat taken? I'd like to buy you a drink, if that's alright.",
  "k1|You look like you know the bartender's best drink. What should I order?",
  "c2|You have great taste in bars. What else do you have great taste in?",
  "p2|You seem like the most interesting person here, so I'm starting with you.",
  "k2|It's loud in here, but I'd still like to talk to you. Want to find somewhere quieter?",
  "c2|I've been deciding all night whether to come over. I'm glad I did.",
  "k3|You're trouble. I can tell. I like it.",
  "k3|One drink. If I'm boring, you leave. If I'm not, we'll see where the night goes.",
  "c3|I'd love to buy you a drink. I'd love even more to be the reason you stay out late.",
  "w3|I'm not saying this drink is going to lead somewhere. I'm just saying I've cleared my schedule.",
  "k4|I'll be honest: I haven't stopped thinking about what you'd be like alone with me.",
  "c4|Let's finish these drinks and go somewhere I can kiss you properly." ] },
hotelbar: { label: "Hotel bar", max: 4, note: "People are often traveling and open to meeting someone. Read her signals and keep it relaxed.", lines: [
  "c1|In town for work or for fun?",
  "w1|I'm on my third night of room service. Talk to me before I start chatting with the minibar.",
  "p1|Can I buy you a drink? I'm in town for a conference and I don't know a soul.",
  "c2|Every hotel bar should come with someone as captivating as you.",
  "k3|I'd ask what brings you here, but I'm more interested in where the night takes us.",
  "k4|My room has a better view than this bar. Want to see it?",
  "c4|One more drink, and then I'd love to take you upstairs." ] },
winery: { label: "Winery / brewery", max: 3, note: "Tastings are slow and social. Ask her opinion on what you're both drinking.", lines: [
  "c1|Which one's your favorite so far? I want a second opinion.",
  "w1|I'm going to nod and say 'oaky' and hope nobody notices I know nothing.",
  "p1|Have you done the full flight? Is it worth it?",
  "k1|Okay, settle this: red or white?",
  "c2|I'd share a bottle of anything with you.",
  "k3|Careful, a few more of these and I'll be telling you exactly how gorgeous I think you are." ] },
cooking: { label: "Cooking class", max: 2, note: "You're working side by side. Help, joke about your mistakes, and suggest trying a recipe together.", lines: [
  "c1|Yours looks so much better than mine. What's your secret?",
  "w1|I've burned the garlic twice. I'm calling it seasoning now.",
  "p1|Want to partner up for the next dish? You clearly know what you're doing.",
  "k1|What's the best thing you've ever cooked?",
  "k2|We make a good team in the kitchen. Want to test that over dinner?" ] },

club: { label: "Concert / nightclub", max: 4, note: "It's loud. Lean in to the side, keep it short, and let the music do some of the work.", lines: [
  "c1|If you're here, you've got great taste in music. Who else should I be listening to?",
  "p1|Is this your first time seeing them live?",
  "w1|I'll dance with you, but fair warning: I have the rhythm of a filing cabinet.",
  "w1|I'm going to stand next to you and pretend I know all the words.",
  "k1|This song though. Dance?",
  "c2|Can I buy you a drink between sets?",
  "k2|Your dancing is better than everyone's in here. Teach me one move.",
  "k3|Dance with me. I'll make it worth the song.",
  "c3|You keep looking over here. I keep looking back. Let's stop pretending.",
  "k4|The way you move is making it really hard to think about anything else.",
  "c4|Let's get out of here. I want you somewhere I can actually hear you say my name." ] },
houseparty: { label: "House party", max: 4, note: "Find out who she knows here. A shared friend makes everything easier.", lines: [
  "c1|How do you know the host? I'm [name].",
  "w1|I've been hiding in the kitchen for twenty minutes. Rescue me with a conversation?",
  "p1|Do you know where they keep the drinks? I was promised drinks.",
  "k1|Who's in charge of the music? We need to talk to them.",
  "k2|You're the best thing about this party, and the snacks are really good.",
  "k3|This party's fun, but I bet we'd have more fun somewhere quieter.",
  "k4|I've wanted to kiss you since you walked in. Tell me if I should stop thinking about it." ] },
karaoke: { label: "Karaoke night", max: 3, note: "Cheer loudly for her song. Being a good audience is the opener.", lines: [
  "c1|That was a fantastic song choice. You have a great voice.",
  "w1|I'm about to murder a Whitney song. I'll need you cheering in the front row.",
  "p1|What are you singing next? I need to plan my applause.",
  "k1|Duet? I'll take the low notes.",
  "k2|After that performance, I'm officially a fan. Can I buy you a drink?",
  "k3|If you sing like that, I'd love to hear what other sounds you make." ] },
comedy: { label: "Comedy club", max: 3, note: "Shared laughter is a great connector. Talk about the show at intermission or after.", lines: [
  "c1|Your laugh is better than half the jokes tonight.",
  "w1|Were you laughing at the joke or at me trying not to spit out my drink?",
  "p1|Have you seen this comedian before?",
  "k1|Okay, that last bit was brilliant. Favorite joke so far?",
  "k2|You have the best laugh in the room. I'd like to hear more of it over a drink.",
  "k3|I'd make you laugh all night if you let me. And that's only the beginning." ] },
festival: { label: "Music festival", max: 4, note: "Everyone's in a great mood. Ask about the set she's most excited for.", lines: [
  "c1|Who are you most excited to see this weekend?",
  "w1|I lost my friends an hour ago. Can I join your crew until they come back? Or forever?",
  "p1|Do you know what time the headliner goes on?",
  "k1|Okay, your outfit wins the festival. Who did it?",
  "k2|Want to watch the next set together? I'll find us a good spot.",
  "k3|Festival rule: you dance with the most interesting person you see. That's you.",
  "k4|Let's skip the next set. I'd rather spend it getting a lot closer to you." ] },
casino: { label: "Casino", max: 4, note: "Celebrate her wins, commiserate her losses. Don't distract someone mid-hand.", lines: [
  "c1|You look like you know what you're doing at this table.",
  "w1|I'm down forty dollars and I'm hoping you're my lucky charm.",
  "p1|Is this table's minimum always this high?",
  "k1|Blackjack or roulette? I need someone to decide for me.",
  "k2|Feeling lucky tonight? Because I am, now that you're here.",
  "k3|Let's cash out and see if our luck holds somewhere a little more private.",
  "c4|I'd bet everything on how good tonight could be with you." ] },
wedding: { label: "Wedding", max: 3, note: "Everyone's in a good mood and everyone has a connection to the couple. That's your built-in topic.", lines: [
  "c1|How do you know the couple? I'm [name], from the groom's side.",
  "c1|Would you like to dance?",
  "w1|Bride's side or groom's side? Choose carefully. I need to know if we're rivals.",
  "w1|I've been told I have to dance at least once. Save me from doing it alone?",
  "p1|That was a beautiful ceremony. How do you know them?",
  "k1|This open bar is dangerous. What are you drinking?",
  "c2|Save me the last dance.",
  "k3|Save me the last dance. And maybe the after-party." ] },
sports: { label: "Sporting event", max: 3, note: "Shared excitement is your best friend. A big play is a natural moment to turn and talk.", lines: [
  "c1|Who are you cheering for? I want to make sure we're on the same side.",
  "c1|You know this game better than the guys in front of us. I'd love to hear your breakdown over a drink after.",
  "w1|Honestly, I'm here for the snacks. Explain what's happening and I'll buy you a beer.",
  "w1|If we lose, I'll need someone to commiserate with. If we win, someone to celebrate with. Either way, you're hired.",
  "p1|Season tickets? I keep seeing you at these.",
  "k1|That call was terrible, right? Tell me I'm not crazy.",
  "k2|Win or lose, I want to take you out after this.",
  "w2|You're louder than the whole section, and somehow that's the most attractive thing in this stadium.",
  "k3|Forget the score. I'm more interested in what happens after the game." ] },
carshow: { label: "Car show", max: 3, note: "Ask about the cars. If she knows more than you, say so. People love explaining their passion.", lines: [
  "c1|Which one here would you take home if you could? I want to know your taste.",
  "c1|You clearly know your cars. What drew you to this one?",
  "w1|I'm trying to look like I know what I'm talking about. Is that a V8, or am I about to embarrass myself?",
  "p1|Is this yours? The restoration is beautiful. How long did it take?",
  "k1|Classic or modern? Choose wisely, this matters.",
  "w2|Everyone here is looking at the cars. I'm looking at the person who knows more about them than I do.",
  "c2|Nice lines on that one. You're still the best-looking thing here.",
  "k3|Pick any car in this lot. You and me, a long drive, no plans." ] },
museum: { label: "Museum / art gallery", max: 2, note: "Ask what she thinks of the piece in front of you. Opinions make great conversation.", lines: [
  "c1|What do you see in this one? I've been staring at it for five minutes.",
  "w1|I'm pretty sure I could paint that, but I'm also pretty sure I'm wrong.",
  "p1|Have you seen the new exhibit upstairs? Is it worth it?",
  "k1|Okay, favorite piece in the whole place. Go.",
  "c2|You've got a great eye. I'd love to hear more of your opinions over coffee." ] },
cruise: { label: "Cruise / resort", max: 4, note: "Vacation mode lowers everyone's guard. Keep it fun and respect a no just as you would at home.", lines: [
  "c1|Is this your first time on this trip? What's been your favorite part?",
  "w1|I've eaten at the buffet four times today. I need a better hobby. Want to be it?",
  "p1|Are you doing the excursion tomorrow? I'm trying to decide.",
  "k1|Sunset drinks on the top deck?",
  "k2|Vacation rule: say yes to everything. So, dinner with me?",
  "k3|What happens on vacation stays on vacation. Want to find out what happens?",
  "k4|My balcony has the best view on the ship. I'd love to show it to you tonight." ] },

datingapp: { label: "Dating app", max: 4, note: "Reference something specific from her profile. Generic 'hey' messages get ignored.", lines: [
  "c1|Your travel photos are incredible. Which trip is the one you'd do again tomorrow?",
  "w1|Your dog is clearly the star of your profile. Does he come as a package deal?",
  "w1|I was going to send 'hey,' but you deserve better than that. So: hi, what's your go-to karaoke song?",
  "p1|Your profile says you love hiking. Got a favorite trail I should try?",
  "k1|Two truths and a lie. You go first.",
  "k2|Okay, that smile in your third photo should come with a warning.",
  "c2|I'd rather hear about your day in person. Drink this week?",
  "k3|Your photos are dangerous. I've been staring way too long.",
  "w3|I'm great at texting, but I'm better in person. Want to test that theory?",
  "k4|I'll be upfront: I'm attracted to you, and I'd like to see where that goes tonight.",
  "c4|Let's skip the small talk. Tell me what you're looking for, and I'll tell you what I'd like to do with you." ] },
dm: { label: "Instagram / social DM", max: 3, note: "Reply to a story with something specific. Never open by commenting on her body.", lines: [
  "c1|That photo from your trip is stunning. Where was that?",
  "w1|I've watched your story about that restaurant three times. Is it as good as it looks?",
  "p1|Love your work. How did you get into photography?",
  "k1|Okay, I need the name of that coffee place in your story.",
  "k2|Your stories always make my day. I'd love to hear the full versions over a drink.",
  "k3|You can't post photos like that and expect me to stay quiet." ] },

swingers: { label: "Swingers club", max: 4, note: "Consent is everything here. Approach couples together, follow house rules, ask before anything, and accept a no instantly and graciously.", lines: [
  "c1|Hi, I'm [name]. First time here, or are you regulars? I'd love to buy you both a drink.",
  "p1|I'm new and still learning the etiquette. Mind if I introduce myself?",
  "k1|First time? It's mine, and I'm doing my best not to look nervous.",
  "c2|You two have great energy. Would you be open to some company?",
  "w2|I've been working up the nerve for twenty minutes. In this place, that's a little embarrassing.",
  "w2|I'm told the first rule here is communication, so I'll communicate: I think you're stunning.",
  "p2|What are you two looking for tonight? I want to be sure I respect your boundaries.",
  "k3|Tell me what you're into. I'm a very good listener.",
  "c3|I'd like to get to know you a lot better tonight, if you're both interested.",
  "k4|I'd love to join you two tonight. Tell me what you'd enjoy and what's off-limits.",
  "c4|You're incredibly sexy, and I'd love to show you how much, if you both want that." ] },
strip: { label: "Strip club", max: 4, note: "Dancers are at work. Tip well, be polite, never touch without permission, and don't expect a phone number. Enjoy the conversation for what it is.", lines: [
  "c1|You're an incredible dancer. How long have you been doing this?",
  "c1|Honestly, I'd enjoy the conversation as much as a dance. Can I buy some of your time?",
  "w1|I'm terrible at this, so I'm going to tip generously and hope that counts as charm.",
  "p1|What's your stage name? I'd like to request you next time.",
  "k1|Long night? Sit down for a minute and I'll buy you a drink.",
  "k2|I've been hoping you'd come over here all night.",
  "c3|You've got the whole room watching you. I'd like a private dance.",
  "k4|You're the sexiest woman in this room, and I'd happily spend my whole night's budget proving I mean it." ] }
},

TRAIT_GROUPS: [
  { title: "Face & features", items: ["smile", "eyes", "freckles", "dimples", "glasses", "lips", "makeup"] },
  { title: "Body art & accessories", items: ["tattoos", "piercings", "jewelry", "nails"] },
  { title: "Hair", items: ["curly", "longhair", "redhead", "blonde", "brunette", "shorthair", "shaved", "braids", "naturalhair", "colorhair", "silver"] },
  { title: "Build & height", items: ["petite", "tall", "slim", "curvy", "thick", "athletic", "plussize"] },
  { title: "Age", items: ["younger", "mature"] },
  { title: "Background & culture", items: ["accent", "cultural"] },
  { title: "Clothing & style", items: ["dressed", "goingout", "sundress", "heels", "business", "uniform", "athleisure", "streetwear", "bandtee", "goth", "country", "preppy", "jersey", "boho"] },
  { title: "Vibe & personality", items: ["shy", "confident", "bubbly", "mysterious", "nerdy", "funny", "bookish", "artsy"] }
],

TRAITS: {
smile: { label: "Great smile", lines: [
  "c1|You have a great smile. I wanted to tell you before I lost my nerve.",
  "w1|Whatever you just laughed at, I need to hear it.",
  "k1|Your laugh carries across the whole room. It's the best sound in here.",
  "k2|That smile is going to get me in trouble.",
  "k3|I'd love to find out what else makes you smile like that." ] },
eyes: { label: "Striking eyes", lines: [
  "c1|I'm sorry, I have to ask: what color are your eyes? I can't tell from here.",
  "w1|I forgot what I was going to say. It's your eyes' fault.",
  "c2|You have the kind of eyes that make it hard to look anywhere else.",
  "k3|Keep looking at me like that and I'm going to have to do something about it." ] },
freckles: { label: "Freckles", lines: [
  "c1|You have beautiful freckles.",
  "w1|I tried counting your freckles from across the room. I lost count, so I came over to start again.",
  "k3|I'd like to get close enough to count every one of those freckles." ] },
dimples: { label: "Dimples", lines: [
  "c1|Those dimples should be illegal. You have a wonderful smile.",
  "w1|I'm going to keep telling bad jokes just to see those dimples again.",
  "k2|Those dimples are my new favorite thing in this room." ] },
glasses: { label: "Glasses", lines: [
  "c1|Those frames really suit you.",
  "w1|Those glasses make you look like you've read everything, and I'm nervous you'll quiz me.",
  "p1|Great frames. Where'd you get them? I'm due for new ones.",
  "k2|Glasses on or off, I'm guessing you look great both ways.",
  "k3|I'd love to be the reason you take those glasses off later." ] },
lips: { label: "Bold lipstick", lines: [
  "c1|That color is perfect on you.",
  "w1|That lipstick is braver than anything I've done all week.",
  "c2|I've been trying not to stare at your lips. I'm not doing well.",
  "k3|That lipstick looks like it's meant to be kissed off.",
  "k4|I keep imagining what that lipstick would look like on me." ] },
makeup: { label: "Striking makeup", lines: [
  "c1|Your makeup is stunning. That takes real artistry.",
  "w1|I can barely match my socks, and you did that with your eyeliner. Respect.",
  "k2|You look like you're about to steal someone's heart. Is it mine?" ] },
tattoos: { label: "Tattoos", lines: [
  "c1|Your tattoos are beautiful. Is there a story behind that one?",
  "w1|I've been trying to read your tattoo for five minutes without looking creepy. I've failed. What does it say?",
  "p1|That's incredible linework. Who's your artist?",
  "k1|Okay, which one hurt the most?",
  "k3|I'd love to find out how many more tattoos you've got.",
  "k4|I want a private tour of every tattoo you have." ] },
piercings: { label: "Piercings", lines: [
  "c1|That's a striking look. It really suits you.",
  "w1|You look like you'd win every argument, and I'm a little intimidated. Hi.",
  "k1|Where'd you get that done? It's really well placed.",
  "k2|You've got some edge to you. I like it.",
  "k3|I'm curious which piercings I can't see." ] },
jewelry: { label: "Statement jewelry", lines: [
  "c1|That necklace is gorgeous. Is there a story behind it?",
  "w1|Your jewelry has better taste than my entire apartment.",
  "k2|You'd make anything look good, but those earrings are a great choice." ] },
nails: { label: "Done nails", lines: [
  "c1|Your nails are beautiful. Who does them?",
  "w1|Those nails look like they could win an argument for you.",
  "k3|I'd love to feel those nails down my back." ] },
curly: { label: "Curly hair", lines: [
  "c1|Your hair is gorgeous. I've been trying not to stare.",
  "w1|I'm guessing your hair has its own weather forecast. It's winning today.",
  "k1|Your curls are amazing. Is it always this good, or is today special?",
  "k3|I'd love to run my fingers through that hair." ] },
longhair: { label: "Long hair", lines: [
  "c1|Your hair is beautiful. It suits you perfectly.",
  "w1|I'm guessing you've been asked about shampoo commercials. I'll ask your name instead.",
  "k3|I'd love to see that hair spread out on my pillow." ] },
redhead: { label: "Red hair", lines: [
  "c1|That color is stunning on you.",
  "w1|I promise I won't make a single ginger joke. I just came to say hello.",
  "k2|You've got fire. In the hair and in the eyes.",
  "k3|I'm guessing the fire doesn't stop at the hair." ] },
blonde: { label: "Blonde", lines: [
  "c1|Your hair catches the light every time you laugh. It's beautiful.",
  "w1|I promise not to make a single blonde joke. You look way too smart for that.",
  "k2|You're glowing tonight. It's hard to look away." ] },
brunette: { label: "Brunette", lines: [
  "c1|Your hair is gorgeous. That color is so rich.",
  "w1|I've always had a weakness for brunettes. Today it's officially a problem.",
  "k2|Dark hair, great smile. I'm in trouble." ] },
shorthair: { label: "Short hair", lines: [
  "c1|Not many people can pull off short hair. You make it look effortless.",
  "w1|That haircut says you make decisions. I respect that a lot.",
  "k3|That cut shows off your neck. That's not fair to the rest of us." ] },
shaved: { label: "Shaved head", lines: [
  "c1|It takes real confidence to wear your hair like that. It's stunning on you.",
  "w1|You look like you could lead a rebellion, and I'd sign up.",
  "k2|Bold looks good on you. Really good." ] },
braids: { label: "Braids / locs", lines: [
  "c1|Your hair is beautiful. Whoever did those braids is an artist.",
  "w1|Your hair has more patience in it than I've had my entire life. It looks amazing.",
  "k1|Love your hair. That style really suits you.",
  "k2|You walked in looking like royalty, and you know it." ] },
naturalhair: { label: "Natural hair / afro", lines: [
  "c1|Your hair is stunning. It frames your face perfectly.",
  "w1|Your hair has more volume than my whole personality. I love it.",
  "k2|You're glowing. That hair, that smile, all of it." ] },
colorhair: { label: "Dyed / bright hair", lines: [
  "c1|That color is bold, and it suits you perfectly.",
  "w1|If the hair matches the personality, you're the most fun person here.",
  "k1|Okay, the hair. What made you go for that color?",
  "k2|Anyone who wears that color owns the room. You do." ] },
silver: { label: "Silver / gray hair", lines: [
  "c1|Your silver hair is striking. You wear it beautifully.",
  "w1|You make gray hair look like a power move. Teach me.",
  "k2|Elegant and gorgeous. You turned every head when you walked in." ] },
petite: { label: "Petite", lines: [
  "c1|You've got a big presence. I noticed you the second you walked in.",
  "w1|I'll reach the top shelf, you handle the conversation. Fair trade?",
  "k2|Small and dangerous. I can tell.",
  "k3|I bet you're a lot of fun to pick up and carry." ] },
tall: { label: "Tall", lines: [
  "c1|You carry yourself beautifully.",
  "w1|I bet people ask you about basketball all the time. I'm going to ask your name instead.",
  "k2|I love a woman who can look me straight in the eye.",
  "k3|Those legs go on forever, and I'd like to find out where they end." ] },
slim: { label: "Slim", lines: [
  "c1|You look elegant tonight. That outfit is perfect on you.",
  "w1|You make standing at a bar look like a photo shoot.",
  "k2|You look amazing. I've been trying to come up with something smarter to say than that." ] },
curvy: { label: "Curvy", lines: [
  "c1|That dress was made for you. You look incredible.",
  "w1|I was going to play it cool, but you walked by and I forgot how.",
  "k3|You look incredible, and I'm having a very hard time being subtle about it.",
  "k4|Every curve in that dress is driving me crazy." ] },
thick: { label: "Thick", lines: [
  "c1|You've got amazing confidence. It shows the second you walk in.",
  "w1|You walked past and I forgot how to hold my drink.",
  "k3|You're built like a dream, and I'm wide awake.",
  "k4|I've been trying to behave since you walked in. You're making it very hard." ] },
athletic: { label: "Athletic", lines: [
  "c1|You look strong and confident. How do you train?",
  "w1|You look like you could beat me at any sport. Please don't. My ego is fragile.",
  "p1|Do you compete? You have an athlete's build.",
  "k2|Strong looks good on you. Really good.",
  "k3|I bet you've got stamina. I'd love to find out." ] },
plussize: { label: "Full-figured", lines: [
  "c1|You have amazing style. Everything about that outfit works.",
  "w1|You walked in with so much confidence that I forgot what I was saying.",
  "k1|Love your energy. You light up the room.",
  "k2|You're gorgeous and you know it. That's the most attractive thing in here.",
  "k4|You look incredible, and I'd love to show you how much I mean that." ] },
younger: { label: "Younger than you", lines: [
  "c1|I'll be honest, I'm probably a few years older than you. I'd still love to buy you a coffee.",
  "w1|Help me out: is this music still cool, or am I officially old?",
  "k2|You've got an energy that makes me feel ten years younger." ] },
mature: { label: "Older than you", lines: [
  "c1|You have an elegance that the rest of this room is trying very hard to copy.",
  "w1|You look like you have stories that would put mine to shame. Tell me one.",
  "c2|Confidence like yours only comes with experience. It's incredibly attractive.",
  "k3|I'd love for you to teach me a thing or two." ] },
accent: { label: "Accent / other language", lines: [
  "c1|I love your accent. Where are you from?",
  "w1|I'm going to keep asking you questions so I can keep hearing your accent. Is that weird? It's a little weird.",
  "p1|Was that another language I heard you speaking? I've always wanted to learn one properly.",
  "k1|Teach me one phrase in your language. Something I can't embarrass myself with.",
  "k2|Say something in your language. I don't even care what it means.",
  "k3|Whisper something to me in your language. I'll figure out what it means later." ] },
cultural: { label: "Cultural jewelry / attire", lines: [
  "c1|That's a beautiful piece. Does it have a special meaning?",
  "w1|Your outfit has more history than my whole wardrobe. Tell me about it.",
  "p1|That design is stunning. Is it traditional?",
  "c2|You wear that with so much pride. It looks beautiful on you." ] },
dressed: { label: "Dressed up", lines: [
  "c1|You look stunning tonight. What's the occasion?",
  "w1|You're dressed far too well for this place. Where are you actually supposed to be?",
  "c2|You look incredible in that. I'd love to take you somewhere that deserves the outfit.",
  "k3|That outfit is gorgeous. I bet it looks even better on my floor." ] },
goingout: { label: "Going-out outfit", lines: [
  "c1|You look amazing tonight. Big night out?",
  "w1|You're clearly the main character tonight. Can I be in a scene?",
  "k2|That outfit should come with a warning. I'm not responsible for staring.",
  "k3|You dressed to turn heads tonight. Mine hasn't turned back.",
  "k4|I can't stop thinking about getting you out of that outfit." ] },
sundress: { label: "Sundress", lines: [
  "c1|That dress is perfect for today. You look lovely.",
  "w1|You look like summer showed up early.",
  "k2|You in that dress is the best part of my day." ] },
heels: { label: "Heels", lines: [
  "c1|You walk in those like you were born in them. Impressive.",
  "w1|I couldn't walk five steps in those. You're my hero.",
  "k3|Those heels are making it really hard to concentrate." ] },
business: { label: "Business attire", lines: [
  "c1|You look like you just closed a big deal. Let me buy you a drink to celebrate.",
  "w1|You look like you're about to fire someone, and I'm a little worried it's me.",
  "p1|Long day at the office? What do you do?",
  "k2|The power suit is working. On me, at least.",
  "k3|I'd love to see you let your hair down after a day like that." ] },
uniform: { label: "Work uniform / scrubs", lines: [
  "c1|Thank you for what you do. Long shift?",
  "w1|You look like you've saved at least three lives today. I've answered two emails.",
  "p1|Are you a nurse? My sister's one. It's an incredible job.",
  "k2|Off the clock soon? I'd love to buy you a well-earned drink." ] },
athleisure: { label: "Casual / athleisure", lines: [
  "c1|You make casual look effortless.",
  "w1|You're the only person who looks good in workout clothes outside a gym. Teach me.",
  "k1|Coming from the gym, or just living the comfy life?",
  "k3|Those leggings should be illegal. I mean that as a compliment." ] },
streetwear: { label: "Streetwear / sneakers", lines: [
  "c1|Your style is so sharp. Where do you shop?",
  "w1|Your sneakers cost more than my car, and they look better too.",
  "k1|Okay, those kicks. Limited release?",
  "k2|Great style, great energy. I had to come say hi." ] },
bandtee: { label: "Band tee / vintage", lines: [
  "c1|Great shirt. Have you seen them live?",
  "w1|Great band shirt. Settle something for me: what's their best album?",
  "k1|Where'd you find that? Vintage?",
  "k2|Good taste in music and that look? I'm in trouble." ] },
goth: { label: "Goth / alt", lines: [
  "c1|Your style is incredible. It really suits you.",
  "w1|You look like you know where all the best haunted places in town are. Show me?",
  "k2|Dark, mysterious and gorgeous. I'm curious.",
  "k3|You look like you'd be a beautiful kind of trouble." ] },
country: { label: "Cowgirl / country", lines: [
  "c1|Those boots are great. Do you ride, or are they just for looks?",
  "w1|I'm guessing you could two-step me right off this floor.",
  "k2|Save me a dance, cowgirl.",
  "k3|You look like you know how to handle a wild ride." ] },
preppy: { label: "Preppy / polished", lines: [
  "c1|You look so put together. I feel underdressed just standing here.",
  "w1|You look like you have your life together. Teach me your ways.",
  "k2|Polished and gorgeous. I'd love to see your wild side too." ] },
jersey: { label: "Team jersey", lines: [
  "c1|Great team. You clearly have good taste.",
  "w1|Nice jersey. I need to know: real fan situation or fashion situation?",
  "k2|You make that jersey look better than the players do." ] },
boho: { label: "Boho / free-spirited", lines: [
  "c1|Your style is so unique. Where do you find your pieces?",
  "w1|You look like you've got great travel stories. Tell me the best one.",
  "k1|Love the look. Are you an artist?",
  "k2|You've got a free-spirit thing going on, and it's very attractive." ] },
shy: { label: "Seems shy", lines: [
  "c1|I don't want to bother you. I just wanted to say hi, and that you have a lovely smile.",
  "w1|I'm a little nervous too, if that helps at all.",
  "p1|I'll keep this short. I'm [name], and I'd like to get to know you. No pressure.",
  "k1|The quiet ones are always the most interesting. What's your story?",
  "c2|I've wanted to talk to you all night. I'm glad I finally did." ] },
confident: { label: "Clearly confident", lines: [
  "c1|You walked in like you owned the place. I wanted to meet the person who does that.",
  "w1|You seem like someone who'd tell me if this line is bad. So, how am I doing?",
  "p1|You don't seem like a small-talk person, so I'll skip it. I'm [name], and I'd like to take you out.",
  "k1|You're clearly the most fun person here. What's the plan tonight?",
  "k3|I like a woman who knows what she wants. Do you?",
  "k4|You look like a woman who takes what she wants. I'm hoping that's me." ] },
bubbly: { label: "Bubbly / outgoing", lines: [
  "c1|Your energy is contagious. The whole room's in a better mood since you got here.",
  "w1|You've talked to everyone in here except me. I'm taking it personally. Hi.",
  "k2|You're the most fun person here, and I'd like to be in on it." ] },
mysterious: { label: "Mysterious / reserved", lines: [
  "c1|You seem like the most interesting person in this room, and you haven't said a word yet.",
  "w1|I've built an entire backstory for you from across the room. Want to hear it, or tell me the real one?",
  "k3|I'd like to find out what you're thinking about. I'm hoping it's me." ] },
nerdy: { label: "Nerdy / gamer", lines: [
  "c1|What are you into? You look like you'd have a great answer.",
  "w1|Important question before we go further: favorite video game of all time?",
  "k2|Smart, funny and gorgeous. Pick a co-op game and I'll be your player two.",
  "k3|Player two has entered the game. Want to see what other levels we can unlock?" ] },
funny: { label: "Funny", lines: [
  "c1|You're the funniest person here, and I'd like to hear more.",
  "w1|I've laughed at three of your jokes from over here. Please let me hear the rest up close.",
  "k2|Funny and gorgeous is an unfair combination." ] },
bookish: { label: "Bookish / reading", lines: [
  "c1|What are you reading? You seem completely lost in it.",
  "w1|Don't tell me the ending. Just tell me if it's worth it.",
  "k2|I'd like to be the plot twist in your day." ] },
artsy: { label: "Artsy / creative", lines: [
  "c1|You look like you make things. What's your medium?",
  "w1|My art career peaked with stick figures. Tell me what you create.",
  "k2|Creative and gorgeous. I'd love to see your work, and to take you to dinner." ] }
},

SITUATIONS: {
  alone: { label: "Alone", max: 4, tip: "The easiest approach. Keep it brief, introduce yourself, and give her an easy way out. That makes her more likely to stay.", lines: [] },
  looked: { label: "She looked at you", max: 4, tip: "Eye contact plus a smile is your green light. Go within ten seconds, before you overthink it.", lines: [
    "k1|I saw you look over, so I figured I'd come say hi before I overthought it.",
    "w1|We've made eye contact three times now. I think that means we're supposed to talk.",
    "k2|You've been looking at me. I've been looking back. I'm [name].",
    "k3|Keep looking at me like that and I'll stop pretending I don't want to kiss you." ] },
  approached: { label: "She approached you", max: 4, tip: "She did the hard part. Be warm, match her energy, and make the next move yourself.", lines: [
    "c1|I'm glad you came over. I was trying to work up the nerve to do the same.",
    "w1|You beat me to it. I had a whole speech planned.",
    "k2|Best thing that's happened all night, and it's only nine.",
    "k3|You came over here, so now you're stuck with me for the rest of the night." ] },
  friend: { label: "With a friend", max: 4, tip: "Win the friend first. Talk to both of them, then turn to her. Never leave her friend standing alone.", lines: [
    "c1|I don't want to crash your night, but I'd regret not saying hi. I'm [name].",
    "w1|Quick question for you both, and you have to be honest. Settle a debate for me?",
    "k1*|Mind if I steal your friend for five minutes? I'll bring her back, promise." ] },
  group: { label: "With a group", max: 3, tip: "Approach the group, not just her. Be friendly to everyone, and if one of her friends is wary, win that person over.", lines: [
    "k1|You all look like you're having the most fun in here. Mind if I join for a minute?",
    "w1|I need an impartial jury. Can I borrow your group for one quick question?" ] },
  mutual: { label: "Met through friends", max: 4, tip: "You already have a shared connection. Use it, then make it about the two of you.", lines: [
    "c1|[Friend] has told me a lot about you. All good, I promise.",
    "w1|So you're the famous friend I keep hearing about. Live up to the hype.",
    "k2|I'm going to have to thank [Friend] for this introduction." ] },
  regular: { label: "You see her often", max: 3, tip: "You've got repeat chances, so start small. A hello this week makes a real ask easy next week.", lines: [
    "c1|We keep running into each other. I'm [name]. It's about time I introduced myself.",
    "w1|At this point we're basically neighbors. I should probably know your name.",
    "k2|I look forward to seeing you here more than I'd like to admit." ] },
  hurry: { label: "She's in a hurry", max: 2, tip: "Respect her time. One sentence, your number, and let her go.", lines: [
    "p1|I can see you're in a rush, so I'll be quick: I'd love to take you for coffee. Here's my number.",
    "c2|I won't keep you. I just had to say you made my day by walking past." ] },
  busy: { label: "Headphones / busy", max: 2, tip: "Headphones or deep focus usually mean not now. A smile or a small wave is enough. If she takes them out, that's your opening.", lines: [
    "p1|Sorry to interrupt, I'll be quick. I'd kick myself if I didn't say hi." ] },
  working: { label: "She's working there", max: 2, tip: "She's paid to be friendly, so friendliness isn't interest. Be brief, tip well, leave your number once, and don't linger or ask again.", lines: [
    "c1|You've made my night better. If you'd ever want to grab a drink when you're off the clock, here's my number. No pressure.",
    "w1|I'll leave a good tip either way. I'll also leave my number, which you can feel free to ignore." ] },
  family: { label: "With family", max: 1, tip: "Keep it short, clean and friendly. Be polite to her family. One respectful ask, then let her come to you.", lines: [
    "c1|Sorry to interrupt your family time. I just wanted to say hi. If you'd ever like to grab coffee, here's my number.",
    "p1|I didn't want to intrude, but I'd regret not introducing myself. I'm [name]." ] },
  kids: { label: "With her kids", max: 1, tip: "She's in parent mode. Be kind to the kids, keep it low-pressure, and make it easy for her to follow up later.", lines: [
    "k1|Your kids are hilarious. You're clearly doing something right.",
    "p1|Here's my number, if you'd ever like an adult conversation over coffee." ] },
  partner: { label: "With her boyfriend", restricted: true, max: 1, tip: "She's taken. Don't hit on her. If you say anything, make it one genuine compliment that both of them can enjoy, then walk away.", lines: [
    "c1|Sorry to interrupt. You two make a great-looking couple. Enjoy your night.",
    "p1|I just wanted to say I love your style. Have a great night, both of you.",
    "w1|Settle a quick bet for me and my friends: is this place worth coming back to? Thanks, have a good one." ] },
  ring: { label: "Wearing a wedding ring", restricted: true, max: 1, tip: "A ring usually means she's married. Unless you're at a venue where couples are openly looking (like a swingers club, approached as a couple), keep it friendly and move on.", lines: [
    "c1|Whoever gave you that ring is a lucky person. Have a great night.",
    "p1|Love your style. Enjoy the rest of your evening." ] }
},

TIPS: [
  ["Lead with presence", "Stand tall, slow down and keep your voice relaxed. How you say it matters more than the words."],
  ["Match the heat to the moment", "Start one level cooler than you think. If she leans in, laughs and flirts back, you can turn it up. You can't take back a line that was too much."],
  ["Use her name", "Once she tells you her name, use it once or twice. It makes the conversation feel personal."],
  ["Ask, then listen", "Every good line ends in a question or an invitation. Then actually listen to the answer."],
  ["Read the signals", "Short answers, turning away, or checking her phone mean wrap it up. Smiling, asking questions back and leaning in mean keep going."],
  ["Take no gracefully", "\"No worries, enjoy your night\" and walk away. How you handle a no is what people remember."],
  ["Compliment choices first", "Praise what she chose: her style, her taste, her laugh, her book. Comments on her body work only once there's mutual flirting."],
  ["Steamy lines need consent", "Save Steamy for places and moments where she's clearly flirting back. Said to a stranger out of nowhere, it reads as harassment, not confidence."],
  ["Curiosity beats stereotypes", "Never open with assumptions about her race or background. Ask about her story and let her tell it."],
  ["Online, be specific", "Reference something from her profile or story. Specific messages get replies; generic ones get ignored."],
  ["Have an exit and a close", "Ask for her number or suggest a plan within a few minutes, then leave on a high note."]
]
};
