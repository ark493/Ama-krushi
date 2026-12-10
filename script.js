// Ama Krushi (ଆମ କୃଷି) — Homepage Interactions & Bilingual Switcher

document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    initStickyHeader();
    initMobileDrawer();
    initScrollReveal();
});

// ========== BILINGUAL LANGUAGE SWITCHER (DEFAULT: ODIA) ==========
function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn');
    const brandLogoImg = document.getElementById('brandLogoImg');
    const footerLogoImg = document.getElementById('footerLogoImg');

    function applyLanguage(lang) {
        const activeLang = lang === 'en' ? 'en' : 'or';
        document.documentElement.setAttribute('lang', activeLang);

        // Update all active button states (top bar, mobile drawer, footer)
        langButtons.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === activeLang);
        });

        // Update page title
        const titleEl = document.querySelector('title[data-or]');
        if (titleEl) {
            document.title = titleEl.getAttribute(`data-${activeLang}`) || document.title;
        }

        // Update all bilingual text nodes
        document.querySelectorAll('[data-or][data-en]').forEach(el => {
            if (el.tagName === 'TITLE') return;
            const text = el.getAttribute(`data-${activeLang}`);
            if (text !== null) {
                el.textContent = text;
            }
        });

        // Swap Odia / English logo asset
        [brandLogoImg, footerLogoImg].forEach(img => {
            if (!img) return;
            const src = img.getAttribute(`data-${activeLang}-src`);
            if (src) img.setAttribute('src', src);
        });

        localStorage.setItem('amaKrushiLang', activeLang);
    }

    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            applyLanguage(btn.getAttribute('data-lang'));
        });
    });

    // Default language is Odia unless user explicitly saved English
    const savedLang = localStorage.getItem('amaKrushiLang') || 'or';
    applyLanguage(savedLang);
}

// ========== STICKY HEADER SHADOW ON SCROLL ==========
function initStickyHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    function onScroll() {
        header.classList.toggle('scrolled', window.scrollY > 24);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

// ========== MOBILE HAMBURGER DRAWER ==========
function initMobileDrawer() {
    const btn = document.getElementById('hamburgerBtn');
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

// ========== SCROLL-TRIGGERED REVEAL ANIMATIONS ==========
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    elements.forEach(el => observer.observe(el));
}
