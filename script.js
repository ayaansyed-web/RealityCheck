// Sample claims users can load with one click (or replace with their own)
const EXAMPLES = [
  {
    text: 'BREAKING!! Drinking ice-cold water after meals solidifies fat and causes cancer. Share immediately before this is deleted!',
    source: 'WhatsApp forward'
  },
  {
    text: 'According to the WHO, antibiotics cannot treat the common cold, influenza, or other viral infections.',
    source: 'https://www.who.int'
  },
  {
    text: 'Studies prove 90% of people who read only headlines understand the full story just as accurately as full readers.',
    source: ''
  },
  {
    text: 'Two-factor authentication adds a second verification step, making it significantly harder to access an account with only a stolen password.',
    source: 'CISA security advisory'
  },
  {
    text: 'Astronomers confirmed a giant asteroid will definitely hit Earth next year and NASA is secretly hiding the date!',
    source: 'Social media post'
  },
  {
    text: 'The Great Wall of China is not clearly visible to the naked eye from the Moon.',
    source: 'NASA astronaut records'
  }
];

// Verified knowledge base for instant, exact answers on well-known claims
const KNOWN_CLAIMS = [
  {
    id: 'cold-water-cancer',
    match: (t) => /(ice|cold)\s*water/.test(t) && /(cancer|solidif|fat)/.test(t),
    answer: (t) => (/\b(not|no|never|myth|false|doesn'?t|does not)\b/.test(t) ? 'Fact' : 'Misleading'),
    why: 'Your body quickly warms cold liquids to core temperature and digests fats with stomach acid and enzymes. Cold water does not solidify fat inside the body or cause cancer.',
    tip: 'Be wary of urgent health forwards that name no doctor, hospital, or peer-reviewed study.'
  },
  {
    id: 'antibiotics-virus',
    match: (t) => /antibiotic/.test(t) && /(cold|flu|influenza|virus|viral)/.test(t),
    answer: (t) =>
      /\b(cannot|can'?t|do not|don'?t|won'?t|not|no|ineffective)\b/.test(t)
        ? 'Fact'
        : 'Misleading',
    why: 'Antibiotics target bacteria, not viruses. They cannot cure colds, influenza, or other viral infections, and misusing them drives antibiotic resistance.',
    tip: 'Check medical claims against consensus guidance from independent agencies like the WHO or CDC.'
  },
  {
    id: 'great-wall-moon',
    match: (t) => /great wall/.test(t) && /(moon|space)/.test(t),
    answer: (t) =>
      /\b(not|no|cannot|can'?t|invisible|false|myth)\b/.test(t) ? 'Fact' : 'Misleading',
    why: 'Astronauts have confirmed the Great Wall of China is not clearly visible to the naked eye from the Moon—it is only a few meters wide and blends into surrounding terrain.',
    tip: 'Familiar "fun facts" often survive by repetition; verify them against primary records.'
  },
  {
    id: 'phone-overcharge',
    match: (t) => /(phone|smartphone|battery)/.test(t) && /(overcharg|overnight)/.test(t),
    answer: (t) => {
      if (/\b(will not|won'?t|does not|doesn'?t|no longer|not literally|prevents?|stops?)\b/.test(t)) {
        return 'Fact';
      }
      if (/\b(ruin|destroy|explode|permanently damage|always overcharg)\b/.test(t)) {
        return 'Misleading';
      }
      return 'Fact';
    },
    why: 'Modern lithium-ion phones contain power-management circuitry that halts overcharging at 100%, though prolonged heat can still gradually wear the battery over time.',
    tip: 'Accurate tech guidance separates real nuance (heat wear) from outdated fears (overcharging).'
  },
  {
    id: 'vaccines-autism',
    match: (t) => /vaccin/.test(t) && /autism/.test(t),
    answer: (t) =>
      /\b(no link|do not|don'?t|does not|doesn'?t|not cause|false|debunked)\b/.test(t)
        ? 'Fact'
        : 'Misleading',
    why: 'Large-scale studies across millions of children worldwide have found no link between vaccines and autism. The original 1998 paper claiming a link was retracted for serious misconduct.',
    tip: 'Always check whether a cited study was replicated—or retracted.'
  },
  {
    id: '5g-virus',
    match: (t) => /\b5g\b/.test(t) && /(covid|coronavirus|virus|cancer|illness)/.test(t),
    answer: (t) =>
      /\b(do not|don'?t|does not|doesn'?t|not cause|no evidence|cannot|false)\b/.test(t)
        ? 'Fact'
        : 'Misleading',
    why: 'Viruses are biological agents that cannot travel over radio waves, and 5G uses non-ionizing radiofrequency energy that does not damage DNA or spread disease.',
    tip: 'Claims tying brand-new technology to unrelated health crises are a common hoax pattern.'
  },
  {
    id: 'flat-earth',
    match: (t) => /\bearth\b/.test(t) && /\bflat\b/.test(t),
    answer: (t) =>
      /\b(not flat|isn'?t flat|round|sphere|oblate|myth|false)\b/.test(t) ? 'Fact' : 'Misleading',
    why: 'Centuries of direct measurements, satellite imagery, gravity data, and navigation confirm Earth is an oblate spheroid, not flat.',
    tip: 'Extraordinary claims that contradict massive independent evidence require extraordinary proof.'
  },
  {
    id: 'miracle-drink-cancer',
    match: (t) =>
      /(lemon|garlic|baking soda|bleach|disinfectant|turmeric|hot water)/.test(t) &&
      /\b(cure|cures|cured|kills?|eliminate)\b/.test(t) &&
      /(cancer|covid|diabetes|virus)/.test(t),
    answer: () => 'Misleading',
    why: 'No household food, drink, or chemical such as bleach can cure cancer or viral diseases. Ingesting disinfectants is actively dangerous.',
    tip: 'Simple "miracle cures" for complex diseases are almost always misleading or harmful.'
  },
  {
    id: 'two-factor-auth',
    match: (t) => /(two[- ]factor|2fa|multi[- ]factor|mfa)/.test(t),
    answer: (t) =>
      /\b(useless|never works|doesn'?t help|unsafe|worse)\b/.test(t) ? 'Misleading' : 'Fact',
    why: 'Two-factor authentication requires a second proof beyond a password—such as a code from an authenticator app or a security key—blocking most password-only account takeovers.',
    tip: 'Trustworthy security advice clearly explains the mechanism behind the safeguard.'
  },
  {
    id: 'ten-percent-brain',
    match: (t) => /10\s*%/.test(t) && /\bbrain\b/.test(t),
    answer: (t) =>
      /\b(myth|false|not true|don'?t only|more than|all of|entire)\b/.test(t)
        ? 'Fact'
        : 'Misleading',
    why: 'Brain imaging shows humans use virtually every part of the brain over the course of a day, even during sleep—the "10% myth" has no basis in neuroscience.',
    tip: 'Catchy round numbers that sound too neat are worth verifying.'
  },
  {
    id: 'headline-90-percent',
    match: (t) => /headline/.test(t) && /(90\s*%|full story|accurately)/.test(t),
    answer: () => 'Misleading',
    why: 'No credible study supports this figure. Research on media habits consistently shows that headline-only reading omits context and increases misinterpretation.',
    tip: 'Whenever a post says "studies prove" without naming one, pause before sharing.'
  },
  {
    id: 'asteroid-nasa-hiding',
    match: (t) => /asteroid/.test(t) && /(nasa|hiding|next year|definitely hit|collide)/.test(t),
    answer: () => 'Misleading',
    why: 'Independent observatories worldwide track near-Earth objects in open public catalogs. No confirmed giant asteroid impact is hidden or scheduled for next year.',
    tip: 'Secret cover-up language paired with urgency is a textbook clickbait signal.'
  },
  {
    id: 'lightning-twice',
    match: (t) => /lightning/.test(t) && /same place/.test(t) && /twice/.test(t),
    answer: (t) => (/\b(can|does|often|myth|false)\b/.test(t) && !/never/.test(t) ? 'Fact' : 'Misleading'),
    why: 'Lightning frequently strikes tall, conductive structures—such as skyscrapers and towers—multiple times in a single year.',
    tip: 'Old proverbs often sound true without matching real-world observations.'
  },
  {
    id: 'goldfish-memory',
    match: (t) => /goldfish/.test(t) && /(3[- ]second|three[- ]second|memory)/.test(t),
    answer: (t) =>
      /\b(myth|false|longer|months|weeks|not)\b/.test(t) ? 'Fact' : 'Misleading',
    why: 'Controlled experiments show goldfish can retain learned cues and memories for months, not just three seconds.',
    tip: 'Check scientific claims even when they seem harmless or widely repeated.'
  },
  {
    id: 'boiling-water-germs',
    match: (t) => /\bboil(ing|ed)?\b/.test(t) && /\bwater\b/.test(t) && /(bacteria|germs|microbes|pathogens)/.test(t),
    answer: () => 'Fact',
    why: 'Bringing water to a rolling boil kills most disease-causing bacteria, viruses, and parasites, though it does not remove chemical pollutants or heavy metals.',
    tip: 'Notice the difference between killing microbes and removing chemicals—good facts stay specific.'
  },
  {
    id: 'sun-rises-east',
    match: (t) => /(sun rises in the east|earth orbits the sun|water boils at 100)/.test(t),
    answer: () => 'Fact',
    why: 'This is a well-established scientific observation confirmed across astronomy and physics.',
    tip: 'Simple, testable physical facts can be verified quickly across independent references.'
  }
];

// Client-side misinformation & credibility signal rules
const FLAG_RULES = [
  {
    label: 'Urgency Bait',
    weight: 2,
    regex: /\b(share immediately|share this|forward (this|to)|before it'?s deleted|before this is deleted|spread the word|act now|send to everyone|wake up|urgent|must share)\b/gi,
    reason: 'pressures people to share fast before thinking or checking.'
  },
  {
    label: 'Sensational Tone',
    weight: 2,
    regex: /\b(breaking|shocking|unbelievable|mind[- ]blowing|miracle|bombshell|exposed|you won'?t believe|doctors hate|they don'?t want you to know|secretly|guaranteed|instant cure|100%\s*(cure|safe|proven|effective))\b/gi,
    reason: 'uses emotional or exaggerated wording designed to bypass skepticism.'
  },
  {
    label: 'Cover-Up Framing',
    weight: 2,
    regex: /\b(hiding the|cover[- ]?up|censored|banned truth|mainstream media won'?t|big pharma|lying to you|hoax|deep state)\b/gi,
    reason: 'implies secrecy or a conspiracy without presenting verifiable evidence.'
  },
  {
    label: 'Unsourced Authority',
    weight: 1.5,
    regex: /\b(studies (show|prove)|scientists say|experts (say|claim)|doctors say|research proves|people say|everyone knows|sources say)\b/gi,
    reason: 'appeals to vague unnamed authorities instead of citing a specific study or source.',
    skipIfCredibleSource: true
  },
  {
    label: 'Absolute Claim',
    weight: 1,
    regex: /\b(definitely|always causes|never fails|100%\s*(true|false|certain)|proves beyond|zero risk|every single|all doctors)\b/gi,
    reason: 'uses rigid absolutes where real evidence usually includes nuance and limits.'
  }
];

const CREDIBILITY_PATTERNS = [
  {
    label: 'Credible Institution',
    weight: 2,
    regex: /\b(who|world health organization|cdc|nasa|nih|fda|nist|cisa|unesco|ipcc|reuters|associated press|ap news|nature|science journal|pubmed|university|peer[- ]reviewed|clinical trial|meta[- ]analysis)\b/gi,
    reason: 'references a recognized institution, news wire, or peer-reviewed research type.'
  },
  {
    label: 'Measured Language',
    weight: 1,
    regex: /\b(according to|evidence suggests|research indicates|data suggests|associated with|linked to|may help|typically|in most cases|significantly harder|cannot treat|not clearly visible|does not)\b/gi,
    reason: 'uses cautious, specific phrasing typical of verified reporting and science.'
  }
];

const WEAK_SOURCE_REGEX =
  /\b(whatsapp|forward|forwarded|group chat|friend|rumor|rumour|meme|screenshot|telegram|tiktok|instagram|facebook|twitter|x\.com|youtube|unknown|no source|trust me|heard it|word of mouth)\b/i;

const TRUSTED_URL_REGEX =
  /\b(https?:\/\/\S+|[\w-]+\.(gov|edu|ac\.[a-z]{2}|who\.int|cdc\.gov|nasa\.gov|nih\.gov|nature\.com|science\.org|reuters\.com|apnews\.com|bbc\.com|bbc\.co\.uk|doi\.org))\b/i;

const ALLOWED_CAPS = new Set([
  'NASA', 'WHO', 'CDC', 'FDA', 'NIST', 'CISA', 'UNESCO', 'IPCC', 'COVID', 'HTML', 'HTTP', 'HTTPS', 'USA', 'UK', 'UN', 'EU', 'AI', 'DNA', 'MRI', 'GPS', 'URL', 'PDF', '2FA', 'MFA'
]);

const state = {
  exampleIndex: 0,
  history: []
};

const els = {
  progressFill: document.getElementById('progressFill'),
  headerCounter: document.getElementById('headerCounter'),
  stepShow: document.getElementById('stepShow'),
  stepChoose: document.getElementById('stepChoose'),
  stepFeedback: document.getElementById('stepFeedback'),
  claimCard: document.getElementById('claimCard'),
  claimInput: document.getElementById('claimInput'),
  sourceInput: document.getElementById('sourceInput'),
  loadExampleBtn: document.getElementById('loadExampleBtn'),
  errorMsg: document.getElementById('errorMsg'),
  charCount: document.getElementById('charCount'),
  btnFact: document.getElementById('btnFact'),
  btnMisleading: document.getElementById('btnMisleading'),
  feedbackPanel: document.getElementById('feedbackPanel'),
  verdictBadge: document.getElementById('verdictBadge'),
  actualLabel: document.getElementById('actualLabel'),
  inspectedClaim: document.getElementById('inspectedClaim'),
  whyText: document.getElementById('whyText'),
  signalList: document.getElementById('signalList'),
  honestyNote: document.getElementById('honestyNote'),
  pauseTip: document.getElementById('pauseTip'),
  editClaimBtn: document.getElementById('editClaimBtn'),
  newCheckBtn: document.getElementById('newCheckBtn'),
  historySection: document.getElementById('historySection'),
  historyScore: document.getElementById('historyScore'),
  reviewList: document.getElementById('reviewList')
};

function updateSteps(stage) {
  const steps = [els.stepShow, els.stepChoose, els.stepFeedback];
  steps.forEach((step, idx) => {
    step.classList.remove('is-active', 'is-done');
    if (idx < stage) {
      step.classList.add('is-done');
    } else if (idx === stage) {
      step.classList.add('is-active');
    }
  });
  els.progressFill.style.width = `${((stage + 1) / 3) * 100}%`;
}

function resetChoiceStyles() {
  [els.btnFact, els.btnMisleading].forEach((btn) => {
    btn.classList.remove(
      'is-selected-correct',
      'is-selected-wrong',
      'is-dimmed',
      'is-actual-hint'
    );
  });
}

function findAllMatches(text, regex) {
  const matches = [];
  const re = new RegExp(regex.source, regex.flags);
  let m;
  while ((m = re.exec(text)) !== null) {
    matches.push({ start: m.index, end: m.index + m[0].length, value: m[0] });
    if (m.index === re.lastIndex) re.lastIndex += 1;
  }
  return matches;
}

function analyzeClaim(rawClaim, rawSource) {
  const claim = rawClaim.trim();
  const source = rawSource.trim();
  const combined = `${claim} ${source}`.trim();
  const lower = claim.toLowerCase();

  let flagScore = 0;
  let credScore = 0;
  const signals = [];
  const highlightRanges = [];

  // Source check
  const hasTrustedUrl = TRUSTED_URL_REGEX.test(combined);
  const hasWeakSource = source.length > 0 && WEAK_SOURCE_REGEX.test(source);
  const hasCredibleSourceText =
    source.length >= 3 &&
    !hasWeakSource &&
    (hasTrustedUrl ||
      /\b(who|cdc|nasa|nih|fda|nist|cisa|unesco|reuters|ap|bbc|journal|university|advisory|report|study|gov|edu|records|organization)\b/i.test(
        source
      ));

  // 1. Check verified known-claim base first
  const known = KNOWN_CLAIMS.find((item) => item.match(lower));

  // 2. Collect text red flags (for highlighting + teaching clues)
  FLAG_RULES.forEach((rule) => {
    if (rule.skipIfCredibleSource && (hasTrustedUrl || hasCredibleSourceText)) return;
    const matches = findAllMatches(claim, rule.regex);
    if (matches.length > 0) {
      flagScore += rule.weight;
      matches.forEach((m) => highlightRanges.push({ start: m.start, end: m.end }));
      const unique = [...new Set(matches.map((m) => m.value))];
      signals.push({
        type: 'flag',
        tag: rule.label,
        text: `Found “${unique.join('”, “')}” — ${rule.reason}`
      });
    }
  });

  // Dramatic punctuation
  const exclamations = (claim.match(/!{2,}|\?!|!\?/g) || []).length;
  if (exclamations > 0) {
    flagScore += 1;
    signals.push({
      type: 'flag',
      tag: 'Excessive Punctuation',
      text: 'Multiple exclamation/question marks are commonly used to spark urgency or outrage.'
    });
  }

  // ALL-CAPS shouting words
  const capsWords = [];
  const capsRegex = /\b[A-Z]{4,}\b/g;
  let cm;
  while ((cm = capsRegex.exec(claim)) !== null) {
    if (!ALLOWED_CAPS.has(cm[0])) {
      capsWords.push(cm[0]);
      highlightRanges.push({ start: cm.index, end: cm.index + cm[0].length });
    }
  }
  if (capsWords.length > 0) {
    flagScore += 1;
    signals.push({
      type: 'flag',
      tag: 'All-Caps Emphasis',
      text: `Shouting words like “${[...new Set(capsWords)].join('”, “')}” are often used to grab attention emotionally.`
    });
  }

  // Suspicious extreme percentages with no named source
  const percentMatches = findAllMatches(claim, /\b(8[5-9]|9\d|100)\s*%/g);
  if (percentMatches.length > 0 && !hasTrustedUrl && !hasCredibleSourceText) {
    flagScore += 1;
    percentMatches.forEach((m) => highlightRanges.push({ start: m.start, end: m.end }));
    signals.push({
      type: 'flag',
      tag: 'Unverified Statistic',
      text: `Includes a bold figure (“${percentMatches[0].value}”) without a verifiable source or link.`
    });
  }

  // Credibility signals
  CREDIBILITY_PATTERNS.forEach((rule) => {
    const matches = findAllMatches(combined, rule.regex);
    if (matches.length > 0) {
      credScore += rule.weight;
      const unique = [...new Set(matches.map((m) => m.value))];
      signals.push({
        type: 'credibility',
        tag: rule.label,
        text: `Includes “${unique.join('”, “')}” — ${rule.reason}`
      });
    }
  });

  if (hasWeakSource) {
    flagScore += 2;
    signals.unshift({
      type: 'flag',
      tag: 'Unreliable Source',
      text: `Source “${source}” is a social/forwarded channel rather than primary reporting.`
    });
  } else if (hasTrustedUrl) {
    credScore += 2.5;
    signals.unshift({
      type: 'credibility',
      tag: 'Verifiable Link',
      text: 'Includes a direct URL or recognized public/academic domain that can be checked.'
    });
  } else if (hasCredibleSourceText) {
    credScore += 1.5;
    signals.unshift({
      type: 'credibility',
      tag: 'Named Source',
      text: `Attributes the claim to “${source}”, which makes it easier to cross-check.`
    });
  } else if (!source) {
    flagScore += 1;
    signals.push({
      type: 'neutral',
      tag: 'No Source Given',
      text: 'No link or publisher was attached. Always check where a claim originated before sharing.'
    });
  }

  // Determine final classification
  if (known) {
    const answer = known.answer(lower);
    return {
      answer,
      mode: 'verified',
      why: known.why,
      tip: known.tip,
      signals,
      highlightRanges
    };
  }

  // Signal-based verdict for any brand-new user-entered claim
  const net = credScore - flagScore;
  const answer = net >= 0.5 ? 'Fact' : 'Misleading';

  let why;
  let tip;
  if (answer === 'Misleading') {
    if (flagScore >= 2.5) {
      why =
        'This claim shows strong warning signs commonly found in online misinformation—such as sensational tone, urgency, vague authority, or an unreliable source. Pause and check a trusted primary source before treating it as fact.';
      tip = 'Strong red flags do not just ask you to read—they push you to react and repost quickly.';
    } else {
      why =
        'This claim lacks enough verifiable evidence or a trustworthy source to confidently treat it as a fact. Without independent confirmation, sharing it risks spreading unverified information.';
      tip = 'When a claim comes with no named source or primary link, verify it before sharing.';
    }
  } else {
    why =
      'This claim carries stronger credibility signals—such as measured phrasing, a named institution, or a checkable source—and lacks common manipulation cues. Still, confirm the exact details on the original page before passing it on.';
    tip = 'Even well-sourced claims deserve a quick click-through to verify date and context.';
  }

  return {
    answer,
    mode: 'signals',
    why,
    tip,
    signals,
    highlightRanges
  };
}

// Safely render claim text with highlighted trigger spans (no raw HTML injection)
function renderHighlightedClaim(container, text, ranges) {
  container.textContent = '';

  if (!ranges || ranges.length === 0) {
    container.textContent = `“${text}”`;
    return;
  }

  // Merge overlapping ranges
  const sorted = ranges
    .slice()
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const merged = [];
  sorted.forEach((r) => {
    const last = merged[merged.length - 1];
    if (!last || r.start > last.end) {
      merged.push({ start: r.start, end: r.end });
    } else {
      last.end = Math.max(last.end, r.end);
    }
  });

  container.appendChild(document.createTextNode('“'));
  let cursor = 0;
  merged.forEach((r) => {
    if (r.start > cursor) {
      container.appendChild(document.createTextNode(text.slice(cursor, r.start)));
    }
    const mark = document.createElement('mark');
    mark.className = 'flag-mark';
    mark.textContent = text.slice(r.start, r.end);
    container.appendChild(mark);
    cursor = r.end;
  });
  if (cursor < text.length) {
    container.appendChild(document.createTextNode(text.slice(cursor)));
  }
  container.appendChild(document.createTextNode('”'));
}

function renderSignals(signals) {
  els.signalList.innerHTML = '';
  signals.forEach((sig) => {
    const li = document.createElement('li');
    li.className = 'signal-item';

    const tag = document.createElement('span');
    tag.className = `signal-tag is-${sig.type}`;
    tag.textContent = sig.tag;

    const desc = document.createElement('p');
    desc.className = 'signal-desc';
    desc.textContent = sig.text;

    li.append(tag, desc);
    els.signalList.appendChild(li);
  });
}

function renderHistory() {
  if (state.history.length === 0) {
    els.historySection.hidden = true;
    els.headerCounter.textContent = '0 CHECKED';
    return;
  }

  const total = state.history.length;
  const rightCount = state.history.filter((h) => h.isCorrect).length;

  els.headerCounter.textContent = `${total} CHECKED`;
  els.historyScore.textContent = `${rightCount} of ${total} right`;
  els.historySection.hidden = false;

  els.reviewList.innerHTML = '';
  state.history.slice(0, 6).forEach((item) => {
    const li = document.createElement('li');
    li.className = 'review-item';

    const mark = document.createElement('span');
    mark.className = `review-mark ${item.isCorrect ? 'is-right' : 'is-wrong'}`;
    mark.textContent = item.isCorrect ? 'Right' : 'Wrong';

    const body = document.createElement('div');
    const claimEl = document.createElement('p');
    claimEl.className = 'review-claim';
    claimEl.textContent = item.text;

    const metaEl = document.createElement('p');
    metaEl.className = 'review-meta';
    metaEl.innerHTML = `Your call: <strong>${item.choice}</strong> · Result: <strong>${item.answer}</strong>`;

    body.append(claimEl, metaEl);
    li.append(mark, body);
    els.reviewList.appendChild(li);
  });
}

function handleCheck(choice) {
  const claim = els.claimInput.value.trim();
  const source = els.sourceInput.value.trim();

  if (!claim) {
    els.errorMsg.hidden = false;
    els.claimInput.focus();
    return;
  }

  els.errorMsg.hidden = true;
  const result = analyzeClaim(claim, source);
  const isCorrect = choice === result.answer;

  resetChoiceStyles();
  const chosenBtn = choice === 'Fact' ? els.btnFact : els.btnMisleading;
  const otherBtn = choice === 'Fact' ? els.btnMisleading : els.btnFact;

  if (isCorrect) {
    chosenBtn.classList.add('is-selected-correct');
    otherBtn.classList.add('is-dimmed');
  } else {
    chosenBtn.classList.add('is-selected-wrong');
    otherBtn.classList.add('is-actual-hint');
  }

  els.claimCard.classList.add('is-answered');
  els.verdictBadge.className = `verdict-badge ${isCorrect ? 'is-right' : 'is-wrong'}`;
  els.verdictBadge.textContent = isCorrect ? '✓ Right' : '✕ Wrong';

  if (result.mode === 'verified') {
    els.actualLabel.innerHTML = isCorrect
      ? `Verified match: this claim is <strong>${result.answer}</strong>.`
      : `You chose ${choice} — verified check says <strong>${result.answer}</strong>.`;
    els.honestyNote.textContent =
      'Matched against the built-in verified facts & common myths list.';
  } else {
    els.actualLabel.innerHTML = isCorrect
      ? `Signal check leans <strong>${result.answer}</strong>.`
      : `You chose ${choice} — signal check leans <strong>${result.answer}</strong>.`;
    els.honestyNote.textContent =
      'Analyzed locally in your browser using wording and source signals. Always verify critical claims with a primary source.';
  }

  renderHighlightedClaim(els.inspectedClaim, claim, result.highlightRanges);
  els.whyText.textContent = result.why;
  renderSignals(result.signals);
  els.pauseTip.textContent = `Before sharing: ${result.tip}`;

  els.feedbackPanel.hidden = false;
  updateSteps(2);

  state.history.unshift({
    text: claim,
    choice,
    answer: result.answer,
    isCorrect
  });
  renderHistory();

  els.feedbackPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function handleLoadExample() {
  const sample = EXAMPLES[state.exampleIndex % EXAMPLES.length];
  state.exampleIndex += 1;
  els.claimInput.value = sample.text;
  els.sourceInput.value = sample.source;
  els.charCount.textContent = `${sample.text.length} / 600`;
  els.errorMsg.hidden = true;
  els.feedbackPanel.hidden = true;
  els.claimCard.classList.remove('is-answered');
  resetChoiceStyles();
  updateSteps(1);
}

function handleEditClaim() {
  els.feedbackPanel.hidden = true;
  els.claimCard.classList.remove('is-answered');
  resetChoiceStyles();
  updateSteps(els.claimInput.value.trim() ? 1 : 0);
  els.claimInput.focus();
}

function handleNewCheck() {
  els.claimInput.value = '';
  els.sourceInput.value = '';
  els.charCount.textContent = '0 / 600';
  els.errorMsg.hidden = true;
  els.feedbackPanel.hidden = true;
  els.claimCard.classList.remove('is-answered');
  resetChoiceStyles();
  updateSteps(0);
  els.claimInput.focus();
}

// Live input UX
els.claimInput.addEventListener('input', () => {
  const len = els.claimInput.value.length;
  els.charCount.textContent = `${len} / 600`;
  if (els.claimInput.value.trim().length > 0) {
    els.errorMsg.hidden = true;
    if (els.feedbackPanel.hidden) updateSteps(1);
  } else {
    updateSteps(0);
  }
});

els.loadExampleBtn.addEventListener('click', handleLoadExample);
els.btnFact.addEventListener('click', () => handleCheck('Fact'));
els.btnMisleading.addEventListener('click', () => handleCheck('Misleading'));
els.editClaimBtn.addEventListener('click', handleEditClaim);
els.newCheckBtn.addEventListener('click', handleNewCheck);

// Start ready for input
updateSteps(0);
