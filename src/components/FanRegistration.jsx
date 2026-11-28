import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle, RotateCcw } from "lucide-react";
import "./fan-registration.css";
import posthog, { isPosthogConfigured } from "../posthog";

const initial = { name: "", phone: "", email: "" };
const phonePattern = "\\+?[0-9 ()-]{7,20}";
function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Enter your full name.";
  const phone = values.phone.trim();
  const digits = phone.replace(/[^0-9]/g, "");
  if (!/^\+?[0-9 ()-]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    errors.phone = "Enter a valid phone number, including country code if applicable.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  return errors;
}

function SupporterPass() {
  return <div className="fan-pass-stage" aria-hidden="true">
    <span className="fan-stage-mark">CFC</span>
    <span className="fan-stage-top">THE BEACONS / 2026</span>
    <div className="fan-pass-assembly">
      <div className="fan-lanyard"><span>CALICUT FC · THE BEACONS · CALICUT FC</span></div>
      <div className="fan-card-back"><img src="/crest.webp" alt="" width="105" height="123"/><span>ONE CITY.<br/>ONE CLUB.</span></div>
      <div className="fan-card-front">
        <div className="fan-card-top"><span>SUPPORTER PASS</span><span>CONCEPT / 01</span></div>
        <div className="fan-card-center"><img src="/crest.webp" alt="" width="65" height="76"/><strong>THE<br/>BEACONS<span>.</span></strong><small>CALICUT FOOTBALL CLUB</small></div>
        <div className="fan-card-meta"><div><span>COMMUNITY</span><b>Supporter</b></div><div><span>STATUS</span><b>Preview</b></div></div>
        <div className="fan-card-bottom"><span>KOZHIKODE, KERALA</span><span>EST. 2024</span></div>
      </div>
      <div className="fan-metal-ring"/><div className="fan-metal-clip"/>
    </div>
    <div className="fan-stage-bottom"><span>01 / SUPPORTER IDENTITY</span><span>DESIGN CONCEPT — NOT A VALID PASS</span></div>
  </div>;
}

export function FanRegistration({ standalone = false }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [consent, setConsent] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const Heading = standalone ? "h1" : "h2";
  const update = (field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
    setReviewed(false);
  };
  function submit(event) {
    event.preventDefault();
    const next = validate(values);
    if (!consent) next.consent = "Please acknowledge the preview notice.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      event.currentTarget.querySelector("#fan-reg-" + first)?.focus();
      return;
    }
    // Preview only: do not persist, log, transmit, or claim registration success.
    if(isPosthogConfigured)posthog.capture("fan_registration_preview_completed",{entry_point:standalone?"registration_page":"embedded_form"});
    setReviewed(true);
    setValues(initial);
    setConsent(false);
  }
  function reset() { setReviewed(false); setErrors({}); }
  return <section className="fan-registration" id="fan-registration" aria-labelledby="fan-registration-title">
    <SupporterPass />
    <div className="fan-reg-content">
      <div className="fan-reg-top"><span>01 / COMMUNITY</span><span>FAN & VOLUNTEER</span></div>
      <span className="fan-reg-eyebrow">THE CITY BEHIND THE CLUB</span>
      <Heading id="fan-registration-title">Be part of<br/>the <em>Beacons.</em></Heading>
      <p>From the stands to matchday support, be part of the community that brings Kozhikode together. Explore our fan and volunteer registration.</p>
      {reviewed ? <div className="fan-reg-result" role="status">
        <CheckCircle size={28} aria-hidden="true"/><h3>Preview complete.</h3>
        <p>Your details passed the form checks. No registration was created, and your information was not sent or stored.</p>
        <button type="button" onClick={reset}><RotateCcw size={16} aria-hidden="true"/> Try the form again</button>
      </div> : <form className="fan-reg-form" method="post" onSubmit={submit} noValidate>
        <div className="fan-reg-notice"><span className="fan-reg-dot" aria-hidden="true"/> REGISTRATION PREVIEW — SUBMISSIONS NOT OPEN</div>
        <div className="fan-reg-field"><label htmlFor="fan-reg-name">Full name <span>*</span></label><input id="fan-reg-name" autoComplete="off" maxLength={100} required placeholder="Your full name" value={values.name} onChange={e=>update("name",e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name?"fan-reg-name-error":undefined}/>{errors.name&&<small id="fan-reg-name-error" className="fan-reg-error">{errors.name}</small>}</div>
        <div className="fan-reg-field"><label htmlFor="fan-reg-phone">Phone number <span>*</span></label><input id="fan-reg-phone" type="tel" inputMode="tel" autoComplete="off" pattern={phonePattern} maxLength={20} required placeholder="+91 00000 00000" value={values.phone} onChange={e=>update("phone",e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone?"fan-reg-phone-error":undefined}/>{errors.phone&&<small id="fan-reg-phone-error" className="fan-reg-error">{errors.phone}</small>}</div>
        <div className="fan-reg-field"><label htmlFor="fan-reg-email">Email address <span>*</span></label><input id="fan-reg-email" type="email" autoComplete="off" maxLength={254} required placeholder="you@example.com" value={values.email} onChange={e=>update("email",e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email?"fan-reg-email-error":undefined}/>{errors.email&&<small id="fan-reg-email-error" className="fan-reg-error">{errors.email}</small>}</div>
        <label className="fan-reg-consent"><input id="fan-reg-consent" type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);setErrors(prev=>({...prev,consent:undefined}));}} aria-invalid={!!errors.consent} aria-describedby={errors.consent?"fan-reg-consent-error":undefined}/><span>I understand this is a demonstration. No details are sent to the club or stored.</span></label>
        {errors.consent&&<small id="fan-reg-consent-error" className="fan-reg-error">{errors.consent}</small>}
        <button type="submit" className="fan-reg-submit">Preview registration <ArrowRight size={21} aria-hidden="true"/></button>
      </form>}
      <div className="fan-reg-footer"><span>Independent supporter project</span>{!standalone&&<a href="/fans/register">Registration page <ArrowUpRight size={14} aria-hidden="true"/></a>}</div>
    </div>
  </section>;
}
