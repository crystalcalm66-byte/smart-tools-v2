// shared.js

function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✓ Copied!';
    btn.style.background = '#dcfce7';
    btn.style.color = '#14532d';
    setTimeout(() => { btn.textContent = orig; btn.style.background = ''; btn.style.color = ''; }, 2000);
  });
}

function attachCharCounter(textarea, displayEl, max = 0) {
  function update() {
    const len = textarea.value.length;
    displayEl.textContent = max ? `${len} / ${max}` : `${len} characters`;
    if (max && len > max) displayEl.style.color = '#ef4444';
    else displayEl.style.color = '';
  }
  textarea.addEventListener('input', update);
  update();
}

function wordCount(text) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

function sentenceCount(text) {
  const m = text.match(/[^.!?]+[.!?]+/g);
  return m ? m.length : (text.trim() ? 1 : 0);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr, n) { return shuffle(arr).slice(0, n); }

function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase(); }

function toTitleCase(str) {
  const minors = new Set(['a','an','the','and','but','or','for','nor','on','at','to','by','in','of','up','as']);
  return str.toLowerCase().split(' ').map((w, i) => (i === 0 || !minors.has(w)) ? capitalize(w) : w).join(' ');
}

const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
const SEARCH_REFERRER_DOMAINS = ['google.', 'bing.', 'duckduckgo.', 'yahoo.', 'ecosia.', 'brave.com'];
const CTA_EVENT_CATEGORY = 'engagement';
const RESOURCE_SECTION_ID = 'resources';

function getRelativePrefix() {
  const path = window.location.pathname;
  if (path.includes('/tools/') || path.includes('/resources/')) {
    return '../';
  }
  return './';
}

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const m = word.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

function fleschKincaidGrade(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 2);
  const syllables = words.reduce((a, w) => a + countSyllables(w), 0);
  if (!words.length || !sentences.length) return 0;
  const g = 0.39 * (words.length / sentences.length) + 11.8 * (syllables / words.length) - 15.59;
  return Math.max(0, Math.round(g * 10) / 10);
}

function readingTime(text) {
  const w = wordCount(text);
  const m = Math.ceil(w / 200);
  return m === 1 ? '1 min read' : `${m} min read`;
}

function extractiveSummarize(text, numSentences = 3) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  if (sentences.length <= numSentences) return text.trim();
  const stopWords = new Set(['the','a','an','is','it','in','on','at','to','for','of','and','or','but','not','with','this','that','are','was','were','be','been','have','has','had','will','would','could','should','may','might','do','does','did','its','by','from','as','into','than','so','if','up','out','about','what','which','who','they','their','there','then','when','where','how']);
  function termFreq(s) {
    const words = s.toLowerCase().split(/\W+/).filter(w => w && !stopWords.has(w));
    const f = {};
    words.forEach(w => f[w] = (f[w] || 0) + 1);
    return f;
  }
  const allFreqs = sentences.map(termFreq);
  const docFreq = {};
  allFreqs.forEach(f => Object.keys(f).forEach(w => docFreq[w] = (docFreq[w] || 0) + 1));
  const scores = sentences.map((s, i) => {
    const f = allFreqs[i];
    const score = Object.entries(f).reduce((acc, [w, tf]) => acc + tf * Math.log(sentences.length / (docFreq[w] || 1)), 0);
    const pos = i === 0 ? 1.5 : i === sentences.length - 1 ? 0.8 : 1;
    return { score: score * pos, index: i };
  });
  return scores.sort((a, b) => b.score - a.score).slice(0, numSentences).sort((a, b) => a.index - b.index).map(s => sentences[s.index].trim()).join(' ');
}

function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    document.querySelectorAll('.tool-card').forEach(card => {
      card.style.display = q === '' || card.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
    document.querySelectorAll('.tool-section-block').forEach(block => {
      const visible = [...block.querySelectorAll('.tool-card')].some(c => c.style.display !== 'none');
      block.style.display = visible || q === '' ? '' : 'none';
    });
  });
}

function buildToolFaqs(name, focus) {
  return [
    {
      q: `Is the ${name} free to use?`,
      a: `Yes, the ${name} is always free, instant, and runs directly in your browser with no signup.`
    },
    {
      q: `Does the ${name} store my ${focus}?`,
      a: `No data leaves your device — the ${focus} you paste is processed locally and never saved or shared.`
    },
    {
      q: `How fast does the ${name} work?`,
      a: `Results appear in under a second so you can regenerate until the copy feels right.`
    }
  ];
}

