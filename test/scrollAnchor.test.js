import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getScrollAnchor} from '../src/store/scrollAnchor.js';
function resolve(href,fields={},attrs={}) {
  const element={id:"intro:part"};
  const attributes={href,...attrs};
  const link={hasAttribute:key=>Object.hasOwn(attributes,key),getAttribute:key=>attributes[key]??null};
  return [getScrollAnchor({target:{closest:()=>link},button:0,...fields},{getElementById:id=>id===element.id?element:null}),element];
}
test("valid fragment IDs need no CSS selector escaping",()=>{
 const [actual,expected]=resolve("#intro%3Apart");assert.equal(actual,expected);
 const [literal,original]=resolve("#intro:part");assert.equal(literal,original);
});
test("malformed, missing and empty anchors preserve native behavior",()=>{
 for(const href of ["#","%","#!","#%ZZ","#missing"])assert.equal(resolve(href)[0],null);
 assert.equal(resolve("#intro:part",{target:{}})[0],null);
});
test("modified, prevented, download and new-tab links remain native",()=>{
 for(const fields of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1},{defaultPrevented:true}])assert.equal(resolve("#intro:part",fields)[0],null);
 for(const attrs of [{"data-native-anchor":""},{download:""},{target:"_blank"}])assert.equal(resolve("#intro:part",{},attrs)[0],null);
});
