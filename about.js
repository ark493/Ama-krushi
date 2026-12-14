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

    
    /* HERO SCROLL INTERACTION: desktop-only (>= 992px) subtle parallax & fade */
    function initAboutHeroScroll() {
        if (prefersReduced) return;
        var hero = document.querySelector('.about-page .about-hero');
        var bg = hero ? hero.querySelector('.about-hero-bg') : null;
        var inner = hero ? hero.querySelector('.about-hero-inner') : null;
        if (!hero || !bg) return;

        var ticking = false;
        function update() {
            ticking = false;
            if (window.innerWidth < 992) {
                bg.style.transform = '';
                if (inner) inner.style.opacity = '';
                return;
            }
            var scrollY = Math.max(0, window.pageYOffset || docEl.scrollTop || 0);
            var h = hero.offsetHeight || 520;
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

    /* In-content brand emphasis.
       The shared language switcher rewrites [data-or][data-en] textContent,
       which removes any inner markup. Wrap the brand name inside the page body
       after every swap; the header/footer wordmark sits outside .about-main
       and is deliberately untouched. */
    function markBrandMentions() {
        var root = document.querySelector('.about-page .about-main');
        if (!root || !document.createTreeWalker) return;

        var lang = document.documentElement.lang === 'en' ? 'en' : 'or';
        var needle = lang === 'en' ? 'Ama Krushi' : 'ଆମ କୃଷି';

        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
                var parent = node.parentElement;
                if (!parent || !node.nodeValue || node.nodeValue.indexOf(needle) === -1) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (parent.closest('.about-brand-mention')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        var targets = [];
        while (walker.nextNode()) {
            targets.push(walker.currentNode);
        }

        targets.forEach(function (node) {
            var text = node.nodeValue;
            var fragment = document.createDocumentFragment();
            var from = 0;
            var at = text.indexOf(needle);

            while (at !== -1) {
                if (at > from) {
                    fragment.appendChild(document.createTextNode(text.slice(from, at)));
                }
                var mark = document.createElement('span');
                mark.className = 'about-brand-mention';
                mark.textContent = needle;
                fragment.appendChild(mark);
                from = at + needle.length;
                at = text.indexOf(needle, from);
            }

            if (from < text.length) {
                fragment.appendChild(document.createTextNode(text.slice(from)));
            }
            node.parentNode.replaceChild(fragment, node);
        });
    }

    onReady(function () {
        applyStagger();
        initReveal();
        initParallax();
        initAboutHeroScroll();
        markBrandMentions();
    });

    /* Re-apply after the shared switcher swaps the copy. Capture phase plus a
       timeout keeps this independent of home.js internals. */
    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || !target.closest) return;
        if (target.closest('.lang-btn[data-lang]')) {
            window.setTimeout(markBrandMentions, 0);
        }
    }, true);
})();

