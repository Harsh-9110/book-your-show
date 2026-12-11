let token='';
export function setToken(value:string){token=value;}
export class ApiError extends Error{constructor(message:string,public status:number,public code:string){super(message);}}
export async function api<T>(path:string,method='GET',body?:unknown):Promise<T>{
 const response=await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}${path}`,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 if(response.status===204)return undefined as T;
 const data=await response.json();
 if(!response.ok)throw new ApiError(data.error?.message || 'Unable to complete this request. Please try again.',response.status,data.error?.code || 'UNKNOWN');
 return data;
}
