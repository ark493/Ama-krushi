(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.KrushiShatiEngine = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const DISTRICT_ALIASES = {
        angul: ['angul', 'anugul', 'ଅନୁଗୁଳ'],
        balangir: ['balangir', 'bolangir', 'ବଲାଙ୍ଗୀର'],
        balasore: ['balasore', 'baleswar', 'ବାଲେଶ୍ୱର'],
        bargarh: ['bargarh', 'ବରଗଡ଼'],
        bhadrak: ['bhadrak', 'ଭଦ୍ରକ'],
        boudh: ['boudh', 'baudh', 'ବୌଦ୍ଧ'],
        cuttack: ['cuttack', 'କଟକ'],
        deogarh: ['deogarh', 'debagarh', 'ଦେବଗଡ଼'],
        dhenkanal: ['dhenkanal', 'ଢେଙ୍କାନାଳ'],
        gajapati: ['gajapati', 'ଗଜପତି'],
        ganjam: ['ganjam', 'ଗଞ୍ଜାମ'],
        jagatsinghpur: ['jagatsinghpur', 'ଜଗତସିଂହପୁର'],
        jajpur: ['jajpur', 'ଯାଜପୁର'],
        jharsuguda: ['jharsuguda', 'ଝାରସୁଗୁଡ଼ା'],
        kalahandi: ['kalahandi', 'କଳାହାଣ୍ଡି'],
        kandhamal: ['kandhamal', 'କନ୍ଧମାଳ'],
        kendrapara: ['kendrapara', 'କେନ୍ଦ୍ରାପଡ଼ା'],
        kendujhar: ['kendujhar', 'keonjhar', 'କେନ୍ଦୁଝର'],
        khordha: ['khordha', 'khurda', 'ଖୋର୍ଦ୍ଧା'],
        koraput: ['koraput', 'jayapur', 'jeypore', 'କୋରାପୁଟ', 'ଜୟପୁର'],
        malkangiri: ['malkangiri', 'ମାଲକାନଗିରି'],
        mayurbhanj: ['mayurbhanj', 'ମୟୂରଭଞ୍ଜ'],
        nabarangpur: ['nabarangpur', 'nawarangpur', 'ନବରଙ୍ଗପୁର'],
        nayagarh: ['nayagarh', 'ନୟାଗଡ଼'],
        nuapada: ['nuapada', 'ନୂଆପଡ଼ା'],
        puri: ['puri', 'ପୁରୀ'],
        rayagada: ['rayagada', 'ରାୟଗଡ଼ା'],
        sambalpur: ['sambalpur', 'ସମ୍ବଲପୁର'],
        subarnapur: ['subarnapur', 'sonepur', 'ସୁବର୍ଣ୍ଣପୁର'],
        sundargarh: ['sundargarh', 'ସୁନ୍ଦରଗଡ଼']
    };

    const CROP_LABELS = {
        paddy: { en: 'Paddy', or: 'ଧାନ' },
        green: { en: 'Green Gram', or: 'ମୁଗ' },
        ground: { en: 'Groundnut', or: 'ଚିନାବାଦାମ' },
        sugarcane: { en: 'Sugarcane', or: 'ଆଖୁ' },
        tomato: { en: 'Tomato', or: 'ବିଲାତି ବାଇଗଣ' },
        cotton: { en: 'Cotton', or: 'କପା' },
        maize: { en: 'Maize', or: 'ମକା' }
    };

    const STOP_WORDS = new Set([
        'want','know','get','buy','provide','use','more','it','this','that','kemiti','kana','karibi','mo','pain','bhala','ମୁଁ','ପାଇଁ','ବିଷୟରେ',
        'the', 'is', 'are', 'am', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or',
        'do', 'does', 'did', 'can', 'i', 'me', 'my', 'you', 'your', 'we', 'our', 'what', 'which',
        'how', 'where', 'when', 'who', 'why', 'tell', 'about', 'please', 'hi', 'hello', 'hey',
        'କଣ', 'କି', 'କିପରି', 'କେଉଁ', 'କେତେ', 'ଅଛି', 'ଏବଂ', 'ଓ', 'ମୋ', 'ଆମ'
    ]);

    function normalizeText(text) {
        if (!text || typeof text !== 'string') return '';
        return text
            .normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '')
            .replace(/[୦-୯]/g, c => String(c.charCodeAt(0)-0xB66))
            .toLowerCase()
            .replace(/\b(advisry|advisori|advisoryy|adivsory)\b/g, 'advisory')
            .replace(/\b(scheems|schems)\b/g, 'schemes')
            .replace(/\b(soill|siol|soiil)\b/g, 'soil')
            .replace(/\b(weathr|wether|wheather)\b/g, 'weather')
            .replace(/\b(parikhya|pariksha|parikhsha)\b/g, 'parikshya')
            .replace(/\b(kemti|kemiti)\b/g, 'kemiti')
            .replace(/\b(kouthi|kouthire|kothi)\b/g, 'kouthi')
            .replace(/[^\p{L}\p{M}\p{N}\s+-]/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function tokenize(text) {
        const norm = normalizeText(text);
        if (!norm) return [];
        return norm.split(' ').filter(t => t.length > 1 && !STOP_WORDS.has(t));
    }

    function hasOdiaScript(text) {
        return /[\u0B00-\u0B7F]/.test(text || '');
    }

    function levenshtein(a, b) {
        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;
        if (Math.abs(a.length - b.length) > 2) return 99;
        const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
        for (let j = 0; j <= b.length; j++) dp[0][j] = j;
        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(
                    dp[i - 1][j] + 1,
                    dp[i][j - 1] + 1,
                    dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[a.length][b.length];
    }

    function fuzzyTokenMatch(a, b) {
        if (a === b) return 1;
        if (a.length < 5 || b.length < 5) return 0;
        const dist = levenshtein(a, b);
        const maxLen = Math.max(a.length, b.length);
        if (dist === 1 && maxLen >= 7) return 0.75;
        if (dist === 1) return 0.55;
        if (maxLen >= 8 && dist === 2) return 0.55;
        return 0;
    }

    function formatTitleCaseDistrict(id) {
        if (id === 'kendujhar') return 'Kendujhar (Keonjhar)';
        return id.charAt(0).toUpperCase() + id.slice(1);
    }

    const routes = new Set([
        'home.html','about.html','features.html','contact.html','farming-data.html','news.html',
        'weather-updates.html','government-schemes.html','crop-advisory.html','soil-health-tips.html',
        'equipment-rental.html','pesticide-marketplace.html','crop-advisory.html#analysis',
        'crop-advisory.html#smart-picks','soil-health-tips.html#soil-test',
        'assets/documents/privacy-policy.pdf','assets/documents/terms-and-conditions.pdf',
        'https://wa.me/919438754108','https://www.google.com/maps/place/Software+Technology+Park+of+India+(STPI),+Jeypore/@18.8837177,82.5626579,17z/data=!3m1!4b1!4m6!3m5!1s0x3a3aed005235860b:0x3226c86b491de4!8m2!3d18.8837177!4d82.5626579!16s%2Fg%2F11x6fbp4sr'
    ]);
    const safeRoute = url => routes.has(url);
    function languagePrompt(site) {
        return site === 'or' ? {
            text:'ନମସ୍କାର! ମୁଁ କୃଷି ସାଥୀ। ଦୟାକରି ଆପଣଙ୍କ ପସନ୍ଦର ଭାଷା ବାଛନ୍ତୁ।',
            options:['or','en']
        } : {
            text:'Namaskar! I Am Krushi-Shati. Please Select Your Preferred Language.',
            options:['en','or']
        };
    }

    function actionsFor(reply, lang) {
        const id = reply.matchedId || '';
        const action = (link,en,or) => ({link,linkLabel:lang==='or'?or:en});
        if (id.includes('soil-')) return [
            action('soil-health-tips.html','Explore Soil Health Tips','ମାଟି ସ୍ୱାସ୍ଥ୍ୟ ପରାମର୍ଶ'),
            action('soil-health-tips.html#soil-test','Book A Soil Test','ମାଟି ପରୀକ୍ଷା ପାଇଁ ବୁକ୍ କରନ୍ତୁ')
        ];
        if (reply.link==='crop-advisory.html' && id!=='ks-market-prices') return [
            action('crop-advisory.html#smart-picks','Open Smart Picks','ସ୍ମାର୍ଟ ପିକ୍ସ ଖୋଲନ୍ତୁ'),
            action('crop-advisory.html#analysis','Open Crop Analysis','ଫସଲ ବିଶ୍ଳେଷଣ ଖୋଲନ୍ତୁ')
        ];
        if (reply.link==='contact.html' && id) return [
            action('contact.html','Contact Our Team','ଯୋଗାଯୋଗ କରନ୍ତୁ'),
            action('https://wa.me/919438754108','Chat On WhatsApp','ହ୍ୱାଟ୍ସଆପ୍‌ରେ କଥା ହୁଅନ୍ତୁ'),
            action('https://www.google.com/maps/place/Software+Technology+Park+of+India+(STPI),+Jeypore/@18.8837177,82.5626579,17z/data=!3m1!4b1!4m6!3m5!1s0x3a3aed005235860b:0x3226c86b491de4!8m2!3d18.8837177!4d82.5626579!16s%2Fg%2F11x6fbp4sr','Get Directions','ରାସ୍ତା ଦେଖନ୍ତୁ')
        ];
        if (reply.link==='farming-data.html') return [action(reply.link,'View District Information','ଜିଲ୍ଲାର ତଥ୍ୟ ଦେଖନ୍ତୁ')];
        if (reply.link==='weather-updates.html') return [action(reply.link,'Check Weather','ପାଣିପାଗ ଦେଖନ୍ତୁ')];
        if (reply.link==='government-schemes.html') return [action(reply.link,'Explore Schemes','ଯୋଜନା ଦେଖନ୍ତୁ')];
        if (id==='ks-legal-privacy-terms') return [
            action('assets/documents/privacy-policy.pdf','Privacy Policy','ଗୋପନୀୟତା ନୀତି'),
            action('assets/documents/terms-and-conditions.pdf','Terms And Conditions','ନିୟମ ଓ ସର୍ତ୍ତାବଳୀ')
        ];
        return safeRoute(reply.link) ? [action(reply.link,reply.linkLabel,reply.linkLabel)] : [];
    }

    const cropAliases = {
        paddy:'paddy|rice|dhana|dhan|ଧାନ', green:'green gram|moong|mung|muga|ମୁଗ',
        ground:'groundnut|peanut|chinabadam|ଚିନାବାଦାମ', cotton:'cotton|kapa|କପା',
        sugarcane:'sugarcane|akhu|ଆଖୁ', tomato:'tomato|bilati baigana|ବିଲାତି ବାଇଗଣ',
        maize:'maize|corn|maka|ମକା', ragi:'ragi|mandia|ମାଣ୍ଡିଆ'
    };
    const seasonAliases = {kharif:'kharif|khariph|monsoon|ଖରିଫ',rabi:'rabi|winter|ରବି',zaid:'zaid|summer|ଗ୍ରୀଷ୍ମ'};
    const entity = (norm, aliases) => Object.keys(aliases).find(key =>
        aliases[key].split('|').some(word => (' '+norm+' ').includes(' '+word+' ')));
    const monthNames = 'January February March April May June July August September October November December'.split(' ');
    const monthOr = 'ଜାନୁଆରୀ ଫେବୃଆରୀ ମାର୍ଚ୍ଚ ଏପ୍ରିଲ ମେ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର'.split(' ');

    function createEngine(data) {
        const knowledge = data?.knowledge || { records: [] };
        const records = Array.isArray(knowledge.records) ? knowledge.records.filter(r => r?.id && r.answerEn && r.answerOr) : [];
        const districtStats = data?.districtStats || null;
        const rainfallData = data?.rainfallData || null;
        const schemesData = data?.schemesData || null;

        const state = {
            crop: null, season: null, year: null, month: -1, intent: null, lastTopicId: null,
            lastCategory: null,
            lastDistrict: null,
            lastPageLink: null,
            lastPageLabelEn: null,
            lastPageLabelOr: null
        };

        function resetContext() {
            chosen = null;
            state.crop = state.season = state.intent = state.year = null;
            state.month = -1;
            state.lastTopicId = null;
            state.lastCategory = null;
            state.lastDistrict = null;
            state.lastPageLink = null;
            state.lastPageLabelEn = null;
            state.lastPageLabelOr = null;
        }

        function resolveLang(query, uiLang) {
            if (chosen) return chosen;
            if (hasOdiaScript(query)) return 'or';
            return uiLang === 'or' ? 'or' : 'en';
        }

        function isGreeting(norm) {
            return /^(hi|hello|hey|namaskar|namaste|johar|good morning|good afternoon|good evening|ନମସ୍କାର|ଜୁହାର|ହାଏ|ହେଲୋ)$/.test(norm);
        }

        function isThanks(norm) {
            return /^(thanks|thank you|thankyou|dhanyabad|dhanyawad|ok thanks|bye|goodbye|ଧନ୍ୟବାଦ)$/.test(norm);
        }

        function isFollowUp(norm) {
            return /^(more|tell me more|details|more info|link|open link|where|how|why|and|next|yes|what about online|ଅଧିକ|ଅଧିକ କୁହନ୍ତୁ|ବିସ୍ତୃତ|ଲିଙ୍କ|ଲିଙ୍କ୍|କେଉଁଠି|କିପରି)$/.test(norm) ||
                norm.startsWith('tell me more') ||
                norm.startsWith('more about') ||
                norm.startsWith('how do i use it') ||
                norm.startsWith('can i book') ||
                norm.startsWith('ଏହାର ଲିଙ୍କ');
        }

        function detectDistrict(norm) {
            for (const [id, aliases] of Object.entries(DISTRICT_ALIASES)) {
                for (const alias of aliases) {
                    const re = new RegExp('(^|\\s)' + normalizeText(alias).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)', 'i');
                    if (re.test(norm) || (hasOdiaScript(alias) && norm.includes(normalizeText(alias)))) return id;
                }
            }
            return null;
        }

        function detectScheme(norm) {
            if (!Array.isArray(schemesData?.schemes)) return null;
            if (/\b(pm[\s-]?kisan|pmkisan)\b|ପିଏମ୍[\s-]?କିଷାନ/.test(norm)) return 'pm-kisan';
            if (/\b(cm[\s-]?kisan|cmkisan|kalia)\b|ସିଏମ୍[\s-]?କିଷାନ|କାଳିଆ/.test(norm)) return 'cm-kisan-odisha';
            if (/\b(pmfby|fasal bima|crop insurance)\b|ଫସଲ ବୀମା/.test(norm)) return 'pmfby';
            if (/\b(fm[\s-]?dbt|mechanization|farm machinery subsidy)\b|ଯାନ୍ତ୍ରିକୀକରଣ/.test(norm)) return 'odisha-farm-mechanization';
            if (/\b(mission shakti|shg|women shg)\b|ମିଶନ ଶକ୍ତି/.test(norm)) return 'mission-shakti';
            return null;
        }

        function handleSchemeDetail(schemeId, lang) {
            const scheme = schemesData?.schemes?.find(s => s?.id === schemeId);
            if (!scheme) return null;
            state.intent = null;
            state.lastTopicId = 'dataset-scheme-'+scheme.id;
            state.lastCategory = 'schemes';
            state.lastPageLink = 'government-schemes.html';
            state.lastPageLabelEn = 'Open Government Schemes';
            state.lastPageLabelOr = 'ସରକାରୀ ଯୋଜନା ଦେଖନ୍ତୁ';
            const name = lang === 'or' ? scheme.nameOr : scheme.nameEn;
            const desc = lang === 'or' ? scheme.descriptionOr : scheme.descriptionEn;
            const benefits = lang === 'or' ? scheme.benefitsOr : scheme.benefitsEn;
            if (!name || !desc || !Array.isArray(benefits)) return null;
            const note = lang === 'or'
                ? 'ସୂଚନା: ଆମ କୃଷି କେବଳ ସୂଚନା ଓ ଅଫିସିଆଲ୍ ୱେବସାଇଟ୍ ଲିଙ୍କ୍ ପ୍ରଦାନ କରେ।'
                : 'Note: Ama Krushi provides scheme details and official portal links for information only.';
            return {
                type: 'answer',
                matchedId: 'dataset-scheme-' + scheme.id,
                confidence: 0.95,
                text: `${name}: ${desc} ${benefits.join(' · ')} ${note}`,
                link: 'government-schemes.html',
                linkLabel: lang === 'or' ? state.lastPageLabelOr : state.lastPageLabelEn,
                quickReplies: lang === 'or'
                    ? ['ସମସ୍ତ ସରକାରୀ ଯୋଜନା', 'ଫସଲ ପରାମର୍ଶ', 'ଯୋଗାଯୋଗ']
                    : ['All Government Schemes', 'Crop Advisory', 'Contact Us']
            };
        }

        const questions = new Map();
        for (const record of records) {
            for (const q of [...(record.variations||[]),...(record.romanOdia||[])]) {
                if (!questions.has(normalizeText(q))) questions.set(normalizeText(q),record);
            }
        }
        for (const r of records) {
            for (const q of [r.questionEn,r.questionOr]) if (q) questions.set(normalizeText(q),r);
        }
        let chosen = null;
        function selectLanguage(lang) {
            if (lang !== 'or' && lang !== 'en') return false;
            chosen = lang;
            return true;
        }
        const rows = table => Array.isArray(table?.rows) ? table.rows.filter(Array.isArray) : [];
        function lookup(norm, lang, raw) {
            const or = lang === 'or';
            const t = (en,od) => or ? od : en;
            const field = or ? 'Or' : 'En';
            const reply = (matchedId,text,link='farming-data.html') => {
                state.lastTopicId = matchedId;
                state.lastCategory = link.split('.')[0];
                state.lastPageLink = link;
                const linkLabel = link==='weather-updates.html' ? t('Check Weather','ପାଣିପାଗ ଦେଖନ୍ତୁ') :
                    link==='crop-advisory.html' ? t('Open Crop Advisory','ଫସଲ ପରାମର୍ଶ') :
                    t('View District Information','ଜିଲ୍ଲାର ତଥ୍ୟ ଦେଖନ୍ତୁ');
                return {matchedId, text, link, linkLabel, confidence:0.94, type:'answer'};
            };
            const known = id => {
                const r = records.find(r=>r.id==='ks-'+id);
                return r && formatRecordResponse(r,lang,1);
            };
            const district = detectDistrict(norm);
            const acreage = raw.replace(/[୦-୯]/g,c=>String(c.charCodeAt(0)-0xB66))
                .match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(?:acres?\b|ଏକର)/i);
            const acres = Number(acreage?.[1]);
            const hasArea = Number.isFinite(acres) && acres>0;
            const number = n => n.toLocaleString(or?'or-IN-u-nu-orya':'en-IN',{maximumFractionDigits:2});
            const crop = entity(norm,cropAliases);
            const season = entity(norm,seasonAliases);
            if (district) state.lastDistrict = district;
            if (crop) state.crop = crop;
            if (season) state.season = season;
            if (/office|address|contact|whatsapp|ଠିକଣା|କାର୍ଯ୍ୟାଳୟ|ଯୋଗାଯୋଗ/.test(norm)) return null;
            if (/dosage|pesticide dose|how much (pesticide|fertili[sz]er)|କୀଟନାଶକ ମାତ୍ରା/.test(norm)) return known('safety');
            if (/how.*(calculate|estimate)|formula|ହିସାବ/.test(norm) && !crop && !district) {
                if (/profit|revenue|ଲାଭ/.test(norm)) return known('profit');
                if (/yield|ଅମଳ/.test(norm)) return known('yield');
                if (/cost|ଖର୍ଚ୍ଚ/.test(norm)) return known('expenses');
            }
            if (/mandi|ମଣ୍ଡି|ମାଣ୍ଡି|market prices?/.test(norm)) return known('market-prices');
            if (/pest and disease|pest disease|plant diseases?|pest help|crop diseases?|poka o roga|ରୋଗ ପୋକ/.test(norm)) return known('pest-disease-help');
            const soil = /\b(soil|mati|ph|mrutika)\b|ମାଟି|ମୃତ୍ତିକା/.test(norm);
            if (soil || (state.lastCategory?.startsWith('soil-health') && /book|ବୁକ୍|parikshya|ପରୀକ୍ଷା/.test(norm))) {
                state.intent = null;
                if (/test|book|parikshya|ପରୀକ୍ଷା|ବୁକ୍/.test(norm)) return known('soil-testing');
                if (/ph/.test(norm) && /compulsory|required|mandatory|optional|darkar|ବାଧ୍ୟ|ଜରୁରୀ/.test(norm)) return known('soil-ph-optional');
                const guide = data?.soil;
                const info = guide?.crops?.[crop];
                const type = Object.entries(guide?.soilTypes || {}).find(([id,s]) => id!=='not_sure' &&
                    ((' '+norm+' ').includes(' '+id.replace('_',' ')+' ') || (s?.nameOr && norm.includes(normalizeText(s.nameOr)))))?.[1];
                const result = msg => reply('dataset-soil-info',msg+' '+t('Explore Soil Testing For A Field Check.','ଜମି ଯାଞ୍ଚ ପାଇଁ ମାଟି ପରୀକ୍ଷା ବିଷୟରେ ଜାଣନ୍ତୁ।'),'soil-health-tips.html');
                if (type && Array.isArray(type.supportedCrops)) {
                    const names = type.supportedCrops.map(k=>guide.crops?.[k]?.['name'+field]).filter(Boolean);
                    return result(type['summary'+field]+'. '+t('Examples','ଉଦାହରଣ')+' · '+names.join(', '));
                }
                if (info && [info.phMin,info.phMax].every(Number.isFinite)) return result(info['name'+field]+' · pH '+info.phMin+'–'+info.phMax+'.');
                const ph = norm.match(/\bph (\d{1,2})(?: (\d+))?\b/);
                if (ph && Array.isArray(guide?.phBands)) {
                    const value = Number(ph[1]+'.'+(ph[2]||'0'));
                    const band = guide.phBands.find(b=>value>=b.min && value<=b.max);
                    if (band) return result(band['label'+field]+' · '+band['note'+field]);
                    return known('soil-ph-optional');
                }
                if (/improv|quality|bhala|ଉନ୍ନତ|ଗୁଣବତ୍ତା/.test(norm)) {
                    const tip = guide?.tips?.organic_compost?.['body'+field];
                    return tip ? result(tip) : known('soil-improve');
                }
                return known(norm.includes('ph')?'soil-ph-optional':'soil-health-tips');
            }
            if (/weather|forecast|panipaga|ପାଣିପାଗ|today.*rain|rain.*today|ଆଜି.*ବର୍ଷା/.test(norm)) return known('weather-updates');
            if (!crop && !district && !season && /\b(crop advisory|smart picks|crop analysis)\b/.test(norm)) return null;
            if (district && /crop|fasal|ଫସଲ/.test(norm)) {
                state.crop=crop;
                state.season=season;
                state.intent=null;
            }
            let year = norm.match(/\b(20\d\d)\b/)?.[1];
            const id = state.lastDistrict;
            const key = state.crop;
            const period = state.season;
            let month = monthNames.findIndex((m,i)=>(' '+norm+' ').includes(' '+m.toLowerCase()+' ') || norm.includes(monthOr[i]));
            let intent = /rainfall|\brain\b|barsa|barsha|ବର୍ଷା/.test(norm) ? 'rain' :
                /net sown|gross cropped|irrigated area|intensity|statistics|ପରିସଂଖ୍ୟାନ|ଜଳସେଚିତ/.test(norm) ? 'land' :
                /productivity|yield|ଅମଳ|utpadan/.test(norm) ? 'yield' :
                /cost|expense|kharcha|ଖର୍ଚ୍ଚ/.test(norm) ? 'cost' :
                /variet|kisam|କିସମ/.test(norm) ? 'variety' :
                /water requirement|irrigation stages|pani darkar|ଜଳ ଆବଶ୍ୟକ|କେତେ ପାଣି/.test(norm) ? 'water' :
                /calendar|sow|harvest|buna|ବୁଣ|ପଞ୍ଜିକା|supported crops in|crops are supported in/.test(norm) ? 'calendar' : null;
            if (!intent && (district || crop || season || year || month>=0) && norm.split(' ').length<=5) intent = state.intent;
            if (!intent && district && /crop|fasal|ଫସଲ/.test(norm)) intent='calendar';
            if (!intent && crop && (season || district)) intent='calendar';
            if (!intent && crop && /chasa|grow|ଚାଷ/.test(norm)) return known('smart-picks');
            if (!intent && district && (norm.split(' ').length<4 || /farm data|show info|farming data/.test(norm) || /district|ଜିଲ୍ଲା/.test(norm))) intent='district';
            if (!intent) return null;
            // A short follow-up such as “And Puri?” keeps the requested reporting period.
            if (intent === state.intent && !/rainfall|annual|ବର୍ଷା|productivity|yield|cost|statistics/.test(norm)) {
                year ??= state.year;
                if (month < 0) month = state.month;
            }
            state.month = month;
            state.year = year;
            state.intent = intent;
            const unavailable = t('No Verified Record For That Selection.','ଏହି ଚୟନ ପାଇଁ ଯାଞ୍ଚ ହୋଇଥିବା ତଥ୍ୟ ନାହିଁ।');
            const askFor = text => ({type:'clarify',confidence:0.6,text});
            if (!key && ['water','variety','cost','yield'].includes(intent)) return askFor(t('Which Crop?','କେଉଁ ଫସଲ?'));
            const label = k => data?.calendar?.crops?.[k]?.[or?1:0] || CROP_LABELS[k]?.[lang] || (k==='ragi'?t('Ragi','ମାଣ୍ଡିଆ'):null);
            const districtName = id && (or ? DISTRICT_ALIASES[id].find(hasOdiaScript) : formatTitleCaseDistrict(id));
            if (intent==='variety' || intent==='water') {
                const table = intent==='water'?data?.water:data?.varieties;
                if (year && !String(table?.edition).startsWith(year)) return reply('dataset-'+intent,unavailable);
                const list = rows(table).filter(r=>r[0]===key);
                let summary = intent==='variety' ? list.map(r=>r[1]).filter(Boolean).slice(0,6).join(', ') :
                    list.map(r=>Number.isFinite(r[2]) ? r[2]+' mm' : '').find(Boolean);
                if (!summary && intent==='water') {
                    const stages = list.filter(r=>Array.isArray(r[3]) && r[3].length).map(r=>{
                        const ranges = r[3].filter(a=>Array.isArray(a) && Number.isFinite(a[1]) && Number.isFinite(a[2]))
                            .map(a=>a[1]+'–'+a[2]).join(', ');
                        return (r[1]==='trans'?t('Days After Transplanting','ରୋଇବା ପରେ ଦିନ'):t('Days After Sowing','ବୁଣା ପରେ ଦିନ'))+' '+ranges;
                    });
                    if (stages.length) summary = t('Critical Water Stages, No Verified Seasonal Total','ଜଳର ମୁଖ୍ୟ ପର୍ଯ୍ୟାୟ, ଋତୁର ମୋଟ ପରିମାଣ ନାହିଁ')+' · '+stages.join(' · ');
                }
                const msg = summary || (intent==='water' && list.length ? t('Critical Stages Listed, No Verified Seasonal Water Total.','ଜଳସେଚନର ମୁଖ୍ୟ ପର୍ଯ୍ୟାୟ ଅଛି। ଋତୁ ପାଇଁ ମୋଟ ଜଳ ପରିମାଣ ମିଳିନାହିଁ।') : unavailable);
                return reply('dataset-'+intent,label(key)+' · '+(table?.edition||'')+' · '+msg,'crop-advisory.html');
            }
            if (!id) return askFor(t('Which Odisha District?','ଓଡ଼ିଶାର କେଉଁ ଜିଲ୍ଲା?'));
            const describe = text => districtName+' · '+text;
            if (intent==='rain' || intent==='land') {
                const years = data?.history?.years || {};
                const periodKey = Object.keys(years).sort().reverse().find(k=>!year || k.startsWith(year));
                const entry = years[periodKey];
                const values = entry?.districts?.[id];
                const legacy = rainfallData?.districts?.[id];
                const y = entry?.rainYear ?? (year || rainfallData?.year);
                const same = String(y)===String(rainfallData?.year);
                const series = data?.monthly?.years?.[y]?.districts?.[id] ?? (same ? legacy?.months ?? legacy?.monthly : null);
                const value = month>=0 ? series?.[month] : values?.[4] ?? (same ? legacy?.annual ?? legacy?.actual : null);
                const historical = t('Historical','ଐତିହାସିକ')+' ';
                if (intent==='rain') return reply('dataset-rainfall-'+id,describe(Number.isFinite(value) && y ?
                    historical+t('Rainfall','ବର୍ଷା')+' · '+(month>=0?(or?monthOr:monthNames)[month]+' ':'')+y+' · '+value+' mm' : unavailable));
                const labels = or ? ['ନିଟ ବୁଣା ଅଞ୍ଚଳ','ମୋଟ ଫସଲ ଅଞ୍ଚଳ','ଫସଲ ସଘନତା','ନିଟ ଜଳସେଚିତ ଅଞ୍ଚଳ'] :
                    ['Net Sown','Gross Cropped','Cropping Intensity','Net Irrigated'];
                const facts = labels.map((l,i)=>Number.isFinite(values?.[i]) ? l+' '+values[i]+(i===2?'%':' ha') : '').filter(Boolean);
                return reply('dataset-district-'+id,describe(facts.length ? periodKey+' · '+facts.join(', ') : unavailable));
            }
            if (intent==='cost') {
                const cost = data?.costs;
                const rate = cost?.inrPerAcre?.[id]?.[key];
                return reply('dataset-cost',describe(label(key)+' · '+(Number.isFinite(rate) && cost.unit==='INR/acre' && (!year||cost.year.startsWith(year)) ?
                    cost.year+' · '+(hasArea ? t('Estimate','ଆକଳନ')+' ₹'+number(rate*acres)+' · ' : '')+'₹'+number(rate)+t(' Per Acre · Financing Benchmark, Not Actual Expenses.',' ପ୍ରତି ଏକର · ଋଣ ମାନଦଣ୍ଡ, ପ୍ରକୃତ ଖର୍ଚ୍ଚ ନୁହେଁ।') : unavailable)),'crop-advisory.html');
            }
            const stats = districtStats?.districts?.[id];
            const entries = Array.isArray(stats?.crops) ? stats.crops.filter(Array.isArray) : [];
            if (intent==='yield') {
                const rates = entries.filter(r=>r[0]===key && (!period || r[1]===(period==='zaid'?'summer':period)) && Number.isFinite(r[3]))
                    .map(r=>({kharif:t('Kharif','ଖରିଫ'),rabi:t('Rabi','ରବି'),summer:t('Summer','ଗ୍ରୀଷ୍ମ')}[r[1]]||r[1])+' '+r[3]+' kg/ha'+
                        (hasArea ? ' · '+t('Estimated Yield','ଆନୁମାନିକ ଅମଳ')+' '+number(r[3]*acres*0.40468564224)+' kg' : ''));
                const extra = data?.advisory;
                if (extra && extra.year===districtStats?.year) {
                    const cotton = extra.cottonKharifKgHa?.[id];
                    const cane = extra.sugarcaneKgHa?.[id];
                    if (key==='cotton' && (!period || period==='kharif') && Number.isFinite(cotton)) rates.push(t('Kharif Lint','ଖରିଫ ତନ୍ତୁ')+' '+cotton+' kg/ha');
                    if (key==='sugarcane' && !period && Number.isFinite(cane)) rates.push(t('Annual','ବାର୍ଷିକ')+' '+cane+' kg/ha');
                }
                return reply('dataset-yield',describe(label(key)+' · '+(rates.length && districtStats?.year && (!year||districtStats.year.startsWith(year)) ?
                    districtStats.year+' · '+rates.join(', ') : unavailable)));
            }
            if (intent==='calendar' && year && String(data?.calendar?.edition)!==year) {
                return reply('dataset-district-'+id,describe(unavailable));
            }
            const matches = rows(data?.calendar).filter(r=>r[0]===id && (!period || r[1]===period) && (!key || r[2]===key));
            const names = [...new Set((intent==='calendar' && data?.calendar ? matches.map(r=>label(r[2])) : entries.map(r=>label(r[0]))).filter(Boolean))];
            let summary = names.length ? (intent==='calendar' && data?.calendar ? t('Crop Calendar','ଫସଲ ପଞ୍ଜିକା')+' '+data.calendar.edition :
                t('Recorded Crops','ରେକର୍ଡ ହୋଇଥିବା ଫସଲ')+' '+districtStats.year)+' · '+names.join(', ') : unavailable;
            if (intent==='calendar' && key && matches.length) {
                const range = pair => Array.isArray(pair) && pair.every(n=>n>=1&&n<=12) ?
                    [...new Set(pair.map(n=>(or?monthOr:monthNames)[n-1]))].join('–') : '—';
                summary+='\n'+matches.map(r=>[({kharif:t('Kharif','ଖରିଫ'),rabi:t('Rabi','ରବି'),zaid:t('Zaid','ଗ୍ରୀଷ୍ମ')})[r[1]],
                    r[5]==='direct'?t('Direct','ସିଧା ବୁଣା'):r[5]==='trans'?t('Transplanted','ରୁଆ'):null,
                    t('Sowing','ବୁଣା')+' '+range(r[3]),t('Harvest','ଅମଳ')+' '+range(r[4])].filter(Boolean).join(' · ')).join('\n');
            }
            return reply('dataset-district-'+id,describe(summary));
        }

        function scoreRecord(record, norm, tokens) {
            let score = 0;
            const qEn = normalizeText(record.questionEn);
            const qOr = normalizeText(record.questionOr);
            const allVariations = [
                qEn,
                qOr,
                ...(record.variations || []).map(normalizeText),
                ...(record.romanOdia || []).map(normalizeText)
            ].filter(Boolean);

            for (const v of allVariations) {
                if (v === norm) return 1000;
                if (tokens.length && norm.length >= 6 && ((' '+v+' ').includes(' '+norm+' ') || (' '+norm+' ').includes(' '+v+' '))) {
                    score = Math.max(score, 80);
                }
            }

            const keywords = (record.keywords || []).map(normalizeText);
            for (const kw of keywords) {
                if (!kw) continue;
                if ((' '+norm+' ').includes(' '+kw+' ')) {
                    score += kw.includes(' ') ? 32 : 22;
                } else if (!kw.includes(' ')) {
                    for (const t of tokens) {
                        const sim = fuzzyTokenMatch(t, kw);
                        if (sim > 0) score += 16 * sim;
                    }
                }
            }

            const varTokens = new Set(allVariations.flatMap(tokenize));
            for (const t of tokens) {
                if (varTokens.has(t)) {
                    score += 12;
                } else {
                    for (const vt of varTokens) {
                        const sim = fuzzyTokenMatch(t, vt);
                        if (sim >= 0.75) {
                            score += 9 * sim;
                            break;
                        }
                    }
                }
            }

            return score;
        }

        function formatRecordResponse(record, lang, confidence) {
            state.intent = null;
            state.crop = state.season = null;
            state.lastTopicId = record.id;
            state.lastCategory = record.category;
            state.lastPageLink = record.pageLink || null;
            state.lastPageLabelEn = record.pageLabelEn || null;
            state.lastPageLabelOr = record.pageLabelOr || null;

            return {
                type: 'answer',
                matchedId: record.id,
                confidence: Math.min(1, confidence),
                text: lang === 'or' ? record.answerOr : record.answerEn,
                link: record.pageLink || null,
                linkLabel: lang === 'or' ? record.pageLabelOr : record.pageLabelEn
            };
        }

        function answer(rawQuery, options = {}) {
            const query = rawQuery.trim();
            const lang = resolveLang(query, options.lang);
            const norm = normalizeText(query);

            if (!norm) {
                return {
                    type: 'prompt',
                    confidence: 0,
                    text: lang === 'or'
                        ? 'ଦୟାକରି ଆପଣଙ୍କ ପ୍ରଶ୍ନ ଲେଖନ୍ତୁ। ମୁଁ ଆମ କୃଷିର ସେବା, ଫସଲ ପରାମର୍ଶ, ମାଟି ପରୀକ୍ଷା, ପାଣିପାଗ କିମ୍ବା ସରକାରୀ ଯୋଜନା ବିଷୟରେ ସାହାଯ୍ୟ କରିପାରିବି।'
                        : 'Please type a question. I can help you with Ama Krushi features, Crop Advisory, Soil Health Tips, Weather Updates, Government Schemes, and contact details.'
                };
            }

            if (isGreeting(norm)) {
                return {
                    type: 'greeting',
                    confidence: 1,
                    text: lang === 'or'
                        ? 'ନମସ୍କାର! ମୁଁ କୃଷି ସାଥୀ, ଆମ କୃଷିର ଡିଜିଟାଲ୍ ସହାୟକ। ଆଜି ଆପଣଙ୍କୁ କେଉଁ ବିଷୟରେ ସାହାଯ୍ୟ କରିପାରିବି?'
                        : 'Hello! I am Krushi-Shati, the Ama Krushi digital assistant. How can I help you today?',
                    quickReplies: lang === 'or'
                        ? ['ଆମ କୃଷି କଣ?', 'ଫସଲ ପରାମର୍ଶ', 'ମାଟି ପରୀକ୍ଷା', 'ସରକାରୀ ଯୋଜନା']
                        : ['What Is Ama Krushi?', 'How Do I Use Smart Picks?', 'How Do I Test My Soil?', 'Where Is Your Office?']
                };
            }

            if (isThanks(norm)) {
                return {
                    type: 'thanks',
                    confidence: 1,
                    text: lang === 'or'
                        ? 'ଆପଣଙ୍କୁ ଧନ୍ୟବାଦ! ଆବଶ୍ୟକ ହେଲେ ଯେକୌଣସି ସମୟରେ ପଚାରନ୍ତୁ କିମ୍ବା +91 9438754108 ରେ ଯୋଗାଯୋଗ କରନ୍ତୁ।'
                        : 'You are welcome! Feel free to ask anytime or reach our team at +91 9438754108.'
                };
            }

            const exact = questions.get(norm);
            if (exact) return formatRecordResponse(exact,lang,1);
            const schemeId = detectScheme(norm) || (state.lastTopicId?.startsWith('dataset-scheme-') &&
                /eligib|documents|apply|ଯୋଗ୍ୟତା|ଦସ୍ତାବିଜ|ଆବେଦନ/.test(norm) ? state.lastTopicId.slice(15) : null);
            if (schemeId) {
                const res = handleSchemeDetail(schemeId, lang);
                if (res) {
                    const section = /eligib|ଯୋଗ୍ୟତା/.test(norm)?'eligibility':/documents|ଦସ୍ତାବିଜ/.test(norm)?'documents':
                        /apply|ଆବେଦନ/.test(norm)?'howToApply':null;
                    const scheme = schemesData.schemes.find(s=>s?.id===schemeId);
                    const suffix = lang==='or'?'Or':'En';
                    const lines = scheme[section+suffix];
                    if (section && Array.isArray(lines)) res.text = scheme['name'+suffix]+'\n'+lines.join('\n');
                    return res;
                }
            }
            const fact = lookup(norm,lang,query);
            if (fact) return fact;
            if (isFollowUp(norm) && state.lastTopicId) {
                const prev = records.find(r=>r.id===state.lastTopicId);
                if (prev) return formatRecordResponse(prev,lang,.9);
                if (state.lastPageLink) return {type:'followup', matchedId:state.lastTopicId, confidence:.9,
                    link:state.lastPageLink,linkLabel:lang==='or'?'ପୃଷ୍ଠା ଖୋଲନ୍ତୁ':'Open Page',
                    text:lang==='or'?'ଅଧିକ ତଥ୍ୟ ପାଇଁ ଏହି ପୃଷ୍ଠା ଦେଖନ୍ତୁ।':'Open This Page For More Details.'};
            }

            // Weighted knowledge search
            const tokens = tokenize(query);
            const scored = records
                .map(rec => ({ rec, score: scoreRecord(rec, norm, tokens) }))
                .filter(item => item.score > 0)
                .sort((a, b) => b.score - a.score);

            if (scored.length > 0 && scored[0].score >= 28 && (tokens.length < 4 || scored[0].score >= 42)) {
                const top = scored[0];
                const second = scored[1];

                // Clarification if two different categories tie closely and top isn't an exact match
                if (
                    second &&
                    top.score < 70 &&
                    second.score >= top.score - 4 &&
                    second.rec.category !== top.rec.category
                ) {
                    return {
                        type: 'clarify',
                        confidence: 0.55,
                        text: lang === 'or'
                            ? 'ଆପଣ କେଉଁ ବିଷୟରେ ଜାଣିବାକୁ ଚାହୁଁଛନ୍ତି? ଦୟାକରି ଗୋଟିଏ ବାଛନ୍ତୁ:'
                            : 'I found two possible topics. Which one would you like to know about?',
                        quickReplies: [
                            lang === 'or' ? top.rec.questionOr : top.rec.questionEn,
                            lang === 'or' ? second.rec.questionOr : second.rec.questionEn
                        ]
                    };
                }

                return formatRecordResponse(top.rec, lang, top.score / 100);
            }

            // Low-confidence fallback
            return {
                type: 'fallback',
                confidence: 0.1,
                text: lang === 'or'
                    ? 'ମୁଁ ଏହାର ସଠିକ୍ ଉତ୍ତର ମୋର ଜ୍ଞାନ ଭଣ୍ଡାରରେ ପାଇଲି ନାହିଁ। ଦୟାକରି ଆମର ସମସ୍ତ ସୁବିଧା ପୃଷ୍ଠା ଦେଖନ୍ତୁ କିମ୍ବା ସହାୟତା ପାଇଁ +91 9438754108 ରେ ଯୋଗାଯୋଗ କରନ୍ତୁ।'
                    : 'I could not find verified information for that question in Ama Krushi’s knowledge base. Please explore our Features page or contact our support team at +91 9438754108.',
                link: 'contact.html',
                linkLabel: lang === 'or' ? 'ଯୋଗାଯୋଗ ପୃଷ୍ଠା ଦେଖନ୍ତୁ' : 'Contact Our Team',
                quickReplies: lang === 'or'
                    ? ['ଆମ କୃଷି କଣ?', 'ଫସଲ ପରାମର୍ଶ', 'ମାଟି ପରୀକ୍ଷା', 'ଯୋଗାଯୋଗ']
                    : ['What Is Ama Krushi?', 'Which Crops Are Supported?', 'How Do I Test My Soil?', 'How Do I Contact Your Team?']
            };
        }

        return {
            selectLanguage,
            getLanguage: () => chosen,
            ask(raw, options={}) {
                const query = typeof raw==='string' ? raw.trim().slice(0,300) : '';
                const lang = resolveLang(query,options.lang);
                const parts = questions.has(normalizeText(query)) ? [query] : query.split(/[?？।;]+\s*|\s+(?:and|also|ଏବଂ|au)\s+(?=how |where |what |which |can |do |check weather|weather|contact|soil|crop advisory|government schemes|କିପରି|କେଉଁ|ମାଟି|ପାଣିପାଗ)/i)
                    .map(s=>s.trim()).filter(Boolean).slice(0,4);
                const replies = (parts.length?parts:['']).map(q=>{
                    const res=answer(q,options);
                    if (!safeRoute(res.link)) res.link=null;
                    res.actions=actionsFor(res,lang);
                    return res;
                });
                if (replies.length===1) return replies[0];
                const actions = new Map(replies.flatMap(r=>r.actions.map(a=>[a.link,a])));
                return {type:'multi',text:replies.map(r=>r.text).join('\n\n'),actions:[...actions.values()],replies};
            },
            resetContext,
            getContext: () => ({ ...state }),
            _internals: { normalizeText, tokenize, levenshtein, detectDistrict }
        };
    }

    return { languagePrompt, safeRoute, createEngine, normalizeText, tokenize, levenshtein };
});
