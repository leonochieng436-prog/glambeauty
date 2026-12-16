import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request:Request){
  try{
    const body=await request.json();
    const identifier=typeof body.consentIdentifier==="string"?body.consentIdentifier.slice(0,128):"";
    if(!identifier) return NextResponse.json({error:"Consent identifier is required."},{status:400});
    await db.cookieConsent.create({data:{
      consentIdentifier:identifier,
      necessary:true,
      analytics:body.analytics===true,
      functional:body.functional===true,
      marketing:body.marketing===true,
      consentVersion:typeof body.consentVersion==="string"?body.consentVersion.slice(0,20):"1"
    }});
    return NextResponse.json({saved:true});
  }catch(error){
    console.error("Cookie consent could not be saved.",error);
    return NextResponse.json({error:"Consent could not be saved."},{status:500});
  }
}
