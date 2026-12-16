"use client";

import { useEffect, useState } from "react";

type Preferences={necessary:true;analytics:boolean;functional:boolean;marketing:boolean};
const STORAGE_KEY="glamify-cookie-consent";
const CONSENT_VERSION="1";

export function CookieConsent(){
  const [visible,setVisible]=useState(false);
  const [settings,setSettings]=useState(false);
  const [preferences,setPreferences]=useState<Preferences>({necessary:true,analytics:false,functional:false,marketing:false});

  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
      if(!saved||saved.version!==CONSENT_VERSION) setVisible(true);
      else setPreferences(saved.preferences);
    }catch{setVisible(true);}
  },[]);

  const save=async (next:Preferences)=>{
    setPreferences(next);setVisible(false);setSettings(false);
    const identifier=crypto.randomUUID();
    try{
      localStorage.setItem(STORAGE_KEY,JSON.stringify({version:CONSENT_VERSION,preferences:next,updatedAt:new Date().toISOString()}));
      await fetch("/api/cookie-consent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...next,consentIdentifier:identifier,consentVersion:CONSENT_VERSION})});
    }catch{}
  };

  if(!visible)return null;
  return <div className="cookie-consent-backdrop">
    {settings?<section className="cookie-preferences" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title">
      <div className="cookie-preferences-heading"><div><p>COOKIE SETTINGS</p><h2 id="cookie-settings-title">Choose your preferences</h2></div><button type="button" onClick={()=>setSettings(false)} aria-label="Close cookie settings">×</button></div>
      <div className="cookie-category"><div><strong>Essential</strong><p>Necessary for shopping cart, security and core checkout functionality.</p></div><span>Always on</span></div>
      {(["analytics","functional","marketing"] as const).map(key=><label className="cookie-category" key={key}><div><strong>{key[0].toUpperCase()+key.slice(1)}</strong><p>{key==="analytics"?"Website traffic and performance measurement.":key==="functional"?"Preferences and shopping experience enhancements.":"Advertising measurement and marketing attribution."}</p></div><input type="checkbox" checked={preferences[key]} onChange={event=>setPreferences({...preferences,[key]:event.target.checked})}/></label>)}
      <div className="cookie-actions"><button type="button" className="cookie-secondary" onClick={()=>save({necessary:true,analytics:false,functional:false,marketing:false})}>Reject non-essential</button><button type="button" className="cookie-primary" onClick={()=>save(preferences)}>Save preferences</button></div>
    </section>:<section className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <div><p>YOUR PRIVACY MATTERS</p><h2>Cookies, explained.</h2><p>We use cookies to keep GlamifyBeauty running smoothly and improve your shopping experience. Manage your choices at any time.</p></div>
      <div className="cookie-actions"><button type="button" className="cookie-primary" onClick={()=>save({necessary:true,analytics:true,functional:true,marketing:true})}>Accept all</button><button type="button" className="cookie-secondary" onClick={()=>save({necessary:true,analytics:false,functional:false,marketing:false})}>Reject non-essential</button><button type="button" className="cookie-settings-button" onClick={()=>setSettings(true)}>Cookie settings</button></div>
    </section>}
  </div>;
}
