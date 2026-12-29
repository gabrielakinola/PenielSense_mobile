import { careHomeApiClient } from "@/src/lib/api-client";
import type { ApiSuccessEnvelope } from "@/src/types/auth.types";
import type {
  MedicationAdministration,
  MedicationApplicationSite,
  MedicationOutcome,
  MedicationRounds,
  MedicationStockMovement,
  MedicationWitness,
} from "@/src/types/emar.types";
const base = "/carehome/emar";
export async function getMedicationRounds(date?: string) {
  const { data } = await careHomeApiClient.get<
    ApiSuccessEnvelope<MedicationRounds>
  >(`${base}/rounds`, { params: { date } });
  return data.data;
}
export async function getMedicationWitnesses() {
  const { data } = await careHomeApiClient.get<
    ApiSuccessEnvelope<MedicationWitness[]>
  >(`${base}/witnesses`);
  return data.data;
}
export async function getMedicationStock(orderId: string) {
  const { data } = await careHomeApiClient.get<
    ApiSuccessEnvelope<MedicationStockMovement[]>
  >(`${base}/orders/${orderId}/stock`);
  return data.data;
}
export async function getResidentMedicationHistory(
  residentId: string,
  from?: string,
  to?: string,
) {
  const { data } = await careHomeApiClient.get<
    ApiSuccessEnvelope<MedicationAdministration[]>
  >(`${base}/residents/${residentId}/history`, { params: { from, to } });
  return data.data;
}
export async function recordMedicationAdministration(
  orderId: string,
  payload: {
    slotKey: string;
    scheduledAt: string;
    administeredAt?: string;
    outcome: MedicationOutcome;
    reason?: string;
    note?: string;
    witnessUserId?: string;
    expectedOrderVersion?: number;
    stockBefore?: number;
    quantityUsed?: number;
    stockAfter?: number;
    applicationSite?: MedicationApplicationSite;
  },
) {
  const { data } = await careHomeApiClient.post<
    ApiSuccessEnvelope<MedicationAdministration>
  >(`${base}/orders/${orderId}/administrations`, payload);
  return data.data;
}
export async function reviewPrnEffectiveness(
  id: string,
  effectiveness: string,
) {
  const { data } = await careHomeApiClient.patch<
    ApiSuccessEnvelope<MedicationAdministration>
  >(`${base}/administrations/${id}/effectiveness`, { effectiveness });
  return data.data;
}

export type WitnessStatus={id:string;status:"PENDING"|"ACCEPTED"|"DECLINED"|"CANCELLED"|"USED";expiresAt:string};
export type WitnessRow={id:string;requesterName:string;residentId:string;expiresAt:string;
  review:{resident:string;medicine:string;dose:string;outcome:string;[k:string]:unknown}};
export type WitnessOption={id:string;firstName:string;lastName:string};
export async function witnessOptions(){
  return (await careHomeApiClient.get<ApiSuccessEnvelope<WitnessOption[]>>(base+"/witnesses")).data.data;
}
export async function inviteWitness(order:string,body:Parameters<typeof recordMedicationAdministration>[1]){
  return (await careHomeApiClient.post<ApiSuccessEnvelope<WitnessStatus>>(base+"/orders/"+order+"/witness-requests",body)).data.data;
}
export async function witnessInbox(){
  return (await careHomeApiClient.get<ApiSuccessEnvelope<WitnessRow[]>>(base+"/witness-requests")).data.data;
}
export async function witnessStatus(id:string){
  return (await careHomeApiClient.get<ApiSuccessEnvelope<WitnessStatus>>(base+"/witness-requests/"+id)).data.data;
}
export async function witnessDecision(id:string,decision:"ACCEPT"|"DECLINE"|"CANCEL"){
  return (await careHomeApiClient.patch<ApiSuccessEnvelope<Pick<WitnessStatus,"id"|"status">>>(base+"/witness-requests/"+id,{decision})).data.data;
}

export type OutgoingWitness=WitnessRow & WitnessStatus & {witnessName:string};
export async function outgoingWitnesses(){
  return (await careHomeApiClient.get<ApiSuccessEnvelope<OutgoingWitness[]>>(base+"/outgoing-witness-requests")).data.data;
}
export async function signWitnessed(id:string){
  return (await careHomeApiClient.post<ApiSuccessEnvelope<MedicationAdministration>>(base+"/witness-requests/"+id+"/sign",{})).data.data;
}
