// Ama Krushi Homepage Script

document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    initStickyHeader();
    initMobileMenu();
    initScrollReveal();
});

function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn[data-lang]');
    const headerLogo = document.getElementById('headerLogo');
    const footerLogo = document.getElementById('footerLogo');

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

        [headerLogo, footerLogo].forEach(logo => {
            if (!logo) return;
            const nextSrc = logo.getAttribute(`data-${activeLang}-src`);
            if (nextSrc) {
                logo.setAttribute('src', nextSrc);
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
