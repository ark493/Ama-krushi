'use strict';
// Run with node --test krushi-shati-engine.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const api = require('./krushi-shati-engine');
const files = {
    knowledge:'krushi-shati-knowledge', districtStats:'odisha-district-statistics',
    rainfallData:'odisha-rainfall', schemesData:'government-schemes',
    history:'odisha-district-history', monthly:'odisha-district-monthly-rainfall',
    soil:'soil-health-guidance', calendar:'odisha-crop-calendar', varieties:'odisha-crop-varieties',
    water:'odisha-crop-water-requirements', costs:'crop-cultivation-cost', advisory:'crop-advisory'
};
const data = Object.fromEntries(Object.entries(files).map(([key,name])=>[key,require('./assets/data/'+name+'.json')]));
const create = () => api.createEngine(data);
for (const r of data.knowledge.records) {
    test(r.id,()=>{
        for (const lang of ['en','or']) {
            const key = lang==='or'?'Or':'En';
            const res = create().ask(r['question'+key],{lang});
            assert.equal(res.matchedId,r.id);
            assert.equal(res.text,r['answer'+key]);
            if (['ks-market-prices','ks-pest-disease-help'].includes(r.id)) assert.deepEqual(res.actions,[]);
            else assert(api.safeRoute(r.pageLink));
        }
    });
}
for (const lang of ['en','or']) test('Language '+lang,()=>{
    const e = create();
    assert.equal(e.getLanguage(),null);
    assert.deepEqual(api.languagePrompt(lang).options,lang==='or'?['or','en']:['en','or']);
    assert.equal(e.selectLanguage(lang),true);
    const r=data.knowledge.records[0];
    assert.equal(e.ask(r.questionOr).text,lang==='or'?r.answerOr:r.answerEn);
    e.selectLanguage('en');
    assert.equal(e.ask(r.questionOr).text,r.answerEn);
    e.resetContext();
    assert.equal(e.getLanguage(),null);
});
for (const [q,id] of Object.entries({
    'Mati parikhya kemiti karibi?':'ks-soil-testing','Mo mati pain kana bhala?':'ks-soil-improve',
    'Dhana chasa kemiti karibi?':'ks-smart-picks','Tumara office kouthi?':'ks-office-address',
    'Soil testing booking kemiti karibi?':'ks-soil-testing','Siol testing':'ks-soil-testing',
    'ପାଣିପାଗ':'ks-weather-updates','ମାଟି ପରୀକ୍ଷା':'ks-soil-testing',
    'Is Soil pH Compulsory?':'ks-soil-ph-optional','What services do you provide?':'ks-platform-overview',
    'Which Crops Are Supported In Koraput?':'dataset-district-koraput',
    'red soil crops':'dataset-soil-info','paddy pH':'dataset-soil-info',
    'paddy varieties':'dataset-variety','maize water requirement':'dataset-water',
    'Koraput paddy cost':'dataset-cost','Kharif maize productivity Koraput':'dataset-yield',
    'PM-KISAN':'dataset-scheme-pm-kisan','mandi prices':'ks-market-prices',
    'Pest & Disease Help':'ks-pest-disease-help'
})) test(q,()=>assert.equal(create().ask(q).matchedId,id));
test('Soil Follow-Up And Topic Change',()=>{
    const e=create();
    for(const q of ['Tell Me About Soil Health','How Do I Book It?']){
        const r=e.ask(q);
        assert.deepEqual(r.actions.map(a=>a.link),['soil-health-tips.html','soil-health-tips.html#soil-test']);
        if(q.includes('Book')) assert.match(r.text,/preview/i);
    }
    assert.equal(e.ask('Where Is Your Office?').matchedId,'ks-office-address');
    assert.equal(e.ask('How do I book it?').matchedId,undefined);
});
test('Multiple Questions',()=>{
    const r=create().ask('Where Is Your Office? How Do I Book A Soil Test?');
    assert.equal(r.replies.length,2);
    assert(r.actions.some(a=>a.link.endsWith('#soil-test')));
});
test('Rain Years And Districts',()=>{
    const e=create();
    for(const y of Object.values(data.history.years)){
        assert.equal(Object.keys(y.districts).length,30);
        for(const [d,row] of Object.entries(y.districts)){
            const r=e.ask(d+' rainfall '+y.rainYear);
            assert(r.text.includes(row[4]+' mm'),r.text);
            assert(e.ask('July rainfall '+d+' '+y.rainYear).text.includes((y.rainYear===data.rainfallData.year?data.rainfallData.districts[d].months:data.monthly.years[y.rainYear].districts[d])[6]+' mm'));
        }
    }
    assert.match(e.ask('Koraput rainfall 2014').text,/No Verified/);
});
test('Legacy Rainfall',()=>assert(api.createEngine({rainfallData:data.rainfallData}).ask('Koraput rainfall').text.includes(data.rainfallData.districts.koraput.annual)));
test('Clarification',()=>{
    const e=create();
    assert.equal(e.ask('maize productivity').type,'clarify');
    assert.match(e.ask('Koraput').text,/kg\/ha/);
});
test('Missing Inputs And Unsafe Routes',()=>{
    const e=api.createEngine({knowledge:{records:[null]},schemesData:{schemes:{}},history:{years:{}}});
    assert.equal(e.ask(null).type,'prompt');
    assert.equal(e.ask('astronomy and satellites').type,'fallback');
    assert.match(e.ask('Koraput rainfall').text,/No Verified/);
    for(const url of ['javascript:alert(1)','//other.site','home.html#bad','data:text/html,','../contact.html']) assert(!api.safeRoute(url));
});
test('Unsupported Request',()=>assert.equal(create().ask('Who won the football world cup?').type,'fallback'));

