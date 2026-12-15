(() => {
    'use strict';
    const root = document.querySelector('.fd');
    const el = id => document.getElementById('fd-' + id);
    const districts = window.ODISHA_DISTRICTS;
    const paths = [...el('map').querySelectorAll('[data-district-id]')];
    const cards = [...root.querySelectorAll('[data-season]')];
    let sources, calendar, water, varieties, state, stats, rain;
    let odia, formatter;
    const month = Number(new Intl.DateTimeFormat('en', {month:'numeric', timeZone:'Asia/Kolkata'}).format(new Date()));
    const plan = {season: month >= 6 && month < 10 ? 'kharif' : month >= 3 && month < 6 ? 'zaid' : 'rabi', place:'koraput', plant:'paddy'};
    const defaults = {district:'koraput', year:'', cycle:'kharif', crop:'all'};
    const filter = {...defaults};
    let order = 2, ascending = false;
    const tr = (en, or) => odia ? or : en;
    const na = () => tr('Data Not Available','ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ');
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
    let expanded = false;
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
        pod:'M3 18Q1 5 15 7l5-4M3 18q17 4 17-12M8 14h.1M12 12h.1M16 10h.1',
        source:'M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8m-8 4h6'
    };
    function icon(key) {
        return `<svg class="fd-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[key] || glyphs.crop}"/></svg>`;
    }

    // Decorative stages have no position on the dated calendar.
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

    function source(key, page) {
        const s = sources[key];
        const title = tr(s.en,s.or) + ' · PDF ' + num(page);
        const short = {oas:'OAS',plan:tr('Plan','ଯୋଜନା'),summary:tr('Survey','ସର୍ବେକ୍ଷଣ'),survey:tr('Survey','ସର୍ବେକ୍ଷଣ'),ouat:'OUAT'}[key] || 'PDF';
        return `<a class="fd-source" target="_blank" rel="noopener noreferrer" aria-label="${title}" data-hint="${title}" href="${s.url.replaceAll(" ","%20")}#page=${page}">${icon('source')}${short} · ${num(page)}</a>`;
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
    const details = (title, content) => '<details><summary>' + title + '</summary>' + content + '</details>';
    const note = html => '<div class="fd-note">' + html + '</div>';
    const unique = arr => [...new Set(arr)];
    const label = key => ({
        net:tr('Net Sown Area','ନିଟ୍ ବୁଣା ଅଞ୍ଚଳ'), gross:tr('Gross Cropped Area','ମୋଟ ଫସଲ ଅଞ୍ଚଳ'),
        intensity:tr('Cropping Intensity','ଫସଲ ସଘନତା'), geo:tr('Geographical Area','ଭୌଗୋଳିକ କ୍ଷେତ୍ରଫଳ'),
        cult:tr('Cultivated Area','ଚାଷ ହୋଇଥିବା ଜମି'), grain:tr('Foodgrain Production','ଖାଦ୍ୟଶସ୍ୟ ଉତ୍ପାଦନ'),
        area:tr('Cultivated Area','ଚାଷ ଅଞ୍ଚଳ'), yield:tr('Productivity','ଉତ୍ପାଦକତା'), production:tr('Production','ଉତ୍ପାଦନ'),
        annual:tr('Annual Rainfall','ବାର୍ଷିକ ବର୍ଷା'), monthly:tr('Latest Monthly Rainfall','ଶେଷ ଉପଲବ୍ଧ ମାସିକ ବର୍ଷା'),
        season:tr('Season','ଋତୁ'), crop:tr('Crop','ଫସଲ'), year:tr('Year','ବର୍ଷ')
    })[key];
    function table(headers, rows, title, sortable = false) {
        const heads = headers.map((h,i) => {
            if (!sortable) return '<th scope="col">' + h + '</th>';
            const active = i === order;
            const sort = active ? ' aria-sort="' + (ascending ? 'ascending' : 'descending') + '"' : '';
            return `<th scope="col"${sort}><button type="button" data-sort="${i}">${h} ${active ? ascending ? '↑' : '↓' : '↕'}</button></th>`;
        }).join('');
        return `<div class="fd-scroll" tabindex="0" role="region" aria-label="${title}"><table aria-label="${title}">
            <thead><tr>${heads}</tr></thead><tbody>${rows.map(row => '<tr>' + row.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
    }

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

    function timeline(row) {
        const sow = tr('Sowing Window','ବୁଣା ସମୟ'), harvest = tr('Harvesting Window','ଅମଳ ସମୟ');
        const phases = [[sow,row[3],'var(--leaf)'],[tr('Growing Period','ବୃଦ୍ଧି ସମୟ'),row[9],'var(--gold)'],[harvest,row[4],'var(--rust)']];
        const legend = phases.map(([name,range,color]) => `<span><i style="background:${range ? color : '#d0d8ca'}"></i>${name}${range ? '' : ' · ' + tr('Dates Unavailable','ସମୟ ଉପଲବ୍ଧ ନାହିଁ')}</span>`).join('');
        const cross = row[4][1] < row[3][0] ? tr(' ↗ Following Year',' ↗ ପରବର୍ତ୍ତୀ ବର୍ଷ') : '';
        const cells = months().map((m,i) => {
            const hints = [m];
            const bars = phases.map(([name,range,color],idx) => {
                const active = range && (i+1-range[0]+12)%12 <= (range[1]-range[0]+12)%12;
                if (active) hints.push(name + ' · ' + (idx === 0 ? dateText(row[7]) : idx === 2 ? dateText(row[8])+cross : ''));
                return `<i style="--tone:${active ? color : '#e1e5db'}" class="${active ? 'fd-on' : ''}"></i>`;
            }).join('');
            const hint = hints.join(' — ');
            return hints.length > 1 ? `<button type="button" aria-label="${hint}" data-hint="${hint}">${m}${bars}</button>` : `<div>${m}${bars}</div>`;
        }).join('');
        return '<h4>' + crop(row[2]) + (row[5] ? ' · ' + method(row[5]) : '') + ' ' + source('plan',row[6]) + '</h4>' +
            grid(metric(sow,dateText(row[7]),district(row[0]),'sow') + metric(harvest,dateText(row[8]),cross || district(row[0]),'basket') +
                metric(tr('Crop Duration','ଫସଲ ଅବଧି'),row[10] ? value(row[10],tr('Days','ଦିନ')) : na(),tr('See Individual Varieties','କିସମ ଅନୁସାରେ ଦେଖନ୍ତୁ'),'time')) +
            '<div class="fd-months">' + cells + '</div><div class="fd-legend">' + legend + '</div>';
    }

    function guide() {
        const stages = {
            tiller:['Tillering','ପିଲ ବାହାରିବା'], head:['Heading','କେଣ୍ଡା ବାହାରିବା'], flower:['Flowering','ଫୁଲ ଧରିବା'],
            milk:['Milk Stage','କ୍ଷୀର ଢୋକିବା'], seed:['Seeding','ବୀଜ ବୁଣା'], dough:['Milk And Dough','କ୍ଷୀର ଓ ଦାନା ପାକଳ ଅବସ୍ଥା'],
            tassel:['Tasselling','ପୁରୁଷ ଫୁଲ ଆସିବା'], silk:['Silking And Milk Stage','ଚଅଁର ଓ କ୍ଷୀର ଅବସ୍ଥା'],
            peg:['Peg Initiation','ଖୁଣ୍ଟି ଧରିବା'], pod:['Pod Formation','ଛୁଇଁ ଧରିବା'], boll:['Boll Formation','ବକରା ଧରିବା'],
            open:['Boll Opening','ବକରା ଫାଟିବା'], pre:['Pre-Flowering','ଫୁଲ ଆସିବା ପୂର୍ବରୁ'], grain:['Grain Formation','ଦାନା ଧରିବା'], capsule:['Capsule Formation','ଫଳ ଧରିବା']
        };
        const first = (a,b) => Number(b[0] === plan.plant) - Number(a[0] === plan.plant);
        const waterRows = [...water.rows].sort(first).map(([id,type,mm,periods]) => {
            const points = periods.map(([k,a,b]) => {
                const symbol = ['seed','peg'].includes(k) ? 'sow' : ['pod','capsule','boll'].includes(k) ? 'pod' : ['grain','milk','dough','head'].includes(k) ? 'grain' : 'crop';
                return `<li>${icon(symbol)}<span>${tr(...stages[k])}</span><b>${num(a)}–${num(b)}</b></li>`;
            }).join('');
            return `<article><b>${icon('water')}${crop(id)}</b><small>${type ? method(type) : ''} ${mm ? mm.map(num).join('–')+' mm' : ''}</small>
                ${points ? '<ul>'+points+'</ul>' : na()}</article>`;
        }).join('');
        const varietyRows = [...varieties.rows].sort(first).map(([id,name,days,y,en,or,p]) =>
            details(icon('crop') + name + ' · ' + crop(id) + '<small>' + (days ? days.map(num).join('–') + tr(' Days',' ଦିନ') : na()) + ' · ' + value(y,'kg/ha') + '</small>',
                '<p>' + tr(en,or) + '</p>' + source('ouat',p))
        ).join('');
        const waterTitle = tr('Water Requirements And Critical Irrigation Stages','ଜଳ ଆବଶ୍ୟକତା ଓ ଜଳସେଚନର ସଙ୍କଟକାଳୀନ ଅବସ୍ଥା');
        const varietiesTitle = tr('Recommended Varieties • OUAT','ପରାମର୍ଶିତ କିସମ • ଓୟୁଏଟି');
        const upland = calendar.upland.includes(plan.plant) ? tr('Suitable For Rainfed Uplands. ','ବର୍ଷାନିର୍ଭର ଢିପ ଜମି ପାଇଁ ଉପଯୁକ୍ତ। ') :
            plan.plant === 'paddy' ? tr('Choose Short-Duration Varieties On Uplands. ','ଢିପ ଜମିରେ ସ୍ୱଳ୍ପ ଅବଧିର କିସମ ବାଛନ୍ତୁ। ') : '';
        const recommended = varieties.additional.filter(v => v[0] === plan.plant && plan.season === varieties.additionalSource.season);
        const planAdvice = recommended.length ? note(tr('Kharif Paddy • 2024–25','ଖରିଫ ଧାନ • ୨୦୨୪–୨୫') + '<p>' +
            recommended.map(([,name,en,or]) => name + ' — ' + tr(en,or)).join(' · ') + '</p>' + source('plan',32)) : '';
        const available = varieties.rows.filter(v => v[0] === plan.plant).map(v => v[1]);
        const demand = water.rows.find(v => v[0] === plan.plant && v[2]);
        return grid(metric(tr('Seasonal Water','ଋତୁକାଳୀନ ଜଳ'),demand ? demand[2].map(num).join('–') + ' mm' : na(),tr('See Critical Stages','ସଙ୍କଟକାଳୀନ ଅବସ୍ଥା ଦେଖନ୍ତୁ'),'water') +
            metric(tr('Suitable Land','ଉପଯୁକ୍ତ ଜମି'),upland || (available.length ? tr('Variety Specific','କିସମ ଅନୁସାରେ') : na()),source('plan',40),'land') +
            metric(tr('Released Varieties','ମୁକ୍ତିଲାଭ କରିଥିବା କିସମ'),available.join(', ') || na(),crop(plan.plant),'grain')) +
            details(tr('General Odisha Guidance','ଓଡ଼ିଶା ପାଇଁ ସାଧାରଣ ପରାମର୍ଶ'), '<p>' +
                tr('Check Soil Moisture Before Irrigating. Store Rainwater For Dry Spells.','ଜଳସେଚନ ପୂର୍ବରୁ ମାଟିର ଆର୍ଦ୍ରତା ଯାଞ୍ଚ କରନ୍ତୁ। ଶୁଖିଲା ସମୟ ପାଇଁ ବର୍ଷାଜଳ ସଞ୍ଚୟ କରନ୍ତୁ।') + '</p>' + source('plan',51)) +
            details(waterTitle, note(tr('Seasonal Demand Includes Rainfall. Days After Sowing Or Transplanting Mark Sensitive Stages, Not A Fixed Irrigation Schedule. Direct Sowing Here Refers To Drilled Paddy.',
            'ଋତୁକାଳୀନ ଜଳ ଆବଶ୍ୟକତାରେ ବର୍ଷାଜଳ ଅନ୍ତର୍ଭୁକ୍ତ। ବୁଣା ବା ରୁଆ ପରର ଦିନ ସମ୍ବେଦନଶୀଳ ଅବସ୍ଥା ଦର୍ଶାଏ। ଏହା ସ୍ଥିର ଜଳସେଚନ ସୂଚୀ ନୁହେଁ। ସିଧା ବୁଣା ଏଠାରେ ଧାଡ଼ି ବୁଣା ଧାନକୁ ବୁଝାଏ।')) +
            source('plan',52) + '<h4>' + tr('Critical Stages • Days','ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅବସ୍ଥା • ଦିନ') + '</h4><div class="fd-library">' + waterRows + '</div>') +
            details(varietiesTitle,planAdvice + note(tr('OUAT Kalinga Releases, 2022–23. Reported Variety Yields Differ From District Averages. Check Seasonal Suitability Before Selection.',
            'ଓୟୁଏଟି କଳିଙ୍ଗ କିସମ, ୨୦୨୨–୨୩। କିସମର ଅମଳ ଜିଲ୍ଲାର ହାରାହାରି ଅମଳଠାରୁ ଭିନ୍ନ। କିସମ ବାଛିବା ପୂର୍ବରୁ ଉପଯୁକ୍ତ ଋତୁ ଦେଖନ୍ତୁ।')) +
            '<div class="fd-library">' + varietyRows + '</div>');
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
            'ରାଶି ପାଇଁ ଦୁଇଟି ଭିନ୍ନ ସମୟ ଦିଆଯାଇଛି। ବୁଣିବା ପୂର୍ବରୁ ସ୍ଥାନୀୟ ଭାବେ ଯାଞ୍ଚ କରନ୍ତୁ।') + ' ' + source('plan',selected[0][6])) : selected.map(timeline).join('') || note(district(plan.place) + ' · ' + crop(plan.plant) + ' — ' + na());
        el('guides').innerHTML = guide();
    }

    const columns = () => [label('crop'),label('season'),label('area')+' (ha)',label('production')+' (t)',label('yield')+' (kg/ha)',label('year'),tr('Source','ଉତ୍ସ')];
    const record = ([id,s,a,y,p,page],year) => [crop(id),season(s),a,p,y,year,page];
    const formatted = ([name,s,a,p,y,year,page]) => [name,s,num(a),num(p),num(y),year,source('oas',page)];
    function renderState() {
        const more = tr('Land, Irrigation Potential And Crops','ଜମି, ଜଳସେଚନ କ୍ଷମତା ଓ ଫସଲ');
        const land = tr(['High Land','Medium Land','Low Land'],['ଢିପ ଜମି','ମଧ୍ୟମ ଜମି','ଖାଲ ଜମି']);
        const trend = tr('Land Use Over Time','ବିଭିନ୍ନ ବର୍ଷର ଜମି ବ୍ୟବହାର');
        el('state').innerHTML = '<h3>' + tr('Odisha At A Glance','ଏକ ନଜରରେ ଓଡ଼ିଶା') + '</h3>' +
            grid(state.indicators.map(([k,n,u,y,key,p]) => metric(label(k),stateValue(n,u),y+' · '+source(key,p))).join('')) +
            details(more, grid(state.land.map((n,i) => metric(land[i],value(n,'ha'),state.year)).join('')) +
            source('oas',state.landPage) +
            note(tr('Irrigation Potential Created Through','ସୃଷ୍ଟ ଜଳସେଚନ କ୍ଷମତା') + ' ' + state.year + ' · ' +
                season('kharif') + ' ' + value(state.potential[0],'ha') + ' · ' + season('rabi') + ' ' + value(state.potential[1],'ha') +
                '<cite>' + source('oas',state.potentialPage) + '</cite>') +
            '<h4>' + trend + '</h4>' + source('summary',state.page) +
            table([label('year'),label('net')+' (ha)',label('gross')+' (ha)',label('intensity')+' (%)'],state.growth.map(([y,...v]) => [y,...v.map(num)]),trend) +
            table(columns(),state.crops.map(r => formatted(record(r,state.year))),more));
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
        for (const key of ['state','charts','rain','plan']) observer.observe(el(key));
    }

    function chart(title, rows, unit, color, vertical = false) {
        const max = Math.max(0,...rows.map(r => r[1]));
        const bars = rows.map(([name,n]) => {
            const str = value(n,unit);
            const hint = name + ' · ' + str;
            return `<button type="button" class="fd-bar" data-hint="${hint}" aria-label="${hint}">
                <span>${name}</span><b>${str}</b><i aria-hidden="true" style="--tone:${color};--extent:${max ? 100*n/max : 0}%"></i></button>`;
        }).join('');
        const scale = vertical ? '<small>0 – ' + value(max,unit) + '</small>' : '';
        return `<div class="fd-plot"><h4>${title}</h4>${scale}<div class="${vertical ? 'fd-columns' : 'fd-bars'}" style="--items:${rows.length}">${bars || na()}</div></div>`;
    }

    function riceTrend(d,name) {
        const top = Math.ceil(Math.max(...d.rice)/500)*500 || 500;
        const title = tr('Annual Rice Productivity','ବାର୍ଷିକ ଚାଉଳ ଉତ୍ପାଦକତା') + ' · ' + name;
        const points = d.rice.map((n,i) => [32 + 320*i/(d.rice.length-1),144 - 120*n/top]);
        const graph = `<svg viewBox="0 0 384 165" aria-hidden="true">
            <path d="M32 24H352M32 84H352M32 144H352" stroke="#d0d9ca" stroke-dasharray="4 4"/>
            <polyline points="${points.join(' ')}" pathLength="1" fill="none" stroke="#297d19" stroke-linejoin="round" stroke-width="3"/>
            ${points.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="5" stroke="#1f3623" stroke-width="2" fill="#f4a900" data-hint="${stats.riceYears[i]} · ${value(d.rice[i],'kg/ha')}"/>`).join('')}</svg>`;
        const labels = d.rice.map((n,i) => {
            const hint = stats.riceYears[i] + ' · ' + value(n,'kg/ha');
            return `<button type="button" aria-label="${hint}" data-hint="${hint}"><b>${num(n)}</b><span>${stats.riceYears[i]}</span></button>`;
        }).join('');
        return `<div class="fd-plot"><h4>${title}</h4><small>0 – ${value(top,'kg/ha')}</small>
            <div class="fd-line">${graph}<div>${labels}</div></div>${source('oas',66)}</div>`;
    }

    function renderRain(r) {
        const period = String(rain.year);
        const latest = r.months.findLastIndex(n => n != null);
        const day = r.daily ?? rain.daily;
        const normal = tr('Annual Normal','ସ୍ୱାଭାବିକ ବାର୍ଷିକ ବର୍ଷା');
        const daily = day == null ? '' : metric(tr('Latest Daily Rainfall','ସର୍ବଶେଷ ଦୈନିକ ବର୍ଷା'),value(day,'mm'),r.observed,'kharif');
        el('rain').innerHTML = '<h3>' + icon('kharif') + district(filter.district) + ' · ' + tr('Rainfall Archive','ବର୍ଷା ଅଭିଲେଖ') + '</h3>' +
            '<cite>' + tr('Historical Snapshot','ଐତିହାସିକ ତଥ୍ୟ') + ' · ' + period + ' · ' + source(rain.source,rain.page) + '</cite>' +
            grid(daily + metric(label('monthly'),value(r.months[latest],'mm'),latest < 0 ? na() : months()[latest]+' '+period) +
                metric(label('annual'),value(r.annual,'mm'),period) +
                metric(tr('Departure From Normal','ସ୍ୱାଭାବିକ ଠାରୁ ବିଚ୍ୟୁତି'),value(r.departure,'%'),period,'yield')) +
            '<div class="fd-weather">' +
                chart(tr('Monthly Rainfall','ମାସିକ ବର୍ଷା')+' · '+period,r.months.map((n,i) => [months()[i],n]),'mm','#307065',true) +
                chart(tr('Actual And Normal','ପ୍ରକୃତ ଓ ସ୍ୱାଭାବିକ')+' · '+period,[[label('annual'),r.annual],[normal,r.normal]],'mm','#307065') +
            '</div><small>' + (rain.refresh ? tr('Last Successful Refresh','ଶେଷ ସଫଳ ଅଦ୍ୟତନ') + ' · ' + rain.refresh :
                tr('Historical Records Only • Live Daily Readings And Refresh Times Are Unavailable.',
                'କେବଳ ଐତିହାସିକ ତଥ୍ୟ • ଦୈନିକ ସଦ୍ୟତମ ବର୍ଷା ଓ ଅଦ୍ୟତନ ସମୟ ଉପଲବ୍ଧ ନାହିଁ।')) + '</small>';
    }

    function districtContext(d) {
        const zones = tr(['North-Western Plateau','North Central Plateau','North Eastern Coastal Plain','East And South Eastern Coastal Plain',
            'North Eastern Ghat','Eastern Ghat Highland','South Eastern Ghat','Western Undulating Zone','Western Central Table Land','Mid Central Table Land'],
            ['ଉତ୍ତର ପଶ୍ଚିମ ମାଳଭୂମି','ଉତ୍ତର କେନ୍ଦ୍ରୀୟ ମାଳଭୂମି','ଉତ୍ତର ପୂର୍ବ ଉପକୂଳ ସମତଳ','ପୂର୍ବ ଓ ଦକ୍ଷିଣ ପୂର୍ବ ଉପକୂଳ ସମତଳ','ଉତ୍ତର ପୂର୍ବ ଘାଟ','ପୂର୍ବ ଘାଟ ଉଚ୍ଚଭୂମି','ଦକ୍ଷିଣ ପୂର୍ବ ଘାଟ','ପଶ୍ଚିମ ଉଚ୍ଚନୀଚ ଅଞ୍ଚଳ','ପଶ୍ଚିମ କେନ୍ଦ୍ରୀୟ ମାଳଭୂମି','ମଧ୍ୟ କେନ୍ଦ୍ରୀୟ ମାଳଭୂମି']);
        const major = unique([...d.crops].sort((a,b) => b[2]-a[2]).map(r => r[0])).slice(0,5);
        const [page, dry, wet] = calendar.zones.rows[d.zone-1];
        const systems = details(tr('Regional Crop Sequences','ଆଞ୍ଚଳିକ ଫସଲ କ୍ରମ'),
            '<p>' + tr('Rainfed','ବର୍ଷାନିର୍ଭର') + ' · ' + dry.map(crop).join(' → ') + '</p><p>' +
            tr('Irrigated','ଜଳସେଚିତ') + ' · ' + wet.map(crop).join(' → ') + '</p>' + source('plan',page));
        const extra = filter.district === 'koraput' ? '<p>' + tr('Local Specialties','ସ୍ଥାନୀୟ ବିଶେଷତା') +
            ' · ' + tr('Koraput Coffee','କୋରାପୁଟ କଫି') + ' · ' + tr('Koraput Kalajeera Rice','କୋରାପୁଟ କଳାଜିରା ଚାଉଳ') +
            '</p><cite>' + source('coffee',63) + ' · ' + source('rice',133) + '</cite>' : '';
        return note('<b>' + tr('Agro-Climatic Zone','କୃଷି ଜଳବାୟୁ ଅଞ୍ଚଳ') + ' · ' + zones[d.zone-1] + '</b><cite>' + source('oas',66) +
            '</cite><p>' + tr('Leading Crops By Seasonal Area','ଋତୁକାଳୀନ କ୍ଷେତ୍ରଫଳ ଅନୁସାରେ ପ୍ରମୁଖ ଫସଲ') + ' · ' +
            stats.year + ' — ' + major.map(crop).join(', ') + '</p>' + extra + systems);
    }

    function renderTable(rows) {
        const title = tr('District Crop Statistics','ଜିଲ୍ଲା ଫସଲ ପରିସଂଖ୍ୟାନ');
        const data = rows.map(r => record(r,filter.year)).sort((a,b) => {
            const x = a[order], y = b[order];
            return (ascending ? 1 : -1) * (typeof x === 'number' ? x-y : x.localeCompare(y));
        });
        const toggle = data.length > 5 ? `<button type="button" id="fd-more" aria-expanded="${expanded}" aria-controls="fd-records">
            ${expanded ? tr('Show Fewer Records','କମ୍ ତଥ୍ୟ ଦେଖନ୍ତୁ') : tr('View All Crop Statistics','ସମସ୍ତ ଫସଲ ପରିସଂଖ୍ୟାନ ଦେଖନ୍ତୁ') + ' (' + num(data.length) + ')'} </button>` : '';
        const visible = expanded ? data : data.slice(0,5);
        el('table').innerHTML = '<h3>' + title + '</h3><div id="fd-records">' + table(columns(),visible.map(formatted),title,true) + '</div>' + toggle;
    }

    function renderDistrict() {
        const d = stats.districts[filter.district];
        const r = rain.districts[filter.district];
        const year = stats.year;
        options('year',[year],filter.year,x => x);
        const cycles = unique(d.crops.map(x => x[1]));
        if (!cycles.includes(filter.cycle)) filter.cycle = cycles[0];
        options('cycle',cycles,filter.cycle,season);
        const rows = d.crops.filter(x => x[1] === filter.cycle);
        if (!rows.some(row => row[0] === filter.crop)) filter.crop = 'all';
        options('crop',['all',...rows.map(x => x[0])],filter.crop,k => k === 'all' ? tr('All Crops','ସବୁ ଫସଲ') : crop(k));
        const current = rows.find(row => row[0] === filter.crop) || [...rows].sort((a,b) => b[2]-a[2])[0];
        const name = district(filter.district);
        el('district').value = filter.district;
        el('selected').textContent = name;
        paths.forEach(path => {
            path.setAttribute('aria-label',district(path.dataset.districtId));
            path.setAttribute('aria-pressed',String(path === openDistrict));
        });
        const period = season(filter.cycle) + ' ' + year;
        const share = d.net > 0 && d.irrigated != null ? d.irrigated / d.net : null;
        const coverage = share != null && share >= 0 && share <= 1 ? '<span class="fd-ring" aria-hidden="true" style="--share:' + share*100 + '%"></span>' +
            tr('Calculated Share Of Net Sown Area','ନିଟ୍ ବୁଣା ଜମିର ଗଣିତ ଅଂଶ') + ' · ' + value(+(share*100).toFixed(1),'%') : '';
        const monthIndex = r.months.findLastIndex(v => v != null);
        el('summary').innerHTML = '<h3>' + name + ' · ' + crop(current[0]) + '</h3>' + (filter.crop === 'all' ? '<small>' + tr('Largest Recorded Area This Season','ଏହି ଋତୁରେ ସର୍ବାଧିକ ଚାଷ ଅଞ୍ଚଳ') + '</small>' : '') +
            grid(metric(label('area'),value(current[2],'ha'),period) +
                metric(label('production'),value(current[4],'t'),period) +
                metric(label('yield'),value(current[3],'kg/ha'),period)) +
            '<h4>' + tr('District Overview','ଜିଲ୍ଲା ସାରାଂଶ') + ' · ' + name + '</h4>' + grid(
                metric(label('net'),value(d.net,'ha'),year) +
                metric(label('gross'),value(d.gross,'ha'),year) +
                metric(label('intensity'),value(d.intensity,'%'),year) +
                metric(tr('Net Irrigated Area','ନିଟ୍ ଜଳସେଚିତ ଜମି'),value(d.irrigated,'ha'),year + '<br>' + coverage,'water') +
                metric(label('annual'),value(r.annual,'mm'),rain.year) +
                metric(label('monthly'),value(r.months[monthIndex],'mm'),monthIndex < 0 ? na() : months()[monthIndex]+' '+rain.year)) +
            '<cite>' + [current[5],60,61,rain.page].map(p => source('oas',p)).join(' · ') + '</cite>';
        el('context').innerHTML = districtContext(d);
        const plots = [[2,'area','ha','var(--leaf)'],[4,'production','t','var(--gold)'],[3,'yield','kg/ha','var(--rust)']];
        el('charts').innerHTML = plots.map(([idx,key,unit,color]) => {
            const peers = rows.filter(row => row !== current).sort((a,b) => b[idx]-a[idx]).slice(0,4);
            return chart(label(key)+' · '+period,[current,...peers].map(row => [crop(row[0]),row[idx]]),unit,color,key === 'production');
        }).join('') + riceTrend(d,name);
        const comparison = filter.crop === 'all'
            ? tr('Largest Crop By Area And Up To Four Leading Crops Per Measure','ସର୍ବାଧିକ ଅଞ୍ଚଳର ଫସଲ ଓ ପ୍ରତ୍ୟେକ ମାପରେ ଅନ୍ୟ ଚାରିଟି ପ୍ରମୁଖ ଫସଲ')
            : tr('Selected Crop And Up To Four Leading Crops Per Measure','ବଛାଯାଇଥିବା ଫସଲ ଓ ପ୍ରତ୍ୟେକ ମାପରେ ଅନ୍ୟ ଚାରିଟି ପ୍ରମୁଖ ଫସଲ');
        el('charts').insertAdjacentHTML('afterbegin','<small class="fd-chart-key">' + comparison + '</small>');
        renderTable(tableRows());
        renderRain(r);
    }

    function tableRows() {
        return stats.districts[filter.district].crops.filter(row =>
            row[1] === filter.cycle && (filter.crop === 'all' || row[0] === filter.crop));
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
        const open = [...root.querySelectorAll('details')].map(detail => detail.open);
        renderPlan();
        renderState();
        renderDistrict();
        root.querySelectorAll('details').forEach((detail,i) => { detail.open = !!open[i]; });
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
        hint.textContent = id ? district(id) : target.dataset.hint;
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
            expanded = false;
            renderDistrict();
        }
        preview(path,true);
    }

    function bind() {
        const map = el('map');
        cards.forEach(card => {
            card.querySelector('.fd-caption').insertAdjacentHTML('afterbegin',icon(card.dataset.season));
        });
        const targetFor = e => e.target.closest('[data-district-id],[data-hint]');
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
            const target = targetFor(event);
            if (target?.dataset.hint && !target.matches('a')) {
                preview(target);
                return;
            }
            if (event.target.closest('#fd-more')) {
                expanded = !expanded;
                renderTable(tableRows());
                el('more').focus({preventScroll:true});
                if (!expanded) el('table').scrollIntoView({block:'nearest'});
                return;
            }
            const button = event.target.closest('[data-season],[data-district-id],[data-sort],#fd-reset');
            if (!button) {
                dismiss();
                return;
            }
            if (button.dataset.season) {
                plan.season = button.dataset.season;
                preferLocalCrop();
                renderPlan();
            } else if (button.dataset.sort != null) {
                const index = Number(button.dataset.sort);
                ascending = index === order ? !ascending : true;
                order = index;
                renderTable(tableRows());
                el('table').querySelector('[aria-sort] button').focus();
            } else if (button === el('reset')) {
                Object.assign(filter,defaults);
                order = 2;
                ascending = false;
                expanded = false;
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
                expanded = false;
                dismiss();
                filter[key] = event.target.value;
                renderDistrict();
            }
        });
        new MutationObserver(translate).observe(document.documentElement,{attributeFilter:['lang']});
    }

    async function init() {
        const files = ['agriculture-data-sources','odisha-crop-calendar','odisha-crop-water-requirements',
            'odisha-crop-varieties','odisha-state-agriculture','odisha-district-statistics','odisha-rainfall'];
        try {
            [sources,calendar,water,varieties,state,stats,rain] = await Promise.all(files.map(async name => {
                const response = await fetch('assets/data/' + name + '.json');
                if (!response.ok) throw new Error(name);
                return response.json();
            }));
            defaults.year = filter.year = stats.year;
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
