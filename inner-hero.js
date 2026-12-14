/* ==========================================
   SHARED INNER HERO SCROLL INTERACTION
   Desktop-only (>= 992px) GPU parallax & gentle fade.
   Used in: features.html, farming-data.html, news.html, contact.html
========================================== */

(function initInnerHeroScroll() {
    'use strict';

    var prefersReduced = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    if (prefersReduced) return;

    function attach() {
        var hero = document.querySelector('.inner-hero');
        var bg = hero ? hero.querySelector('.inner-hero-bg') : null;
        var inner = hero ? hero.querySelector('.inner-hero-inner') : null;
        if (!hero || !bg) return;

        var ticking = false;
        function update() {
            ticking = false;
            if (window.innerWidth < 992) {
                bg.style.transform = '';
                if (inner) inner.style.opacity = '';
                return;
            }
            var scrollY = Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0);
            var h = hero.offsetHeight || 440;
            var progress = Math.min(scrollY / h, 1);
            var offset = Math.min(scrollY * 0.16, 88);

            bg.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
            if (inner) {
                inner.style.opacity = String(Math.max(0.35, 1 - progress * 0.65));
            }
        }

        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attach);
    } else {
        attach();
    }
})();