test('Acreage Conversions',()=>{
    const e=create();
    const rate=data.costs.inrPerAcre.koraput.paddy;
    const kg=data.districtStats.districts.koraput.crops.find(row=>row[0]==='paddy'&&row[1]==='kharif')[3];
    const fmt=n=>n.toLocaleString('en-IN',{maximumFractionDigits:2});
    assert(e.ask('Koraput kharif paddy yield for 1.25 acres').text.includes(fmt(kg*1.25*.40468564224)+' kg'));
    assert(e.ask('Koraput paddy cost 1.25 acres').text.includes(fmt(rate*1.25)));
});
test('No Unrelated Promotion',()=>{
    assert.equal(create().ask('I want to know how to buy a car').type,'fallback');
    assert.equal(create().ask('crop advisry').matchedId,'ks-crop-advisory');
    assert.equal(create().ask('How to book soil test and check weather').replies.length,2);
});
test('Scheme Follow-Up',()=>{
    const e=create();
    e.ask('PM-KISAN');
    assert(e.ask('Which documents?').text.includes(data.schemesData.schemes[0].documentsEn[0]));
});
test('District Follow-Up And Language',()=>{
    const e=create();
    e.selectLanguage('or');
    assert.match(e.ask('Koraput rainfall 2024').text,/କୋରାପୁଟ/);
    e.selectLanguage('en');
    assert.match(e.ask('2022').text,/Koraput.*2022/);
});
test('No District Or Year Substitution',()=>{
    assert.match(create().ask('Koraput paddy productivity 2019').text,/No Verified/);
    assert.match(create().ask('Koraput rainfall 2019').text,/No Verified/);
});
test('Deep Link Targets',()=>{
    const fs=require('node:fs');
    for(const q of ['Soil Health','Crop Advisory','Office','Privacy Policy','Where Is Your Office?']) {
        const reply=create().ask(q);
        for (const action of reply.actions) {
            assert(api.safeRoute(action.link));
            if(!action.link.startsWith('https://'))assert(fs.existsSync(action.link.split('#')[0]));
        }
    }
});

test('All Stored Variations Resolve To Their Own Record',()=>{
    const e=create();
    for(const r of data.knowledge.records) {
        for(const q of [...r.variations,...r.romanOdia]) assert.equal(e.ask(q).matchedId,r.id,q);
    }
});
test('Month And Year Follow The District Comparison',()=>{
    const e=create();
    e.ask('July rainfall for Koraput 2021');
    assert.match(e.ask('And Puri?').text,/Puri.*July 2021/);
});
