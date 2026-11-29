import test from "node:test";import assert from "node:assert/strict";import {getSelection,quote,validateContact} from "../src/features/tickets/ticket-checkout-model.js";
test("valid selection and demo totals",()=>{assert.equal(quote("B02",2).total,840);assert.equal(quote("B03",6).total,4620)});
test("invalid section and quantity are normalized",()=>{assert.deepEqual(getSelection("bad",99),{section:"B02",quantity:6});assert.deepEqual(getSelection("A01",-2),{section:"A01",quantity:1})});
test("contact validation requires acknowledgement",()=>{assert.deepEqual(validateContact({name:"Demo Supporter",email:"supporter@example.com",phone:"0000000000",accept:true}),{});assert.equal(Object.keys(validateContact({name:"",email:"x",phone:"x",accept:false})).length,4)});
