"use client";

import { useEffect, useState } from "react";

export function AppLoader() {
  const [visible,setVisible]=useState(true);

  useEffect(()=>{
    let fallbackTimer:number|undefined;
    let minimumTimer:number|undefined;
    let loaded=false;

    const finish=()=>{
      loaded=true;
      if(minimumTimer===undefined) {
        minimumTimer=window.setTimeout(()=>setVisible(false),650);
      }
    };

    if(document.readyState==="complete") {
      finish();
    } else {
      window.addEventListener("load",finish,{once:true});
      fallbackTimer=window.setTimeout(()=>{
        if(!loaded) finish();
      },2500);
    }

    return ()=>{
      window.removeEventListener("load",finish);
      if(fallbackTimer!==undefined) window.clearTimeout(fallbackTimer);
      if(minimumTimer!==undefined) window.clearTimeout(minimumTimer);
    };
  },[]);

  if(!visible) return null;

  return (
    <div className="app-loading" role="status" aria-live="polite" aria-label="Loading GlamifyBeauty">
      <div className="app-loading-brand">
        <span className="app-loading-mark" aria-hidden="true">G</span>
        <p>GLAMIFY<span>BEAUTY</span></p>
      </div>
      <div className="app-loading-line" aria-hidden="true">
        <span/>
      </div>
    </div>
  );
}
