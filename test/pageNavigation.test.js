import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPageTitle, syncPageNavigation } from '../src/store/pageNavigation.js';
const journeys = [{id:'kyoto',name:'Kyoto'}, {id:'amalfi',name:'Amalfi Coast'}];
test('each known route gets an informative document title',()=>{
    assert.equal(getPageTitle('/',journeys),'Safarnxt — Journeys beyond ordinary');
    assert.equal(getPageTitle('/DESTINATIONS/',journeys),'Destinations | Safarnxt');
    assert.equal(getPageTitle('/about',journeys),'Our story | Safarnxt');
    assert.equal(getPageTitle('/contact',journeys),'Plan your journey | Safarnxt');
    assert.equal(getPageTitle('/destinations/amalfi',journeys),'Amalfi Coast | Safarnxt');
    assert.equal(getPageTitle('/Destinations/k%79oto/',journeys),'Kyoto | Safarnxt');
});
test('unknown or malformed destinations cannot become arbitrary page titles',()=>{
    for (const path of ['/destinations/unknown', '/destinations/%ZZ','/destinations/%2Fabout','/destinations/KYOTO']) {
        assert.equal(getPageTitle(path,journeys),'Journey not found | Safarnxt');
    }
    for(const path of ['/unknown','/about/information','/destinations/kyoto/extra']) {
        assert.equal(getPageTitle(path,journeys),'Page not found | Safarnxt');
    }
});
test('route transitions focus the stable landmark without scrolling it; first load and same route do not',()=>{
    const focuses=[];
    const document={title:'',getElementById(id){assert.equal(id,'main-content');return{focus(options){focuses.push(options);}};}};
    syncPageNavigation(document,'/destinations',null,journeys);
    assert.equal(document.title,'Destinations | Safarnxt');assert.equal(focuses.length,0);
    syncPageNavigation(document,'/destinations','/destinations',journeys);
    assert.equal(focuses.length,0);
    syncPageNavigation(document,'/destinations/kyoto','/destinations',journeys);
    assert.equal(document.title,'Kyoto | Safarnxt');
    assert.deepEqual(focuses,[{preventScroll:true}]);
    syncPageNavigation(document,'/destinations','/destinations/kyoto',journeys);
    assert.equal(document.title,'Destinations | Safarnxt');assert.equal(focuses.length,2);
});
test('missing landmark does not prevent the title updating',()=>{
    const document={title:'',getElementById(){return null;}};
    syncPageNavigation(document,'/about','/',journeys);
    assert.equal(document.title,'Our story | Safarnxt');
});
