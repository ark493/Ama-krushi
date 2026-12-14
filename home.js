// Ama Krushi Homepage Script

document.addEventListener('DOMContentLoaded', () => {
    initPageBuffer();
    initLanguageSwitcher();
    initStickyHeader();
    initMobileMenu();
    initNavSearch();
    initHeroSlider();
    initNewsFilters();
    initFarmersCounter();
    initFeaturesTabs();
    initOdishaDistrictMap();
    initTestimonials();
    initScrollReveal();
});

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
        { keys: ['news', 'sambad', 'scheme', 'mandi', 'ଖବର', 'ସମ୍ବାଦ', 'ମଣ୍ଡି'], target: '#news' },
        { keys: ['about', 'intro', 'ଆମ ବିଷୟରେ'], target: '#intro' },
        { keys: ['vision', 'smart', 'digital', 'ଦୃଷ୍ଟିକୋଣ', 'ସ୍ମାର୍ଟ'], target: '#vision' },
        { keys: ['feature', 'service', 'tool', 'resource', 'crop', 'soil', 'ବୈଶିଷ୍ଟ୍ୟ', 'ସେବା', 'ଫସଲ', 'ମାଟି'], target: '#categories' },
        { keys: ['odisha', 'focus', 'jayapur', 'ଓଡ଼ିଶା', 'ଜୟପୁର'], target: '#odisha-focus' },
        { keys: ['weather', 'data', 'price', 'mandi', 'market', 'ପାଣିପାଗ', 'ତଥ୍ୟ', 'ମୂଲ୍ୟ', 'ବଜାର'], target: '#farming-data' },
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
            const targetEl = document.querySelector(match ? match.target : '#categories');
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

/* ==========================================
   FEATURES WE OFFER (INTERACTIVE TABS)
========================================== */
/**
 * Switches the active tab pill and matching feature panel in the Features We Offer section.
 * Called: DOMContentLoaded | Triggers: click on .features-tabs [data-feature-tab]
 * Targets: .features-tabs [data-feature-tab], .features-showcase-card [data-feature-panel]
 */
function initFeaturesTabs() {
    const section = document.querySelector('.features-offer-section');
    const tabButtons = Array.from(document.querySelectorAll('.features-tabs [data-feature-tab]'));
    const panels = Array.from(document.querySelectorAll('.features-showcase-card [data-feature-panel]'));
    if (!tabButtons.length || !panels.length) return;

    let currentIndex = Math.max(0, tabButtons.findIndex(b => b.classList.contains('active')));
    let timerId = null;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function activateTab(index) {
        currentIndex = (index + tabButtons.length) % tabButtons.length;
        const targetId = tabButtons[currentIndex].getAttribute('data-feature-tab');

        tabButtons.forEach((b, i) => {
            const isSelected = i === currentIndex;
            b.classList.toggle('active', isSelected);
            b.setAttribute('aria-selected', String(isSelected));
        });

        panels.forEach(panel => {
            panel.classList.toggle('is-active', panel.getAttribute('data-feature-panel') === targetId);
        });
    }

    function stopAutoRotate() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        if (section) section.classList.add('is-paused');
    }

    function startAutoRotate() {
        if (prefersReduced) return;
        stopAutoRotate();
        if (section) section.classList.remove('is-paused');
        timerId = setInterval(() => {
            activateTab(currentIndex + 1);
        }, 4500);
    }

    tabButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            activateTab(idx);
            startAutoRotate();
        });
    });

    if (section) {
        section.addEventListener('mouseenter', stopAutoRotate);
        section.addEventListener('mouseleave', startAutoRotate);
        section.addEventListener('focusin', stopAutoRotate);
        section.addEventListener('focusout', (e) => {
            if (!section.contains(e.relatedTarget)) startAutoRotate();
        });
    }

    startAutoRotate();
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