function formatDuration(raw) {
  if (!raw) return 'PT1M';
  const normalized = raw.toLowerCase();
  if (normalized.includes('second')) {
    const seconds = parseInt(normalized.replace(/\D/g, ''), 10) || 30;
    return `PT${seconds}S`;
  }
  const minutes = parseInt(normalized.replace(/\D/g, ''), 10) || 1;
  return `PT${minutes}M`;
}

const toolSeoCatalog = {
  'word-counter.html': {
    name: 'Word Counter',
    focus: 'length and readability stats',
    link: 'tools/word-counter.html',
    howTo: {
      name: 'Use the Word Counter to track length and readability stats.',
      steps: [
        'Paste or type your draft into the editor.',
        'Watch the live word, character, and sentence totals.',
        'Adjust the copy until you hit the target metrics and copy the result.'
      ],
      totalTime: '1 minute'
    },
    faqs: buildToolFaqs('Word Counter', 'length and readability stats')
  },
  'readability-scorer.html': {
    name: 'Readability Scorer',
    focus: 'reading grade level and clarity',
    link: 'tools/readability-scorer.html',
    howTo: {
      name: 'Use the Readability Scorer to measure grade level and clarity.',
      steps: [
        'Paste the paragraph and run the analysis.',
        'Review the grade-level rating, time, and syllable density.',
        'Simplify long sentences and rerun to check improvements.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Readability Scorer', 'reading grade level and clarity')
  },
  'case-converter.html': {
    name: 'Case Converter',
    focus: 'case conversions',
    link: 'tools/case-converter.html',
    howTo: {
      name: 'Use the Case Converter for consistent casing.',
      steps: [
        'Paste text into the box.',
        'Select the casing flavor (UPPER, camelCase, Title Case, etc.).',
        'Copy the converted result and reuse it in your copy.'
      ],
      totalTime: '30 seconds'
    },
    faqs: buildToolFaqs('Case Converter', 'case conversions')
  },
  'lorem-ipsum-generator.html': {
    name: 'Lorem Ipsum Generator',
    focus: 'placeholder paragraphs',
    link: 'tools/lorem-ipsum-generator.html',
    howTo: {
      name: 'Use the Lorem Ipsum Generator to build placeholder paragraphs.',
      steps: [
        'Choose the number of sentences or paragraphs you need.',
        'Select the filler style or custom keywords.',
        'Generate and paste into your mockups or prototypes.'
      ],
      totalTime: '30 seconds'
    },
    faqs: buildToolFaqs('Lorem Ipsum Generator', 'placeholder paragraphs')
  },
  'paragraph-rewriter.html': {
    name: 'Paragraph Rewriter',
    focus: 'tone and phrasing',
    link: 'tools/paragraph-rewriter.html',
    howTo: {
      name: 'Use the Paragraph Rewriter to refresh tone and phrasing.',
      steps: [
        'Paste the paragraph you want to rewrite.',
        'Choose a tone (friendly, formal, persuasive).',
        'Regenerate until you land on the desired voice.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Paragraph Rewriter', 'tone and phrasing')
  },
  'apology-letter-generator.html': {
    name: 'Apology Letter Generator',
    focus: 'sincere apologies',
    link: 'tools/apology-letter-generator.html',
    howTo: {
      name: 'Use the Apology Letter Generator for thoughtful apologies.',
      steps: [
        'Summarize the situation and who you are writing to.',
        'Select a sincerity level and mention what you will do differently.',
        'Generate the letter, review, and share it privately.'
      ],
      totalTime: '3 minutes'
    },
    faqs: buildToolFaqs('Apology Letter Generator', 'sincere apologies')
  },
  'resignation-letter-generator.html': {
    name: 'Resignation Letter Generator',
    focus: 'resignation tone',
    link: 'tools/resignation-letter-generator.html',
    howTo: {
      name: 'Use the Resignation Letter Generator to stay professional.',
      steps: [
        'Enter your role, notice period, and next steps.',
        'Highlight gratitude and offer a smooth handoff.',
        'Generate the letter and share it with your manager.'
      ],
      totalTime: '3 minutes'
    },
    faqs: buildToolFaqs('Resignation Letter Generator', 'resignation tone')
  },
  'cover-letter-generator.html': {
    name: 'Cover Letter Generator',
    focus: 'job applications',
    link: 'tools/cover-letter-generator.html',
    howTo: {
      name: 'Use the Cover Letter Generator to craft job applications.',
      steps: [
        'Fill in your name, job title, and company.',
        'Highlight a key accomplishment and the tone you want.',
        'Generate the letter, tweak the closing, and copy for submission.'
      ],
      totalTime: '5 minutes'
    },
    faqs: buildToolFaqs('Cover Letter Generator', 'job applications')
  },
  'hashtag-generator.html': {
    name: 'Hashtag Generator',
    focus: 'high-reach hashtags',
    link: 'tools/hashtag-generator.html',
    howTo: {
      name: 'Use the Hashtag Generator to build high-reach hashtags.',
      steps: [
        'Enter your topic and target platform (Instagram, TikTok, LinkedIn).',
        'Choose whether you want broad or niche tags.',
        'Copy the ranked list into your caption or scheduler.'
      ],
      totalTime: '1 minute'
    },
    faqs: buildToolFaqs('Hashtag Generator', 'high-reach hashtags')
  },
  'instagram-bio-generator.html': {
    name: 'Instagram Bio Generator',
    focus: 'bio lines',
    link: 'tools/instagram-bio-generator.html',
    howTo: {
      name: 'Use the Instagram Bio Generator to tell your story quickly.',
      steps: [
        'Input your role, hobbies, and who you serve.',
        'Pick a tone (bold, playful, professional).',
        'Generate and copy the bio that matches your brand.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Instagram Bio Generator', 'bio lines')
  },
  'tweet-generator.html': {
    name: 'Tweet Generator',
    focus: 'micro-content',
    link: 'tools/tweet-generator.html',
    howTo: {
      name: 'Use the Tweet Generator to write shareable micro-content.',
      steps: [
        'Describe the topic, tone, and desired CTA.',
        'Check the character count and edit for clarity.',
        'Copy the tweet and schedule or post it.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Tweet Generator', 'micro-content')
  },
  'email-subject-generator.html': {
    name: 'Email Subject Line Generator',
    focus: 'subject lines',
    link: 'tools/email-subject-generator.html',
    howTo: {
      name: 'Use the Email Subject Line Generator to lift open rates.',
      steps: [
        'Summarize the offer and the reader benefit.',
        'Adjust urgency or curiosity preferences.',
        'Generate and paste the subject into your email draft.'
      ],
      totalTime: '1 minute'
    },
    faqs: buildToolFaqs('Email Subject Line Generator', 'subject lines')
  },
  'product-description-generator.html': {
    name: 'Product Description Generator',
    focus: 'product copy',
    link: 'tools/product-description-generator.html',
    howTo: {
      name: 'Use the Product Description Generator to write product copy quickly.',
      steps: [
        'Describe the product, features, and benefits.',
        'Pick a tone that fits the brand (luxury, playful, data-driven).',
        'Generate descriptions, copy the best, and publish.'
      ],
      totalTime: '3 minutes'
    },
    faqs: buildToolFaqs('Product Description Generator', 'product copy')
  },
  'cold-email-generator.html': {
    name: 'Cold Email Generator',
    focus: 'cold outreach emails',
    link: 'tools/cold-email-generator.html',
    howTo: {
      name: 'Use the Cold Email Generator to craft outreach that feels personal.',
      steps: [
        'Enter the prospect, company, and desired outcome.',
        'Select the tone (confident, curious, collaborative).',
        'Generate, personalize, and send the email.'
      ],
      totalTime: '4 minutes'
    },
    faqs: buildToolFaqs('Cold Email Generator', 'cold outreach emails')
  },
  'business-name-generator.html': {
    name: 'Business Name Generator',
    focus: 'brand name ideas',
    link: 'tools/business-name-generator.html',
    howTo: {
      name: 'Use the Business Name Generator for brand name ideas.',
      steps: [
        'Enter your industry, adjectives, and tone.',
        'Set syllable length or style (modern, whimsical).',
        'Generate lists, shortlist favorites, and check availability.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Business Name Generator', 'brand name ideas')
  },
  'slogan-generator.html': {
    name: 'Slogan Generator',
    focus: 'brand slogans and taglines',
    link: 'tools/slogan-generator.html',
    howTo: {
      name: 'Use the Slogan Generator to refine your tagline.',
      steps: [
        'Describe the problem you solve and the audience.',
        'Choose the energy level (bold, warm, witty).',
        'Generate, mix, and match until one sticks.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Slogan Generator', 'brand slogans and taglines')
  },
  'password-generator.html': {
    name: 'Password Generator',
    focus: 'password generation',
    link: 'tools/password-generator.html',
    howTo: {
      name: 'Use the Password Generator for secure passwords.',
      steps: [
        'Pick the length and whether to include symbols or dashes.',
        'Generate a password that fits your policy.',
        'Copy it into your password manager.'
      ],
      totalTime: '30 seconds'
    },
    faqs: buildToolFaqs('Password Generator', 'password generation')
  },
  'mission-statement-generator.html': {
    name: 'Mission Statement Generator',
    focus: 'mission statements',
    link: 'tools/mission-statement-generator.html',
    howTo: {
      name: 'Use the Mission Statement Generator to clarify purpose.',
      steps: [
        'Summarize the impact you want to make and the people you serve.',
        'Select a tone (inspiring, confident, humble).',
        'Generate, review, and commit the statement.'
      ],
      totalTime: '3 minutes'
    },
    faqs: buildToolFaqs('Mission Statement Generator', 'mission statements')
  },
  'text-summarizer.html': {
    name: 'Text Summarizer',
    focus: 'long-form summaries',
    link: 'tools/text-summarizer.html',
    howTo: {
      name: 'Use the Text Summarizer to condense long-form content.',
      steps: [
        'Paste an article or link.',
        'Choose a summary length (short, medium, detailed).',
        'Generate the summary and copy it for quick briefs.'
      ],
      totalTime: '2 minutes'
    },
    faqs: buildToolFaqs('Text Summarizer', 'long-form summaries')
  },
  'sentiment-analyzer.html': {
    name: 'Sentiment Analyzer',
    focus: 'emotional tone results',
    link: 'tools/sentiment-analyzer.html',
    howTo: {
      name: 'Use the Sentiment Analyzer to understand tone.',
      steps: [
        'Paste the text you want to audit.',
        'Generate a tone breakdown and confidence score.',
        'Use the insights to tweak the copy before sharing.'
      ],
      totalTime: '1 minute'
    },
    faqs: buildToolFaqs('Sentiment Analyzer', 'emotional tone results')
  },
  'language-detector.html': {
    name: 'Language Detector',
    focus: 'language identification',
    link: 'tools/language-detector.html',
    howTo: {
      name: 'Use the Language Detector to label unfamiliar text.',
      steps: [
        'Paste a sample snippet or paragraph.',
        'Generate to reveal language name and code.',
        'Use that code to switch keyboard layouts or translation tools.'
      ],
      totalTime: '30 seconds'
    },
    faqs: buildToolFaqs('Language Detector', 'language identification')
  }
};

function generateRelatedKeywords(data) {
  const slug = data.link.split('/').pop().replace('.html', '');
  const base = slug.replace(/-/g, ' ');
  const focusPhrase = data.focus;
  const choices = [
    `${data.name} online`,
    `free ${base}`,
    `${focusPhrase} tool`,
    `no signup ${data.name.toLowerCase()}`
  ].filter(Boolean);
  return [...new Set(choices)].slice(0, 3);
}

function createRelatedKeywordsSection(data) {
  const keywords = generateRelatedKeywords(data);
  if (!keywords.length) return null;
  const section = document.createElement('div');
  section.className = 'seo-section related-keywords-section';
  const paragraph = document.createElement('p');
  paragraph.className = 'related-keywords';
  paragraph.innerHTML = 'Related searches: ' + keywords.map(k => `<span>${k}</span>`).join(' • ');
  section.appendChild(paragraph);
  return section;
}

const navBlueprint = [
  { label: 'Writing', path: 'index.html#writing' },
  { label: 'Social', path: 'index.html#social' },
  { label: 'Business', path: 'index.html#business' },
  { label: 'AI Tools', path: 'index.html#ai-tools' }
];

function normalizePathForNav(path) {
  if (!path) return '/index.html';
  if (path === '/') return '/index.html';
  return path.replace(/\/$/, '');
}

function getResourcesSection() {
  return document.getElementById(RESOURCE_SECTION_ID);
}

function isNearResourcesSection() {
  const section = getResourcesSection();
  if (!section) return false;
  const viewportY = window.scrollY + window.innerHeight * 0.25;
  const sectionTop = section.getBoundingClientRect().top + window.scrollY;
  return viewportY >= sectionTop;
}

function initLogoLink(prefix) {
  const logo = document.querySelector('.logo');
  if (!logo) return;
  logo.setAttribute('href', `${prefix}index.html`);
  logo.addEventListener('click', () => trackEvent('navigation', 'logo_click'));
}

function initNavEnhancements() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const navInner = nav.querySelector('.nav-inner');
  let navLinks = navInner ? navInner.querySelector('.nav-links') : null;
  if (!navLinks && navInner) {
    navLinks = document.createElement('ul');
    navLinks.className = 'nav-links';
    navInner.appendChild(navLinks);
  }
  if (!navLinks) return;
  const prefix = getRelativePrefix();
  const currentPath = normalizePathForNav(window.location.pathname);
  navLinks.innerHTML = '';
  navBlueprint.forEach(entry => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.textContent = entry.label;
    a.dataset.navLabel = entry.label;
    const entryHref = currentPath === '/index.html' && entry.path.startsWith('index.html')
      ? entry.path.replace('index.html', '')
      : `${prefix}${entry.path}`;
    a.href = entryHref;
    li.appendChild(a);
    navLinks.appendChild(li);
  });
  let highlight = navLinks.querySelector('.nav-highlight');
  if (!highlight) {
    highlight = document.createElement('span');
    highlight.className = 'nav-highlight';
    navLinks.appendChild(highlight);
  }
  const scrollTargets = navBlueprint
    .map(entry => {
      const [, hash] = entry.path.split('#');
      return hash ? { hash: `#${hash}`, el: document.getElementById(hash) } : null;
    })
    .filter(Boolean)
    .filter(item => item.el);
  let ticking = false;
  const scheduleScrollUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateActiveNav();
      ticking = false;
    });
  };
  function getScrollHash() {
    if (!scrollTargets.length) return '';
    const viewportY = window.scrollY + window.innerHeight * 0.15;
    for (let i = scrollTargets.length - 1; i >= 0; i--) {
      const itemTop = scrollTargets[i].el.getBoundingClientRect().top + window.scrollY;
      if (viewportY >= itemTop) {
        return scrollTargets[i].hash;
      }
    }
    return '';
  }
  function updateActiveNav() {
    const normalizedPath = normalizePathForNav(window.location.pathname);
    const desiredHash = normalizedPath === '/index.html' ? getScrollHash() || window.location.hash || '' : window.location.hash || '';
    navLinks.querySelectorAll('a').forEach(a => a.classList.remove('active'));
    let activeLink = null;
    navLinks.querySelectorAll('a').forEach((a, idx) => {
      const entry = navBlueprint[idx];
      const resolved = new URL(a.href, window.location.href);
      const targetPath = normalizePathForNav(resolved.pathname);
      const targetHash = resolved.hash || '';
      let matches = false;
      if (targetPath === normalizedPath && targetHash === desiredHash) {
        matches = true;
      } else if (!desiredHash && targetHash === '' && targetPath === normalizedPath) {
        matches = true;
      }
      if (matches) {
        a.classList.add('active');
        activeLink = a;
      }
    });
    if (activeLink) {
      const rect = activeLink.getBoundingClientRect();
      const parentRect = navLinks.getBoundingClientRect();
      const width = rect.width;
      const offset = rect.left - parentRect.left;
      highlight.style.width = `${width}px`;
      highlight.style.transform = `translateX(${offset}px)`;
      highlight.classList.add('visible');
    } else {
      highlight.classList.remove('visible');
      highlight.style.width = '0';
    }
  }
  updateActiveNav();
  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('hashchange', updateActiveNav);
  window.addEventListener('resize', scheduleScrollUpdate);
  navLinks.addEventListener('click', event => {
    const anchor = event.target.closest('a');
    if (!anchor) return;
    trackEvent('navigation', 'nav_click', anchor.dataset.navLabel || anchor.textContent.trim());
  });
}

const SEARCH_WELCOME_DISMISS_KEY = 'smarttoolsSearchBannerDismissed';

function navigateToResources(prefix, label = 'resources_link') {
  const normalizedPath = normalizePathForNav(window.location.pathname);
  const section = getResourcesSection();
  if (normalizedPath === '/index.html' && section) {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    trackEvent('engagement', 'resources_scroll', { label });
    return;
  }
  if (normalizedPath === '/resources.html') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackEvent('engagement', 'resources_scroll', { label: 'resources_page' });
    return;
  }
  trackEvent('engagement', 'resources_click', { label });
  window.location.href = `${prefix}resources.html`;
}

