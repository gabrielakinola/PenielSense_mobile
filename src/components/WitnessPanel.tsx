import {useState} from "react";
import {Alert,Pressable,Text,View} from "react-native";
import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {useThemeColors} from "@/src/hooks/use-theme-colors";
import {witnessInbox,outgoingWitnesses,witnessDecision,signWitnessed,type WitnessRow,type OutgoingWitness} from "@/src/services/emar.api";

type Action="ACCEPT"|"DECLINE"|"CANCEL"|"SIGN";
type Entry=WitnessRow|OutgoingWitness;
const labels={ACCEPT:"I witnessed this event",DECLINE:"Decline",CANCEL:"Withdraw request",SIGN:"Sign my MAR entry"};
function details(x:Entry){
  const r=x.review;
  return [r.resident+" · "+x.residentId.slice(-6)+" · room "+r.room,
    [r.medicine,r.strength,r.form,r.dose,r.route].filter(Boolean).join(" · "),
    "Requested by "+x.requesterName,"witnessName" in x?"Witness "+x.witnessName:"",
    "Scheduled "+r.scheduledAt,"Event "+r.administeredAt,r.outcome,r.reason,r.note,
    "Before "+r.stockBefore+" · used "+r.quantityUsed+" · after "+r.stockAfter,
    r.site?JSON.stringify(r.site):"","Expires "+new Date(x.expiresAt).toLocaleTimeString()].filter(Boolean).join("\n");
}
export function WitnessPanel({actor}:{actor:string}){
  const c=useThemeColors(),qc=useQueryClient();
  const [selected,set]=useState("");
  const q=useQuery<Entry[]>({queryKey:["emar","checks",actor],queryFn:async()=>{
    const [incoming,outgoing]=await Promise.all([witnessInbox(),outgoingWitnesses()]);
    return [...incoming,...outgoing];
  },retry:false,refetchInterval:10000});
  const m=useMutation({networkMode:"always",retry:false,mutationFn:async({item,action}:{item:Entry;action:Action})=>{
    if(Date.parse(item.expiresAt)<=Date.now())throw new Error("Expired");
    if(action==="SIGN"){
      if(!("status" in item) || item.status!=="ACCEPTED")throw new Error("Not accepted");
      const row=await signWitnessed(item.id);
      if(!row._id || row.residentId!==item.residentId || row.outcome!==item.review.outcome)throw new Error("Check history");
      return "MAR recorded · "+row._id.slice(-6);
    }
    const result=await witnessDecision(item.id,action);
    if(result.id!==item.id || result.status!==({ACCEPT:"ACCEPTED",DECLINE:"DECLINED",CANCEL:"CANCELLED"})[action])
      throw new Error("Check response");
    return "Request "+result.status.toLowerCase()+". No MAR entry submitted.";
  },onSuccess:async msg=>{set("");Alert.alert("Witness checks",msg);await qc.invalidateQueries({queryKey:["emar"]});},
  onError:()=>Alert.alert("Result unverified","Refresh and check requests and history before retrying. Nothing queued offline.")});
  return <View style={{marginBottom:14,padding:12,borderRadius:12,backgroundColor:c.surfaceElevated}}>
    <Pressable onPress={()=>void q.refetch()}><Text style={{color:c.primary,fontWeight:"700",padding:6}}>
      Witness checks · {q.isSuccess?q.data.length:"unavailable"} · Refresh
    </Text></Pressable>
    {q.isSuccess && q.data.map(item=>{
      const outgoing="status" in item;
      const actions:Action[]=outgoing?(item.status==="ACCEPTED"?["SIGN","CANCEL"]:item.status==="PENDING"?["CANCEL"]:[]):["ACCEPT","DECLINE"];
      return <View key={item.id}>
        <Pressable onPress={()=>set(selected===item.id?"":item.id)} style={{paddingVertical:12}}>
          <Text style={{color:c.text}}>{outgoing?item.status:"Check as witness"} · {item.review.resident} · {item.review.medicine} · {item.id.slice(-6)}</Text>
        </Pressable>
        {selected===item.id && <View>
          <Text style={{color:c.text}}>{details(item)}</Text>
          {actions.map(action=><Pressable key={action} disabled={m.isPending} style={{padding:14}}
            onPress={()=>Alert.alert(labels[action],details(item)+(action==="ACCEPT"?"\nOnly accept if you personally witnessed this exact event.":""),[
              {text:"Back",style:"cancel"},{text:labels[action],onPress:()=>m.mutate({item,action})}])}>
            <Text style={{color:c.primary,fontWeight:"700"}}>{labels[action]}</Text>
          </Pressable>)}
        </View>}
      </View>;
    })}
  </View>;
}
