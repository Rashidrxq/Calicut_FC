import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createKitThemeStore,kitThemeKey,kitThemeSignal,serverSnapshot} from "../src/lib/kit-theme-store.js";
function harness(){
 const win=new EventTarget(),writes=[],meta={content:"#082335"},doc={documentElement:{dataset:{}},querySelector:()=>meta};
 win.localStorage={setItem:(...args)=>writes.push(args)};win.sessionStorage={};
 const store=createKitThemeStore(()=>win,()=>doc);
 const storage=(key,newValue,storageArea=win.localStorage)=>win.dispatchEvent(Object.assign(new Event("storage"),{key,newValue,storageArea}));
 return {win,writes,meta,doc,store,storage};
}
test("SSR snapshot and early bootstrap use matching theme contract",()=>{
 assert.equal(serverSnapshot(),false);
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 assert.ok(html.includes('localStorage.getItem("'+kitThemeKey+'")==="away"'));
 assert.ok(html.includes("#f3f6ed"));assert.ok(html.includes("#082335"));
});
test("theme toggles update DOM, browser chrome, persistence and subscriptions",()=>{
 const {store,writes,meta,doc}=harness();let calls=0;const off=store.subscribe(()=>calls++);
 store.apply(true);assert.equal(store.snapshot(),true);assert.equal(meta.content,"#f3f6ed");assert.deepEqual(writes,[[kitThemeKey,"away"]]);
 store.apply(false);assert.equal(store.snapshot(),false);assert.equal(meta.content,"#082335");assert.equal(doc.documentElement.dataset.kit,undefined);assert.equal(calls,2);
 off();store.apply(true);assert.equal(calls,2);
});
test("cross-tab storage events synchronize only local theme changes without writeback",()=>{
 const {store,storage,win,writes}=harness();let calls=0;const off=store.subscribe(()=>calls++);
 storage(kitThemeKey,"away");assert.equal(store.snapshot(),true);
 storage(null,null,win.sessionStorage);storage("other","home");assert.equal(store.snapshot(),true);assert.equal(calls,1);
 storage(null,null);assert.equal(store.snapshot(),false);assert.equal(calls,2);assert.deepEqual(writes,[]);
 off();storage(kitThemeKey,"away");win.dispatchEvent(new Event(kitThemeSignal));assert.equal(store.snapshot(),false);assert.equal(calls,2);
});
test("blocked persistence still permits in-memory theme switching",()=>{
 const {store,win,meta}=harness();Object.defineProperty(win,"localStorage",{get(){throw Error("blocked")}});
 store.apply(true);assert.equal(store.snapshot(),true);assert.equal(meta.content,"#f3f6ed");
});
