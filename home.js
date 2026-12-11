// Ama Krushi Homepage Script

document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    initStickyHeader();
    initMobileMenu();
    initNavSearch();
    initScrollReveal();
});

function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn[data-lang]');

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
    }

    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setLanguage(btn.getAttribute('data-lang'));
        });
    });

    const savedLang = localStorage.getItem('amaKrushiHomeLang');
    setLanguage(savedLang === 'en' ? 'en' : 'or');
}

function initStickyHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    function onScroll() {
        header.classList.toggle('scrolled', window.scrollY > 24);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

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

function initNavSearch() {
    const forms = [
        { form: document.getElementById('heroSearchForm'), input: document.getElementById('heroSearchInput') },
        { form: document.getElementById('mobileSearchForm'), input: document.getElementById('mobileSearchInput') }
    ];

    const routeMap = [
        { keys: ['home', 'top', 'hero', 'ହୋମ୍'], target: '#hero' },
        { keys: ['about', 'intro', 'ଆମ ବିଷୟରେ'], target: '#intro' },
        { keys: ['vision', 'smart', 'digital', 'ଦୃଷ୍ଟିକୋଣ', 'ସ୍ମାର୍ଟ'], target: '#vision' },
        { keys: ['feature', 'service', 'tool', 'resource', 'crop', 'soil', 'ବୈଶିଷ୍ଟ୍ୟ', 'ସେବା', 'ଫସଲ', 'ମାଟି'], target: '#categories' },
        { keys: ['odisha', 'focus', 'jeypore', 'ଓଡ଼ିଶା', 'ଜୟପୁର'], target: '#odisha-focus' },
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
