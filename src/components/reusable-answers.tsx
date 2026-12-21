import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reusableKeys, type ReusableKey } from "../../worker/src/application/profile-facts";

export function ReusableAnswers({userId,refresh}:{userId:string;refresh:()=>Promise<unknown>}) {
  const [open,setOpen]=useState(false);
  const [message,setMessage]=useState("");
  const [edits,setEdits]=useState<Partial<Record<ReusableKey,string>>>({});
  const saved=useQuery({
    queryKey:["reusable-answers",userId],enabled:open,
    queryFn:async()=>{
      const {data,error}=await supabase.from("application_answers").select("canonical_key,text_value")
        .eq("user_id",userId).eq("user_confirmed",true).in("canonical_key",[...reusableKeys]);
      if(error)throw error;
      return Object.fromEntries(data.map(row=>[row.canonical_key,row.text_value??""]));
    }
  });
  const save=useMutation({
    mutationFn:async()=>{
      const rows=reusableKeys.filter(k=>edits[k]!==undefined).map(k=>{
        const value=edits[k]!.trim();
        return {user_id:userId,canonical_key:k,answer_type:"text" as const,text_value:value||null,user_confirmed:!!value,boolean_value:null,numeric_value:null};
      });
      if(!rows.length)return;
      const {error}=await supabase.from("application_answers").upsert(rows,{onConflict:"user_id,canonical_key"});
      if(error)throw error;
    },
    onSuccess:async()=>{
      await Promise.all([saved.refetch(),refresh()]);
      setEdits({});setOpen(false);setMessage("Preferencias guardadas. Revisá los puestos antes de seleccionarlos.");
    }
  });
  function bind(key:ReusableKey){
    return {value:edits[key]??saved.data?.[key]??"",onChange:(e:{target:{value:string}})=>{
      const v=e.target.value;
      setEdits(old=>({...old,[key]:v}));
    }};
  }
  return <section className="mt-6 rounded-xl border border-border p-4">
    <button type="button" className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium" aria-expanded={open}
      disabled={save.isPending} onClick={()=>{setMessage("");setOpen(!open)}}>
      <span>Respuestas para varias vacantes</span><span className="text-primary">{open?"Cerrar":"Configurar"}</span>
    </button>
    {message&&<p role="status" className="mt-2 text-sm">{message}</p>}
    {open&&<div className="mt-3 space-y-4 text-sm">
      <p>Aplica usará lo que guardes en los formularios compatibles. Cada respuesta es opcional. Dejala en blanco y guardá para dejar de reutilizarla.</p>
      {saved.isError?<p role="alert">No se pudieron cargar las respuestas. <button onClick={()=>void saved.refetch()}>Reintentar</button></p>:!saved.data?<p>Cargando…</p>:
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-4 md:grid-cols-3">
        <label>Nombre que preferís usar<Input className="mt-2" maxLength={60} placeholder="Opcional" {...bind("memory:preferred")}/></label>
        <label>Inglés según el MCER<select className="sheet-select mt-2 w-full" {...bind("memory:english")}>
          <option value="">Preguntarme</option>{["A1","A2","B1","B2","C1","C2"].map(level=><option key={level}>{level}</option>)}
        </select></label>
        <label>¿Trabajaste en una agencia de marketing digital?<select className="sheet-select mt-2 w-full" {...bind("memory:agency")}>
          <option value="">Preguntarme</option><option value="yes">Sí</option><option value="no">No</option>
        </select></label>
      </fieldset>}
      <p className="text-xs text-muted-foreground">Esto no envía tu CV ni cambia las respuestas que ya confirmaste para un puesto. Sueldo y permisos de trabajo se revisan por vacante.</p>
      {save.isError&&<p role="alert">No se guardaron los cambios. Volvé a intentar.</p>}
      <Button type="button" size="sm" disabled={!saved.data||saved.isError||save.isPending||!Object.keys(edits).length} onClick={()=>save.mutate()}>{save.isPending?"Guardando…":"Guardar para próximas vacantes"}</Button>
    </div>}
  </section>
}
