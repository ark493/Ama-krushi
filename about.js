/* Ama Krushi About Us — page enhancements.
   Kept separate from home.js so the shared script stays untouched.

   Progressive enhancement rules:
   - reveal styles only apply when <html> has .about-js (added below);
   - no JS, no .about-js class, content stays fully visible;
   - motion is disabled for prefers-reduced-motion. */

(function () {
    'use strict';

    var docEl = document.documentElement;
    var prefersReduced = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    docEl.classList.add('about-js');

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    /* Stagger cards inside each `data-reveal-group` container.
       The delay is stored in --d, which .about-reveal uses as a
       transition-delay. Pure CSS fallback: all items still visible. */
    function applyStagger() {
        var groups = document.querySelectorAll('.about-page [data-reveal-group]');
        Array.prototype.forEach.call(groups, function (group) {
            Array.prototype.forEach.call(group.children, function (child, index) {
                child.style.setProperty('--d', (index * 90) + 'ms');
            });
        });
    }

    /* Scroll reveal via IntersectionObserver.
       Falls back to showing everything when the API is missing. */
    function initReveal() {
        var items = document.querySelectorAll('.about-page .about-reveal');
        if (!items.length) return;

        function showAll() {
            Array.prototype.forEach.call(items, function (el) {
                el.classList.add('is-visible');
            });
        }

        if (prefersReduced || !('IntersectionObserver' in window)) {
            showAll();
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -48px 0px'
        });

        Array.prototype.forEach.call(items, function (el) {
            observer.observe(el);
        });
    }

    /* Very subtle parallax on decorative SVG flourishes only.
       Images and text never move, so nothing can clip or jitter. */
    function initParallax() {
        if (prefersReduced) return;

        var layers = document.querySelectorAll('.about-page [data-parallax]');
        if (!layers.length) return;

        var ticking = false;
        var viewportH = window.innerHeight;

        function update() {
            var scrollY = window.pageYOffset || docEl.scrollTop || 0;
            Array.prototype.forEach.call(layers, function (el) {
                var speed = parseFloat(el.getAttribute('data-parallax')) || 0.06;
                var rect = el.getBoundingClientRect();
                if (rect.bottom < -160 || rect.top > viewportH + 160) return;
                var centre = rect.top + rect.height / 2;
                var offset = ((centre - viewportH / 2) * speed) * -1;
                el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
            });
            ticking = false;
        }

        function requestUpdate() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }

        update();
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', function () {
            viewportH = window.innerHeight;
            requestUpdate();
        });
    }

    onReady(function () {
        applyStagger();
        initReveal();
        initParallax();
    });
})();
