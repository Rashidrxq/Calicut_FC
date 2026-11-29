import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("existing kit tokens and font family values remain stable",()=>{
 const css=read("src/ui/tokens.css");
 const tokens=selector=>Object.fromEntries([...css.match(selector)[1].matchAll(/(--[a-z-]+):\s*([^;{}]+);?/g)].map(m=>[m[1],m[2].trim()]));
 assert.deepEqual(tokens(/:root\s*\{([^}]+)\}/),{"--teal":"#036d77","--deep-navy":"#062c42","--night":"#061725","--aqua":"#49dfcf","--white":"#f3fafb","--muted":"#b9d1d8","--line":"#284b59","--display":'"Barlow Condensed", sans-serif',"--body":'"Barlow", sans-serif'});
 assert.deepEqual(tokens(/html\[data-kit="away"\]\s*\{([^}]+)\}/),{"--night":"#f3f6ed","--white":"#092d3b","--deep-navy":"#dfece7","--aqua":"#006e70","--teal":"#007b78","--muted":"#3b5c61","--line":"#b6ceca"});
 assert.ok(read("src/style.css").includes(['@import', '"./ui/tokens.css";'].join(" ")));
});
test("shared disclosure retains native semantics and both consumers",()=>{
 assert.ok(read("src/ui/Disclosure.jsx").includes("<details><summary>{question}</summary><p>{children}</p></details>"));
 for(const file of ["src/features/tickets/TicketFaq.jsx","src/features/store/StoreInformation.jsx"])assert.ok(read(file).includes("<Disclosure"));
});