function shouldShowSearchWelcome() {
  try {
    if (localStorage.getItem(SEARCH_WELCOME_DISMISS_KEY) === '1') return false;
  } catch {
    // ignore storage errors
  }
  const referrer = document.referrer || '';
  const hasSearchParam = /utm_source=/i.test(window.location.search || '');
  if (!referrer && !hasSearchParam) return false;
  return hasSearchParam || SEARCH_REFERRER_DOMAINS.some(domain => referrer.includes(domain));
}

function initSearchWelcome(prefix) {
  if (!shouldShowSearchWelcome()) return;
  const banner = document.createElement('div');
  banner.className = 'search-welcome-banner';
  banner.innerHTML = `
    <p>Arrived from search? SmartTools runs offline, never leaves your browser, and works without signup.</p>
    <div class="search-welcome-actions">
      <button class="search-welcome-go" type="button">See resources</button>
      <button class="search-welcome-dismiss" type="button" aria-label="Dismiss">Dismiss</button>
    </div>
  `;
  document.body.appendChild(banner);
  document.body.classList.add('has-search-banner');
  const goButton = banner.querySelector('.search-welcome-go');
  const closeButton = banner.querySelector('.search-welcome-dismiss');
  goButton?.addEventListener('click', () => {
    navigateToResources(prefix, 'search_banner_cta');
    trackEvent('engagement', 'search_banner_click', { label: 'resources' });
  });
  closeButton?.addEventListener('click', () => {
    banner.remove();
    document.body.classList.remove('has-search-banner');
    try { localStorage.setItem(SEARCH_WELCOME_DISMISS_KEY, '1'); } catch {}
    trackEvent('engagement', 'search_banner_dismiss');
  });
}

