"use client";

import { useRef } from "react";

export function PolicyEditor({name="content",defaultValue=""}:{name?:string;defaultValue?:string}){
  const area=useRef<HTMLTextAreaElement>(null);
  const format=(tag:string)=>{
    const input=area.current;if(!input)return;
    const start=input.selectionStart,end=input.selectionEnd;
    const selected=input.value.slice(start,end)||"text";
    let replacement="";
    if(tag==="h2") replacement=`<h2 id="section-${Date.now()}">${selected}</h2>`;
    else if(tag==="p") replacement=`<p>${selected}</p>`;
    else if(tag==="bold") replacement=`<strong>${selected}</strong>`;
    else if(tag==="list") replacement=`<ul>\n  <li>${selected}</li>\n</ul>`;
    else if(tag==="link") replacement=`<a href="/">${selected}</a>`;
    else return;
    input.setRangeText(replacement,start,end,"end");
    input.dispatchEvent(new Event("input",{bubbles:true}));
  };
  return <div className="policy-editor">
    <div className="policy-editor-toolbar" aria-label="Policy formatting">
      <button type="button" onClick={()=>format("h2")}>Heading</button>
      <button type="button" onClick={()=>format("p")}>Paragraph</button>
      <button type="button" onClick={()=>format("bold")}><strong>Bold</strong></button>
      <button type="button" onClick={()=>format("list")}>List</button>
      <button type="button" onClick={()=>format("link")}>Link</button>
    </div>
    <textarea ref={area} name={name} defaultValue={defaultValue} className="policy-editor-area" required/>
  </div>;
}
