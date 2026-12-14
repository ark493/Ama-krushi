// Ama Krushi Homepage Script

// Keep the full address and controls visible when the translated row runs out of space.
function initTopBarFit() {
    const row = document.querySelector('.top-bar-inner');
    const message = row?.querySelector('.top-message');
    if (!message) return;
    const items = [message, ...row.querySelectorAll('.top-meta > *')];
    function fit() {
        if (!row.clientWidth) return;
        message.hidden = false;
        const gap = parseFloat(getComputedStyle(row).columnGap);
        const required = items.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
        message.hidden = required + gap * (items.length - 1) > row.getBoundingClientRect().width;
    }
    new ResizeObserver(fit).observe(row);
    new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.fonts.ready.then(fit);
    fit();
}

document.addEventListener('DOMContentLoaded', () => {
    initPageBuffer();
    const border = document.querySelector('.rice-flower-border');
    if (border && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            border.classList.add('is-near');
            observer.disconnect();
        }, { rootMargin: '1500px 0px' });
        observer.observe(border);
    } else if (border) {
        border.classList.add('is-near');
    }
    initLanguageSwitcher();
    initTopBarFit();
    initStickyHeader();
    initMobileMenu();
    initNavSearch();
    initHeroSlider();
    initNewsFilters();
    initFarmersCounter();
    initFeatureMorph();
    initOdishaDistrictMap();
    initTestimonials();
    initScrollReveal();
    initBackToTop();
});

