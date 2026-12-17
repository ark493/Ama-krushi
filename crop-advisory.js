(() => {
    'use strict';
    const byId = name => document.getElementById('ca-' + name);
    const form = byId('form');
    const fields = form.elements;
    const output = byId('results');
    const tabs = [byId('picks'), byId('analysis')];
    const districts = window.ODISHA_DISTRICTS;
    const crops = {
        paddy:['Paddy','ଧାନ'], green:['Green Gram','ମୁଗ'], ground:['Groundnut','ଚିନାବାଦାମ'],
        sugarcane:['Sugarcane','ଆଖୁ'], tomato:['Tomato','ବିଲାତି ବାଇଗଣ'], cotton:['Cotton','କପା'], maize:['Maize','ମକା']
    };
    const seasons = {kharif:['Kharif','ଖରିଫ'], rabi:['Rabi','ରବି'], zaid:['Zaid','ଗ୍ରୀଷ୍ମ']};
    const supply = {
        low:['Low','କମ୍','Rarely Available','କ୍ୱଚିତ୍ ମିଳେ'],
        medium:['Medium','ମଧ୍ୟମ','Sometimes Available','ବେଳେବେଳେ ମିଳେ'],
        high:['High','ଅଧିକ','Usually Available','ପ୍ରାୟ ସବୁବେଳେ ମିଳେ']
    };
    const methods = {direct:['Direct Sown','ସିଧା ବୁଣା'], trans:['Transplanted','ରୁଆ']};
    const stages = {
        seed:['Seedling','ଚାରା'], tiller:['Tillering','ପିଲ ବାହାରିବା'], head:['Heading','କେଣ୍ଡା ବାହାରିବା'],
        flower:['Flowering','ଫୁଲ ଧରିବା'], milk:['Milk Stage','କ୍ଷୀର ଢୋକିବା'], dough:['Dough Stage','ଦାନା ଟାଣ ହେବା'],
        pre:['Before Flowering','ଫୁଲ ଧରିବା ପୂର୍ବରୁ'], grain:['Grain Filling','ଦାନା ପୂରିବା'],
        peg:['Pegging','ସୂଚୀ ମାଟିରେ ପଶିବା'], pod:['Pod Formation','ଛୁଇଁ ଧରିବା'],
        tassel:['Tasselling','ପୁରୁଷ ଫୁଲ ଧରିବା'], silk:['Silking','ଚଅଁର ବାହାରିବା'],
        boll:['Boll Formation','ବକରା ଧରିବା'], open:['Boll Opening','ବକରା ଫାଟିବା']
    };
    // Odisha Agriculture Statistics 2023–24, PDF p.14, usual seed rate (kg/ha).
    // Statewide reference only. Checked 2026-12-17 alongside the 2025 plan (PDF pp. 51–52 and section 15).
    const seedRates = {paddy:40, green:20, ground:150, maize:15};
    const seedEstimate = (key, acres) => acres * (seedRates[key] / 2.47105);
    let analysis = false, state = 'idle', request, calendar, water, errorKey;
    const local = () => document.documentElement.lang === 'or';
    const tr = (en, or) => local() ? or : en;
    const num = n => n.toLocaleString(local() ? 'or-IN-u-nu-orya' : 'en-IN', {maximumSignificantDigits:5});
    const districtName = d => tr(d.id === 'kendujhar' ? 'Keonjhar' : d.nameEn,d.nameOr);
    const svg = body => '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
    const field = '<path fill="#a6c952" d="M4 49Q30 34 60 50L53 57H12Z"/><path stroke="#518334" stroke-width="3" d="M12 54Q22 47 41 45M31 56L46 47M48 56L52 50"/>';
    const seasonsArt = {
        kharif:'<path fill="#76b2cb" d="M14 28a9 9 0 0 1 5-17 13 13 0 0 1 24 3 8 8 0 1 1 3 14Z"/><path stroke="#30789e" stroke-width="3" d="M19 33l-3 6m15-6-3 6m15-6-3 6"/>',
        rabi:'<path stroke="#4283a3" stroke-width="3" d="M32 5V38M17 13L47 31M17 31L47 13M26 8L32 13L38 8M26 35L32 30L38 35M16 20L23 17V10M48 24L41 27V34M16 24L23 27V34M48 20L41 17V10"/>',
        zaid:'<circle cx="32" cy="22" r="11" fill="#f4a900"/><path stroke="#c67018" stroke-width="3" d="M32 3V6M32 38V41M13 22H16M48 22H51M18 8L21 11M43 33L46 36M18 36L21 33M43 11L46 8"/>'
    };
    function drop(key) {
        const y = {low:40,medium:30,high:19}[key];
        const shape = 'M32 5Q12 29 12 39a20 20 0 0 0 40 0Q52 29 32 5Z';
        return svg('<path d="'+shape+'" fill="#daedf6" stroke="#327997" stroke-width="2"/>' +
            '<path d="'+shape+'" fill="#378cc1" style="clip-path:inset('+(100*y/64)+'% 0 0)"/><path stroke="white" stroke-width="3" d="M21 41q0 6 5 8"/>');
    }
    const stem = '<path d="M32 55V23" stroke="#305b31" stroke-width="3"/><path fill="#629140" d="M31 46Q12 45 8 28Q26 29 31 46M33 41Q37 23 55 24Q50 41 33 41"/>';
    const art = {
        paddy:'<path d="M31 36Q22 3 53 16M31 31Q28 7 10 15" stroke="#8b772b" stroke-width="2"/><path stroke="#e6a12a" stroke-width="6" stroke-dasharray="2 6" d="M10 15Q18 9 24 19M34 19Q47 7 55 22M39 22L50 20"/>',
        green:'<path d="M31 17Q6 13 11 38Q26 38 31 17M32 18Q54 11 53 36Q37 36 32 18" fill="#89b943"/><path stroke="#386532" stroke-width="5" stroke-dasharray="1 6" d="M26 20L14 34M38 21L49 32"/>',
        ground:'<g transform="rotate(35 32 30)"><path d="M19 33C9 5 51 2 43 29C57 55 16 64 19 33Z" fill="#eeb96b" stroke="#a36b27" stroke-width="2"/><path d="M24 18L39 25M25 32L42 40M23 42L35 48M28 15L36 47M36 16L27 48" stroke="#bb803e"/></g>',
        tomato:'<circle cx="32" cy="34" r="20" fill="#df5833"/><path fill="#37662a" d="M32 18L25 6L37 14L47 10L39 19L45 25L32 21L23 26L25 20L15 16Z"/>',
        cotton:'<path fill="white" stroke="#b7956f" stroke-width="2" d="M30 37a12 12 0 1 1-10-22 13 13 0 0 1 24 0 12 12 0 1 1-10 22Z"/>',
        sugarcane:'<path d="M20 52L27 12M31 53L38 15M43 52L48 18" stroke="#98ae40" stroke-width="9"/><path d="M18 36L49 41M21 22L51 27" stroke="#59792d" stroke-width="3"/>',
        maize:'<ellipse fill="#f5b62a" cx="32" cy="27" rx="11" ry="22"/><path d="M30 11V43M36 11V43M22 18H42M22 25H42M22 32H42" stroke="#c4801a" stroke-width="2"/><path fill="#578337" d="M32 55Q14 49 13 24Q34 41 32 55M32 55Q51 47 52 27Z"/>'
    };
    function picture(key) {
        return svg('<circle cx="32" cy="32" r="31" fill="#f2f5df"/>' + (key==='ground' ? '' : stem) + art[key]);
    }
    function lifecycle(key) {
        const labels = tr('Sowing Germination Growth Maturity Harvest','ବୁଣା ଅଙ୍କୁରଣ ବୃଦ୍ଧି ପରିପକ୍ୱତା ଅମଳ').split(' ');
        const icons = [
            svg(field+'<path d="M19 33l6-4M38 21l6-4M33 39l6-4" stroke="#bc7523" stroke-width="7"/>'),
            svg(field+'<g transform="translate(12 14) scale(.62)">'+stem+'</g>'),
            svg(field+stem),picture(key),
            svg('<path d="M13 33Q31-17 51 33" stroke="#945724" stroke-width="4"/><path d="M6 30H58L49 54H15Z" fill="#eab04d" stroke="#925419" stroke-width="3"/><path stroke="#925419" stroke-width="2" d="M24 30L27 54M40 30L37 54M10 41H54"/>')
        ];
        return '<ol class="ca-life">'+icons.map((s,i)=>'<li>'+s+labels[i]+'</li>').join('')+'</ol><small>'+
            tr('Illustrative Stages Only. See Published Dates Below.','ଏଗୁଡ଼ିକ କେବଳ ନମୁନା ଅବସ୍ଥା। ପ୍ରକାଶିତ ସମୟ ତଳେ ଦେଖନ୍ତୁ।')+'</small>';
    }

    function dateText(s) {
        if (!local()) return s;
        const terms = {week:'ସପ୍ତାହ',fortnight:'ପକ୍ଷ',end:'ଶେଷ',last:'ଶେଷ',of:'',to:'ରୁ'};
        return s.replace(/\d+(?:st|nd|rd|th)|[a-z]+/gi, token => {
            if (/^\d/.test(token)) return ['','ପ୍ରଥମ','ଦ୍ୱିତୀୟ','ତୃତୀୟ','ଚତୁର୍ଥ'][parseInt(token)] || num(parseInt(token));
            const key = token.toLowerCase();
            const idx = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(key.slice(0,3));
            return idx < 0 ? terms[key] ?? token : 'ଜାନୁଆରୀ ଫେବ୍ରୁଆରୀ ମାର୍ଚ୍ଚ ଏପ୍ରିଲ ମେ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର'.split(' ')[idx];
        });
    }

    function windows(rows) {
        return rows.map(r => {
            const method = r[5] ? '<strong>'+tr(...methods[r[5]])+'</strong>' : '';
            return method+'<dl class="ca-dates"><div><dt>'+tr('Sowing Window','ବୁଣା ସମୟ')+'</dt><dd>'+dateText(r[7])+
                '</dd></div><div><dt>'+tr('Harvesting Window','ଅମଳ ସମୟ')+'</dt><dd>'+dateText(r[8])+'</dd></div></dl>'+
                (r[10] ? num(r[10])+tr(' Days',' ଦିନ') : '');
        }).join('');
    }
    function critical(key, rows, full) {
        if (key==='tomato') {
            return '<div class="ca-critical">'+tr('Check Moisture Throughout Growth.',
                'ସମଗ୍ର ବୃଦ୍ଧି କାଳରେ ମାଟିର ଆର୍ଦ୍ରତା ଯାଞ୍ଚ କରନ୍ତୁ।')+'</div>';
        }
        const method = rows.map(r=>r[5]).filter(Boolean);
        const rules = water.rows.filter(r=>r[0]===key && (!method.length || method.includes(r[1])));
        return rules.map(([,type,,list]) => {
            const heading = type ? tr(...methods[type]) : tr('Critical Stages','ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅବସ୍ଥା');
            return '<div class="ca-critical"><b>'+heading+'</b> · '+list.map(([stage,start,end]) =>
                tr(...stages[stage])+(full ? ' ('+num(start)+'–'+num(end)+')' : '')).join(' · ')+'</div>';
        }).join('');
    }
    const checkSupply = () => ({
        low:tr('With Little Water, Check Stored Water And Soil Moisture Before Sowing.',
            'ପାଣି କମ୍ ଥିଲେ ବୁଣିବା ଆଗରୁ ସଞ୍ଚିତ ପାଣି ଓ ମାଟିର ଆର୍ଦ୍ରତା ଯାଞ୍ଚ କରନ୍ତୁ।'),
        medium:tr('Plan For Gaps In Supply During Critical Stages.',
            'ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅବସ୍ଥାରେ ପାଣି ଅଭାବ ପାଇଁ ଆଗୁଆ ବ୍ୟବସ୍ଥା କରନ୍ତୁ।'),
        high:tr('Even With Regular Supply, Check Soil Moisture Before Irrigating.',
            'ନିୟମିତ ପାଣି ମିଳିଲେ ମଧ୍ୟ ଜଳସେଚନ ଆଗରୁ ମାଟିର ଆର୍ଦ୍ରତା ଯାଞ୍ଚ କରନ୍ତୁ।')
    })[fields.water.value];
    function waterNote() {
        return '<div class="ca-supply">'+drop(fields.water.value)+'<div><b>'+tr('Your Water Supply','ଆପଣଙ୍କ ଜଳ ଉପଲବ୍ଧତା')+' · '+
            tr(...supply[fields.water.value])+'</b><p>'+checkSupply()+' '+tr('Supply Alone Cannot Confirm Water Needs Are Met.',
            'କେବଳ ଏହି ତଥ୍ୟରୁ ଫସଲ ପାଇଁ ପାଣି ଯଥେଷ୍ଟ କି ନାହିଁ ଜଣାପଡ଼େ ନାହିଁ।')+'</p></div></div>';
    }
    function land(key) {
        const acres = fields.sizeAcres.valueAsNumber;
        const rate = seedRates[key];
        const seed = seedEstimate(key, acres);
        return '<h4>'+tr('Your Land','ଆପଣଙ୍କ ଜମି')+' · '+num(acres)+tr(' Acres',' ଏକର')+'</h4>'+
            (rate && Number.isFinite(seed) && seed > 0 ? '<div class="ca-seed"><strong>≈ '+num(seed)+' kg</strong> '+
            tr('Estimated Seed For The Whole Plot','ସମଗ୍ର ଜମି ପାଇଁ ଆନୁମାନିକ ବିହନ')+'</div><small>'+
            tr('Odisha Agriculture Statistics 2023–24 · Usual Rate','ଓଡ଼ିଶା କୃଷି ପରିସଂଖ୍ୟାନ ୨୦୨୩–୨୪ · ସାଧାରଣ ବିହନ ହାର')+
            ' '+num(rate)+' kg/ha. '+tr('Confirm For Your Variety And Sowing Method.','ଆପଣଙ୍କ କିସମ ଓ ବୁଣା ପ୍ରଣାଳୀ ପାଇଁ ହାର ଯାଞ୍ଚ କରନ୍ତୁ।')+'</small>' :
            '<p>'+tr('No Verified Seed Estimate For This Plot.','ଏହି ଜମି ପାଇଁ ଯାଞ୍ଚ ହୋଇଥିବା ବିହନ ଆକଳନ ନାହିଁ।')+'</p>');
    }
    function matches(id, season, crop) {
        return calendar.rows.filter(r=>r[0]===id && r[1]===season && r[2]===crop);
    }
    function results() {
        const id = fields.district.value;
        const season = fields.season.value;
        const region = districtName(districts.find(d=>d.id===id))+' · '+tr(...seasons[season]);
        const source = '<small>'+tr('Published Guidance · Odisha Crop Contingency Plan','ପ୍ରକାଶିତ ପରାମର୍ଶ · ଓଡ଼ିଶା ଫସଲ ଆପଦକାଳୀନ ଯୋଜନା')+' '+calendar.edition+'</small>';
        const missing = tr('No Verified Local Window For This Selection. Check With Your Local Agriculture Officer.',
            'ଏହି ଚୟନ ପାଇଁ ସ୍ଥାନୀୟ ଚାଷ ସମୟ ଉପଲବ୍ଧ ନାହିଁ। ସ୍ଥାନୀୟ କୃଷି ଅଧିକାରୀଙ୍କୁ ପଚାରନ୍ତୁ।');
        if (!analysis) {
            const cards = Object.keys(crops).map(key=>{
                const rows = matches(id,season,key);
                if (!rows.length) return '';
                return '<article><h4>'+picture(key)+tr(...crops[key])+'</h4><small>'+region+'</small>'+
                    windows(rows)+critical(key,rows,false)+'<button type="button" data-analyze="'+key+'">'+
                    tr('View Crop Analysis →','ଫସଲ ବିଶ୍ଳେଷଣ ଦେଖନ୍ତୁ →')+'</button></article>';
            }).join('');
            return '<h3>'+region+'</h3>'+source+(cards ? '<p>'+tr('These Crops Have Local Planting Windows For Your Season. Check Water At The Stages Shown.',
                'ଆପଣଙ୍କ ଜିଲ୍ଲାରେ ଏହି ଋତୁ ପାଇଁ ଏହି ଫସଲଗୁଡ଼ିକର ବୁଣା ସମୟ ଦିଆଯାଇଛି। ଦର୍ଶାଯାଇଥିବା ଅବସ୍ଥାରେ ପାଣି ଯାଞ୍ଚ କରନ୍ତୁ।')+
                '</p>'+waterNote()+'<div class="ca-list">'+cards+'</div>' : '<p>'+missing+'</p>');
        }
        const key = fields.crop.value;
        const rows = matches(id,season,key);
        const stagesText = critical(key,rows,true);
        return '<h3>'+tr(...crops[key])+' · '+region+'</h3>'+source+'<h4>'+
            (rows.length ? tr('Suitable With Additional Requirements','ଅତିରିକ୍ତ ସର୍ତ୍ତ ପୂରଣ କଲେ ଉପଯୁକ୍ତ') :
                tr('Insufficient Information','ପର୍ଯ୍ୟାପ୍ତ ତଥ୍ୟ ନାହିଁ'))+'</h4><p>'+
            (rows.length ? tr('The Local Calendar Supports This Season. Confirm Soil And Water Suitability Before Planting.',
                'ସ୍ଥାନୀୟ ଫସଲ ପଞ୍ଜିକାରେ ଏହି ଋତୁ ଦିଆଯାଇଛି। ଚାଷ ଆଗରୁ ମାଟି ଓ ପାଣିର ଉପଯୁକ୍ତତା ଯାଞ୍ଚ କରନ୍ତୁ।') : missing)+'</p>'+
            lifecycle(key)+windows(rows)+waterNote()+(key==='tomato' ? stagesText : stagesText ? '<small>'+tr('Critical Water Stages · Days After Sowing Or Transplanting',
            'ପାଣିର ଆବଶ୍ୟକତା · ବୁଣା କିମ୍ବା ରୋପଣ ପରେ ଦିନ')+'</small>'+stagesText :
            '<small>'+tr('No Verified Water Schedule Available.','ଜଳସେଚନ ସମୟସୂଚୀ ଉପଲବ୍ଧ ନାହିଁ।')+'</small>')+land(key);
    }

    function render() {
        const idle = state === 'idle';
        byId('intro').hidden = !idle;
        output.hidden = idle;
        output.classList.toggle('ca-loading',state === 'loading');
        output.setAttribute('aria-busy',String(state === 'loading'));
        if (idle) output.replaceChildren();
        else if (state === 'loading') output.innerHTML = svg(stem)+tr('Checking Crop Guidance…','ଫସଲ ପରାମର୍ଶ ଖୋଜାଯାଉଛି…');
        else if (state === 'failed') output.textContent = tr('Could Not Load Guidance. Please Submit Again.','ପରାମର୍ଶ ମିଳିଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।');
        else output.innerHTML = results();
    }
    function invalidate() {
        state = 'idle';
        errorKey = '';
        byId('error').textContent = '';
        form.querySelectorAll('[aria-invalid]').forEach(el=>{
            el.removeAttribute('aria-invalid');
            el.removeAttribute('aria-describedby');
        });
        render();
    }
    function mode(active) {
        analysis = active;
        tabs.forEach((tab,i)=>{
            tab.setAttribute('aria-selected',String(i===Number(active)));
            tab.tabIndex = i===Number(active) ? 0 : -1;
        });
        const intro = byId('intro').querySelector('h3');
        intro.textContent = active ? tr('Select A Crop To Check Your Farm Conditions.',
            'ଆପଣଙ୍କ ଜମି ପାଇଁ ଉପଯୁକ୍ତତା ଯାଞ୍ଚ କରିବାକୁ ଏକ ଫସଲ ବାଛନ୍ତୁ।') :
            intro.dataset[local() ? 'or' : 'en'];
        byId('panel').setAttribute('aria-labelledby',tabs[Number(active)].id);
        byId('choice').hidden = fields.crop.disabled = !active;
        form.querySelector('[type=submit]').textContent = active ? tr('Analyze My Crop','ମୋ ଫସଲ ବିଶ୍ଳେଷଣ କରନ୍ତୁ') :
            tr('Find Suitable Crops','ଉପଯୁକ୍ତ ଫସଲ ଖୋଜନ୍ତୁ');
    }
    function validate(focus) {
        const errors = {
            district:tr('Select Your District.','ଜିଲ୍ଲା ବାଛନ୍ତୁ।'),
            crop:tr('Select Your Crop.','ଫସଲ ବାଛନ୍ତୁ।'),
            season:tr('Select A Season.','ଋତୁ ବାଛନ୍ତୁ।'),
            water:tr('Select Your Water Supply.','ଜଳ ଉପଲବ୍ଧତା ବାଛନ୍ତୁ।'),
            sizeAcres:tr('Enter An Acreage Greater Than Zero.','ଶୂନରୁ ଅଧିକ ଏକର ଲେଖନ୍ତୁ।')
        };
        const acres = fields.sizeAcres.valueAsNumber;
        errorKey = Object.keys(errors).find(k=>k==='sizeAcres' ? !(acres>0 && Number.isFinite(acres)) :
            !(k==='crop' && !analysis) && !fields[k].value);
        if (!errorKey) return true;
        const input = form.querySelector('[name="'+errorKey+'"]');
        byId('error').textContent = errors[errorKey];
        input.setAttribute('aria-invalid','true');
        input.setAttribute('aria-describedby','ca-error');
        if (focus) input.focus();
        return false;
    }
    async function submit() {
        if (!validate(true) || state==='loading') return;
        if (!calendar) {
            state = 'loading';
            render();
            try {
                request ??= Promise.all(['calendar','water-requirements'].map(async name=>{
                    const response = await fetch('assets/data/odisha-crop-'+name+'.json', {
                        signal: window.AbortSignal?.timeout?.(12000)
                    });
                    if (!response.ok) throw new Error(name);
                    const data = await response.json();
                    if (!Array.isArray(data.rows)) throw new Error(name);
                    return data;
                }));
                [calendar,water] = await request;
            } catch {
                request = null;
                if (state==='loading') {
                    state = 'failed';
                    render();
                }
                return;
            }
            if (state!=='loading') return;
        }
        state = 'result';
        render();
        output.focus({preventScroll:true});
        if (matchMedia('(max-width: 900px)').matches) output.scrollIntoView({block:'start'});
    }

    function translate() {
        const select = (field,placeholder,items)=>{
            const old = field.value;
            field.replaceChildren(new Option(placeholder,''),...items.map(([key,text])=>new Option(text,key)));
            field.value = old;
        };
        select(fields.district,tr('Select Your District','ଆପଣଙ୍କ ଜିଲ୍ଲା ବାଛନ୍ତୁ'),districts.map(d=>[d.id,districtName(d)]));
        select(fields.crop,tr('Select Your Crop','ଆପଣଙ୍କ ଫସଲ ବାଛନ୍ତୁ'),Object.entries(crops).map(([k,n])=>[k,tr(...n)]));
        for (const [name,choices] of [['season',seasons],['water',supply]]) {
            const selected = fields[name]?.value;
            byId(name).innerHTML = Object.entries(choices).map(([k,n]) =>
                '<label><input type="radio" required name="'+name+'" value="'+k+'"><span>'+
                (name==='season' ? svg(seasonsArt[k]+field) : drop(k))+tr(...n)+
                (n.length>2 ? '<small>'+tr(n[2],n[3])+'</small>' : '')+'</span></label>').join('');
            if (selected) fields[name].value = selected;
        }
        steppers.forEach(btn=>btn.setAttribute('aria-label',btn.dataset.step==='1' ?
            tr('Increase By One Acre','ଏକ ଏକର ବଢ଼ାନ୍ତୁ') : tr('Decrease By One Acre','ଏକ ଏକର କମାନ୍ତୁ')));
        mode(analysis);
        if (errorKey) validate(false);
        render();
    }
    const steppers = form.querySelectorAll('[data-step]');
    steppers.forEach(btn=>btn.addEventListener('click',()=>{
        const input = fields.sizeAcres;
        const next = (input.valueAsNumber || 0) + Number(btn.dataset.step);
        if (next>0 && Number.isFinite(next)) {
            input.value = Number(next.toPrecision(14));
            invalidate();
        }
    }));
    tabs.forEach((tab,i)=>{
        tab.addEventListener('click',()=>{
            if (analysis !== Boolean(i)) {
                mode(Boolean(i));
                invalidate();
            }
        });
        tab.addEventListener('keydown',e=>{
            const target = {Home:0,End:1,ArrowLeft:1-i,ArrowRight:1-i}[e.key];
            if (target===undefined) return;
            e.preventDefault();
            tabs[target].focus();
            tabs[target].click();
        });
    });
    form.addEventListener('input',invalidate);
    form.addEventListener('reset',invalidate);
    form.addEventListener('submit',e=>{ e.preventDefault(); submit(); });
    output.addEventListener('click',e=>{
        const btn = e.target.closest('[data-analyze]');
        if (!btn) return;
        mode(true);
        fields.crop.value = btn.dataset.analyze;
        submit();
    });
    new MutationObserver(translate).observe(document.documentElement,{attributeFilter:['lang']});
    translate();
})();
