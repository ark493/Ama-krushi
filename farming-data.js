(() => {
    'use strict';
    const root = document.querySelector('.fd');
    const el = id => document.getElementById('fd-' + id);
    const districts = window.ODISHA_DISTRICTS;
    const paths = [...el('map').querySelectorAll('[data-district-id]')];
    const cards = [...root.querySelectorAll('[data-season]')];
    let calendar, state, stats, districtHistory;
    let odia, formatter;
    const month = Number(new Intl.DateTimeFormat('en', {month:'numeric', timeZone:'Asia/Kolkata'}).format(new Date()));
    const plan = {season: month >= 6 && month < 10 ? 'kharif' : month >= 3 && month < 6 ? 'zaid' : 'rabi', place:'koraput', plant:'paddy'};
    const defaults = {district:'koraput', year:'', cycle:'kharif', crop:'all'};
    const filter = {...defaults};
    const tr = (en, or) => odia ? or : en;
    const na = () => '—';
    const num = n => n == null ? na() : formatter.format(n);
    const value = (n, unit) => n == null ? na() : num(n) + ' ' + unit;
    const crop = id => tr(...calendar.crops[id]);
    const district = id => {
        const d = districts.find(item => item.id === id);
        return tr(id === 'kendujhar' ? 'Keonjhar' : d.nameEn, d.nameOr);
    };
    const season = id => ({
        kharif:tr('Kharif','ଖରିଫ'), rabi:tr('Rabi','ରବି'), zaid:tr('Zaid','ଜାଏଦ'),
        summer:tr('Summer','ଗ୍ରୀଷ୍ମ'), all:tr('All Seasons','ସବୁ ଋତୁ')
    })[id];
    const months = () => tr('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec','ଜାନୁ ଫେବ୍ରୁ ମାର୍ଚ୍ଚ ଏପ୍ରିଲ ମେ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେ ଅକ୍ଟୋ ନଭେ ଡିସେ').split(' ');
    const method = key => ({
        direct:tr('Direct Sown','ସିଧା ବୁଣା'), trans:tr('Transplanted','ରୁଆ'),
        paira:tr('Paira','ପଇରା'), millets:tr('Millet Group','ମିଲେଟ୍ ଗୋଷ୍ଠୀ')
    })[key];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const glyphs = {
        kharif:'M5 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 1 1 2 7H5M7 17l-1 3m6-3-1 5m6-5-1 3',
        rabi:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m0 16-3-3-3 3M4 11l3-2-1-4m12 14-1-4 3-2M4 13l3 2-1 4M18 5l-1 4 3 2',
        zaid:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
        water:'M12 2C10 6 5 10 5 15a7 7 0 1 0 14 0c0-5-5-9-7-13ZM9 15q0 3 3 3',
        land:'M2 10l10-6 10 6-10 6ZM2 15l10 6 10-6M7 7l10 6',
        sow:'M2 18q10-5 20 0M4 21h16M8 11Q5 4 16 3q2 9-8 8Zm-2 3 6-7',
        time:'M3 13a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 8v5l4 2M9 2h6',
        crop:'M12 22V9M12 16Q2 16 3 7q9 0 9 9ZM12 11Q12 2 21 2q0 9-9 9Z',
        basket:'M2 11h20l-3 10H5ZM6 11l4-8m8 8-4-8m-5 12 1 3m5-3-1 3',
        yield:'M3 20V4m0 16h18M7 15l5-6 3 3 6-8m-5 0h5v5',
        field:'M2 20h20M2 10q10-4 20 0M5 20l5-11m2 11V9m7 11L14 9M2 6q5-6 10 0',
        grain:'M5 21 19 7m-5 4Q10 8 13 4q3 3 1 7Zm-4 4Q5 12 8 8q3 3 2 7Zm7-7q-1-5 5-6 0 6-5 6Zm-4 5q3-3 8 0-4 4-8 0Zm-4 4q3-3 8 0-4 4-8 0Z',
    };
    function icon(key) {
        return `<svg class="fd-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[key] || glyphs.crop}"/></svg>`;
    }

    function lifecycle(id) {
        const grain = ['paddy','maize','ragi','millet','wheat'].includes(id);
        const pulse = ['pea','peas','green','black','horse','gram','cowpea','arhar','lentil'].includes(id);
        const leaf = '<path fill="#77a64a" d="M0 0Q-18 2-24-14Q-5-14 0 0"/><path fill="#377942" d="M0 0Q4-18 22-16Q18 0 0 0"/>';
        const seed = '<ellipse rx="7" ry="4" fill="#f5b647" stroke="#a96824" transform="rotate(-32)"/>';
        const plant = '<path d="M48 60V20" stroke="#376c34" stroke-width="3"/><g transform="translate(48 49)">'+leaf+'</g><g transform="translate(48 33) scale(.72)">'+leaf+'</g>';
        const fruit = grain ? '<path fill="#dc9422" d="M48 27Q30 22 35 11l10 7Q38 7 48 2q10 6 3 16l10-7q5 11-13 16"/>'
            : pulse ? '<path fill="#629633" d="M48 17q27-7 29 19-24 1-29-19"/><path stroke="#cbe275" stroke-width="6" stroke-dasharray="1 7" stroke-linecap="round" d="M56 21l15 10"/>'
            : '<circle fill="#d86929" cx="48" cy="17" r="10"/><path fill="#367342" d="M48 12 38 6l8 1 2-5 3 6 8-1Z"/>';
        const soil = '<path fill="#bd7841" d="M10 62q35-17 76 0l-9 8H19Z"/><path fill="#82512c" d="M10 62q35 7 76 0l-9 8H19Z"/>';
        const drawings = [
            '<g transform="translate(36 37)">'+seed+'</g><g transform="translate(57 49)">'+seed+'</g><g transform="translate(55 22)">'+seed+'</g>',
            '<path stroke="#367342" stroke-width="3" fill="none" d="M48 58q-7-10 0-19"/><g transform="translate(48 40) scale(.75)">'+leaf+'</g>',
            plant, plant+fruit,
            '<path d="M22 41q25-58 52 0" stroke="#935823" fill="none" stroke-width="4"/><g transform="translate(-12 18)">'+fruit+'</g><g transform="translate(9 16)">'+fruit+'</g><path fill="#e4a03d" stroke="#995125" stroke-width="2" d="M17 38h62L69 66H27Z"/><path stroke="#a86326" stroke-width="3" d="M21 46h54M25 55h46M38 38l3 28m17-28-3 28"/>'
        ];
        const names = tr(['Sowing','Germination','Growth','Maturity','Harvest'],['ବୁଣା','ଅଙ୍କୁରୋଦ୍ଗମ','ବୃଦ୍ଧି','ପରିପକ୍ୱତା','ଅମଳ']);
        return '<div class="fd-life">' + drawings.map((drawing,i) =>
            `<div><svg viewBox="0 0 96 76" aria-hidden="true"><circle cx="48" cy="38" r="34" fill="#edf2df"/>${i<4 ? soil : ''}${drawing}</svg>${names[i]}</div>`
        ).join('') + '</div><small class="fd-center">' + tr('Illustrative Crop Stages • See Verified Windows Below','ଫସଲର ସାଧାରଣ ଅବସ୍ଥା • ଯାଞ୍ଚ ହୋଇଥିବା ସମୟ ତଳେ ଦେଖନ୍ତୁ') + '</small>';
    }

    function options(key, values, selected, label) {
        el(key).replaceChildren(...values.map(v => new Option(label(v), v, false, v === selected)));
    }
    function metric(title, content, period = '', symbol) {
        const auto = {net:'field',gross:'land',intensity:'yield',area:'field',production:'basket',yield:'yield',annual:'kharif',monthly:'water',geo:'land',cult:'field',grain:'grain'};
        const key = Object.keys(auto).find(k => label(k) === title);
        return `<div class="fd-metric">${icon(symbol || auto[key])}<small>${title}</small><strong>${content}</strong><small>${period}</small></div>`;
    }
    const grid = html => '<div class="fd-grid">' + html + '</div>';
    const note = html => '<div class="fd-note">' + html + '</div>';
    const calendarNA = () => tr('Data Not Available','ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ');
    const unique = arr => [...new Set(arr)];
    const label = key => ({
        net:tr('Net Sown Area','ନିଟ୍ ବୁଣା ଅଞ୍ଚଳ'), gross:tr('Gross Cropped Area','ମୋଟ ଫସଲ ଅଞ୍ଚଳ'),
        intensity:tr('Cropping Intensity','ଫସଲ ସଘନତା'), geo:tr('Geographical Area','ଭୌଗୋଳିକ କ୍ଷେତ୍ରଫଳ'),
        cult:tr('Cultivated Area','ଚାଷ ହୋଇଥିବା ଜମି'), grain:tr('Foodgrain Production','ଖାଦ୍ୟଶସ୍ୟ ଉତ୍ପାଦନ'),
        area:tr('Cultivated Area','ଚାଷ ଅଞ୍ଚଳ'), yield:tr('Productivity','ଉତ୍ପାଦକତା'), production:tr('Production','ଉତ୍ପାଦନ'),
        annual:tr('Annual Rainfall','ବାର୍ଷିକ ବର୍ଷା'), monthly:tr('Latest Monthly Rainfall','ଶେଷ ଉପଲବ୍ଧ ମାସିକ ବର୍ଷା'),
    })[key];

    function dateText(s) {
        if (!odia) return s;
        const terms = {week:'ସପ୍ତାହ',fortnight:'ପକ୍ଷ',end:'ଶେଷ',last:'ଶେଷ',of:'',to:'ରୁ'};
        return s.replace(/\d+(?:st|nd|rd|th)|[a-z]+/gi, token => {
            if (/^\d/.test(token)) return ['','ପ୍ରଥମ','ଦ୍ୱିତୀୟ','ତୃତୀୟ','ଚତୁର୍ଥ'][parseInt(token)] || num(parseInt(token));
            const key = token.toLowerCase();
            const idx = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(key.slice(0,3));
            return idx < 0 ? terms[key] ?? token : 'ଜାନୁଆରୀ ଫେବ୍ରୁଆରୀ ମାର୍ଚ୍ଚ ଏପ୍ରିଲ ମେ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର'.split(' ')[idx];
        });
    }

    function cropWindows(row) {
        const sow = tr('Sowing Window','ବୁଣା ସମୟ'), harvest = tr('Harvesting Window','ଅମଳ ସମୟ');
        const cross = row[4][1] < row[3][0] ? tr(' ↗ Following Year',' ↗ ପରବର୍ତ୍ତୀ ବର୍ଷ') : '';
        return '<h4>' + crop(row[2]) + (row[5] ? ' · ' + method(row[5]) : '') + '</h4>' +
            grid(metric(sow,dateText(row[7]),district(row[0]),'sow') + metric(harvest,dateText(row[8]),cross || district(row[0]),'basket') +
                metric(tr('Crop Duration','ଫସଲ ଅବଧି'),row[10] ? value(row[10],tr('Days','ଦିନ')) : calendarNA(),tr('See Individual Varieties','କିସମ ଅନୁସାରେ ଦେଖନ୍ତୁ'),'time'));
    }

    function preferLocalCrop() {
        const rows = calendar.rows.filter(r => r[0] === plan.place && r[1] === plan.season);
        if (rows.length && !rows.some(r => r[2] === plan.plant)) plan.plant = rows[0][2];
    }

    function renderPlan() {
        cards.forEach(card => card.setAttribute('aria-pressed',card.dataset.season === plan.season));
        el('season').value = plan.season;
        el('place').value = plan.place;
        const rows = calendar.rows.filter(r => r[0] === plan.place && r[1] === plan.season);
        const keys = unique([...rows.map(r => r[2]), ...calendar.rows.filter(r => r[1] === plan.season).map(r => r[2])]);
        if (!keys.includes(plan.plant)) plan.plant = keys[0];
        options('plant',keys,plan.plant,k => crop(k) + (rows.some(r => r[2] === k) ? '' : tr(' • General',' • ସାଧାରଣ')));
        const selected = rows.filter(r => r[2] === plan.plant);
        const conflict = selected.length > 1 && selected.every(r => !r[5]);
        el('life').innerHTML = lifecycle(plan.plant);
        el('windows').innerHTML = conflict ? note(tr('Different Windows Listed Under Til And Sesamum. Confirm Locally Before Sowing.',
            'ରାଶି ପାଇଁ ଦୁଇଟି ଭିନ୍ନ ସମୟ ଦିଆଯାଇଛି। ବୁଣିବା ପୂର୍ବରୁ ସ୍ଥାନୀୟ ଭାବେ ଯାଞ୍ଚ କରନ୍ତୁ।')) : selected.map(cropWindows).join('') || note(district(plan.place) + ' · ' + crop(plan.plant) + ' — ' + calendarNA());
    }

    function renderState() {
        el('state').innerHTML = '<h3>' + tr('Odisha At A Glance','ଏକ ନଜରରେ ଓଡ଼ିଶା') + '</h3>' +
            grid(state.indicators.map(([k,n,u,y]) => metric(label(k),stateValue(n,u),y)).join(''));
    }

    function stateValue(n, unit) {
        if (n == null) return na();
        return `<span class="fd-count"><span class="fd-total">${num(n)}</span><span aria-hidden="true" data-count="${n}"></span></span> ${unit}`;
    }

    function revealOnce() {
        if (motion.matches || !window.IntersectionObserver) return;
        const observer = new IntersectionObserver(entries => {
            for (const {target,isIntersecting} of entries) {
                if (!isIntersecting) continue;
                observer.unobserve(target);
                if (motion.matches) continue;
                target.classList.add('fd-seen');
                if (target !== el('state')) continue;
                const nodes = target.querySelectorAll('[data-count]');
                const start = performance.now();
                function tick(now) {
                    const t = Math.min(1,Math.max(0,(now-start)/700));
                    for (const node of nodes) {
                        if (!node.isConnected || motion.matches || t === 1) {
                            node.parentElement?.classList.remove('fd-counting');
                            continue;
                        }
                        node.textContent = num(Math.round(Number(node.dataset.count)*(1-(1-t)**3)));
                        node.parentElement.classList.add('fd-counting');
                    }
                    if (t < 1 && !motion.matches) requestAnimationFrame(tick);
                }
                requestAnimationFrame(tick);
            }
        });
        for (const key of ['state','plan']) observer.observe(el(key));
    }

    const amount = (n, unit) => n == null ? tr('Data Not Available','ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ') : value(n, unit);

    function renderCropSelection() {
        const result = el('crop-result');
        result.innerHTML = '';
        // Keep the crop catalogue selectable. Only the matching edition supplies crop figures.
        const catalogue = stats.districts[filter.district].crops;
        const cycles = unique(catalogue.map(x => x[1]));
        if (!cycles.includes(filter.cycle)) filter.cycle = cycles[0];
        options('cycle',cycles,filter.cycle,season);
        const rows = catalogue.filter(x => x[1] === filter.cycle);
        if (!rows.some(row => row[0] === filter.crop)) filter.crop = 'all';
        options('crop',['all',...rows.map(x => x[0])],filter.crop,k => k === 'all' ? tr('All Crops','ସବୁ ଫସଲ') : crop(k));
        if (filter.crop === 'all') return;
        const current = filter.year === stats.year ? rows.find(row => row[0] === filter.crop) : null;
        if (!current) {
            const message = document.createElement('small');
            message.textContent = tr('Crop Breakdown Available For ', 'ଫସଲ ଅନୁସାରେ ତଥ୍ୟ କେବଳ ') +
                stats.year + tr(' Only', ' ପାଇଁ ଉପଲବ୍ଧ');
            result.append(message);
            return;
        }
        const period = season(filter.cycle) + ' ' + filter.year;
        result.innerHTML = '<h3>' + district(filter.district) + ' · ' + crop(filter.crop) + '</h3>' +
            grid(metric(label('area'),amount(current[2],'ha'),period) +
                metric(label('production'),amount(current[4],'t'),period) +
                metric(label('yield'),amount(current[3],'kg/ha'),period));
    }

    function renderDistrict() {
        const year = filter.year;
        const report = districtHistory.years[year];
        const row = report.districts[filter.district] ?? [];
        const {netHa: net, grossHa: gross, intensityPercent: intensity, netIrrigatedHa: irrigated,
            annualMm: annual, decemberMm: december} = Object.fromEntries(
            districtHistory.columns.map((column, index) => [column, row[index]])
        );
        el('year').value = year;
        const name = district(filter.district);
        el('district').value = filter.district;
        el('selected').textContent = name;
        paths.forEach(path => {
            path.setAttribute('aria-label',district(path.dataset.districtId));
            path.setAttribute('aria-pressed',String(path === openDistrict));
        });
        const unavailable = tr('Data Not Available','ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ');
        const share = net > 0 && irrigated != null ? irrigated / net : null;
        const ring = share != null && share >= 0 && share <= 1
            ? '<span class="fd-ring" aria-hidden="true" style="--share:' + share*100 + '%"></span>' : '';
        const coverage = ring + tr('Calculated Share Of Net Sown Area','ନିଟ୍ ବୁଣା ଜମିର ଗଣିତ ଅଂଶ') +
            ' · ' + (share == null ? unavailable : value(+(share*100).toFixed(1),'%'));
        const agriculturalYear = tr('Agricultural Year','କୃଷି ବର୍ଷ') + ' ' + year;
        const rainPeriod = tr('Calendar Year','କ୍ୟାଲେଣ୍ଡର ବର୍ଷ') + ' ' + report.rainYear;
        el('summary').innerHTML =
            '<h3>' + tr('District Overview','ଜିଲ୍ଲା ସାରାଂଶ') + ' · ' + name + '</h3>' +
            '<small>' + tr('Land And Irrigation · Odisha EARAS Survey','ଜମି ଓ ଜଳସେଚନ · ଓଡ଼ିଶା EARAS ସର୍ବେକ୍ଷଣ') + '</small>' +
            grid(metric(label('net'),amount(net,'ha'),agriculturalYear) +
                metric(label('gross'),amount(gross,'ha'),agriculturalYear) +
                metric(label('intensity'),amount(intensity,'%'),agriculturalYear) +
                metric(tr('Net Irrigated Area','ନିଟ୍ ଜଳସେଚିତ ଜମି'),amount(irrigated,'ha'),agriculturalYear + '<br>' + coverage,'water') +
                metric(label('annual'),amount(annual,'mm'),rainPeriod) +
                metric(label('monthly'),amount(december,'mm'),months()[11] + ' · ' + rainPeriod));
        renderCropSelection();
    }

    function translate() {
        dismiss();
        odia = document.documentElement.lang === 'or';
        formatter = new Intl.NumberFormat(odia ? 'or-IN-u-nu-orya' : 'en-IN',{maximumFractionDigits:3});
        cards.forEach(card => {
            const caption = card.querySelector('.fd-caption > span');
            const crops = caption.dataset[odia ? 'or' : 'en'].split(/, | And | ଓ /);
            caption.innerHTML = crops.map((name,i) => '<span>' + (i === 0 ? icon('grain') : '') + name + '</span>').join(' ');
        });
        const ids = districts.map(d => d.id);
        options('place',ids,plan.place,district);
        options('district',ids,filter.district,district);
        options('season',cards.map(c => c.dataset.season),plan.season,season);
        el('map').setAttribute('aria-label',tr('Choose An Odisha District','ଓଡ଼ିଶାର ଜିଲ୍ଲା ବାଛନ୍ତୁ'));
        renderPlan();
        renderState();
        renderDistrict();
    }

    const hint = el('tip');
    let highlighted = null;
    let openDistrict = null;
    function dismiss() {
        openDistrict?.setAttribute('aria-pressed','false');
        openDistrict = null;
        highlighted?.classList.remove('fd-preview');
        highlighted = null;
        if (hint.classList.contains('fd-map-hint')) {
            hint.classList.remove('fd-pinned');
            hint.classList.add('fd-closing');
        } else hint.hidden = true;
    }

    function preview(target, pin = false) {
        dismiss();
        const id = target.dataset.districtId;
        hint.classList.remove('fd-closing');
        hint.classList.toggle('fd-map-hint',!!id);
        hint.textContent = district(id);
        if (id) {
            highlighted = target;
            target.classList.add('fd-preview');
            if (pin) {
                openDistrict = target;
                target.setAttribute('aria-pressed','true');
                hint.classList.add('fd-pinned');
            }
        }
        const rect = target.getBoundingClientRect();
        hint.hidden = false;
        const left = rect.left + (rect.width - hint.offsetWidth)/2;
        const above = rect.top - hint.offsetHeight - 8;
        hint.style.left = Math.max(8,Math.min(innerWidth - hint.offsetWidth - 8,left)) + 'px';
        hint.style.top = (above < 8 ? rect.bottom + 8 : above) + 'px';
    }

    function selectDistrict(path) {
        if (path === openDistrict) {
            dismiss();
            return;
        }
        const id = path.dataset.districtId;
        if (id !== filter.district) {
            filter.district = id;
            renderDistrict();
        }
        preview(path,true);
    }

    function bind() {
        const map = el('map');
        cards.forEach(card => {
            card.querySelector('.fd-caption').insertAdjacentHTML('afterbegin',icon(card.dataset.season));
        });
        const targetFor = e => e.target.closest('[data-district-id]');
        root.addEventListener('pointerover',e => {
            if (openDistrict) return;
            const target = targetFor(e);
            if (e.pointerType === 'mouse' && target && !target.contains(e.relatedTarget)) preview(target);
        });
        root.addEventListener('pointerout',e => {
            if (openDistrict) return;
            const target = targetFor(e);
            if (e.pointerType === 'mouse' && target && !target.contains(e.relatedTarget)) dismiss();
        });
        root.addEventListener('focusin',e => {
            if (openDistrict) return;
            const target = targetFor(e);
            if (target && target.matches(':focus-visible')) preview(target);
        });
        root.addEventListener('focusout',() => {
            if (!openDistrict) dismiss();
        });
        // Capture before the delegated click opens a district, including touch and keyboard clicks.
        document.addEventListener('click',event => {
            if (hint.contains(event.target) || map.contains(event.target) && targetFor(event)) return;
            dismiss();
        },{passive:true,capture:true});
        document.addEventListener('keydown',event => { if (event.key === 'Escape') dismiss(); });
        window.addEventListener('scroll',dismiss,{passive:true,capture:true});
        window.addEventListener('resize',dismiss);
        map.addEventListener('keydown',event => {
            const i = paths.indexOf(event.target);
            if (i < 0) return;
            const step = {ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[event.key];
            if (step) {
                event.preventDefault();
                dismiss();
                paths[(i+step+paths.length)%paths.length].focus();
            } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                if (!event.repeat) selectDistrict(event.target);
            }
        });
        root.addEventListener('click',event => {
            if (hint.contains(event.target)) return;
            // No zoom or pan is applied. Reset only the transient map state.
            if (event.target.closest('#fd-locate')) {
                dismiss();
                return;
            }
            const button = event.target.closest('[data-season],[data-district-id],#fd-reset');
            if (!button) {
                dismiss();
                return;
            }
            if (button.dataset.season) {
                plan.season = button.dataset.season;
                preferLocalCrop();
                renderPlan();
            } else if (button === el('reset')) {
                Object.assign(filter,defaults);
                dismiss();
                renderDistrict();
            } else selectDistrict(button);
        });
        root.addEventListener('change',event => {
            const key = event.target.id.slice(3);
            if (Object.hasOwn(plan,key)) {
                plan[key] = event.target.value;
                if (key !== 'plant') preferLocalCrop();
                renderPlan();
            } else if (Object.hasOwn(filter,key)) {
                dismiss();
                filter[key] = event.target.value;
                if (key === 'cycle' || key === 'crop') renderCropSelection();
                else renderDistrict();
            }
        });
        new MutationObserver(translate).observe(document.documentElement,{attributeFilter:['lang']});
    }

    async function init() {
        const files = ['odisha-crop-calendar',
            'odisha-state-agriculture','odisha-district-statistics','odisha-district-history'];
        try {
            [calendar,state,stats,districtHistory] = await Promise.all(files.map(async name => {
                const response = await fetch('assets/data/' + name + '.json');
                if (!response.ok) throw new Error(name);
                return response.json();
            }));
            const years = Object.keys(districtHistory.years).sort();
            defaults.year = filter.year = years[years.length - 1];
            options('year', years, filter.year, year => year);
            bind();
            translate();
            el('status').hidden = true;
            revealOnce();
        } catch (error) {
            console.error('Farming Data',error);
            const status = el('status');
            status.dataset.en = 'Agricultural Records Could Not Be Loaded. Please Reload The Page.';
            status.dataset.or = 'କୃଷି ତଥ୍ୟ ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ପୃଷ୍ଠା ପୁନଃ ଲୋଡ୍ କରନ୍ତୁ।';
            status.textContent = status.dataset[document.documentElement.lang];
            el('plan').hidden = true;
            root.querySelector('.fd-statistics').hidden = true;
            cards.forEach(card => { card.disabled = true; });
        }
    }
    init();
})();
