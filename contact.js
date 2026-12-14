/* ==========================================
   CONTACT PAGE INTERACTIONS & BILINGUAL SYNC
   Used in: contact.html
========================================== */

(function initContactPage() {
    'use strict';

    const officeLogo = document.querySelector('.contact-office-swiftrise-logo');
    if (officeLogo) {
        const flip = officeLogo.closest('.contact-office-icon-flip');
        const syncLogo = () => flip.classList.toggle('is-logo-missing', !officeLogo.naturalWidth);
        officeLogo.addEventListener('load', syncLogo);
        officeLogo.addEventListener('error', syncLogo);
        if (officeLogo.complete) syncLogo();
        const card = flip.closest('.contact-office-card');
        card.addEventListener('pointerdown', event => {
            if (event.pointerType === 'touch') flip.classList.add('is-pressed');
        });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
            card.addEventListener(type, () => flip.classList.remove('is-pressed'));
        }
    }

    function getActiveLang() {
        return document.documentElement.lang === 'en' ? 'en' : 'or';
    }

    function syncPlaceholders(lang) {
        var activeLang = lang === 'en' ? 'en' : 'or';
        var fields = document.querySelectorAll('#amaContactForm [data-en-placeholder][data-or-placeholder]');
        fields.forEach(function (field) {
            var next = field.getAttribute('data-' + activeLang + '-placeholder');
            if (next !== null) {
                field.setAttribute('placeholder', next);
            }
        });
    }

    function init() {
        syncPlaceholders(getActiveLang());

        document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                syncPlaceholders(btn.getAttribute('data-lang'));
            });
        });

        var form = document.getElementById('amaContactForm');
        var statusEl = document.getElementById('contactFormStatus');
        if (!form || !statusEl) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            var lang = getActiveLang();
            statusEl.textContent = lang === 'en'
                ? 'Thank You! Our Ama Krushi Team In Jayapur Will Get Back To You Shortly.'
                : 'ଧନ୍ୟବାଦ! ଜୟପୁରରେ ଥିବା ଆମର ଆମ କୃଷି ଦଳ ଶୀଘ୍ର ଆପଣଙ୍କ ସହିତ ଯୋଗାଯୋଗ କରିବେ।';
            statusEl.hidden = false;
            form.reset();
            syncPlaceholders(lang);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
