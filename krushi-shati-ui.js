(() => {
    'use strict';

    const STORAGE_KEY = 'ama_krushi_shati_history_v1';

    const UI_TEXT = {
        en: {
            title: 'Krushi-Shati',
            subtitle: 'Ama Krushi Digital Assistant',
            placeholder: 'Ask about crops, soil, weather, schemes...',
            sendLabel: 'Send message',
            clearLabel: 'Clear conversation',
            minLabel: 'Minimize',
            expandLabel: 'Expand',
            closeLabel: 'Close',
            welcome: 'Namaskar! I am Krushi-Shati, the Ama Krushi knowledge-based digital assistant. Ask me about Crop Advisory, Weather Updates, Soil Health Tips, Government Schemes, or contacting our team.',
            suggestions: [
                'What Is Ama Krushi?',
                'How Do I Use Smart Picks?',
                'How Do I Test My Soil?',
                'Which Government Schemes Are Listed?',
                'Where Is Your Office?'
            ]
        },
        or: {
            title: 'କୃଷି ସାଥୀ',
            subtitle: 'ଆମ କୃଷି ଡିଜିଟାଲ୍ ସହାୟକ',
            placeholder: 'ଫସଲ, ମାଟି, ପାଣିପାଗ, ଯୋଜନା ବିଷୟରେ ପଚାରନ୍ତୁ...',
            sendLabel: 'ବାର୍ତ୍ତା ପଠାନ୍ତୁ',
            clearLabel: 'କଥାବାର୍ତ୍ତା ସଫା କରନ୍ତୁ',
            minLabel: 'ଛୋଟ କରନ୍ତୁ',
            expandLabel: 'ବଡ଼ କରନ୍ତୁ',
            closeLabel: 'ବନ୍ଦ କରନ୍ତୁ',
            welcome: 'ନମସ୍କାର! ମୁଁ କୃଷି ସାଥୀ, ଆମ କୃଷିର ଜ୍ଞାନ-ଆଧାରିତ ଡିଜିଟାଲ୍ ସହାୟକ। ଫସଲ ପରାମର୍ଶ, ପାଣିପାଗ ସୂଚନା, ମୃତ୍ତିକା ସ୍ୱାସ୍ଥ୍ୟ, ସରକାରୀ ଯୋଜନା କିମ୍ବା ଯୋଗାଯୋଗ ବିଷୟରେ ପଚାରନ୍ତୁ।',
            suggestions: [
                'ଆମ କୃଷି କଣ?',
                'ସ୍ମାର୍ଟ ପିକ୍ସ କିପରି ବ୍ୟବହାର କରିବି?',
                'ମୁଁ ମୋର ମାଟି ପରୀକ୍ଷା କିପରି କରିବି?',
                'କେଉଁ ସରକାରୀ ଯୋଜନା ଅଛି?',
                'ଆପଣଙ୍କ କାର୍ଯ୍ୟାଳୟ କେଉଁଠି?'
            ]
        }
    };

    const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'or');

    function loadHistory() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            const items = Array.isArray(parsed) ? parsed : parsed?.items;
            return {items:Array.isArray(items)?items.filter(m=>typeof m?.text==='string').slice(-40):[],
                lang:['en','or'].includes(parsed?.lang)?parsed.lang:null};
        } catch {
            return {items:[],lang:null};
        }
    }

    function saveHistory(items,lang) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({items:items.slice(-40),lang}));
        } catch {
            // Ignore storage quota issues
        }
    }

    async function fetchJsonSafe(url) {
        try {
            const res = await fetch(url,{signal:window.AbortSignal?.timeout?.(10000)});
            return res.ok ? await res.json() : null;
        } catch {
            return null;
        }
    }

    async function initKrushiShatiUI() {
        if (window.__krushiShatiUIInitialized) return;
        window.__krushiShatiUIInitialized = true;

        let engine = null;
        let {items:history,lang:selected} = loadHistory();
        let generation = 0;
        let isOpen = false;
        let isMinimized = false;

        const panel = document.createElement('section');
        panel.className = 'ks-panel';
        panel.id = 'krushiShatiPanel';
        panel.setAttribute('role', 'dialog');
        panel.hidden = true;

        panel.innerHTML = `
            <header class="ks-header">
                <div class="ks-brand">
                    <div class="ks-avatar">
                        <img class="ks-avatar-img" id="ksHeaderAvatar" src="assets/images/krushi-shati.png" alt="Krushi-Shati" width="38" height="38" />
                        <svg class="ks-avatar-fallback" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden>
                            <path d="M12 8V4H8"/>
                            <rect width="16" height="12" x="4" y="8" rx="4"/>
                            <path d="M2 14h2"/>
                            <path d="M20 14h2"/>
                            <path d="M15 13v2"/>
                            <path d="M9 13v2"/>
                        </svg>
                    </div>
                    <div class="ks-title-group">
                        <h2 class="ks-title" id="ksTitle"></h2>
                        <p class="ks-subtitle" id="ksSubtitle"></p>
                    </div>
                </div>
                <div class="ks-header-actions">
                    <button type="button" class="ks-icon-btn" id="ksClearBtn">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M3 6h18"/>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        </svg>
                    </button>
                    <button type="button" class="ks-icon-btn" id="ksMinBtn">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                            <path d="M5 12h14"/>
                        </svg>
                    </button>
                    <button type="button" class="ks-icon-btn" id="ksViewBtn">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                            <rect x="2" y="4" width="20" height="16" rx="2"/>
                            <rect x="11" y="11" width="8" height="6" rx="1" fill="currentColor"/>
                        </svg>
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                            <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>
                        </svg>
                    </button>
                    <button type="button" class="ks-icon-btn" id="ksCloseBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                            <path d="M18 6 6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            </header>
            <button type="button" id="ksChange" class="ks-chip" hidden></button>
            <div class="ks-messages" id="ksMessages" aria-live="polite"></div>
            <div class="ks-suggestions" id="ksSuggestions"></div>
            <div id="ksLanguages" hidden></div>
            <form class="ks-form" id="ksForm">
                <input type="text" class="ks-input" id="ksInput" autocomplete="off" maxlength="300" />
                <button type="submit" class="ks-send-btn" id="ksSendBtn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M22 2 11 13"/>
                        <path d="m22 2-7 20-4-9-9-4Z"/>
                    </svg>
                </button>
            </form>
        `;

        document.body.append(panel);

        const titleEl = panel.querySelector('#ksTitle');
        const subtitleEl = panel.querySelector('#ksSubtitle');
        const messagesEl = panel.querySelector('#ksMessages');
        const suggestionsEl = panel.querySelector('#ksSuggestions');
        const formEl = panel.querySelector('#ksForm');
        const inputEl = panel.querySelector('#ksInput');
        const clearBtn = panel.querySelector('#ksClearBtn');
        const minBtn = panel.querySelector('#ksMinBtn');
        const viewBtn = panel.querySelector('#ksViewBtn');
        const mobile = window.matchMedia('(max-width:600px)');
        const closeBtn = panel.querySelector('#ksCloseBtn');
        const sendBtn = panel.querySelector('#ksSendBtn');

        function renderSuggestions(list) {
            suggestionsEl.replaceChildren();
            if (!Array.isArray(list) || list.length === 0) {
                suggestionsEl.hidden = true;
                return;
            }
            suggestionsEl.hidden = false;
            for (const q of list) {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'ks-chip';
                chip.textContent = q;
                chip.addEventListener('click', () => handleSubmit(q));
                suggestionsEl.append(chip);
            }
        }

        const headerAvatarEl = panel.querySelector('#ksHeaderAvatar');
        const headerFallbackEl = panel.querySelector('.ks-avatar-fallback');
        let avatarAvailable = true;
        if (headerAvatarEl && headerFallbackEl) {
            headerAvatarEl.addEventListener('error', () => {
                avatarAvailable = false;
                headerAvatarEl.hidden = true;
                headerFallbackEl.hidden = false;
            }, { once: true });
        }

        function createBotAvatarNode() {
            const avatar = document.createElement('div');
            avatar.className = 'ks-msg-avatar';
            avatar.setAttribute('aria-hidden', 'true');
            if (avatarAvailable) {
                const img = document.createElement('img');
                img.className = 'ks-msg-avatar-img';
                img.src = 'assets/images/krushi-shati.png';
                img.alt = '';
                img.width = 28;
                img.height = 28;
                img.addEventListener('error', () => {
                    avatarAvailable = false;
                    img.remove();
                    avatar.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="4"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>';
                }, { once: true });
                avatar.append(img);
            } else {
                avatar.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="4"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>';
            }
            return avatar;
        }

        function appendMessageNode(item) {
            const wrapper = document.createElement('div');
            wrapper.lang = item.lang || lang();
            wrapper.className = `ks-msg ${item.role === 'user' ? 'ks-msg--user' : 'ks-msg--bot'}`;

            const row = document.createElement('div');
            row.className = 'ks-msg-row';

            if (item.role === 'bot') {
                row.append(createBotAvatarNode());
            }

            const bubble = document.createElement('div');
            bubble.className = 'ks-bubble';
            bubble.textContent = item.text;
            row.append(bubble);
            wrapper.append(row);

            const actions = Array.isArray(item.actions) ? item.actions : [item];
            if (item.role === 'bot') for (const action of actions) {
                if (!api.safeRoute(action?.link)) continue;
                const link = document.createElement('a');
                link.className = 'ks-msg-link';
                link.href = action.link;
                if (action.link.endsWith('.pdf') || action.link.startsWith('https:')) {
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                } else if (link.pathname === location.pathname && link.hash) {
                    link.addEventListener('click',event=>{
                        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                        closePanel();
                        if (link.hash === location.hash) {
                            event.preventDefault();
                            const target = {'#soil-test':'sh-book-btn','#analysis':'ca-analysis','#smart-picks':'ca-picks'}[link.hash];
                            document.getElementById(target)?.click();
                        }
                    });
                }
                link.textContent = (action.linkLabel || action.link) + ' ↗';
                wrapper.append(link);
            }

            messagesEl.append(wrapper);
            if (isOpen && !isMinimized) messagesEl.scrollTop = Math.min(messagesEl.scrollHeight,wrapper.offsetTop-messagesEl.offsetTop);
        }

        const api = window.KrushiShatiEngine;
        const launcher = document.querySelector('.fab-krushishati');
        launcher?.setAttribute('aria-controls',panel.id);
        const change = panel.querySelector('#ksChange');
        const choices = panel.querySelector('#ksLanguages');
        const lang = () => selected || getLang();
        let loading;
        function renderAllMessages() {
            messagesEl.replaceChildren();
            const t = UI_TEXT[lang()];
            for (const msg of history) appendMessageNode(msg);
            messagesEl.scrollTop = messagesEl.scrollHeight;
            choices.replaceChildren();
            choices.hidden = !!selected;
            formEl.hidden = change.hidden = !selected;
            inputEl.disabled = !selected;
            if (!selected) {
                const prompt = api.languagePrompt(getLang());
                appendMessageNode({role:'bot',text:prompt.text});
                renderSuggestions([]);
                for (const code of prompt.options) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'ks-chip';
                    button.lang = code;
                    button.textContent = code==='or'?'ଓଡ଼ିଆ':'English';
                    button.addEventListener('click',()=>{
                        selected = code;
                        engine?.selectLanguage(code);
                        history.push({role:'bot',text:UI_TEXT[code].welcome,quickReplies:UI_TEXT[code].suggestions,lang:code});
                        saveHistory(history,selected);
                        syncLanguageUI();
                        renderAllMessages();
                        inputEl.focus({preventScroll:true});
                    });
                    choices.append(button);
                }
                return;
            }
            renderSuggestions(history.at(-1)?.quickReplies || (history.length ? [] : t.suggestions));
        }

        function syncViewButton() {
            const compact = panel.classList.contains('is-compact');
            viewBtn.title = lang()==='or' ? (compact ? 'ପୂର୍ଣ୍ଣ ସ୍କ୍ରିନ୍' : 'ଛୋଟ ଦୃଶ୍ୟ')
                : (compact ? 'Full Screen' : 'Compact View');
            viewBtn.setAttribute('aria-label', viewBtn.title);
        }

        function syncLanguageUI() {
            const t = UI_TEXT[lang()];
            panel.lang = lang();
            change.textContent = lang()==='or'?'ଭାଷା ବଦଳାନ୍ତୁ':'Change Language';
            panel.setAttribute('aria-label', t.title);
            titleEl.textContent = t.title;
            subtitleEl.textContent = t.subtitle;
            if (headerAvatarEl) headerAvatarEl.alt = t.title;
            inputEl.placeholder = t.placeholder;
            inputEl.setAttribute('aria-label', t.placeholder);
            sendBtn.setAttribute('aria-label', t.sendLabel);
            clearBtn.setAttribute('aria-label', t.clearLabel);
            clearBtn.title = t.clearLabel;
            minBtn.setAttribute('aria-label', isMinimized ? t.expandLabel : t.minLabel);
            minBtn.title = isMinimized ? t.expandLabel : t.minLabel;
            syncViewButton();
            closeBtn.setAttribute('aria-label', t.closeLabel);
            closeBtn.title = t.closeLabel;

        }

        async function ensureEngine() {
            if (engine) return engine;
            const files = {
                knowledge:'krushi-shati-knowledge', districtStats:'odisha-district-statistics',
                rainfallData:'odisha-rainfall', schemesData:'government-schemes',
                history:'odisha-district-history', monthly:'odisha-district-monthly-rainfall',
                soil:'soil-health-guidance', calendar:'odisha-crop-calendar', varieties:'odisha-crop-varieties',
                water:'odisha-crop-water-requirements', costs:'crop-cultivation-cost', advisory:'crop-advisory'
            };
            loading ??= Promise.all(Object.entries(files).map(async ([key,file])=>
                [key,await fetchJsonSafe('assets/data/'+file+'.json')])).then(entries=>{
                engine = api.createEngine(Object.fromEntries(entries));
                if (selected) engine.selectLanguage(selected);
                for (const msg of history) if (msg.role==='user') engine.ask(msg.text);
                return engine;
            });
            return loading;
        }

        function showTypingIndicator() {
            const el = document.createElement('div');
            el.className = 'ks-typing';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = '<span class="ks-typing-dot"></span><span class="ks-typing-dot"></span><span class="ks-typing-dot"></span>';
            messagesEl.append(el);
            messagesEl.scrollTop = messagesEl.scrollHeight;
            return el;
        }

        async function handleSubmit(rawText) {
            const text = (rawText || '').trim();
            if (!text || !selected || sendBtn.disabled) return;
            const token = generation;
            sendBtn.disabled = true;
            const userItem = {role:'user',text,lang:selected};
            appendMessageNode(userItem);
            inputEl.value = '';
            renderSuggestions([]);
            const typing = showTypingIndicator();
            try {
                const eng = await ensureEngine();
                if (token!==generation) return;
                const res = eng.ask(text, {lang:selected});
                const bot = {role:'bot',text:res.text,actions:res.actions,quickReplies:res.quickReplies,lang:selected};
                history.push(userItem,bot);
                saveHistory(history,selected);
                appendMessageNode(bot);
                renderSuggestions(bot.quickReplies);
            } catch {
                if (token===generation) appendMessageNode({role:'bot',text:selected==='or'?'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।':'Please Try Again.'});
            } finally {
                typing.remove();
                if (token===generation) sendBtn.disabled = false;
            }
        }

        function focusControl() {
            (selected ? inputEl : choices.firstElementChild)?.focus({preventScroll:true});
        }
        function fitViewport() {
            const viewport = window.visualViewport;
            if (!viewport || !isOpen) return;
            panel.classList.toggle('ks-short', mobile.matches && viewport.height < 430);
            panel.style.setProperty('--ks-height',viewport.height+'px');
            panel.style.setProperty('--ks-top',viewport.offsetTop+'px');
        }
        window.visualViewport?.addEventListener('resize',fitViewport);
        window.visualViewport?.addEventListener('scroll',fitViewport);

        viewBtn.addEventListener('click', () => {
            if (!mobile.matches || isMinimized) return;
            // Preserve the first visible message across line wrapping, or follow the bottom.
            const top = messagesEl.getBoundingClientRect().top;
            const atEnd = messagesEl.scrollHeight - messagesEl.clientHeight - messagesEl.scrollTop <= 2;
            const anchor = !atEnd && [...messagesEl.children].find(node => node.getBoundingClientRect().bottom > top);
            const offset = anchor && anchor.getBoundingClientRect().top - top;
            panel.classList.toggle('is-compact');
            syncViewButton();
            fitViewport();
            const target = anchor ? messagesEl.scrollTop + anchor.getBoundingClientRect().top
                - messagesEl.getBoundingClientRect().top - offset : messagesEl.scrollHeight;
            messagesEl.scrollTo({top:target, behavior:'instant'});
        });
        mobile.addEventListener('change', () => {
            panel.classList.remove('is-compact');
            syncViewButton();
            fitViewport();
        });

        function openPanel() {
            isOpen = true;
            isMinimized = false;
            panel.hidden = false;
            panel.classList.remove('is-minimized');
            syncLanguageUI();
            launcher?.setAttribute('aria-expanded','true');
            fitViewport();
            if (!messagesEl.childElementCount) renderAllMessages();
            messagesEl.scrollTop = messagesEl.scrollHeight;
            focusControl();
        }

        function closePanel() {
            isOpen = false;
            isMinimized = false;
            panel.classList.remove('is-compact');
            panel.hidden = true;
            launcher?.setAttribute('aria-expanded','false');
            document.querySelector('.fab-krushishati')?.focus();
        }

        function togglePanel() {
            if (isMinimized) openPanel();
            else if (isOpen) {
                closePanel();
            } else {
                openPanel();
            }
        }

        formEl.addEventListener('submit', (e) => {
            e.preventDefault();
            handleSubmit(inputEl.value);
        });

        function chooseAgain(clear) {
            generation++;
            sendBtn.disabled = false;
            if (clear) {
                history = [];
                inputEl.value = '';
                engine?.resetContext();
            }
            launcher?.setAttribute('aria-expanded','true');
            selected = null;
            isMinimized = false;
            panel.classList.remove('is-minimized');
            saveHistory(history,null);
            syncLanguageUI();
            renderAllMessages();
            focusControl();
        }
        change.addEventListener('click',()=>chooseAgain(false));
        clearBtn.addEventListener('click',()=>chooseAgain(true));

        minBtn.addEventListener('click', () => {
            isMinimized = !isMinimized;
            panel.classList.toggle('is-minimized', isMinimized);
            launcher?.setAttribute('aria-expanded',String(!isMinimized));
            if (!isMinimized) {
                messagesEl.scrollTop = messagesEl.scrollHeight;
                focusControl();
            }
            syncLanguageUI();
        });

        closeBtn.addEventListener('click', closePanel);

        document.addEventListener('keydown', (e) => {
            if (isOpen && !isMinimized && mobile.matches && !panel.classList.contains('is-compact') && e.key==='Tab') {
                const controls = [...panel.querySelectorAll('button,input,a[href]')].filter(n=>!n.disabled && n.getClientRects().length);
                if (controls.length && document.activeElement===(e.shiftKey ? controls[0] : controls.at(-1))) {
                    e.preventDefault();
                    (e.shiftKey ? controls.at(-1) : controls[0]).focus();
                }
            }
            if (e.key === 'Escape' && isOpen) {
                closePanel();
            }
        });

        new MutationObserver(()=>{
            if (!selected) {
                syncLanguageUI();
                renderAllMessages();
            }
        }).observe(document.documentElement, { attributeFilter: ['lang'] });
        syncLanguageUI();

        window.KrushiShatiUI = {
            open: openPanel,
            close: closePanel,
            toggle: togglePanel
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initKrushiShatiUI);
    } else {
        initKrushiShatiUI();
    }
})();