function trackEvent(action, label, extra = {}) {
  if (!window.gtag) return;
  window.gtag('event', action, { event_category: CTA_EVENT_CATEGORY, event_label: label, ...extra });
}

function trackCta(target) {
  trackEvent('cta_click', target);
}

window.trackCta = trackCta;

function createFaqSection(data) {
  const section = document.createElement('div');
  section.className = 'seo-section';
  const heading = document.createElement('h2');
  heading.textContent = 'Frequently asked questions';
  section.appendChild(heading);
  data.faqs.forEach(faq => {
    const item = document.createElement('div');
    item.className = 'faq-item';
    const question = document.createElement('h3');
    question.textContent = faq.q;
    const answer = document.createElement('p');
    answer.textContent = faq.a;
    item.appendChild(question);
    item.appendChild(answer);
    section.appendChild(item);
  });
  return section;
}

function createHowToSection(data) {
  const section = document.createElement('div');
  section.className = 'seo-section';
  const heading = document.createElement('h2');
  heading.textContent = `How to use the ${data.name}`;
  section.appendChild(heading);
  const intro = document.createElement('p');
  intro.textContent = data.howTo.name;
  section.appendChild(intro);
  const steps = document.createElement('ol');
  data.howTo.steps.forEach(step => {
    const li = document.createElement('li');
    li.textContent = step;
    steps.appendChild(li);
  });
  section.appendChild(steps);
  const cta = document.createElement('a');
  cta.href = data.link;
  cta.className = 'btn btn-secondary';
  cta.textContent = `Open the ${data.name}`;
  section.appendChild(cta);
  return section;
}

