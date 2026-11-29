"use client";
import { useActionState,useEffect,useRef,useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { submitConsultation } from "@/app/actions";
import { advisoryEngagements,advisoryServices,assess,diagnosticSchema,diagnosticSteps,type Diagnostic } from "@/domain/advisory";
import { engagementCopy,serviceCopy } from "@/domain/advisory-copy";
import { diagnosticGroups } from "@/domain/diagnostic-fields";
import { copy,type Locale } from "@/domain/catalog";
import { AssessmentSummary } from "./assessment-summary";
import { DraftText } from "./draft-text";

type InquiryProps = {locale:Locale;token:string;tracking:boolean;enabled:boolean;inboxEmail:string};

export function ConsultationForm({locale,token,tracking,enabled,inboxEmail,answers,service,engagement,opsPilot,onSaved}:{answers?:Diagnostic;service?:string;engagement?:string;opsPilot?:boolean;onSaved?:()=>void}&InquiryProps) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const [state,action,pending]=useActionState(submitConsultation,{ok:false,code:"",id:undefined as string|undefined});
  const [fields,setFields]=useState({name:"",email:"",company:"",service:service??"",engagement:engagement??"",message:""});
  const form=useRef<HTMLFormElement>(null);
  const audit=!answers&&service==="process-audit"&&engagement==="discovery";
  function edit(event:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) {
    const {name,value}=event.currentTarget;
    setFields(current=>({...current,[name]:value}));
  }
  const selectedService=advisoryServices.find(key=>key===fields.service);
  const selectedEngagement=advisoryEngagements.find(key=>key===fields.engagement);
  const subject=opsPilot?t("FluxClar Ops pilot inquiry","Cerere pentru un pilot FluxClar Ops"):selectedService==="process-audit"?t("blen. process audit request","Cerere de audit de proces blen."):t("blen. project inquiry","Cerere de proiect blen.");
  const body=[
    `${t("Contact name","Nume de contact")}: ${fields.name.trim()}`,
    `${t("Email","E-mail")}: ${fields.email.trim()}`,
    `${t("Company","Companie")}: ${fields.company.trim()}`,
    selectedService?`${t("Service","Serviciu")}: ${copy(locale,serviceCopy[selectedService].title)}`:"",
    selectedEngagement?`${t("Engagement","Colaborare")}: ${copy(locale,engagementCopy[selectedEngagement].title)}`:"",
    fields.message.trim()?`\r\n${fields.message.trim()}`:"",
  ].filter(Boolean).join("\r\n");
  const draft=`mailto:${inboxEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  useEffect(()=>{if(state.ok)onSaved?.();},[onSaved,state.ok]);
  if(state.ok)return <div className="glass form-panel stack" role="status"><h2>{answers?t("Test assessment saved locally","Evaluarea de test a fost salvată local"):audit?t("Test audit request saved","Cerere de audit de test salvată"):t("Test consultation request saved locally","Cererea de test a fost salvată local")}</h2>
    <p>{t("Saved in the local workspace. Reference","Salvată în spațiul local. Referință")}: <code className="advisory-reference">{state.id}</code></p>
    {tracking&&<Link className="button button-secondary" href={`/${locale}/dashboard/consulting`}>{t("Track your consultation","Urmărește consultația")}</Link>}
  </div>;
  return <form ref={form} action={enabled?action:undefined} method={enabled?undefined:"dialog"} onSubmit={enabled?undefined:event=>{event.preventDefault();window.location.href=draft;}} className="glass form-panel stack">
    {enabled&&<>
      <input type="hidden" name="locale" value={locale}/><input type="hidden" name="token" value={token}/>
      <input type="hidden" name="answers" value={answers?JSON.stringify(answers):""}/>
      <label hidden>Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    </>}
    <h2>{answers?t("Contact us about your assessment","Discută cu noi despre evaluare"):opsPilot?t("Describe the pilot you need","Descrie pilotul de care ai nevoie"):audit?t("Tell us about your process","Spune-ne despre procesul tău"):t("Request a process consultation","Solicită o consultație de proces")}</h2>
    <p>{t("The email draft includes your contact details, selected service, engagement and message. Review it in your email app and select Send.","Ciorna include datele de contact, serviciul ales, tipul colaborării și mesajul. Verific-o în aplicația de e-mail și apasă Trimite.")}{" "}{answers&&t("Assessment answers are not included. Add any details you want to share to the draft.","Răspunsurile evaluării nu sunt incluse. Adaugă în ciornă detaliile pe care vrei să le comunici.")}</p>
    <div className="form-grid"><label>{t("Contact name","Nume de contact")}<input name="name" value={fields.name} onChange={edit} maxLength={100} required autoComplete="name"/></label>
    <label>{t("Email","E-mail")}<input name="email" value={fields.email} onChange={edit} type="email" maxLength={160} required autoComplete="email"/></label></div>
    <label>{t("Company","Companie")} <small>{t("(optional)","(opțional)")}</small><input name="company" value={fields.company} onChange={edit} maxLength={120} autoComplete="organization"/></label>
    <label>{t("Consulting service","Serviciu de consultanță")}<select name="service" value={fields.service} onChange={edit}><option value="">{t("Help me choose","Ajută-mă să aleg")}</option>{advisoryServices.map(slug=><option key={slug} value={slug}>{copy(locale,serviceCopy[slug].title)}</option>)}</select></label>
    <label>{t("Type of engagement","Tipul colaborării")}<select name="engagement" value={fields.engagement} onChange={edit}><option value="">{t("To be discussed","De discutat")}</option>{advisoryEngagements.map(key=><option key={key} value={key}>{copy(locale,engagementCopy[key].title)}</option>)}</select></label>
    <label>{answers?t("Anything else? (optional)","Alte detalii (opțional)"):audit?t("What process would you like to audit?","Ce proces vrei să analizăm?"):t("What would you like to discuss?","Ce ai vrea să discutăm?")}<textarea name="message" value={fields.message} onChange={edit} rows={4} maxLength={1200} minLength={answers?undefined:10} required={!answers}/></label>
    <p>{t("Use anonymized examples. Keep passwords, access tokens, confidential files and sensitive personal information out of the message.","Folosește exemple anonimizate. Evită parolele, tokenurile de acces, fișierele confidențiale și datele personale sensibile în mesaj.")}</p>
    {enabled&&<p>{t("To test the form, use fictional data and save a test request in the local workspace.","Pentru a testa formularul, folosește date fictive și salvează o cerere de test în spațiul local.")}{" "}{answers&&t("The local test also saves all five steps of answers and the preliminary result.","Testul local salvează și răspunsurile din cei cinci pași, împreună cu evaluarea preliminară.")}</p>}
    <p><Link href={`/${locale}/privacy`}>{t("Privacy information","Informații privind confidențialitatea")}</Link></p>
    {state.code&&<p className="notice error" role="alert">{state.code==="rate"?t("Please wait before trying again.","Așteaptă înainte să încerci din nou."):state.code==="requestConflict"?t("This test request was already saved. Reload the page to start another one.","Cererea de test a fost deja salvată. Reîncarcă pagina pentru a începe alta."):t("The request could not be saved. Review the fields and try again.","Cererea nu a putut fi salvată. Verifică datele și încearcă din nou.")}</p>}
    <div className="button-row">
      <a className="button button-primary" href={draft} onClick={event=>{if(!form.current?.reportValidity())event.preventDefault();}}>{t("Open email draft","Deschide ciorna de e-mail")}<ArrowRight size={17}/></a>
      {enabled&&<button type="submit" className="button button-secondary" disabled={pending}>{pending?t("Saving…","Se salvează…"):answers?t("Save test assessment locally","Salvează evaluarea de test local"):audit?t("Save test audit request","Salvează cererea de audit de test"):t("Save test consultation request","Salvează cererea de consultație de test")}</button>}
    </div>
    <DraftText locale={locale} to={inboxEmail} subject={subject} body={body}/>
  </form>;
}

export function BusinessDiagnostic({locale,token,tracking,enabled,inboxEmail}:InquiryProps) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const [step,setStep]=useState(0);
  const [draft,setDraft]=useState<Record<string,unknown>>({});
  const [errors,setErrors]=useState<string[]>([]);
  const [answers,setAnswers]=useState<Diagnostic>();
  const [unsaved,setUnsaved]=useState(false);
  const form=useRef<HTMLFormElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const errorSummary=useRef<HTMLDivElement>(null);
  const group=diagnosticGroups[step];

  useEffect(()=>{
    if(!unsaved)return;
    let leaving=false;
    const unload=(event:BeforeUnloadEvent)=>{
      if(!leaving){event.preventDefault();event.returnValue="";}
    };
    const click=(event:MouseEvent)=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const anchor=event.target instanceof Element?event.target.closest("a[href]"):null;
      if(!(anchor instanceof HTMLAnchorElement)||anchor.target==="_blank"||anchor.hasAttribute("download"))return;
      const url=new URL(anchor.href,window.location.href);
      if(!["http:","https:"].includes(url.protocol)||(url.pathname===location.pathname&&url.search===location.search))return;
      if(event.shiftKey)return;
      const message=locale==="ro"?"Răspunsurile nesalvate se vor pierde dacă părăsești această pagină. Continui?":"Leaving this page will discard your unsaved answers. Continue?";
      if(!window.confirm(message)){event.preventDefault();event.stopPropagation();return;}
      leaving=true;
      window.setTimeout(()=>{leaving=false;},2500);
    };
    window.addEventListener("beforeunload",unload);
    document.addEventListener("click",click,true);
    return ()=>{window.removeEventListener("beforeunload",unload);document.removeEventListener("click",click,true);};
  },[locale,unsaved]);

  function readStage(){
    if(!form.current)return draft;
    const values=new FormData(form.current);
    return {...draft,...Object.fromEntries(group.fields.map(field=>[field.name,field.type==="checks"?values.getAll(field.name):values.get(field.name)]))};
  }
  function move(next:number){
    setDraft(readStage());
    setStep(next);
    setErrors([]);
    requestAnimationFrame(()=>heading.current?.focus());
  }
  function reset(){
    form.current?.reset();
    setStep(0);
    setDraft({});
    setAnswers(undefined);
    setErrors([]);
    setUnsaved(false);
    requestAnimationFrame(()=>heading.current?.focus());
  }

  if(answers){
    const result=assess(answers);
    return <div className="inquiry-layout diagnostic-layout">
      <section className="glass form-panel stack"><h2 tabIndex={-1} ref={heading}>{t("Your assessment","Evaluarea ta")}</h2><AssessmentSummary locale={locale} answers={answers} result={result}/>
        <div className="button-row"><button type="button" className="button button-secondary" onClick={()=>{setAnswers(undefined);move(4);setUnsaved(true);}}>{t("Edit my answers","Editează răspunsurile")}</button><button type="button" className="text-link" onClick={reset}>{t("Clear answers","Șterge răspunsurile")}</button><Link href={"/"+locale+"/consulting/"+result.recommended}>{t("Explore the recommended service","Vezi serviciul recomandat")}</Link></div>
      </section>
      <ConsultationForm locale={locale} token={token} tracking={tracking} enabled={enabled} inboxEmail={inboxEmail} answers={answers} service={result.recommended} onSaved={()=>setUnsaved(false)}/>
    </div>;
  }

  return <div className="diagnostic-layout diagnostic-wizard">
    <ol className="diagnostic-steps" aria-label={t("Diagnostic progress","Progresul diagnosticului")}>
      {diagnosticGroups.map((item,index)=><li key={item.title[0]} aria-current={index===step?"step":undefined}>
        <span className="mono" aria-hidden>{String(index+1).padStart(2,"0")}</span>
        {index<step?<button type="button" className="text-link" onClick={()=>move(index)}>{copy(locale,item.title)}<small>{t("Completed","Finalizat")}</small></button>:<strong>{copy(locale,item.title)}</strong>}
      </li>)}
    </ol>
    <div className="glass form-panel stack diagnostic-paper">
      <p className="step-count">{t("Step","Pasul")} {step+1} {t("of","din")} {diagnosticGroups.length}</p>
      <progress aria-label={t("Current diagnostic step","Pasul curent al diagnosticului")} value={step+1} max={diagnosticGroups.length}/>
      <h2 tabIndex={-1} ref={heading}>{copy(locale,group.title)}</h2>
      <noscript><p>{t("Enable JavaScript to calculate the assessment in this browser.","Activează JavaScript pentru a calcula evaluarea în acest browser.")}</p></noscript>
      <form key={step} ref={form} method="dialog" className="stack" noValidate onChange={()=>setUnsaved(true)} onSubmit={event=>{
        event.preventDefault();
        const next=readStage();
        setDraft(next);
        const check=diagnosticSteps[step].safeParse(next);
        if(!check.success){
          setErrors([...new Set(check.error.issues.map(issue=>String(issue.path[0])))]);
          requestAnimationFrame(()=>errorSummary.current?.focus());
          return;
        }
        if(step<diagnosticGroups.length-1){move(step+1);return;}
        const complete=diagnosticSchema.safeParse(next);
        if(complete.success){setAnswers(complete.data);requestAnimationFrame(()=>heading.current?.focus());}
      }}>
        {errors.length>0&&<div className="notice error" role="alert" tabIndex={-1} ref={errorSummary}>
          <strong>{t("Complete or check these fields","Completează sau verifică aceste câmpuri")}</strong>
          <ul>{group.fields.filter(field=>errors.includes(field.name)).map(field=><li key={field.name}><a href={"#diagnostic-"+field.name} onClick={event=>{
            event.preventDefault();
            document.getElementById("diagnostic-"+field.name)?.focus();
          }}>{copy(locale,field.label)}</a></li>)}</ul>
        </div>}
        <p className="muted">{t("All fields in this step are required.","Toate câmpurile din acest pas sunt obligatorii.")}</p>
        {group.fields.map(field=>{
          const previous=draft[field.name];
          const label=copy(locale,field.label);
          const invalid=errors.includes(field.name);
          const id="diagnostic-"+field.name;
          const invalidProps={"aria-invalid":invalid||undefined,"aria-describedby":invalid?id+"-error":undefined};
          const inline=invalid&&<span className="field-error" id={id+"-error"}>{field.type==="checks"?t("Select at least one option.","Alege cel puțin o opțiune."):t("Enter or select a valid value.","Introdu sau alege o valoare validă.")}</span>;
          if(field.type==="checks")return <fieldset key={field.name} className="diagnostic-options" {...invalidProps}><legend>{label}</legend>
            {Object.entries(field.options??{}).map(([value,option],index)=><label className="glass" key={value}><input id={index===0?id:undefined} name={field.name} type="checkbox" value={value} defaultChecked={Array.isArray(previous)&&previous.includes(value)} {...invalidProps}/>{copy(locale,option)}</label>)}
            {inline}
          </fieldset>;
          return <label key={field.name} htmlFor={id}>{label}{field.type==="textarea"?<textarea id={id} name={field.name} defaultValue={String(previous??"")} maxLength={field.max} rows={3} required {...invalidProps}/>:field.options?<select id={id} name={field.name} defaultValue={String(previous??"")} required {...invalidProps}>
            <option value="" disabled>{t("Choose an option","Alege o opțiune")}</option>{Object.entries(field.options).map(([value,option])=><option key={value} value={value}>{copy(locale,option)}</option>)}
          </select>:<input id={id} name={field.name} type={field.type==="number"?"number":"text"} min={field.type==="number"?1:undefined} max={field.type==="number"?field.max:undefined} maxLength={field.type==="number"?undefined:field.max} defaultValue={String(previous??"")} required {...invalidProps}/>}
          {inline}</label>;
        })}
        <div className="button-row">{step>0&&<button type="button" className="button button-secondary" onClick={()=>move(step-1)}>{t("Back","Înapoi")}</button>}
          <button className="button button-primary">{step===diagnosticGroups.length-1?t("View my assessment","Vezi evaluarea"):t("Continue","Continuă")}<ArrowRight size={17} aria-hidden/></button>
          {unsaved&&<button type="button" className="text-link" onClick={reset}>{t("Clear answers","Șterge răspunsurile")}</button>}</div>
      </form>
    </div>
  </div>;
}