function initBackToTop() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20V4 M5 11l7-7 7 7"/>
        </svg>`;
    document.body.append(button);

    let visible = false;
    let pending = false;

    function update() {
        pending = false;
        const next = window.scrollY > 300;
        if (next === visible) return;
        visible = next;
        button.inert = !visible;
        button.classList.toggle('is-visible', visible);
    }

    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
    }

    button.addEventListener('click', () => {
        document.querySelector('.site-header .brand-lockup')?.focus({ preventScroll: true });
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pageshow', schedule);
    function syncLabel() {
        button.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back To Top' : 'ଉପରକୁ ଫେରନ୍ତୁ');
    }
    new MutationObserver(syncLabel).observe(document.documentElement, { attributeFilter: ['lang'] });
    button.inert = true;
    syncLabel();
    update();
}

/* ==========================================
   PAGE BUFFER & NAVIGATION OVERLAY
========================================== */
/**
 * Controls the full-screen loading/navigation spinner overlay.
 * Called: DOMContentLoaded | Triggers: load, pageshow, internal .html link clicks
 * Targets: #pageBufferOverlay
 */
function initPageBuffer() {
    const overlay = document.getElementById('pageBufferOverlay');
    if (!overlay) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
        overlay.classList.remove('is-active');
        return;
    }

    const startTime = Date.now();
    const minDuration = 3000;

    function hideOverlay() {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDuration - elapsed);
        setTimeout(() => {
            overlay.classList.remove('is-active');
        }, remaining);
    }

    if (document.readyState === 'complete') {
        hideOverlay();
    } else {
        window.addEventListener('load', hideOverlay, { once: true });
    }

    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            overlay.classList.remove('is-active');
        }
    });

    document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

        const link = e.target.closest('a[href]');
        if (!link) return;

        const rawHref = link.getAttribute('href');
        if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;
        if (link.target === '_blank' || link.hasAttribute('download')) return;

        let targetUrl;
        try {
            targetUrl = new URL(rawHref, window.location.href);
        } catch {
            return;
        }

        if (targetUrl.origin !== window.location.origin) return;
        if (!targetUrl.pathname.endsWith('.html')) return;

        e.preventDefault();
        overlay.classList.add('is-active');
        setTimeout(() => {
            window.location.href = targetUrl.href;
        }, 450);
    });
}

/* ==========================================
   BILINGUAL LANGUAGE SWITCHER (ODIA / EN)
========================================== */
/**
 * Switches all [data-or][data-en] text, placeholders, and #farmersCounter between Odia and English.
 * Called: DOMContentLoaded | Triggers: click on .lang-btn[data-lang], localStorage init
 * Targets: document.documentElement.lang, .lang-btn, [data-or][data-en], [data-or-placeholder]
 */
function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn[data-lang]');
    const heroLabels = document.querySelectorAll('.home-page .hero-content [data-en][data-or]');
    const mobileHero = window.matchMedia('(max-width: 992px)');

    // Both translations share a grid cell so the taller one sizes each row.
    function syncHeroLabels() {
        const active = document.documentElement.lang;
        heroLabels.forEach(label => {
            if (!mobileHero.matches) {
                label.textContent = label.dataset[active];
                return;
            }
            const versions = ['en', 'or'].map(lang => {
                const span = document.createElement('span');
                span.lang = lang;
                span.textContent = label.dataset[lang];
                if (lang !== active) span.setAttribute('aria-hidden', 'true');
                return span;
            });
            label.replaceChildren(...versions);
        });
    }

    if (heroLabels.length) mobileHero.addEventListener('change', syncHeroLabels);

    /**
     * Wraps the word named by data-accent-or / data-accent-en in a span so the
     * homepage can colour it. The bilingual swap replaces textContent, so the
     * mark is rebuilt every time the language changes. Elements without the
     * attributes (every other page) are ignored.
     */
    function markHeadingAccents() {
        const activeLang = document.documentElement.lang === 'en' ? 'en' : 'or';

        document.querySelectorAll('[data-accent-or][data-accent-en]').forEach(el => {
            const word = el.getAttribute(`data-accent-${activeLang}`);
            const text = el.textContent;
            if (!word || !text) return;

            const start = text.indexOf(word);
            if (start === -1) return;

            const accent = document.createElement('span');
            accent.className = 'heading-accent';
            accent.textContent = word;

            const fragment = document.createDocumentFragment();
            if (start > 0) fragment.appendChild(document.createTextNode(text.slice(0, start)));
            fragment.appendChild(accent);
            const rest = text.slice(start + word.length);
            if (rest) fragment.appendChild(document.createTextNode(rest));

            el.replaceChildren(fragment);
        });
    }

    function setLanguage(lang) {
        const activeLang = lang === 'en' ? 'en' : 'or';
        document.documentElement.lang = activeLang;

        langButtons.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === activeLang);
        });

        document.querySelectorAll('[data-or][data-en]').forEach(el => {
            const nextText = el.getAttribute(`data-${activeLang}`);
            if (nextText !== null) {
                el.textContent = nextText;
            }
        });

        document.querySelectorAll('[data-or-placeholder][data-en-placeholder]').forEach(el => {
            const nextPlaceholder = el.getAttribute(`data-${activeLang}-placeholder`);
            if (nextPlaceholder !== null) {
                el.setAttribute('placeholder', nextPlaceholder);
            }
        });

        localStorage.setItem('amaKrushiHomeLang', activeLang);
        markHeadingAccents();
        if (mobileHero.matches) syncHeroLabels();
        if (typeof window.updateFarmersCounterLang === 'function') {
            window.updateFarmersCounterLang(activeLang);
        }
        if (typeof window.updateOdishaMapLang === 'function') {
            window.updateOdishaMapLang(activeLang);
        }
        if (typeof window.updateTestimonialsLang === 'function') {
            window.updateTestimonialsLang(activeLang);
        }
    }

    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setLanguage(btn.getAttribute('data-lang'));
        });
    });

    const savedLang = localStorage.getItem('amaKrushiHomeLang');
    setLanguage(savedLang === 'en' ? 'en' : 'or');
}

/* ==========================================
   STICKY HEADER & MOBILE DRAWER
========================================== */
/**
 * Toggles the .scrolled state on #siteHeader when scrolling past 24px.
 * Called: DOMContentLoaded | Triggers: window scroll (passive)
 * Targets: #siteHeader
 */
function initStickyHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    function onScroll() {
        const isScrolled = window.scrollY > 20;
        header.classList.toggle('scrolled', isScrolled);
        header.classList.toggle('is-scrolled', isScrolled);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

/**
 * Opens/closes the mobile navigation drawer and closes it on Escape or link click.
 * Called: DOMContentLoaded | Triggers: click on #mobileMenuBtn / drawer links, keydown Escape
 * Targets: #mobileMenuBtn, #mobileDrawer
 */
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (!btn || !drawer) return;

    function setOpen(isOpen) {
        drawer.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
        drawer.setAttribute('aria-hidden', String(!isOpen));
    }

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(!drawer.classList.contains('open'));
    });

    drawer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
        if (drawer.classList.contains('open') && !drawer.contains(e.target) && !btn.contains(e.target)) {
            setOpen(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
            setOpen(false);
            btn.focus();
        }
    });
}

/**
 * Routes header/mobile search queries to the matching homepage section via smooth scroll.
 * Called: DOMContentLoaded | Triggers: submit on #heroSearchForm, #mobileSearchForm
 * Targets: #heroSearchForm, #heroSearchInput, #mobileSearchForm, #mobileSearchInput
 */
function initNavSearch() {
    const forms = [
        { form: document.getElementById('heroSearchForm'), input: document.getElementById('heroSearchInput') },
        { form: document.getElementById('mobileSearchForm'), input: document.getElementById('mobileSearchInput') }
    ];

    const routeMap = [
        { keys: ['home', 'top', 'hero', 'ହୋମ୍'], target: '#hero' },
        { keys: ['news', 'sambad', 'scheme', 'mandi', 'ଖବର', 'ସମ୍ବାଦ', 'ମଣ୍ଡି'], target: 'news.html' },
        { keys: ['about', 'intro', 'ଆମ ବିଷୟରେ'], target: '#about' },
        { keys: ['vision', 'smart', 'digital', 'ଦୃଷ୍ଟିକୋଣ', 'ସ୍ମାର୍ଟ'], target: '#features' },
        { keys: ['feature', 'service', 'tool', 'resource', 'crop', 'soil', 'ବୈଶିଷ୍ଟ୍ୟ', 'ସେବା', 'ଫସଲ', 'ମାଟି'], target: '#features' },
        { keys: ['odisha', 'focus', 'jayapur', 'ଓଡ଼ିଶା', 'ଜୟପୁର'], target: '#odisha-map' },
        { keys: ['weather', 'data', 'price', 'mandi', 'market', 'ପାଣିପାଗ', 'ତଥ୍ୟ', 'ମୂଲ୍ୟ', 'ବଜାର'], target: 'farming-data.html' },
        { keys: ['contact', 'help', 'phone', 'email', 'ଯୋଗାଯୋଗ'], target: '#footer' }
    ];

    const drawer = document.getElementById('mobileDrawer');
    const menuBtn = document.getElementById('mobileMenuBtn');

    forms.forEach(({ form, input }) => {
        if (!form || !input) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = input.value.trim().toLowerCase();
            if (!query) return;

            const match = routeMap.find(item => item.keys.some(k => query.includes(k)));
            const target = match ? match.target : '#features';
            const targetEl = target.startsWith('#') && document.querySelector(target);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                const pages = { '#hero': 'home.html', '#about': 'about.html', '#features': 'features.html', '#odisha-map': 'home.html#odisha-map' };
                window.location.assign(pages[target] || target);
            }

            if (drawer && drawer.classList.contains('open')) {
                drawer.classList.remove('open');
                drawer.setAttribute('aria-hidden', 'true');
                if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    });
}

/* ==========================================
   HERO MULTI-PHOTO SLIDER
========================================== */
/**
 * Auto-advances hero background slides, farmer cutouts, and indicator dots every 4500ms.
 * Called: DOMContentLoaded | Triggers: 4500ms interval timer, click on .hero-dot
 * Targets: #heroSlider, #heroDots, #heroFarmerWrap
 */
function initHeroSlider() {
    const slider = document.getElementById('heroSlider');
    const dotsContainer = document.getElementById('heroDots');
    const farmerWrap = document.getElementById('heroFarmerWrap');
    if (!slider) return;

    const slides = Array.from(slider.querySelectorAll('.hero-slide'));
    const dots = dotsContainer ? Array.from(dotsContainer.querySelectorAll('.hero-dot')) : [];
    const farmerSlides = farmerWrap ? Array.from(farmerWrap.querySelectorAll('.hero-farmer-slide')) : [];
    if (slides.length <= 1) return;

    let currentIndex = slides.findIndex(s => s.classList.contains('active'));
    if (currentIndex < 0) currentIndex = 0;

    let timerId = null;

    function goToSlide(index) {
        const nextIndex = (index + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('active', i === nextIndex));
        farmerSlides.forEach((f, i) => f.classList.toggle('active', i === nextIndex));
        dots.forEach((d, i) => {
            const isActive = i === nextIndex;
            d.classList.toggle('active', isActive);
            d.setAttribute('aria-selected', String(isActive));
        });
        currentIndex = nextIndex;
    }

    function startTimer() {
        stopTimer();
        timerId = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, 4500);
    }

    function stopTimer() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            goToSlide(idx);
            startTimer();
        });
    });

    goToSlide(currentIndex);
    startTimer();
}

/**
 * Filters news cards by category if .news-filter-btn elements are present.
 * Called: DOMContentLoaded | Triggers: click on .news-filter-btn
 * Targets: .news-filter-btn, .news-featured-card, .news-sub-card
 */
function initNewsFilters() {
    const newsSection = document.getElementById('news');
    if (!newsSection) return;

    const filterBtns = Array.from(newsSection.querySelectorAll('.news-filter-btn'));
    const cards = Array.from(newsSection.querySelectorAll('[data-category]'));
    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';
            filterBtns.forEach(b => b.classList.toggle('active', b === btn));

            cards.forEach(card => {
                const cats = (card.getAttribute('data-category') || '').split(/\s+/);
                const matches = filter === 'all' || cats.includes(filter);
                card.classList.toggle('news-card-hidden', !matches);
            });
        });
    });
}

/* ==========================================
   SCROLL REVEAL & FARMERS COUNTER
========================================== */
/**
 * Reveals .reveal sections as they enter the viewport using IntersectionObserver.
 * Called: DOMContentLoaded | Triggers: IntersectionObserver (threshold 0.14)
 * Targets: .reveal
 */
function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    items.forEach(el => observer.observe(el));
}

/**
 * Formats a number in the Indian numbering system and converts digits to Odia when lang === 'or'.
 * Called: initFarmersCounter(), updateFarmersCounterLang(), initOdishaDistrictMap()
 */
function formatIndianNumber(num, lang) {
    const formatted = Math.round(num).toLocaleString('en-IN');
    if (lang !== 'or') return formatted;
    const odiaDigits = ['୦', '୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯'];
    return formatted.replace(/\d/g, d => odiaDigits[Number(d)]);
}

/**
 * Animates #farmersCounter from 0 to data-target on first viewport entry and syncs language switches.
 * Called: DOMContentLoaded | Triggers: IntersectionObserver (threshold 0.35), requestAnimationFrame
 * Targets: #farmersCounter, #about
 */
function initFarmersCounter() {
    const counterEl = document.getElementById('farmersCounter');
    const sectionEl = document.getElementById('about');
    if (!counterEl || !sectionEl) return;

    const target = Number(counterEl.getAttribute('data-target')) || 9396603;
    let currentValue = target;
    let hasAnimated = false;

    function getActiveLang() {
        return document.documentElement.lang === 'en' ? 'en' : 'or';
    }

    window.updateFarmersCounterLang = function (lang) {
        counterEl.textContent = formatIndianNumber(currentValue, lang === 'en' ? 'en' : 'or');
    };

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        currentValue = target;
        counterEl.textContent = formatIndianNumber(target, getActiveLang());
        hasAnimated = true;
        return;
    }

    function runCountUp() {
        if (hasAnimated) return;
        hasAnimated = true;
        const duration = 1800;
        const start = performance.now();

        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            currentValue = Math.round(target * eased);
            counterEl.textContent = formatIndianNumber(currentValue, getActiveLang());

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                currentValue = target;
                counterEl.textContent = formatIndianNumber(target, getActiveLang());
            }
        }

        requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                runCountUp();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.35 });

    observer.observe(sectionEl);
}

function initFeatureMorph() {
    const card = document.querySelector('.feature-morph');
    if (!card) return;

    const trigger = card.querySelector('.morph-trigger');
    const slides = Array.from(card.querySelectorAll('.morph-slide'));
    const controls = card.querySelector('.morph-controls');
    const dots = card.querySelector('.morph-dots');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = slides.length;
    let index = 0;
    let expanded = false;
    let hovering = false;
    let touch = null;
    let swiped = false;

    // Measure both translations in the same cell without duplicating live content.
    slides.forEach((slide, i) => {
        slide.querySelectorAll('h3, p').forEach(label => {
            for (const lang of ['en', 'or']) {
                const measure = document.createElement('span');
                measure.className = 'morph-measure';
                measure.setAttribute('aria-hidden', 'true');
                measure.lang = lang;
                measure.textContent = label.dataset[lang];
                label.after(measure);
            }
        });
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-labelledby', slide.querySelector('h3').id);
        dot.addEventListener('click', () => select(i));
        dots.append(dot);
    });

    // Continuous position and velocity allow either spring to reverse mid-flight.
    const morph = { value: 0, velocity: 0, target: 0 };
    const track = { value: 0, velocity: 0, target: 0 };
    let frame = 0;
    let last = 0;
    const clamp = n => Math.min(1, Math.max(0, n));
    const wrap = n => n - count * Math.round(n / count);

    function advance(spring, dt, damping) {
        spring.velocity += ((spring.target - spring.value) * 270 - damping * spring.velocity) * dt;
        spring.value += spring.velocity * dt;
        if (reduced.matches || (Math.abs(spring.target - spring.value) < 0.0005 &&
                                Math.abs(spring.velocity) < 0.005)) {
            spring.value = spring.target;
            spring.velocity = 0;
        }
    }

    function paint() {
        const progress = morph.value;
        card.style.setProperty('--open', progress);
        // Tuck the frame away before lifting the title through its former space.
        card.style.setProperty('--inset', 1 - (1 - progress) ** 3);
        card.style.setProperty('--details', clamp((progress - 0.78) / 0.17));
        card.style.setProperty('--action', clamp((progress - 0.88) / 0.12));
        slides.forEach((slide, i) => {
            const offset = wrap(i - track.value);
            slide.style.visibility = Math.abs(offset) < 1 ? 'visible' : 'hidden';
            slide.style.transform = 'translateX(' + (offset * 100) + '%)';
        });
    }

    function tick(now) {
        const dt = Math.min((now - last) / 1000, 0.032);
        last = now;
        advance(morph, dt, 23);
        advance(track, dt, 30);
        paint();
        frame = [morph, track].some(s => s.value !== s.target || s.velocity !== 0)
            ? requestAnimationFrame(tick) : 0;
    }

    function animate() {
        if (frame) return;
        last = performance.now();
        tick(last);
    }

    function setExpanded(open) {
        if (expanded === open) return;
        expanded = open;
        trigger.setAttribute('aria-expanded', String(open));
        controls.inert = !open;
        card.querySelectorAll('.morph-description, .morph-link').forEach(el => el.inert = !open);
        morph.target = Number(open);
        animate();
    }

    function select(next) {
        if (slides[index].contains(document.activeElement)) trigger.focus({ preventScroll: true });
        track.target += wrap(next - index);
        index = (next + count) % count;
        slides.forEach((slide, i) => {
            slide.inert = i !== index;
            dots.children[i].setAttribute('aria-current', String(i === index));
        });
        trigger.setAttribute('aria-labelledby', slides[index].querySelector('h3').id);
        animate();
    }

    controls.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => select(index + Number(button.dataset.step)));
    });
    card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        hovering = true;
        setExpanded(true);
    });
    card.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        hovering = false;
        if (!card.querySelector(':focus-visible')) setExpanded(false);
    });
    trigger.addEventListener('click', () => setExpanded(true));
    trigger.addEventListener('focus', () => setExpanded(true));
    card.addEventListener('focusout', event => {
        if (!hovering && event.relatedTarget && !card.contains(event.relatedTarget)) setExpanded(false);
    });
    document.addEventListener('pointerdown', event => {
        if (!card.contains(event.target)) setExpanded(false);
    });
    document.addEventListener('keydown', event => {
        const inside = card.contains(event.target);
        if (expanded && event.key === 'Escape') {
            if (inside) trigger.focus({ preventScroll: true });
            setExpanded(false);
        } else if (inside && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            setExpanded(true);
            select(index + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });

    card.addEventListener('pointerdown', event => {
        swiped = false;
        if (event.pointerType === 'touch' && event.isPrimary) touch = event;
    });
    card.addEventListener('click', event => {
        if (swiped && event.detail) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);
    card.addEventListener('pointercancel', () => { touch = null; });
    card.addEventListener('pointerup', event => {
        if (!touch || touch.pointerId !== event.pointerId) return;
        const dx = event.clientX - touch.clientX;
        const dy = event.clientY - touch.clientY;
        touch = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            setExpanded(true);
            swiped = true;
            select(index + (dx < 0 ? 1 : -1));
        }
    });
    select(0);
}

/* ==========================================
   ODISHA 3D INTERACTIVE DISTRICT MAP
========================================== */
/**
 * Powers hover/click/keyboard selection and click-outside reset on the 30-district Odisha SVG map,
 * displaying the All Odisha total (93,98,342) by default and syncing with the Odia/EN toggle.
 * Called: DOMContentLoaded | Triggers: mouseenter, mouseleave, click, document click, keydown (Enter/Space)
 * Targets: #odishaDistrictSvg, .odisha-district-path, #districtInfoName, #districtInfoValue
 */
function initOdishaDistrictMap() {
    const svg = document.getElementById('odishaDistrictSvg');
    const nameEl = document.getElementById('districtInfoName');
    const valueEl = document.getElementById('districtInfoValue');
    const districts = Array.isArray(window.ODISHA_DISTRICTS) ? window.ODISHA_DISTRICTS : [];
    const ALL_ODISHA_TOTAL = 9398342;

    if (!svg || !nameEl || !valueEl || !districts.length) return;

    const districtById = new Map(districts.map(d => [d.id, d]));
    const paths = svg.querySelectorAll('.odisha-district-path[data-district-id]');
    let selectedId = null;
    let hoveredId = null;

    function getActiveLang() {
        return document.documentElement.lang === 'en' ? 'en' : 'or';
    }

    function renderCard(districtId, lang) {
        const activeLang = lang === 'en' ? 'en' : 'or';
        const record = districtId ? districtById.get(districtId) : null;

        if (!record) {
            nameEl.textContent = activeLang === 'en' ? 'All Odisha' : 'ସମଗ୍ର ଓଡ଼ିଶା';
            valueEl.textContent = formatIndianNumber(ALL_ODISHA_TOTAL, activeLang);
            return;
        }

        nameEl.textContent = activeLang === 'en' ? record.nameEn : record.nameOr;
        if (record.beneficiaries === null || record.beneficiaries === undefined) {
            valueEl.textContent = activeLang === 'en' ? 'Data Unavailable' : 'ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ';
        } else {
            valueEl.textContent = formatIndianNumber(record.beneficiaries, activeLang);
        }
    }

    function syncPathClasses() {
        paths.forEach(path => {
            const id = path.getAttribute('data-district-id');
            path.classList.toggle('is-selected', id === selectedId);
        });
    }

    function resetSelection() {
        selectedId = null;
        hoveredId = null;
        syncPathClasses();
        renderCard(null, getActiveLang());
    }

    window.updateOdishaMapLang = function (lang) {
        renderCard(hoveredId || selectedId, lang);
    };

    paths.forEach(path => {
        const id = path.getAttribute('data-district-id');

        path.addEventListener('mouseenter', () => {
            hoveredId = id;
            renderCard(hoveredId, getActiveLang());
        });

        path.addEventListener('mouseleave', () => {
            hoveredId = null;
            renderCard(selectedId, getActiveLang());
        });

        function toggleSelect() {
            selectedId = selectedId === id ? null : id;
            syncPathClasses();
            renderCard(selectedId, getActiveLang());
        }

        path.addEventListener('click', toggleSelect);
        path.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSelect();
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (selectedId && !e.target.closest('.odisha-district-path')) {
            resetSelection();
        }
    });

    renderCard(null, getActiveLang());
}

/* ==========================================
   FARMER TESTIMONIALS CAROUSEL
========================================== */
/**
 * Renders the 5 demo farmer testimonials with fade transition, dots, keyboard, and touch swipe.
 * Called: DOMContentLoaded | Triggers: click, keydown (ArrowLeft/ArrowRight), touchstart/touchend
 * Targets: #testimonialCarousel, #testimonialCard, #testimonialQuote, #testimonialCategory, #testimonialDots
 */
function initTestimonials() {
    const carousel = document.getElementById('testimonialCarousel');
    const card = document.getElementById('testimonialCard');
    const quoteEl = document.getElementById('testimonialQuote');
    const categoryEl = document.getElementById('testimonialCategory');
    const dotsWrap = document.getElementById('testimonialDots');
    const prevBtn = document.getElementById('testimonialPrev');
    const nextBtn = document.getElementById('testimonialNext');
    const items = Array.isArray(window.FARMER_TESTIMONIALS) ? window.FARMER_TESTIMONIALS : [];

    if (!carousel || !card || !quoteEl || !categoryEl || !dotsWrap || !items.length) return;

    let currentIndex = 0;
    let touchStartX = 0;
    let timerId = null;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function getActiveLang() {
        return document.documentElement.lang === 'en' ? 'en' : 'or';
    }

    function render(index, animate, direction) {
        const prevIndex = currentIndex;
        currentIndex = (index + items.length) % items.length;
        const item = items[currentIndex];
        const lang = getActiveLang();

        const applyText = () => {
            quoteEl.textContent = lang === 'en' ? `"${item.quoteEn}"` : `“${item.quoteOr}”`;
            categoryEl.textContent = lang === 'en' ? item.categoryEn : item.categoryOr;
            dotsWrap.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
                const active = i === currentIndex;
                dot.classList.toggle('active', active);
                dot.setAttribute('aria-selected', String(active));
            });
        };

        if (!animate || prefersReduced) {
            applyText();
            return;
        }

        const dir = direction || (index >= prevIndex ? 'next' : 'prev');
        const exitClass = dir === 'prev' ? 'is-exit-right' : 'is-exit-left';
        const enterClass = dir === 'prev' ? 'is-enter-left' : 'is-enter-right';

        card.classList.add(exitClass);
        setTimeout(() => {
            applyText();
            card.classList.remove(exitClass);
            card.classList.add(enterClass);
            void card.offsetWidth;
            card.classList.remove(enterClass);
        }, 220);
    }

    function stopAutoSlide() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }

    function startAutoSlide() {
        if (prefersReduced) return;
        stopAutoSlide();
        timerId = setInterval(() => {
            render(currentIndex + 1, true, 'next');
        }, 10000);
    }

    dotsWrap.innerHTML = items.map((_, i) =>
        `<button type="button" class="testimonial-dot${i === 0 ? ' active' : ''}" role="tab" aria-selected="${i === 0}" aria-label="Testimonial ${i + 1}"></button>`
    ).join('');

    dotsWrap.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
        dot.addEventListener('click', () => { render(i, true); startAutoSlide(); });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => { render(currentIndex - 1, true, 'prev'); startAutoSlide(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { render(currentIndex + 1, true, 'next'); startAutoSlide(); });

    carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { render(currentIndex - 1, true, 'prev'); startAutoSlide(); }
        if (e.key === 'ArrowRight') { render(currentIndex + 1, true, 'next'); startAutoSlide(); }
    });

    carousel.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 40) {
            render(diff > 0 ? currentIndex - 1 : currentIndex + 1, true);
            startAutoSlide();
        }
    }, { passive: true });

    carousel.addEventListener('mouseenter', stopAutoSlide);
    carousel.addEventListener('mouseleave', startAutoSlide);
    carousel.addEventListener('focusin', stopAutoSlide);
    carousel.addEventListener('focusout', (e) => {
        if (!carousel.contains(e.relatedTarget)) startAutoSlide();
    });

    window.updateTestimonialsLang = function () {
        render(currentIndex, false);
    };

    render(0, false);
    startAutoSlide();
}

/* ==========================================
   DESKTOP HERO PARALLAX (GPU-ONLY)
========================================== */
/**
 * Applies subtle GPU-only vertical parallax to .hero-slider on desktop (>= 992px).
 * Called: DOMContentLoaded | Triggers: passive scroll via requestAnimationFrame
 */
(function initHeroParallax() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 992) return;
    const slider = document.getElementById('heroSlider');
    if (!slider) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking || window.innerWidth < 992) return;
        ticking = true;
        requestAnimationFrame(() => {
            const offset = Math.min(window.scrollY * 0.14, 90);
            slider.style.transform = `translate3d(0, ${offset}px, 0)`;
            ticking = false;
        });
    }, { passive: true });
})();
