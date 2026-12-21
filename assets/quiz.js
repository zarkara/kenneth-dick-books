// Builder or Licensed Pro? A 12-question self-reflection quiz.
// Everything runs in the visitor's browser. Answers are never sent or stored.
const TRAITS = {
  risk:      { name: "Appetite for risk",        low: "Prefers a sure thing",      high: "Will take a chance" },
  ambiguity: { name: "Comfort without a map",    low: "Likes clear steps",         high: "Fine with not knowing" },
  invent:    { name: "Urge to invent",           low: "Uses what already works",   high: "Wants to make it new" },
  initiative:{ name: "Self-starting",            low: "Waits to see",              high: "Moves first" },
  autonomy:  { name: "Need to set the rules",    low: "Values a set standard",     high: "Wants to write the rules" },
};
// dir: +1 means agreeing points toward the Builder pole, -1 toward the Licensed Pro pole.
const QUESTIONS = [
  { t: "risk",       dir:  1, q: "I'd take a chance on something that might fail if the upside is big." },
  { t: "ambiguity",  dir: -1, q: "I do my best work when I have clear steps to follow." },
  { t: "invent",     dir:  1, q: "I'd rather invent my own way of doing something than use a method that already works." },
  { t: "initiative", dir:  1, q: "I usually start on things before anyone asks me to." },
  { t: "autonomy",   dir:  1, q: "I'd rather make the rules than follow them, even if that means owning the mistakes." },
  { t: "grit",       dir:  1, q: "I finish what I start, even when it gets boring." },
  { t: "risk",       dir: -1, q: "I'd choose a smaller, steady income over a bigger one that might never arrive." },
  { t: "ambiguity",  dir:  1, q: "Not knowing how something will turn out bothers me less than it bothers most people." },
  { t: "invent",     dir: -1, q: "When something works, I see little reason to change it." },
  { t: "initiative", dir: -1, q: "I tend to wait and see how things develop before I act." },
  { t: "autonomy",   dir: -1, q: "I like having a recognized standard that tells me I'm doing the job right." },
  { t: "grit",       dir:  1, q: "When I'm working toward something hard, I make a plan and stick to it." },
];
const OPTIONS = ["Strongly disagree", "Disagree", "In between", "Agree", "Strongly agree"];
const READS = {
  risk:       ["A steady, predictable income matters to you. A licensed path fits that: the work and the pay are understood before you begin.", "You weigh risk case by case. You could carry some uncertainty if the foundations are secure.", "You can live with the chance of losing. That is the price of admission for building something new."],
  ambiguity:  ["You do your best work with a clear set of steps. Licensing gives you exactly that: a course, an exam and a defined job.", "You like a plan but can improvise when it runs out.", "An unclear road doesn't rattle you. Founders spend most of their time there."],
  invent:     ["You trust what is proven. A profession with an established method lets you get good at it quickly.", "You'll improve a method when you see a reason to, without needing to reinvent it.", "You want to make things that don't exist yet. That energy is hard to satisfy inside a fixed procedure."],
  initiative: ["You prefer to watch before you move. A structured path tells you what the next move is.", "You start things when the case is clear.", "You go first. Nobody has to ask you, which is what self-employment of either kind depends on."],
  autonomy:   ["An outside standard reassures you that you're doing the job right. A license is that standard, and clients trust it.", "You're happy inside a framework as long as you have room to decide how.", "You want to set the terms and you accept owning the mistakes. That is the founder's bargain."],
};
const RESULTS = [
  { max: 40, type: "The Licensed Pro", line: "A proven path suits you, and that is a strength.",
    body: "Your answers lean toward structure, clear standards and dependable income. The licensed route was built for people like you: learn a defined body of knowledge, pass an exam, and start earning under a credential that clients already trust. The risk is lower because the method is known. The effort goes into mastering it." },
  { max: 59, type: "The Licensed Builder", line: "Start with a credential, then build on top of it.",
    body: "Your answers sit between the two paths. Many people here do best in sequence: earn a license first, so there is income and credibility under your feet, then use that base to try something of your own. A license doesn't close the door on building. It pays for the attempt." },
  { max: 100, type: "The Builder", line: "You're drawn to making something of your own.",
    body: "Your answers lean toward risk, invention and setting your own terms. That is the entrepreneurial profile: more uncertainty, more effort, and no guarantee of a payoff. A license can still be worth having. It gives you income while your idea is young, and a fallback that makes bigger risks easier to take." },
];

const $ = (s) => document.querySelector(s);
const answers = new Array(QUESTIONS.length).fill(null);
let i = 0;