function appendStructuredData(type, json) {
  if (!document.head || document.querySelector(`script[data-tool-seo="${type}"]`)) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.dataset.toolSeo = type;
  script.textContent = JSON.stringify(json);
  document.head.appendChild(script);
}

function initToolSeoEnhancements() {
  const slug = window.location.pathname.split('/').pop();
  const data = toolSeoCatalog[slug];
  const toolPage = document.querySelector('.tool-page');
  if (!data || !toolPage) return;
  const howTo = createHowToSection(data);
  const faq = createFaqSection(data);
  toolPage.appendChild(howTo);
  toolPage.appendChild(faq);
  const relatedKeywords = createRelatedKeywordsSection(data);
  if (relatedKeywords) {
    toolPage.appendChild(relatedKeywords);
  }
  appendStructuredData('faq', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: data.faqs.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a }
    }))
  });
  appendStructuredData('howto', {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: data.howTo.name,
    totalTime: formatDuration(data.howTo.totalTime),
    step: data.howTo.steps.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text: step
    }))
  });
}

function setupAnalytics() {
  if (window.smartToolsAnalyticsLoaded) return;
  window.smartToolsAnalyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  window.gtag = window.gtag || gtag;
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

setupAnalytics();
document.addEventListener('DOMContentLoaded', () => {
  const prefix = getRelativePrefix();
  initSearch();
  initNavEnhancements();
  initToolSeoEnhancements();
  initLogoLink(prefix);
  initSearchWelcome(prefix);
});