function showQuestion() {
  const item = QUESTIONS[i];
  $("#q-count").textContent = "Question " + (i + 1) + " of " + QUESTIONS.length;
  $("#bar").style.width = Math.round((i / QUESTIONS.length) * 100) + "%";
  $("#q-legend").textContent = item.q;
  const scale = $("#q-scale");
  scale.innerHTML = "";
  OPTIONS.forEach((label, v) => {
    const l = document.createElement("label");
    const r = document.createElement("input");
    r.type = "radio"; r.name = "answer"; r.value = String(v + 1); r.checked = answers[i] === v + 1;
    r.addEventListener("change", () => { answers[i] = v + 1; $("#next").disabled = false; });
    l.append(r, document.createTextNode(label));
    scale.append(l);
  });
  $("#back").disabled = i === 0;
  $("#next").disabled = answers[i] === null;
  $("#next").textContent = i === QUESTIONS.length - 1 ? "See my result" : "Next";
  $("#q-legend").focus();
}

function score() {
  const sums = {}, counts = {};
  QUESTIONS.forEach((item, k) => {
    const raw = answers[k];                                  // 1..5
    const toward = item.dir === 1 ? raw : 6 - raw;           // 1..5 toward Builder (or toward follow-through)
    sums[item.t] = (sums[item.t] || 0) + toward; counts[item.t] = (counts[item.t] || 0) + 1;
  });
  const pct = (t) => Math.round(((sums[t] / counts[t]) - 1) / 4 * 100);
  const traits = Object.keys(TRAITS).map((t) => ({ key: t, value: pct(t) }));
  const overall = Math.round(traits.reduce((a, b) => a + b.value, 0) / traits.length);
  return { traits, overall, grit: pct("grit") };
}

function leanText(v, low, high) {
  if (v >= 45 && v <= 55) return "Balanced between the two";
  const side = v < 50 ? low : high, d = Math.abs(v - 50);
  return (d >= 30 ? "Strongly: " : d >= 15 ? "Leans: " : "Slightly: ") + side.toLowerCase();
}

function showResult() {
  const s = score();
  const r = RESULTS.find((x) => s.overall <= x.max);
  $("#bar").style.width = "100%";
  $("#quiz").hidden = true; $("#result").hidden = false; $("#about-quiz").hidden = false;
  $("#r-type").textContent = r.type; $("#r-line").textContent = r.line; $("#r-body").textContent = r.body;
  $("#r-dot").style.left = Math.min(97, Math.max(3, s.overall)) + "%";
  $("#r-pos").textContent = "Your position: " + s.overall + " on a scale from 0 (Licensed Pro) to 100 (Builder).";
  const wrap = $("#r-traits"); wrap.innerHTML = "";
  s.traits.forEach(({ key, value }) => {
    const T = TRAITS[key], band = value < 40 ? 0 : value < 60 ? 1 : 2;
    const d = document.createElement("div"); d.className = "trait";
    d.innerHTML = '<h3></h3><p class="val"></p><div class="track" role="img"><span class="mid"></span><span class="dot"></span></div>' +
                  '<div class="poles"><span></span><span></span></div><p class="read"></p>';
    d.querySelector("h3").textContent = T.name;
    d.querySelector(".val").textContent = leanText(value, T.low, T.high) + " (" + value + " of 100)";
    const tr = d.querySelector(".track"); tr.setAttribute("aria-label", T.name + ": " + value + " of 100, from " + T.low + " to " + T.high); tr.title = value + " of 100";
    d.querySelector(".dot").style.left = Math.min(97, Math.max(3, value)) + "%";
    const poles = d.querySelectorAll(".poles span"); poles[0].textContent = T.low; poles[1].textContent = T.high;
    d.querySelector(".read").textContent = READS[key][band];
    wrap.append(d);
  });
  $("#g-fill").style.width = s.grit + "%";
  $("#g-meter").setAttribute("aria-label", "Follow-through: " + s.grit + " of 100"); $("#g-meter").title = s.grit + " of 100";
  $("#g-val").textContent = s.grit + " of 100";
  $("#g-read").textContent = s.grit >= 65
    ? "You finish things. Both paths reward that more than anything else on this page: an exam has to be studied for, and a business has to be shown up for."
    : s.grit >= 40
    ? "You follow through when it matters to you. Whichever path appeals, pick one small commitment with a date on it and keep it. That habit is worth more than the choice of path."
    : "Finishing is the part to work on first. Neither path forgives stopping halfway, so start with something short: one course module, or one small thing made and sold. Finish it, then choose.";
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  $("#r-type").focus();
}

$("#start").addEventListener("click", () => { $("#intro").hidden = true; $("#quiz").hidden = false; $("#about-quiz").hidden = true; showQuestion(); });
$("#next").addEventListener("click", () => { if (answers[i] === null) return; if (i === QUESTIONS.length - 1) showResult(); else { i++; showQuestion(); } });
$("#back").addEventListener("click", () => { if (i > 0) { i--; showQuestion(); } });
$("#again").addEventListener("click", () => { answers.fill(null); i = 0; $("#result").hidden = true; $("#quiz").hidden = false; $("#about-quiz").hidden = true; showQuestion(); window.scrollTo({ top: 0 }); });
