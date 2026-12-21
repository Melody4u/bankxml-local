(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const c of a.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&n(c)}).observe(document,{childList:!0,subtree:!0});function r(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=r(s);fetch(s.href,a)}})();function Vt(e){return e.includes("&")?e.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g,(t,r)=>{switch(r){case"amp":return"&";case"lt":return"<";case"gt":return">";case"quot":return'"';case"apos":return"'";default:if(r.startsWith("#x")){const n=parseInt(r.slice(2),16);return Number.isFinite(n)?String.fromCodePoint(n):t}if(r.startsWith("#")){const n=parseInt(r.slice(1),10);return Number.isFinite(n)?String.fromCodePoint(n):t}return t}}):e}function Ie(e){const t=e.indexOf(":");return t>=0?e.slice(t+1):e}function Oe(e,t){const r=/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;let n;for(;(n=r.exec(e))!==null;){const s=n[1],a=Vt(n[2]!==void 0?n[2]:n[3]??"");s==="xmlns"||s.startsWith("xmlns:")?(s==="xmlns"||t["@_xmlns"]===void 0)&&(t["@_xmlns"]=a):t[`@_${Ie(s)}`]=a}}function Tt(e,t,r){const n=e[t];n===void 0?e[t]=r:Array.isArray(n)?n.push(r):e[t]=[n,r]}function we(e){const t=e.charCodeAt(0)===65279?e.slice(1):e,r=t.length,n={},s=[];let a=0;for(;a<r;){const c=t.indexOf("<",a);if(c===-1){if(s.length>0&&a<r){const D=t.slice(a);D.trim().length>0&&s[s.length-1].textParts.push(Vt(D))}break}if(c>a&&s.length>0){const D=t.slice(a,c);D.trim().length>0&&s[s.length-1].textParts.push(Vt(D))}if(t.startsWith("<!--",c)){const D=t.indexOf("-->",c+4);a=D===-1?r:D+3;continue}if(t.startsWith("<![CDATA[",c)){const D=t.indexOf("]]>",c+9),h=D===-1?t.slice(c+9):t.slice(c+9,D);s.length>0&&h.length>0&&s[s.length-1].textParts.push(h),a=D===-1?r:D+3;continue}if(t.startsWith("<?",c)){const D=t.indexOf("?>",c+2);a=D===-1?r:D+2;continue}if(t.startsWith("<!",c)){let D=c+2,h=0,y=null;for(;D<r;){const I=t[D];if(y)I===y&&(y=null);else if(I==='"'||I==="'")y=I;else if(I==="[")h+=1;else if(I==="]")h>0&&(h-=1);else if(I===">"&&h===0){D+=1;break}D+=1}a=D;continue}let d=c+1,l=null;for(;d<r;){const D=t[d];if(l)D===l&&(l=null);else if(D==='"'||D==="'")l=D;else if(D===">")break;d+=1}if(d>=r)break;const o=t.slice(c+1,d).trim();if(a=d+1,!o)continue;if(o[0]==="/"){const D=s.pop();if(!D)continue;const h=D.textParts.join("").trim();let y;!D.hasChildElements&&!D.hasAttrs?y=h:(h.length>0&&(D.node["#text"]=h),y=D.node),s.length>0?(s[s.length-1].hasChildElements=!0,Tt(s[s.length-1].node,D.tag,y)):Tt(n,D.tag,y);continue}const i=o[o.length-1]==="/",u=i?o.slice(0,-1).trim():o,f=u.search(/\s/),g=f===-1?u:u.slice(0,f),v=f===-1?"":u.slice(f+1),A=Ie(g),p={},b=v.length>0&&v.includes("=");if(b&&Oe(v,p),i){const D=b?p:"";s.length>0?(s[s.length-1].hasChildElements=!0,Tt(s[s.length-1].node,A,D)):Tt(n,A,D)}else s.push({tag:A,node:p,hasAttrs:b,hasChildElements:!1,textParts:[]})}for(;s.length>0;){const c=s.pop(),d=c.textParts.join("").trim(),l=!c.hasChildElements&&!c.hasAttrs?d:(d.length>0&&(c.node["#text"]=d),c.node);s.length>0?(s[s.length-1].hasChildElements=!0,Tt(s[s.length-1].node,c.tag,l)):Tt(n,c.tag,l)}return n}function nt(e){return e==null?[]:Array.isArray(e)?e:[e]}function se(e){const t=e instanceof Uint8Array?e:new Uint8Array(e);try{return{text:new TextDecoder("utf-8",{fatal:!0}).decode(t),encoding:"UTF-8"}}catch{return{text:new TextDecoder("windows-1252").decode(t),encoding:"Windows-1252"}}}function rt(e){if(e==null)return 0;let t=String(e).trim();if(!t)return 0;t=t.replace(/[A-Za-z€$£¥CHF\s\u00A0]/g,"");let r=!1;if(t.startsWith("(")&&t.endsWith(")")&&(r=!0,t=t.slice(1,-1)),t.startsWith("-")?(r=!r,t=t.slice(1)):t.startsWith("+")&&(t=t.slice(1)),t.endsWith("-")&&(r=!r,t=t.slice(0,-1)),t=t.replace(/[^0-9.,]/g,""),!t)return 0;const n=t.lastIndexOf(","),s=t.lastIndexOf(".");let a=t;if(n>-1&&s>-1)n>s?a=t.replace(/\./g,"").replace(",","."):a=t.replace(/,/g,"");else if(n>-1){const u=t.split(",");u.length===2&&u[1].length<=2?a=`${u[0]}.${u[1]}`:u.length===2&&u[1].length===3&&u[0].length>=1?a=`${u[0]}${u[1]}`:a=t.replace(/,/g,"")}else if(s>-1){const u=t.split(".");if(u.length>2){const f=u.pop();a=f.length<=2?`${u.join("")}.${f}`:`${u.join("")}${f}`}}const[c,d=""]=a.split("."),l=c.replace(/^0+/,"")||"0",o=(d+"00").slice(0,2);let i=Number(l)*100+Number(o);return d.length>2&&Number(d[2])>=5&&(i+=1),Number.isFinite(i)?r&&i!==0?-i:i:0}function Nt(e){return e/100}function K(e,t="."){const r=e<0,n=Math.abs(Math.trunc(e)),s=Math.floor(n/100),a=String(n%100).padStart(2,"0");return`${r?"-":""}${s}${t}${a}`}function ke(e){switch((e||"").toUpperCase()){case"EUR":return"€";case"USD":return"$";case"GBP":return"£";case"CHF":return"CHF ";case"JPY":return"¥";default:return e?`${e.toUpperCase()} `:""}}function J(e,t="EUR",r="en"){const n=e<0,s=Math.abs(Math.trunc(e)),a=String(Math.floor(s/100)),c=String(s%100).padStart(2,"0"),d=r==="de"?".":",",l=r==="de"?",":".",o=a.replace(/\B(?=(\d{3})+(?!\d))/g,d),i=ke(t);return`${n?"-":""}${i}${o}${l}${c}`}function wt(e,t,r,n){let s=0,a=0,c=0;for(const o of r){if(o.entryStatus==="PDNG"||o.entryStatus==="INFO"){c+=1;continue}o.amountCents>=0?s+=o.amountCents:a+=Math.abs(o.amountCents)}const d=c>0?` · ${c} PDNG excl.`:"";if(e!==null&&t!==null){const o=e+s-a,i=t-o,u=i===0?"MATCH":"MISMATCH",f=`OPBD ${J(e,n)} + CRDT ${J(s,n)} − DBIT ${J(a,n)} = ${J(o,n)} (CLBD ${J(t,n)}, Δ ${J(i,n)})${d}`;return{hasBalances:!0,openingBalanceCents:e,closingBalanceCents:t,totalCreditsCents:s,totalDebitsCents:a,computedClosingCents:o,deltaCents:i,pendingCount:c,status:u,formulaText:f}}const l=t!==null?` · LEDGERBAL ${J(t,n)}`:"";return{hasBalances:!1,openingBalanceCents:e,closingBalanceCents:t,totalCreditsCents:s,totalDebitsCents:a,computedClosingCents:null,deltaCents:null,pendingCount:c,status:"NO_BALANCE_TAG",formulaText:`CRDT ${J(s,n)} − DBIT ${J(a,n)}${l}${d}`}}function gt(e,t="AUTO"){if(!e)return"";const r=String(e).trim(),n=r.match(/^(\d{4})-(\d{2})-(\d{2})/);if(n)return`${n[1]}-${n[2]}-${n[3]}`;const s=r.match(/^(\d{4})(\d{2})(\d{2})/);if(s)return`${s[1]}-${s[2]}-${s[3]}`;const a=r.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);if(a)return`${a[3]}-${a[2].padStart(2,"0")}-${a[1].padStart(2,"0")}`;const c=r.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(c){const l=Number(c[1]),o=Number(c[2]),i=c[3];return t==="EU"||t==="AUTO"&&l>12&&o<=12?`${i}-${String(o).padStart(2,"0")}-${String(l).padStart(2,"0")}`:`${i}-${String(l).padStart(2,"0")}-${String(o).padStart(2,"0")}`}const d=r.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);if(d){const l=Number(d[1]),o=Number(d[2]),i=d[3];return t==="US"||t==="AUTO"&&o>12&&l<=12?`${i}-${String(l).padStart(2,"0")}-${String(o).padStart(2,"0")}`:`${i}-${String(o).padStart(2,"0")}-${String(l).padStart(2,"0")}`}return r}function N(e){if(e==null)return"";if(typeof e=="string"||typeof e=="number")return String(e).trim();if(typeof e=="object"){const t=e;if("#text"in t)return String(t["#text"]??"").trim()}return""}function xt(e,t){if(e==null)return{cents:0,currency:t};if(typeof e=="object"){const r=e,n=N(r),s=String(r["@_Ccy"]??r["@_ccy"]??t).trim()||t;return{cents:rt(n),currency:s}}return{cents:rt(String(e)),currency:t}}function Le(e,t){const r=String(e["@_xmlns"]??"");if(r){const s=r.match(/(camt\.\d{3}\.\d{3}\.\d{2}|pain\.\d{3}\.\d{3}\.\d{2})/i);return s?s[1].toLowerCase():r}const n=t.match(/(camt\.\d{3}\.\d{3}\.\d{2}|pain\.\d{3}\.\d{3}\.\d{2})/i);return n?n[1].toLowerCase():"ISO 20022 XML"}function Ue(e){const t=e.Sts;let r="";return typeof t=="string"?r=t.trim().toUpperCase():t&&typeof t=="object"&&(r=N(t.Cd).toUpperCase()),r==="PDNG"?"PDNG":r==="INFO"?"INFO":"BOOK"}function ve(e){if(!e||typeof e!="object")return"";const t=e,r=[];for(const n of nt(t.Ustrd)){const s=N(n);s&&r.push(s)}for(const n of nt(t.Strd))if(n&&typeof n=="object"){const s=n,a=s.CdtrRefInf,c=N(a?.Ref);c&&r.push(`REF:${c}`);const d=nt(s.AddtlRmtInf).map(N).filter(Boolean);r.push(...d)}return r.join(" | ").trim()}function Pe(e,t){if(!e)return{name:"",iban:""};const r=t==="CRDT"?e.Dbtr:e.Cdtr,n=t==="CRDT"?e.DbtrAcct:e.CdtrAcct,s=t==="CRDT"?e.Cdtr:e.Dbtr,a=t==="CRDT"?e.CdtrAcct:e.DbtrAcct,c=i=>{if(!i||typeof i!="object")return"";const u=i,f=N(u.Nm);if(f)return f;const g=u.Pty;return N(g?.Nm)},d=i=>{if(!i||typeof i!="object")return"";const u=i.Id;if(!u)return"";const f=N(u.IBAN);if(f)return f;const g=u.Othr;return N(g?.Id)},l=c(r)||c(s),o=d(n)||d(a);return{name:l,iban:o}}function Ve(e,t,r,n){const s=[],a=t.GrpHdr??{},c=N(a.MsgId)||e,d=nt(t.PmtInf),l=[];let o="",i="",u="EUR",f=0;for(const v of d){const p=v.DbtrAcct?.Id,b=N(p?.IBAN)||N(p?.Othr?.Id);!o&&b&&(o=b);const h=v.DbtrAgt?.FinInstnId,y=N(h?.BICFI)||N(h?.BIC);!i&&y&&(i=y);const I=gt(N(v.ReqdExctnDt)||N(v.ReqdExctnDt?.Dt)),R=nt(v.CdtTrfTxInf);for(const E of R){f+=1;const C=E.Amt,{cents:P,currency:T}=xt(C?.InstdAmt,u);T&&(u=T);const O=-Math.abs(P),x=E.PmtId,w=N(x?.EndToEndId),U=E.Cdtr,B=E.CdtrAcct?.Id;l.push({id:`${e}#${f}`,sourceFile:e,sourceFormat:"PAIN.001",accountId:b||o,bookingDate:I,valueDate:I,amount:Nt(O),amountCents:O,currency:T||u,direction:"DBIT",counterpartyName:N(U?.Nm),counterpartyIban:N(B?.IBAN),remittanceInfo:ve(E.RmtInf),endToEndId:w==="NOTPROVIDED"?"":w,isBatchChild:R.length>1,entryStatus:"BOOK"})}}s.push("PAIN.001 is a payment initiation file (no opening/closing balance tags).");const g=wt(null,null,l,u);return[{fileName:e,format:"PAIN.001",schemaVersion:r,accountId:o||"UNKNOWN",bankId:i,currency:u,statementId:c,transactions:l,audit:g,warnings:s,parseTimeMs:Math.round((performance.now()-n)*100)/100}]}function ae(e,t){const r=performance.now(),n=we(t),s=n.Document??n,a=Le(s,t);if(s.CstmrCdtTrfInitn)return Ve(e,s.CstmrCdtTrfInitn,a,r);let c="CAMT.053",d,l="Stmt";if(s.BkToCstmrStmt)c="CAMT.053",d=s.BkToCstmrStmt,l="Stmt";else if(s.BkToCstmrAcctRpt)c="CAMT.052",d=s.BkToCstmrAcctRpt,l="Rpt";else if(s.BkToCstmrDbtCdtNtfctn)c="CAMT.054",d=s.BkToCstmrDbtCdtNtfctn,l="Ntfctn";else throw new Error(`Unsupported ISO 20022 root element in "${e}".`);const o=d.GrpHdr??{},i=N(o.MsgId)||e,u=nt(d[l]),f=u.length>1,g=[];for(let v=0;v<u.length;v++){const A=u[v],p=v===0?r:performance.now(),b=f?`${e} [#${v+1}]`:e,D=[],h=[],y=N(A.Id)||i,I=A.Acct,R=I?.Id,E=N(R?.IBAN)||N(R?.Othr?.Id)||"UNKNOWN";let C=N(I?.Ccy)||"EUR";const P=N(I?.Ccy),O=I?.Svcr?.FinInstnId,x=N(O?.BICFI)||N(O?.BIC);let w=null,U=null;const V=nt(A.Bal);for(const X of V){const at=X.Tp?.CdOrPrtry,j=N(at?.Cd).toUpperCase(),{cents:z,currency:M}=xt(X.Amt,C);M&&!P&&(C=M);const ot=N(X.CdtDbtInd).toUpperCase()==="DBIT"?-Math.abs(z):Math.abs(z);(j==="OPBD"||j==="PRCD")&&w===null?w=ot:j==="CLBD"&&(U=ot)}let B=0,$=0;const H=nt(A.Ntry);for(const X of H){const k=Ue(X),j=N(X.CdtDbtInd).toUpperCase()==="DBIT"?"DBIT":"CRDT",{cents:z,currency:M}=xt(X.Amt,C);M&&(C=M);const et=X.BookgDt,ot=X.ValDt,Dt=gt(N(et?.Dt)||N(et?.DtTm)),St=gt(N(ot?.Dt)||N(ot?.DtTm)||Dt),vt=N(X.AddtlNtryInf),Bt=nt(X.NtryDtls),ct=[];for(const it of Bt){const Q=nt(it.TxDtls);ct.push(...Q)}if(ct.length>0){const it=ct.length>1;for(const Q of ct){B+=1,(k==="PDNG"||k==="INFO")&&($+=1);const Ct=N(Q.CdtDbtInd).toUpperCase(),kt=Ct==="DBIT"?"DBIT":Ct==="CRDT"?"CRDT":j,Jt=Q.Amt??Q.AmtDtls?.TxAmt?.Amt;let $t=0,Lt=M||C;if(Jt!==void 0){const re=xt(Jt,Lt);$t=re.cents,Lt=re.currency}else ct.length===1?$t=z:D.push(`Batch child missing Amt under entry ${vt||B}.`);const te=kt==="DBIT"?-Math.abs($t):Math.abs($t),xe=Q.Refs,ee=N(xe?.EndToEndId),ne=Pe(Q.RltdPties,kt),Me=ve(Q.RmtInf)||N(Q.AddtlTxInf)||vt;h.push({id:`${b}#${B}`,sourceFile:b,sourceFormat:c,accountId:E,bookingDate:Dt,valueDate:St,amount:Nt(te),amountCents:te,currency:Lt,direction:kt,counterpartyName:ne.name,counterpartyIban:ne.iban,remittanceInfo:Me,endToEndId:ee==="NOTPROVIDED"?"":ee,isBatchChild:it,entryStatus:k})}}else{B+=1,(k==="PDNG"||k==="INFO")&&($+=1);const it=j==="DBIT"?-Math.abs(z):Math.abs(z);h.push({id:`${b}#${B}`,sourceFile:b,sourceFormat:c,accountId:E,bookingDate:Dt,valueDate:St,amount:Nt(it),amountCents:it,currency:M||C,direction:j,counterpartyName:"",counterpartyIban:"",remittanceInfo:vt,endToEndId:N(X.AcctSvcrRef),entryStatus:k})}}$>0&&D.push(`Excluded ${$} pending/info (PDNG/INFO) item(s) from CLBD reconciliation.`);const Y=wt(w,U,h,C);g.push({fileName:b,format:c,schemaVersion:a,accountId:E,bankId:x,currency:C,statementId:y,transactions:h,audit:Y,warnings:D,parseTimeMs:Math.round((performance.now()-p)*100)/100})}return g}function Ce(e){if(!/^\d{6}$/.test(e))return e;const t=Number(e.slice(0,2));return`${t>=70?1900+t:2e3+t}-${e.slice(2,4)}-${e.slice(4,6)}`}function oe(e){const t=e.trim().match(/^([CD])(\d{6})([A-Z]{3})([0-9.,]+)$/);if(!t)return null;const r=t[1],n=Ce(t[2]),s=t[3],a=Math.abs(rt(t[4]));return{cents:r==="D"?-a:a,currency:s,date:n}}function Ge(e){const t=e.replace(/\r?\n/g,""),r=t.match(/^(\d{3})(\?\d{2}.*)$/);if(r){const n=r[1],s=r[2],a=new Map,c=/\?(\d{2})([^?]*)/g;let d;for(;(d=c.exec(s))!==null;)a.set(Number(d[1]),d[2]);const l=[a.get(32)??"",a.get(33)??""].join("").trim(),o=(a.get(31)??"").trim(),i=[];for(let p=20;p<=29;p++)a.has(p)&&i.push(a.get(p));for(let p=60;p<=63;p++)a.has(p)&&i.push(a.get(p));const u=i.join("").trim();let f="",g=u;const v=u.match(/EREF\+([^+]+?)(?=(?:KREF|MREF|CRED|SVWZ|ABWA|ABWE)\+|$)/);v&&(f=v[1].trim());const A=u.match(/SVWZ\+(.+?)(?=(?:ABWA|ABWE|KREF|MREF|CRED|EREF)\+|$)/);return A&&(g=A[1].trim()),{counterpartyName:l,counterpartyIban:o,remittanceInfo:g||u,endToEndId:f,gvcCode:n}}if(/\/(NAME|IBAN|REMI|EREF|CNTP)\//.test(t)){const n=l=>{const o=new RegExp(`/${l}/([^/]+)`,"i"),i=t.match(o);return i?i[1].trim():""},s=n("NAME")||n("CNTP"),a=n("IBAN"),c=n("REMI")||n("USTD"),d=n("EREF")||n("PREF");return{counterpartyName:s,counterpartyIban:a,remittanceInfo:c||t.trim(),endToEndId:d}}return{counterpartyName:"",counterpartyIban:"",remittanceInfo:t.replace(/\s+/g," ").trim(),endToEndId:""}}function Xe(e){const t=e.replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`),r=[];let n=[],s="",a=[];const c=()=>{s&&(n.push({tag:s,value:a.join(`
`).trim()}),s="",a=[])},d=()=>{c(),n.length>0&&(r.push(n),n=[])};for(const l of t){const o=l.match(/^:(\d{2}[A-Z]?):(.*)$/);o?(c(),o[1]==="20"&&n.some(i=>i.tag==="60F"||i.tag==="60M"||i.tag==="62F")&&d(),s=o[1],a=[o[2]]):l.trim()==="-"?d():s&&a.push(l)}return d(),r}function Ke(e,t){const r=performance.now(),n=Xe(t),s=n.length>1,a=[];for(let c=0;c<n.length;c++){const d=n[c],l=s?`${e} [#${c+1}]`:e,o=c===0?r:performance.now();let i="MT940",u=l,f="",g="EUR",v=null,A=null;const p=[],b=[];let D=0;for(let y=0;y<d.length;y++){const I=d[y];if(I.tag==="20"&&u===l&&I.value)u=I.value;else if(I.tag==="25"&&!f&&I.value)f=I.value.replace(/\s+/g,"");else if((I.tag==="60F"||I.tag==="60M")&&v===null){const R=oe(I.value);R&&(v=R.cents,g=R.currency)}else if(I.tag==="62F"||I.tag==="62M"){const R=oe(I.value);R&&(A=R.cents,g||(g=R.currency))}else if(I.tag==="34F")i="MT942";else if(I.tag==="61"){const R=I.value.replace(/\n/g,"").trim(),E=R.match(/^(\d{6})(\d{4})?(RC|RD|C|D)([A-Z])?([0-9]+,[0-9]{0,2}|[0-9]+\.[0-9]{0,2}|[0-9]+)([NFS][A-Z0-9]{3})(.*)$/);if(!E){p.push(`Unparsed :61: line: ${R}`);continue}D+=1;const C=Ce(E[1]);let P=C;if(E[2]){const $=Number(E[1].slice(2,4)),H=Number(C.slice(0,4)),Y=Number(E[2].slice(0,2)),X=E[2].slice(2,4);let k=H;$===12&&Y===1?k+=1:$===1&&Y===12&&(k-=1),P=`${k}-${E[2].slice(0,2)}-${X}`}const T=E[3],O=T==="D"||T==="RC",x=O?"DBIT":"CRDT",w=Math.abs(rt(E[5])),U=O?-w:w,V=E[7].split("//")[0].trim();let B={counterpartyName:"",counterpartyIban:"",remittanceInfo:"",endToEndId:""};y+1<d.length&&d[y+1].tag==="86"&&(B=Ge(d[y+1].value),y+=1),b.push({id:`${l}#${D}`,sourceFile:l,sourceFormat:i,accountId:f||"UNKNOWN",bookingDate:P,valueDate:C,amount:Nt(U),amountCents:U,currency:g,direction:x,counterpartyName:B.counterpartyName,counterpartyIban:B.counterpartyIban,remittanceInfo:B.remittanceInfo||(V==="NONREF"?"":V),endToEndId:B.endToEndId||(V==="NONREF"?"":V),gvcCode:B.gvcCode,entryStatus:"BOOK"})}}const h=wt(v,A,b,g);a.push({fileName:l,format:i,schemaVersion:"SWIFT MT940",accountId:f||"UNKNOWN",bankId:"",currency:g,statementId:u,transactions:b,audit:h,warnings:p,parseTimeMs:Math.round((performance.now()-o)*100)/100})}return a}function Z(e,t){const r=new RegExp(`<${t}>\\s*([^<\\r\\n]+)`,"i"),n=e.match(r);return n?n[1].replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').trim():""}function ze(e,t){const r=performance.now(),n=e.toLowerCase().split(".").pop()??"",s=n==="qbo"?"QBO":n==="qfx"?"QFX":"OFX",a=/^\s*<\?xml/i.test(t)||/<\?OFX/i.test(t),c=/<CCSTMTRS>|<CCACCTFROM>|<CREDITCARDMSGSRSV1>/i.test(t),d=`${a?"OFX 2.x XML":"OFX 1.x SGML"}${c?" · CC":""}`,l=(Z(t,"CURDEF")||"USD").toUpperCase(),o=Z(t,"BANKID")||Z(t,"INTU.BID")||(c?"CC":""),i=Z(t,"ACCTID")||"UNKNOWN",u=t.match(/<LEDGERBAL>([\s\S]*?)(?:<\/LEDGERBAL>|<AVAILBAL>|<\/STMTRS>|<\/CCSTMTRS>|$)/i),f=u?Z(u[1],"BALAMT"):"",g=f?rt(f):null,v=[],A=t.match(/<STMTTRN>[\s\S]*?(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|<LEDGERBAL>)/gi)??[];let p=0;for(const h of A){p+=1;const y=Z(h,"TRNAMT"),I=rt(y),R=I<0?"DBIT":"CRDT",E=gt(Z(h,"DTPOSTED")),C=gt(Z(h,"DTUSER"))||E,P=Z(h,"FITID"),T=Z(h,"NAME"),O=Z(h,"MEMO"),x=Z(h,"CHECKNUM"),w=Z(h,"TRNTYPE"),U=[O,x?`CHK:${x}`:"",!O&&w?w:""].filter(Boolean);v.push({id:`${e}#${P||p}`,sourceFile:e,sourceFormat:s,accountId:i,bookingDate:E,valueDate:C,amount:Nt(I),amountCents:I,currency:l,direction:R,counterpartyName:T,counterpartyIban:"",remittanceInfo:U.join(" · "),endToEndId:P,entryStatus:"BOOK"})}const b=[];g!==null&&b.push("OFX/QBO provides closing LEDGERBAL only (no opening balance tag).");const D=wt(null,g,v,l);return{fileName:e,format:s,schemaVersion:d,accountId:i,accountType:c?"CREDITCARD":"CHECKING",bankId:o,currency:l,statementId:i!=="UNKNOWN"?`${s}-${i.slice(-4)}`:e,transactions:v,audit:D,warnings:b,parseTimeMs:Math.round((performance.now()-r)*100)/100}}function _e(e,t){const r=t.replace(/^\uFEFF/,"").trim(),n=e.toLowerCase().split(".").pop()??"",s=r.slice(0,2e3);if(/BkToCstmrStmt|BkToCstmrAcctRpt|BkToCstmrDbtCdtNtfctn|CstmrCdtTrfInitn/i.test(s)||/urn:iso:std:iso:20022:tech:xsd:(camt|pain)/i.test(s))return ae(e,r);if(/OFXHEADER|<OFX>|<STMTTRN>|<CCSTMTRS>/i.test(s)||n==="ofx"||n==="qbo"||n==="qfx")return[ze(e,r)];if(/(^|\n):(?:20|60F|60M|61):/m.test(s)||n==="sta"||n==="mt940"||n==="m940"||n==="940")return Ke(e,r);if(n==="xml")return ae(e,r);throw new Error(`Could not detect bank format for "${e}". Supported: CAMT.053/052/054, PAIN.001, MT940/942, OFX/QBO/QFX.`)}var _=Uint8Array,q=Uint16Array,Ht=Int32Array,Wt=new _([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),jt=new _([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),ce=new _([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Te=function(e,t){for(var r=new q(31),n=0;n<31;++n)r[n]=t+=1<<e[n-1];for(var s=new Ht(r[30]),n=1;n<30;++n)for(var a=r[n];a<r[n+1];++a)s[a]=a-r[n]<<5|n;return{b:r,r:s}},ge=Te(Wt,2),He=ge.b,Gt=ge.r;He[28]=258,Gt[258]=28;var We=Te(jt,0),ie=We.r,Xt=new q(32768);for(var F=0;F<32768;++F){var lt=(F&43690)>>1|(F&21845)<<1;lt=(lt&52428)>>2|(lt&13107)<<2,lt=(lt&61680)>>4|(lt&3855)<<4,Xt[F]=((lt&65280)>>8|(lt&255)<<8)>>1}var yt=(function(e,t,r){for(var n=e.length,s=0,a=new q(t);s<n;++s)e[s]&&++a[e[s]-1];var c=new q(t);for(s=1;s<t;++s)c[s]=c[s-1]+a[s-1]<<1;var d;if(r){d=new q(1<<t);var l=15-t;for(s=0;s<n;++s)if(e[s])for(var o=s<<4|e[s],i=t-e[s],u=c[e[s]-1]++<<i,f=u|(1<<i)-1;u<=f;++u)d[Xt[u]>>l]=o}else for(d=new q(n),s=0;s<n;++s)e[s]&&(d[s]=Xt[c[e[s]-1]++]>>15-e[s]);return d}),It=new _(288);for(var F=0;F<144;++F)It[F]=8;for(var F=144;F<256;++F)It[F]=9;for(var F=256;F<280;++F)It[F]=7;for(var F=280;F<288;++F)It[F]=8;var Ot=new _(32);for(var F=0;F<32;++F)Ot[F]=5;var je=yt(It,9,0),Ye=yt(Ot,5,0),he=function(e){return(e+7)/8|0},Ee=function(e,t,r){return(r==null||r>e.length)&&(r=e.length),new _(e.subarray(t,r))},Qe=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],ht=function(e,t,r){var n=new Error(t||Qe[e]);if(n.code=e,Error.captureStackTrace&&Error.captureStackTrace(n,ht),!r)throw n;return n},st=function(e,t,r){r<<=t&7;var n=t/8|0;e[n]|=r,e[n+1]|=r>>8},Et=function(e,t,r){r<<=t&7;var n=t/8|0;e[n]|=r,e[n+1]|=r>>8,e[n+2]|=r>>16},Ut=function(e,t){for(var r=[],n=0;n<e.length;++n)e[n]&&r.push({s:n,f:e[n]});var s=r.length,a=r.slice();if(s<=1){var c=s&&r[0].s,d=new _(c+1);return d[c]=1,{t:d,l:1}}r.sort(function(R,E){return R.f-E.f}),r.push({s:-1,f:25001});var l=r[0],o=r[1],i=0,u=1,f=2;for(r[0]={s:-1,f:l.f+o.f,l,r:o};u!=s-1;)l=r[r[i].f<r[f].f?i++:f++],o=r[i!=u&&r[i].f<r[f].f?i++:f++],r[u++]={s:-1,f:l.f+o.f,l,r:o};for(var g=a[0].s,n=1;n<s;++n)a[n].s>g&&(g=a[n].s);var v=new q(g+1),A=Kt(r[u-1],v,0);if(A>t){var n=0,p=0,b=A-t,D=1<<b;for(a.sort(function(E,C){return v[C.s]-v[E.s]||E.f-C.f});n<s;++n){var h=a[n].s;if(v[h]>t)p+=D-(1<<A-v[h]),v[h]=t;else break}for(p>>=b;p>0;){var y=a[n].s;v[y]<t?p-=1<<t-v[y]++-1:++n}for(;n>=0&&p;--n){var I=a[n].s;v[I]==t&&(--v[I],++p)}A=t}return{t:new _(v),l:A}},Kt=function(e,t,r){return e.s==-1?Math.max(Kt(e.l,t,r+1),Kt(e.r,t,r+1)):t[e.s]=r},le=function(e){for(var t=e.length;t&&!e[--t];);for(var r=new q(++t),n=0,s=e[0],a=1,c=function(l){r[n++]=l},d=1;d<=t;++d)if(e[d]==s&&d!=t)++a;else{if(!s&&a>2){for(;a>138;a-=138)c(32754);a>2&&(c(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(c(s),--a;a>6;a-=6)c(8304);a>2&&(c(a-3<<5|8208),a=0)}for(;a--;)c(s);a=1,s=e[d]}return{c:r.subarray(0,n),n:t}},At=function(e,t){for(var r=0,n=0;n<t.length;++n)r+=e[n]*t[n];return r},Ae=function(e,t,r){var n=r.length,s=he(t+2);e[s]=n,e[s+1]=n>>8,e[s+2]=e[s]^255,e[s+3]=e[s+1]^255;for(var a=0;a<n;++a)e[s+a+4]=r[a];return(s+4+n)*8},de=function(e,t,r,n,s,a,c,d,l,o,i){st(t,i++,r),++s[256];for(var u=Ut(s,15),f=u.t,g=u.l,v=Ut(a,15),A=v.t,p=v.l,b=le(f),D=b.c,h=b.n,y=le(A),I=y.c,R=y.n,E=new q(19),C=0;C<D.length;++C)++E[D[C]&31];for(var C=0;C<I.length;++C)++E[I[C]&31];for(var P=Ut(E,7),T=P.t,O=P.l,x=19;x>4&&!T[ce[x-1]];--x);var w=o+5<<3,U=At(s,It)+At(a,Ot)+c,V=At(s,f)+At(a,A)+c+14+3*x+At(E,T)+2*E[16]+3*E[17]+7*E[18];if(l>=0&&w<=U&&w<=V)return Ae(t,i,e.subarray(l,l+o));var B,$,H,Y;if(st(t,i,1+(V<U)),i+=2,V<U){B=yt(f,g,0),$=f,H=yt(A,p,0),Y=A;var X=yt(T,O,0);st(t,i,h-257),st(t,i+5,R-1),st(t,i+10,x-4),i+=14;for(var C=0;C<x;++C)st(t,i+3*C,T[ce[C]]);i+=3*x;for(var k=[D,I],at=0;at<2;++at)for(var j=k[at],C=0;C<j.length;++C){var z=j[C]&31;st(t,i,X[z]),i+=T[z],z>15&&(st(t,i,j[C]>>5&127),i+=j[C]>>12)}}else B=je,$=It,H=Ye,Y=Ot;for(var C=0;C<d;++C){var M=n[C];if(M>255){var z=M>>18&31;Et(t,i,B[z+257]),i+=$[z+257],z>7&&(st(t,i,M>>23&31),i+=Wt[z]);var et=M&31;Et(t,i,H[et]),i+=Y[et],et>3&&(Et(t,i,M>>5&8191),i+=jt[et])}else Et(t,i,B[M]),i+=$[M]}return Et(t,i,B[256]),i+$[256]},Ze=new Ht([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),qe=new _(0),Je=function(e,t,r,n,s,a){var c=a.z==null?e.length:a.z,d=new _(n+c+5*(1+Math.ceil(c/7e3))+s),l=d.subarray(n,d.length-s),o=a.l,i=(a.r||0)&7,u=a.w||0;if(t){i&&(l[0]=a.r>>3);for(var f=Ze[t-1],g=f>>13,v=f&8191,A=(1<<r)-1,p=a.p||new q(32768),b=a.h||new q(A+1),D=Math.ceil(r/3),h=2*D,y=function(Ct){return(e[Ct]^e[Ct+1]<<D^e[Ct+2]<<h)&A},I=new Ht(25e3),R=new q(288),E=new q(32),C=0,P=0,T=a.i||0,O=0,x=u;T+2<c;++T){var w=y(T),U=T&32767,V=b[w];if(p[U]=V,b[w]=U,u<=T){var B=c-T;if((C>7e3||O>24576)&&(B>423||!o)){i=de(e,l,0,I,R,E,P,O,x,T-x,i),O=C=P=0,x=T;for(var $=0;$<286;++$)R[$]=0;for(var $=0;$<30;++$)E[$]=0}var H=2,Y=0,X=v,k=U-V&32767;if(B>2&&w==y(T-k))for(var at=Math.min(g,B)-1,j=Math.min(32767,T),z=Math.min(258,B);k<=j&&--X&&U!=V;){if(e[T+H]==e[T+H-k]){for(var M=0;M<z&&e[T+M]==e[T+M-k];++M);if(M>H){if(H=M,Y=k,M>at)break;for(var et=Math.min(k,M-2),ot=0,$=0;$<et;++$){var Dt=T-k+$&32767,St=p[Dt],vt=Dt-St&32767;vt>ot&&(ot=vt,V=Dt)}}}U=V,V=p[U],k+=U-V&32767}if(Y){I[O++]=268435456|Gt[H]<<18|ie[Y];var Bt=Gt[H]&31,ct=ie[Y]&31;P+=Wt[Bt]+jt[ct],++R[257+Bt],++E[ct],u=T+H,++C}else I[O++]=e[T],++R[e[T]]}}for(T=Math.max(T,u);T<c;++T)I[O++]=e[T],++R[e[T]];i=de(e,l,o,I,R,E,P,O,x,T-x,i),o||(a.r=i&7|l[i/8|0]<<3,i-=7,a.h=b,a.p=p,a.i=T)}else{for(var it=Math.max(c,u+o),T=u;T<it;T+=65535){var Q=T+65535;Q>=c&&(l[i/8|0]=o,Q=c),i=Ae(l,i+1,e.subarray(T,Q))}a.i=c}return Ee(d,0,n+he(i)+s)},tn=(function(){for(var e=new Int32Array(256),t=0;t<256;++t){for(var r=t,n=9;--n;)r=(r&1&&-306674912)^r>>>1;e[t]=r}return e})(),en=function(){var e=-1;return{p:function(t){for(var r=e,n=0;n<t.length;++n)r=tn[r&255^t[n]]^r>>>8;e=r},d:function(){return~e}}},nn=function(e,t,r,n,s){if(!s&&(s={l:1},t.dictionary)){var a=t.dictionary.subarray(-32768),c=new _(a.length+e.length);c.set(a),c.set(e,a.length),e=c,s.w=a.length}return Je(e,t.level==null?6:t.level,t.mem==null?s.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+t.mem,r,n,s)},Yt=function(e,t){var r={};for(var n in e)r[n]=e[n];for(var n in t)r[n]=t[n];return r},G=function(e,t,r){for(;r;++t)e[t]=r,r>>>=8},ft=function(e,t,r){for(;r;++t)r-=e[t]=r%256,r/=256};function rn(e,t){return nn(e,t||{},0,0)}var be=function(e,t,r,n){for(var s in e){var a=e[s],c=t+s,d=n;Array.isArray(a)&&(d=Yt(n,a[1]),a=a[0]),ArrayBuffer.isView(a)?r[c]=[a,d]:(r[c+="/"]=[new _(0),d],be(a,c,r,n))}},ue=typeof TextEncoder<"u"&&new TextEncoder,sn=typeof TextDecoder<"u"&&new TextDecoder,an=0;try{sn.decode(qe,{stream:!0}),an=1}catch{}function tt(e,t){var r;if(ue)return ue.encode(e);for(var n=e.length,s=new _(e.length+(e.length>>1)),a=0,c=function(o){s[a++]=o},r=0;r<n;++r){if(a+5>s.length){var d=new _(a+8+(n-r<<1));d.set(s),s=d}var l=e.charCodeAt(r);l<128||t?c(l):l<2048?(c(192|l>>6),c(128|l&63)):l>55295&&l<57344?(l=65536+((l&1023)<<10)|e.charCodeAt(++r)&1023,c(240|l>>18),c(128|l>>12&63),c(128|l>>6&63),c(128|l&63)):(c(224|l>>12),c(128|l>>6&63),c(128|l&63))}return Ee(s,0,a)}var ye=function(e){var t=0;if(e)for(var r in e){var n=e[r].length;t+=n+4}return t>65535&&ht(9),t},zt=function(e,t,r){return Math.max(e,t,r)>4294967295?r<0?20:28:0},me=function(e,t,r,n,s,a,c,d){var l=n.length,o=d&&d.length,i=r.extra,u=r.size;i&&i[1]&&ht(9),G(e,t,c>=0?33639248:67324752),t+=4,c>=0&&(e[t++]=20,e[t++]=r.os),e[t]=20,t+=2,e[t++]=r.flag<<1|(a<0&&8),e[t++]=s&&8,e[t++]=r.compression,e[t++]=r.compression>>8;var f=new Date(r.mtime==null?Date.now():r.mtime),g=f.getFullYear()-1980;if((g<0||g>119)&&ht(10),G(e,t,g<<25|f.getMonth()+1<<21|f.getDate()<<16|f.getHours()<<11|f.getMinutes()<<5|f.getSeconds()>>1),t+=4,a>=0){var v=zt(u,a,c);if(v){var A=new _(v-4);i=Yt(i||{},{1:A}),ft(A,0,u),ft(A,8,a),c>=0&&(ft(A,16,c),c=4294967295),u=a=4294967295}G(e,t,r.crc),G(e,t+4,a),G(e,t+8,u)}G(e,t+12,l),G(e,t+14,ye(i)),t+=16,c>=0&&(G(e,t,o),G(e,t+6,r.attrs),G(e,t+10,c),t+=14),e.set(n,t),t+=l;for(var p in i){var b=i[p],D=b.length;G(e,t,+p),G(e,t+2,D),e.set(b,t+4),t+=4+D}return o&&(e.set(d,t),t+=o),t},on=function(e,t){return e>65535||t>4294967295?98:22},cn=function(e,t,r,n,s,a){(n>65535||a>4294967295)&&(G(e,t,101075792),e[t+4]=44,e[t+12]=e[t+14]=45,ft(e,t+24,n),ft(e,t+32,n),ft(e,t+40,s),ft(e,t+48,a),G(e,t+56,117853008),ft(e,t+64,t+r),e[t+72]=1,n=65535,s=a=4294967295,t+=76),G(e,t,101010256),G(e,t+8,n),G(e,t+10,n),G(e,t+12,s),G(e,t+16,a)};function Qt(e,t){t||(t={});var r=Object.create(null),n=[];be(e,"",r,t);var s=0,a=0;for(var c in r){var d=r[c],l=d[0],o=d[1],i=o.level==0?0:8,u=tt(c),f=u.length,g=o.comment,v=g&&tt(g),A=v?v.length:0,p=ye(o.extra);f>65535&&ht(11),A>65535&&ht(15);var b=i?rn(l,o):l,D=b.length,h=en();h.p(l),n.push(Yt(o,{size:l.length,crc:h.d(),c:b,f:u,m:v,u:f!=c.length||v&&g.length!=A,o:s,compression:i}));var y=30+f+p+zt(l.length,D,-1)+D;a+=y+46+f+p+zt(l.length,D,s)+A,s+=y}for(var I=new _(a+on(n.length,s)),R=s,E=a-s,C=0;C<n.length;++C){var u=n[C];I.set(u.c,me(I,u.o,u,u.f,u.u,u.c.length,-1)),s=me(I,s,u,u.f,u.u,u.c.length,u.o,u.m)}return cn(I,s,0,n.length,E,R),I}function ln(e){return String(e??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function dn(e){let t=e,r="";for(;t>=0;)r=String.fromCharCode(t%26+65)+r,t=Math.floor(t/26)-1;return r}function fe(e,t){const r=t.map((s,a)=>`<col min="${a+1}" max="${a+1}" width="${s}" customWidth="1"/>`).join(""),n=e.map((s,a)=>{const c=a+1,d=a===0?' s="1"':"",l=s.map((o,i)=>{const u=`${dn(i)}${c}`;if(o.type==="num"&&Number.isFinite(o.value))return`<c r="${u}" t="n"${a===0?d:' s="2"'}><v>${o.value}</v></c>`;const f=ln(o.type==="str"?o.value:"");return`<c r="${u}" t="inlineStr"${d}><is><t xml:space="preserve">${f}</t></is></c>`}).join("");return`<row r="${c}">${l}</row>`}).join("");return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${r}</cols>
  <sheetData>${n}</sheetData>
</worksheet>`}function un(e){const t=e.flatMap(u=>u.transactions),r=[["Booking Date","Value Date","Direction","Amount","Currency","Counterparty","IBAN","Remittance Info","EndToEndId / FITID","Format","Account","Split-Batch","Source File"].map(u=>({type:"str",value:u}))];for(const u of t)r.push([{type:"str",value:u.bookingDate},{type:"str",value:u.valueDate},{type:"str",value:u.direction},{type:"num",value:Number(K(u.amountCents,"."))},{type:"str",value:u.currency},{type:"str",value:u.counterpartyName},{type:"str",value:u.counterpartyIban},{type:"str",value:u.remittanceInfo},{type:"str",value:u.endToEndId},{type:"str",value:u.sourceFormat},{type:"str",value:u.accountId},{type:"str",value:u.isBatchChild?"YES":""},{type:"str",value:u.sourceFile}]);const n=[["File Name","Format","Schema Version","Account / IBAN","Currency","Tx Count","Opening Balance","Total Credits","Total Debits","Computed Closing","Reported Closing","Delta","Audit Status","Parse Time (ms)"].map(u=>({type:"str",value:u}))];for(const u of e){const f=u.audit;n.push([{type:"str",value:u.fileName},{type:"str",value:u.format},{type:"str",value:u.schemaVersion},{type:"str",value:u.accountId},{type:"str",value:u.currency},{type:"num",value:u.transactions.length},f.openingBalanceCents!==null?{type:"num",value:Number(K(f.openingBalanceCents,"."))}:{type:"str",value:"N/A"},{type:"num",value:Number(K(f.totalCreditsCents,"."))},{type:"num",value:Number(K(-f.totalDebitsCents,"."))},f.computedClosingCents!==null?{type:"num",value:Number(K(f.computedClosingCents,"."))}:{type:"str",value:"N/A"},f.closingBalanceCents!==null?{type:"num",value:Number(K(f.closingBalanceCents,"."))}:{type:"str",value:"N/A"},f.deltaCents!==null?{type:"num",value:Number(K(f.deltaCents,"."))}:{type:"str",value:"N/A"},{type:"str",value:f.status},{type:"num",value:u.parseTimeMs}])}const s=fe(r,[13,13,10,14,9,26,28,42,22,11,24,11,30]),a=fe(n,[32,11,18,26,9,10,16,16,16,17,17,12,16,14]);return Qt({"[Content_Types].xml":tt(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`),"_rels/.rels":tt(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),"xl/workbook.xml":tt(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Transactions" sheetId="1" r:id="rId1"/>
    <sheet name="Balance_Audit" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`),"xl/_rels/workbook.xml.rels":tt(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),"xl/styles.xml":tt(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
</styleSheet>`),"xl/worksheets/sheet1.xml":tt(s),"xl/worksheets/sheet2.xml":tt(a)},{level:1})}function dt(e,t,r=!1){const n=String(e??"");return r?`"${n.replace(/"/g,'""')}"`:n.includes(t)||n.includes('"')||n.includes(`
`)||n.includes("\r")?`"${n.replace(/"/g,'""')}"`:n}function pe(e){const t=e.match(/^(\d{4})-(\d{2})-(\d{2})/);return t?`${t[3]}.${t[2]}.${t[1]}`:e}function mn(e){const t=e.match(/^(\d{4})-(\d{2})-(\d{2})/);return t?`${t[2]}/${t[3]}/${t[1]}`:e}function fn(e){const t=e.match(/^(\d{4})-(\d{2})-(\d{2})/);return t?`${t[3]}${t[2]}`:""}function pn(e){return e.replace(/-/g,"").slice(0,8)}function Zt(e,t){if(t==="datev_extf"){const d=e.map(p=>pn(p.bookingDate)).filter(p=>/^\d{8}$/.test(p)).sort(),l=d[0]??"20261201",o=d[d.length-1]??l,i=`${l.slice(0,4)}0101`,u=`${o}120000000`,f=(e[0]?.currency||"EUR").toUpperCase(),g=['"EXTF"',"700","21",'"Buchungsstapel"',"13",u,"",'"BX"','"BankXML"',"","10001","10001",i,"4",l,o,'"BankXML Local Export"',"","1","0","0",`"${f}"`,"","","","",'"03"',"","","",""].join(";"),v=["Umsatz (ohne Soll/Haben-Kz)","Soll/Haben-Kz","WKZ Umsatz","Kurs","Basis-Umsatz","WKZ Basis-Umsatz","Konto","Gegenkonto (ohne BU-Schlüssel)","BU-Schlüssel","Belegdatum","Belegfeld 1","Belegfeld 2","Skonto","Buchungstext"].join(";"),A=e.map(p=>{const b=Math.abs(p.amountCents),D=p.amountCents>=0?"S":"H",h=(p.endToEndId||"").replace(/\s+/g," ").trim().slice(0,36),y=[p.counterpartyName,p.remittanceInfo].filter(Boolean).join(" - ").replace(/\s+/g," ").trim().slice(0,60);return[K(b,","),dt(D,";",!0),dt(p.currency.toUpperCase(),";",!0),"","","","1200","1590","",fn(p.bookingDate),dt(h,";",!0),"","",dt(y,";",!0)].join(";")});return"\uFEFF"+[g,v,...A].join(`\r
`)}if(t==="german_csv"){const d=["Buchungstag","Wertstellung","Betrag","Waehrung","Auftraggeber/Empfaenger","IBAN","Verwendungszweck","EndToEndId","GVC","Status"].join(";"),l=e.map(o=>[pe(o.bookingDate),pe(o.valueDate),K(o.amountCents,","),o.currency,o.counterpartyName,o.counterpartyIban,o.remittanceInfo,o.endToEndId,o.gvcCode??"",o.entryStatus??"BOOK"].map(i=>dt(i,";")).join(";"));return"\uFEFF"+[d,...l].join(`\r
`)}if(t==="quickbooks"){const d=["Date","Description","Amount"].join(","),l=e.map(o=>{const i=[o.counterpartyName,o.remittanceInfo].filter(Boolean).join(" - ");return[mn(o.bookingDate),i,K(o.amountCents,".")].map(u=>dt(u,",")).join(",")});return"\uFEFF"+[d,...l].join(`\r
`)}if(t==="xero"){const d=["*Date","*Amount","Payee","Description","Reference","Check Number"].join(","),l=e.map(o=>[o.bookingDate,K(o.amountCents,"."),o.counterpartyName,o.remittanceInfo,o.endToEndId,""].map(i=>dt(i,",")).join(","));return"\uFEFF"+[d,...l].join(`\r
`)}const n=",",s=["Booking Date","Value Date","Direction","Amount","Currency","Counterparty","IBAN","Remittance Info","EndToEndId","Status","Format","Account","Source File"].join(n),a=e.map(c=>[c.bookingDate,c.valueDate,c.direction,K(c.amountCents,"."),c.currency,c.counterpartyName,c.counterpartyIban,c.remittanceInfo,c.endToEndId,c.entryStatus??"BOOK",c.sourceFormat,c.accountId,c.sourceFile].map(d=>dt(d,n)).join(n));return"\uFEFF"+[s,...a].join(`\r
`)}function Ne(e){return e.replace(/[^A-Za-z0-9._-]+/g,"_").replace(/^_+|_+$/g,"")||"account"}function Dn(e,t){const r=new Map;for(const c of e){const d=`${c.accountId||"UNKNOWN"}__${(c.currency||"EUR").toUpperCase()}`,l=r.get(d);l?l.push(c):r.set(d,[c])}const n={};let s="",a="";for(const[c,d]of r.entries()){const l=`${Ne(c)}_${t}.csv`,o=Zt(d,t);n[l]=tt(o),s||(s=l,a=o)}return{bytes:Qt(n,{level:6}),fileCount:r.size,firstFileName:s,firstCsvText:a}}function In(e,t){const r={},n=new Set;for(const s of e){const a=Ne(s.fileName.replace(/\.[^.]+$/,""));let c=`${a}_${t}.csv`,d=2;for(;n.has(c);)c=`${a}_${d}_${t}.csv`,d+=1;n.add(c),r[c]=tt(Zt(s.transactions,t))}return Qt(r,{level:6})}function De(e,t){const r=[];let n="",s=!1;for(let a=0;a<e.length;a++){const c=e[a];c==='"'?s&&e[a+1]==='"'?(n+='"',a+=1):s=!s:c===t&&!s?(r.push(n.trim()),n=""):n+=c}return r.push(n.trim()),r}function vn(e){const t=[{d:";",c:(e.match(/;/g)??[]).length},{d:"	",c:(e.match(/\t/g)??[]).length},{d:",",c:(e.match(/,/g)??[]).length}];return t.sort((r,n)=>n.c-r.c),t[0].c>0?t[0].d:","}function ut(e,t){for(const r of t){const n=e.findIndex(s=>r.test(s));if(n!==-1)return n}return-1}function Re(e){const r=e.replace(/^\uFEFF/,"").replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`).filter(l=>l.trim().length>0);if(r.length===0)return{delimiter:",",headers:[],rows:[],suggestedMap:{date:-1,amount:-1,credit:-1,debit:-1,payee:-1,memo:-1,iban:-1,reference:-1}};const n=vn(r[0]),s=De(r[0],n),a=r.slice(1).map(l=>De(l,n)),c=s.map(l=>l.toLowerCase()),d={date:ut(c,[/^date$/,/booking|buchung|posted|datum/]),amount:ut(c,[/^amount$/,/umsatz|betrag|amt|value/]),credit:ut(c,[/credit|haben|inflow|deposit/]),debit:ut(c,[/debit|soll|outflow|withdraw/]),payee:ut(c,[/payee|counterparty|name|merchant|auftraggeber|empfaenger|vendor/]),memo:ut(c,[/memo|description|remittance|buchungstext|verwendungszweck|note/]),iban:ut(c,[/iban|account|gegenkonto/]),reference:ut(c,[/ref|fitid|endtoendid|beleg|check|id$/])};return{delimiter:n,headers:s,rows:a,suggestedMap:d}}function Cn(e,t,r={}){const n=r.dateFormat??"AUTO",s=r.flipSign??!1,a=[];for(const c of e.rows){const d=t.date>=0?c[t.date]??"":"",l=gt(d,n);if(!l)continue;let o=0;if(t.amount>=0)o=rt(c[t.amount]);else{const i=t.credit>=0?Math.abs(rt(c[t.credit])):0,u=t.debit>=0?Math.abs(rt(c[t.debit])):0;o=i-u}s&&o!==0&&(o=-o),a.push({date:l,amountCents:o,payee:(t.payee>=0?c[t.payee]??"":"").trim(),memo:(t.memo>=0?c[t.memo]??"":"").trim(),iban:(t.iban>=0?c[t.iban]??"":"").trim(),reference:(t.reference>=0?c[t.reference]??"":"").trim()})}return a}function Se(e,t){if(e.reference){const s=e.reference.replace(/[^A-Za-z0-9._-]/g,"").slice(0,28);if(s)return s}const r=`${e.date}|${e.amountCents}|${e.payee}|${t}`;let n=2166136261;for(let s=0;s<r.length;s++)n^=r.charCodeAt(s),n=Math.imul(n,16777619);return`BX${(n>>>0).toString(16).toUpperCase().padStart(8,"0")}-${t+1}`}function Be(e,t){if(!t.has(e))return t.add(e),{id:e,deduped:!1};let r=2;for(;t.has(`${e.slice(0,28)}-${r}`);)r+=1;const n=`${e.slice(0,28)}-${r}`;return t.add(n),{id:n,deduped:!0}}function bt(e,t=64){return e.replace(/[<>&]/g," ").replace(/\s+/g," ").trim().slice(0,t)}function W(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function $e(e,t,r){const n=(t.currency||"USD").toUpperCase(),s=t.bankId||"021000021",a=t.accountId||"000123456789",c=t.accountType??"CHECKING",d=c==="CREDITCARD",l=(t.intuBid||"3000").replace(/[^0-9]/g,"")||"3000",o=e.map(I=>I.date.replace(/-/g,"")).sort(),i=`${o[0]??"20261201"}000000`,u=`${o[o.length-1]??"20261201"}235959`,f=`${o[o.length-1]??"20261201"}120000`,g=e.reduce((I,R)=>I+R.amountCents,0),v=t.openingBalanceCents+g,A=new Set;let p=0;const b=e.map((I,R)=>{const E=I.amountCents>=0?"CREDIT":"DEBIT",C=`${I.date.replace(/-/g,"")}120000`,P=K(I.amountCents,"."),{id:T,deduped:O}=Be(Se(I,R),A);O&&(p+=1);const x=bt(I.payee||I.memo||"Transaction",32),w=bt(I.memo,255);return`<STMTTRN>
<TRNTYPE>${E}
<DTPOSTED>${C}
<TRNAMT>${P}
<FITID>${T}
<NAME>${x}${w?`
<MEMO>${w}`:""}
</STMTTRN>`}).join(`
`),D=r?`
<INTU.BID>${l}`:"",h=d?`<CREDITCARDMSGSRSV1>
<CCSTMTTRNRS>
<TRNUID>1
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<CCSTMTRS>
<CURDEF>${n}
<CCACCTFROM>
<ACCTID>${bt(a,22)}
</CCACCTFROM>
<BANKTRANLIST>
<DTSTART>${i}
<DTEND>${u}
${b}
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>${K(v,".")}
<DTASOF>${f}
</LEDGERBAL>
</CCSTMTRS>
</CCSTMTTRNRS>
</CREDITCARDMSGSRSV1>`:`<BANKMSGSRSV1>
<STMTTRNRS>
<TRNUID>1
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<STMTRS>
<CURDEF>${n}
<BANKACCTFROM>
<BANKID>${bt(s,22)}
<ACCTID>${bt(a,22)}
<ACCTTYPE>${c}
</BANKACCTFROM>
<BANKTRANLIST>
<DTSTART>${i}
<DTEND>${u}
${b}
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>${K(v,".")}
<DTASOF>${f}
</LEDGERBAL>
</STMTRS>
</STMTTRNRS>
</BANKMSGSRSV1>`;return{text:`OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
<SIGNONMSGSRSV1>
<SONRS>
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<DTSERVER>${f}
<LANGUAGE>ENG${D}
</SONRS>
</SIGNONMSGSRSV1>
${h}
</OFX>
`,dedupedFitIds:p}}function Tn(e,t){return $e(e,t,!0)}function gn(e,t){return $e(e,t,!1)}function hn(e,t){const r=(t.currency||"EUR").toUpperCase(),n=t.accountId||"DE89370400440532013000",s=t.bankId||"COBADEFFXXX",a=e.reduce((p,b)=>p+b.amountCents,0),c=t.openingBalanceCents,d=c+a,l=e.map(p=>p.date).sort(),o=l[0]??"2026-12-01",i=l[l.length-1]??o,u=t.msgId??`BANKXML-${i.replace(/-/g,"")}-001`,f=c<0?"DBIT":"CRDT",g=d<0?"DBIT":"CRDT",v=new Set,A=e.map((p,b)=>{const D=p.amountCents<0?"DBIT":"CRDT",h=K(Math.abs(p.amountCents),"."),{id:y}=Be(Se(p,b),v),I=D==="CRDT"?"Dbtr":"Cdtr",R=D==="CRDT"?"DbtrAcct":"CdtrAcct",E=p.iban?`<${R}><Id><IBAN>${W(p.iban.replace(/\s+/g,""))}</IBAN></Id></${R}>`:"",C=p.payee?`<${I}><Nm>${W(p.payee)}</Nm></${I}>`:"";return`      <Ntry>
        <Amt Ccy="${W(r)}">${h}</Amt>
        <CdtDbtInd>${D}</CdtDbtInd>
        <Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>${W(p.date)}</Dt></BookgDt>
        <ValDt><Dt>${W(p.date)}</Dt></ValDt>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>${W(y)}</EndToEndId></Refs>
            <Amt Ccy="${W(r)}">${h}</Amt>
            <CdtDbtInd>${D}</CdtDbtInd>
            <RltdPties>${C}${E}</RltdPties>
            <RmtInf><Ustrd>${W(p.memo||p.payee||"Bank Entry")}</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>`}).join(`
`);return`<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>${W(u)}</MsgId>
      <CreDtTm>${i}T12:00:00Z</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>${W(u)}</Id>
      <CreDtTm>${i}T12:00:00Z</CreDtTm>
      <Acct>
        <Id><IBAN>${W(n.replace(/\s+/g,""))}</IBAN></Id>
        <Ccy>${W(r)}</Ccy>
        <Svcr><FinInstnId><BICFI>${W(s)}</BICFI></FinInstnId></Svcr>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="${W(r)}">${K(Math.abs(c),".")}</Amt>
        <CdtDbtInd>${f}</CdtDbtInd>
        <Dt><Dt>${o}</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="${W(r)}">${K(Math.abs(d),".")}</Amt>
        <CdtDbtInd>${g}</CdtDbtInd>
        <Dt><Dt>${i}</Dt></Dt>
      </Bal>
${A}
    </Stmt>
  </BkToCstmrStmt>
</Document>
`}const En=`<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>SPK-2026-12-00142</MsgId>
      <CreDtTm>2026-12-18T18:30:00Z</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>2026-12-00142</Id>
      <Acct>
        <Id><IBAN>DE89370400440532013000</IBAN></Id>
        <Ccy>EUR</Ccy>
        <Svcr><FinInstnId><BICFI>BELADEBEXXX</BICFI></FinInstnId></Svcr>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">42500.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-12-01</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">54802.46</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-12-18</Dt></Dt>
      </Bal>
      <Ntry>
        <Amt Ccy="EUR">18500.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-02</Dt></BookgDt><ValDt><Dt>2026-12-02</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8841</EndToEndId></Refs>
          <Amt Ccy="EUR">18500.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Bauer Maschinenbau GmbH</Nm></Dbtr><DbtrAcct><Id><IBAN>DE44500105175407324931</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>Rechnung RE-2026-8841 Q4 Consulting</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">11500.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-04</Dt></BookgDt><ValDt><Dt>2026-12-04</Dt></ValDt>
        <AddtlNtryInf>SEPA Sammelueberweisung Lohn/Gehalt</AddtlNtryInf>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A1</EndToEndId></Refs>
            <Amt Ccy="EUR">4200.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Anna Weber</Nm></Cdtr><CdtrAcct><Id><IBAN>DE12500105170648489890</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A2</EndToEndId></Refs>
            <Amt Ccy="EUR">3850.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Lukas Hartmann</Nm></Cdtr><CdtrAcct><Id><IBAN>DE02120300000000202051</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A3</EndToEndId></Refs>
            <Amt Ccy="EUR">3450.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Marie Klein</Nm></Cdtr><CdtrAcct><Id><IBAN>DE91100000000123456789</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1890.40</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-05</Dt></BookgDt><ValDt><Dt>2026-12-05</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>MREF-RENT-202612</EndToEndId></Refs>
          <Amt Ccy="EUR">1890.40</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Keller Immobilien AG</Nm></Cdtr><CdtrAcct><Id><IBAN>DE68210501700012345678</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Buero Miete Dezember 2026</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">4200.50</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-07</Dt></BookgDt><ValDt><Dt>2026-12-07</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8849</EndToEndId></Refs>
          <Amt Ccy="EUR">4200.50</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Rheinland Logistik KG</Nm></Dbtr><DbtrAcct><Id><IBAN>DE75512108001245126199</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>RE-2026-8849 Systemaudit</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">425.10</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-09</Dt></BookgDt><ValDt><Dt>2026-12-09</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>AWS-EU-99102</EndToEndId></Refs>
          <Amt Ccy="EUR">425.10</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Hetzner Online GmbH</Nm></Cdtr><CdtrAcct><Id><IBAN>DE27100777770209299700</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Server Hosting Dez 2026</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">79.99</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-10</Dt></BookgDt><ValDt><Dt>2026-12-10</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>TEL-DE-4410</EndToEndId></Refs>
          <Amt Ccy="EUR">79.99</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Deutsche Telekom Business</Nm></Cdtr><CdtrAcct><Id><IBAN>DE08700901001234567890</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Glasfaser Business 1000</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1290.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-11</Dt></BookgDt><ValDt><Dt>2026-12-11</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8855</EndToEndId></Refs>
          <Amt Ccy="EUR">1290.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Nordic Design Studio ApS</Nm></Dbtr><DbtrAcct><Id><IBAN>DK5000400440116243</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>License Renewal 2027</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1240.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-12</Dt></BookgDt><ValDt><Dt>2026-12-12</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>DATEV-2026-12</EndToEndId></Refs>
          <Amt Ccy="EUR">1240.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Steuerkanzlei Mueller &amp; Partner</Nm></Cdtr><CdtrAcct><Id><IBAN>DE62300209005310123456</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Laufende Buchhaltung November</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">3800.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-14</Dt></BookgDt><ValDt><Dt>2026-12-14</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8862</EndToEndId></Refs>
          <Amt Ccy="EUR">3800.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>AlpenTech Solutions AG</Nm></Dbtr><DbtrAcct><Id><IBAN>AT611904300234573201</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>ISO 20022 Migration Advisory</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">312.80</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-15</Dt></BookgDt><ValDt><Dt>2026-12-15</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>DB-RAIL-7721</EndToEndId></Refs>
          <Amt Ccy="EUR">312.80</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Deutsche Bahn Fernverkehr AG</Nm></Cdtr><CdtrAcct><Id><IBAN>DE05500105175407324999</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Dienstreise Muenchen ICE</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">640.25</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-17</Dt></BookgDt><ValDt><Dt>2026-12-17</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>REFUND-VAT-Q4</EndToEndId></Refs>
          <Amt Ccy="EUR">640.25</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Finanzamt Mitte</Nm></Dbtr><DbtrAcct><Id><IBAN>DE20100000000010001500</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>USt Erstattung Q4</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">680.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-18</Dt></BookgDt><ValDt><Dt>2026-12-18</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INS-2026-99</EndToEndId></Refs>
          <Amt Ccy="EUR">680.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Allianz Gewerbeversicherung</Nm></Cdtr><CdtrAcct><Id><IBAN>DE34700202700011223344</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Betriebshaftpflicht 2027</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>`,An=`:20:INGBNL2A20261218
:25:NL91INGB0004171643
:28C:00214/001
:60F:C261201EUR15200,00
:61:2612021202CR3450,00NTRFNONREF//INV-NL-401
:86:/TRTP/SEPA OVERBOEKING/IBAN/NL20RABO0123456789/BIC/RABONL2U/NAME/VandeBerg Logistics BV/REMI/Invoice NL-401 December/EREF/EREF-NL-401
:61:2612041204DR642,30NTRFREF002
:86:166?00UEBERWEISUNG?20SVWZ+Rechnung 2026-4410 Cloud Backup?21EREF+DE-SPK-4410?30DEUTDEFFXXX?31DE55500700100920123400?32Berger IT Services GmbH
:61:2612061206CR2180,50NTRFNONREF//INV-NL-408
:86:/IBAN/NL44ABNA0417164300/NAME/Koster Media Studio/REMI/Web Analytics Retainer/EREF/EREF-NL-408
:61:2612081208DR189,00NMSCREF004
:86:/IBAN/NL02INGB0000123456/NAME/KPN Zakelijk/REMI/Fiber Internet December/EREF/KPN-DEC-26
:61:2612101210DR1450,00NTRFREF005
:86:116?00SEPA LASTSCHRIFT?20SVWZ+Bueromiete Amsterdam?21MREF+MND-883?31DE11200400000123456700?32Weber Workspace GmbH
:61:2612121212CR950,00NTRFNONREF//INV-NL-415
:86:/IBAN/BE68539007547034/NAME/Antwerp Trade NV/REMI/Export Compliance Check/EREF/EREF-BE-415
:61:2612151215DR275,45NMSCREF007
:86:/IBAN/NL18TRIO0198765432/NAME/NS Zakelijk/REMI/Rail Travel Q4/EREF/NS-2026-Q4
:61:2612171217DR1120,00NTRFREF008
:86:166?00UEBERWEISUNG?20SVWZ+Lohnsteuer Dez 2026?21EREF+FIN-DEC-26?31DE89100000000099988877?32Finanzamt Nord
:62F:C261218EUR18103,75
-`,bn=`OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
<SIGNONMSGSRSV1>
<SONRS>
<STATUS><CODE>0<SEVERITY>INFO</STATUS>
<DTSERVER>20261218180000
<LANGUAGE>ENG
<INTU.BID>10898
</SONRS>
</SIGNONMSGSRSV1>
<BANKMSGSRSV1>
<STMTTRNRS>
<TRNUID>1001
<STATUS><CODE>0<SEVERITY>INFO</STATUS>
<STMTRS>
<CURDEF>USD
<BANKACCTFROM>
<BANKID>021000021
<ACCTID>8849201134
<ACCTTYPE>CHECKING
</BANKACCTFROM>
<BANKTRANLIST>
<DTSTART>20261201
<DTEND>20261218
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261202
<TRNAMT>6400.00
<FITID>2026120201
<NAME>STRIPE TRANSFER
<MEMO>Weekly merchant payout
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261204
<TRNAMT>-249.00
<FITID>2026120401
<NAME>VERCEL PRO
<MEMO>Hosting renewal Dec 2026
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261206
<TRNAMT>-1280.50
<FITID>2026120601
<NAME>GUSTO PAYROLL
<MEMO>US contractor settlement
</STMTTRN>
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261209
<TRNAMT>3250.00
<FITID>2026120901
<NAME>ACME CORP ACH
<MEMO>INV-US-2026-309 Retainer
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261211
<TRNAMT>-142.75
<FITID>2026121101
<NAME>GOOGLE WORKSPACE
<MEMO>Business Standard 10 seats
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261214
<TRNAMT>-58.20
<FITID>2026121401
<NAME>CLOUDFLARE INC
<MEMO>Domains and R2 storage
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261217
<TRNAMT>-410.00
<FITID>2026121701
<NAME>FEDEX EXPRESS
<MEMO>Priority shipping invoices
</STMTTRN>
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>24819.55
<DTASOF>20261218
</LEDGERBAL>
</STMTRS>
</STMTTRNRS>
</BANKMSGSRSV1>
</OFX>`,yn=[{name:"Sparkasse_DE_2026_12_camt053.xml",content:En},{name:"ING_NL_2026_12_mt940.sta",content:An},{name:"Chase_US_2026_12_statement.qbo",content:bn}],Nn=`Date,Amount,Payee,Memo,IBAN,Reference
2026-12-01,8500.00,Nordwind AG,Invoice 2026-101 Software Audit,DE44500105175407324931,INV-101
2026-12-03,-1420.50,Studio Rent GmbH,Office Rent December 2026,DE68210501700012345678,RENT-12
2026-12-05,-299.00,Apple Developer,Annual Program Fee,US00APPLE00001,APPL-99
2026-12-07,4200.00,VandeBerg BV,Monthly Bookkeeping Retainer,NL20RABO0123456789,INV-102
2026-12-09,-184.25,Hetzner Online,Dedicated Server EU-Central,DE27100777770209299700,HTZ-1209
2026-12-11,-95.00,Cloudflare Inc,DNS & Zero Trust Plan,US00CF000002,CF-2026
2026-12-13,2650.75,Keller Partners,Year-End Reconciliation,DE62300209005310123456,INV-103
2026-12-15,-640.00,Deutsche Bahn,Q4 Rail Business Passes,DE05500105175407324999,DB-Q4
2026-12-17,-310.80,Allianz Business,Cyber Liability Insurance,DE34700202700011223344,INS-12
2026-12-18,1950.00,Alpine SaaS GmbH,ISO 20022 Schema Validation,AT611904300234573201,INV-104`,m={activeTab:"parse",statements:[],fileFilter:"ALL",dirFilter:"ALL",searchQuery:"",lastExportPreview:null,toast:null,csvFileName:"",csvData:null,csvMap:{date:-1,amount:-1,credit:-1,debit:-1,payee:-1,memo:-1,iban:-1,reference:-1},csvDateFormat:"AUTO",csvFlipSign:!1,reverseFormat:"qbo",reverseAccountType:"CHECKING",reverseIntuBid:"3000",reverseAccountId:"DE89370400440532013000",reverseBankId:"COBADEFFXXX",reverseCurrency:"EUR",reverseOpeningBalance:"10000.00"};let Pt=null;function pt(e,t="ok"){m.toast={message:e,level:t},Pt&&window.clearTimeout(Pt),L(),Pt=window.setTimeout(()=>{m.toast=null,L()},5500)}function S(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Rt(e,t){const r=URL.createObjectURL(e),n=document.createElement("a");n.href=r,n.download=t,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(r),1e3)}function qt(e){const t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Fe(){const e=m.searchQuery.trim().toLowerCase(),t=[];for(const r of m.statements)if(!(m.fileFilter!=="ALL"&&r.fileName!==m.fileFilter))for(const n of r.transactions)m.dirFilter!=="ALL"&&n.direction!==m.dirFilter||e&&!`${n.counterpartyName} ${n.counterpartyIban} ${n.remittanceInfo} ${n.endToEndId} ${n.bookingDate}`.toLowerCase().includes(e)||t.push(n);return t}function Mt(e,t=!1){const r=t?[]:[...m.statements],n=[];let s=0,a=0;for(const c of e)try{const d=_e(c.name,c.content);for(const l of d){c.encoding&&(l.encoding=c.encoding),c.encoding==="Windows-1252"&&(a+=1);const o=r.findIndex(i=>i.fileName===l.fileName);o>=0?r[o]=l:r.push(l),s+=1}}catch(d){n.push(d instanceof Error?d.message:String(d))}if(m.statements=r,m.fileFilter="ALL",m.lastExportPreview=null,n.length>0)pt(n[0],"error");else{const c=r.reduce((l,o)=>l+o.transactions.length,0),d=a>0?" · Win-1252 decoded":"";pt(`Parsed ${s} statement(s) · ${c} tx locally (0 bytes uploaded)${d}.`)}L()}function Rn(){Mt(yn,!0)}function Sn(){m.csvFileName="sample_bank_export.csv";const e=Re(Nn);m.csvData=e,m.csvMap={...e.suggestedMap},m.csvDateFormat="AUTO",m.csvFlipSign=!1,pt(`Loaded sample CSV (${e.rows.length} rows) with auto-detected mapping.`)}function _t(){if(!m.csvData)return{text:"",filename:"",mime:"text/plain",mappedCount:0,dedupedFitIds:0};const e=Cn(m.csvData,m.csvMap,{dateFormat:m.csvDateFormat,flipSign:m.csvFlipSign}),t=rt(m.reverseOpeningBalance),r={accountId:m.reverseAccountId.trim(),bankId:m.reverseBankId.trim(),currency:m.reverseCurrency.trim().toUpperCase()||"EUR",openingBalanceCents:t,accountType:m.reverseAccountType,intuBid:m.reverseIntuBid.trim()||"3000"},n=(m.csvFileName||"statement").replace(/\.[^.]+$/,"");if(m.reverseFormat==="qbo"){const s=Tn(e,r);return{text:s.text,filename:`${n}${m.reverseAccountType==="CREDITCARD"?"_cc":""}.qbo`,mime:"application/vnd.intu.qbo",mappedCount:e.length,dedupedFitIds:s.dedupedFitIds}}if(m.reverseFormat==="ofx"){const s=gn(e,r);return{text:s.text,filename:`${n}.ofx`,mime:"application/x-ofx",mappedCount:e.length,dedupedFitIds:s.dedupedFitIds}}return{text:hn(e,r),filename:`${n}_camt053.xml`,mime:"application/xml",mappedCount:e.length,dedupedFitIds:0}}function Ft(e){const t=Fe();if(t.length===0)return;const r={standard:"Standard CSV",datev_extf:"DATEV EXTF Buchungsstapel (v700/21)",german_csv:"German CSV (;)",quickbooks:"QuickBooks 3-Col CSV",xero:"Xero Bank CSV"},n=new Set(t.map(d=>d.accountId||"UNKNOWN")),s=new Set(t.map(d=>(d.currency||"EUR").toUpperCase()));if(n.size>1||s.size>1){const d=Dn(t,e),l=`BankXML_${e}_PerAccount_${d.fileCount}files.zip`;m.lastExportPreview={label:`${r[e]} — split into ${d.fileCount} files in ZIP (previewing ${d.firstFileName})`,text:d.firstCsvText.replace(/^\uFEFF/,"").split(/\r?\n/).slice(0,9).join(`
`)},Rt(new Blob([qt(d.bytes)],{type:"application/zip"}),l),pt(`${n.size} accounts / ${s.size} currencies detected — exported per-account CSVs in ZIP to prevent mixed import.`,"warn");return}const a=Zt(t,e),c=`BankXML_${e}_${t.length}tx.csv`;m.lastExportPreview={label:`${r[e]} (${t.length} rows)`,text:a.replace(/^\uFEFF/,"").split(/\r?\n/).slice(0,9).join(`
`)},Rt(new Blob([a],{type:"text/csv;charset=utf-8"}),c),pt(`Exported ${c} locally.`)}function Bn(){if(m.statements.length===0)return;const e=un(m.statements),t=`BankXML_AuditPack_${m.statements.length}stmts.xlsx`;Rt(new Blob([qt(e)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),t),pt(`Exported ${t} (Transactions + Balance_Audit sheets).`)}function $n(){if(m.statements.length===0)return;const e=In(m.statements,"datev_extf"),t=`BankXML_DATEV_EXTF_Batch_${m.statements.length}files.zip`;Rt(new Blob([qt(e)],{type:"application/zip"}),t),pt(`Exported ${t} (${m.statements.length} DATEV EXTF files).`)}function Fn(e){const t=e.audit,r=t.status==="MATCH"?"match":t.status==="MISMATCH"?"mismatch":"no-bal",n=e.transactions.filter(a=>a.isBatchChild).length,s=t.status==="MATCH"?`<span class="badge badge-match">✓ BALANCED (Δ ${S(J(0,e.currency))})</span>`:t.status==="MISMATCH"?`<span class="badge badge-mismatch">⚠ MISMATCH (Δ ${S(J(t.deltaCents??0,e.currency))})</span>`:'<span class="badge badge-info">ℹ LEDGERBAL ONLY</span>';return`
    <div class="audit-card ${r}">
      <div class="audit-title-row">
        <div class="audit-filename" title="${S(e.fileName)}">${S(e.fileName)}</div>
        ${s}
      </div>
      <div class="audit-meta">
        <span class="badge badge-neutral">${S(e.format)}</span>
        <span>${S(e.schemaVersion)}</span>
        <span>· ${S(e.accountId)}</span>
        <span>· ${e.transactions.length} tx</span>
        <span>· ${e.parseTimeMs} ms</span>
        ${e.encoding==="Windows-1252"?'<span class="badge badge-neutral">Win-1252</span>':""}
        ${n>0?`<span class="badge badge-batch">Split-Batch: ${n}</span>`:""}
        ${t.pendingCount>0?`<span class="badge badge-pdng">PDNG: ${t.pendingCount} excl.</span>`:""}
      </div>
      <div class="audit-formula">${S(t.formulaText)}</div>
    </div>
  `}function xn(){const e=Fe(),t=m.statements.length>0,r=m.statements.reduce((o,i)=>o+i.transactions.length,0),n=m.statements.filter(o=>o.audit.status==="MATCH").length,s=`
    <div class="card compact-pad">
      <div id="bankDropzone" class="dropzone ${t?"compact":""}">
        <div>
          <h3 class="dropzone-title">${t?"Drop more bank statements to append to batch":"Drop CAMT.053, CAMT.052/054, PAIN.001, MT940, OFX, QBO, or QFX files"}</h3>
          <p class="dropzone-desc">
            Zero-dependency deterministic parsing in local memory — zero PDF OCR, zero uploads, Windows-1252 safe, PDNG-aware balance audit.
          </p>
        </div>
        <div class="dropzone-actions">
          <input id="bankFileInput" type="file" multiple accept=".xml,.sta,.mt940,.m940,.940,.ofx,.qbo,.qfx,.txt" style="display:none" />
          <button id="btnSelectBankFiles" class="btn">Choose Files…</button>
          <button id="btnLoadSamplePack" class="btn btn-primary">⚡ Load 3-Bank Sample Pack</button>
          ${t?'<button id="btnClearStatements" class="btn btn-ghost">Clear</button>':""}
        </div>
      </div>
      ${t?"":`
      <div class="feature-grid">
        <div class="feature-box">
          <h4>Split-Batch &amp; Multi-Stmt Audit</h4>
          <p>Unpacks nested <code>NtryDtls → TxDtls</code> batches, separates multi-<code>&lt;Stmt&gt;</code> XMLs, and excludes <code>PDNG</code> items from <code>CLBD</code> checks.</p>
        </div>
        <div class="feature-box">
          <h4>DE &amp; NL MT940 + Win-1252</h4>
          <p>Parses Sparkasse/Deutsche Bank <code>?20..?63</code> (GVC, SVWZ+, EREF+) &amp; ING <code>/NAME/</code> tags with automatic UTF-8 → Windows-1252 fallback.</p>
        </div>
        <div class="feature-box">
          <h4>Real DATEV EXTF &amp; Multi-Account Guard</h4>
          <p>Official 2-line <code>EXTF;700;21</code> header (<code>Konto 1200</code>: CRDT=<code>S</code>, DBIT=<code>H</code>), plus auto per-account ZIP splitting when accounts/currencies mix.</p>
        </div>
        <div class="feature-box">
          <h4>QBO Credit Card &amp; Safe FITIDs</h4>
          <p>Reverse-converts CSV to <code>.QBO</code> (14-digit <code>DTPOSTED</code>, Checking or <code>CCSTMTRS</code> Credit Card), <code>.OFX</code>, or <code>CAMT.053</code> with FITID deduplication.</p>
        </div>
      </div>
      <div class="native-bar">
        <span><strong>Why Native Mac App ($29.99 One-Time)?</strong> This browser preview verifies the engine — the sandboxed macOS app removes the OS network entitlement (auditable Air-Gap), adds Finder right-click / 100+ file folder batching, and handles 50 MB+ statements natively.</span>
      </div>`}
    </div>
  `;if(!t)return s;const a=m.statements.map(Fn).join(""),c=m.statements.map(o=>`<option value="${S(o.fileName)}" ${m.fileFilter===o.fileName?"selected":""}>${S(o.fileName)} (${o.format})</option>`).join(""),d=e.slice(0,500).map(o=>{const i=o.amountCents>=0?"amt-pos":"amt-neg",u=J(o.amountCents,o.currency);return`
        <tr>
          <td class="mono" style="white-space:nowrap">${S(o.bookingDate)}</td>
          <td>
            <span class="badge ${o.direction==="CRDT"?"badge-match":"badge-neutral"}">${o.direction}</span>
            ${o.entryStatus==="PDNG"||o.entryStatus==="INFO"?`<span class="badge badge-pdng" style="margin-left:3px">${o.entryStatus}</span>`:""}
          </td>
          <td class="num-col ${i}">${S(u)}</td>
          <td>
            <strong>${S(o.counterpartyName||"—")}</strong>
            ${o.isBatchChild?'<span class="badge badge-batch" style="margin-left:5px">Batch</span>':""}
            ${o.counterpartyIban?`<div class="mono" style="color:var(--text-soft)">${S(o.counterpartyIban)}</div>`:""}
          </td>
          <td class="truncate" title="${S(o.remittanceInfo)}">${S(o.remittanceInfo||"—")}</td>
          <td class="mono" style="color:var(--text-soft)">${S(o.endToEndId||"—")}</td>
          <td class="mono" style="color:var(--text-soft)">${S(o.sourceFormat)}</td>
        </tr>
      `}).join(""),l=m.lastExportPreview?`
      <div style="margin-top:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
          <strong style="font-size:11.5px;color:var(--text-muted)">Last Export Preview — ${S(m.lastExportPreview.label)}</strong>
          <button id="btnClosePreview" class="btn btn-ghost" style="padding:2px 7px;font-size:11px;">Hide</button>
        </div>
        <pre class="preview-box" style="max-height:175px;">${S(m.lastExportPreview.text)}</pre>
      </div>
    `:"";return`
    ${s}
    <div class="audit-grid">${a}</div>
    <div class="card compact-pad">
      <div class="toolbar-row">
        <div class="filter-controls">
          <input id="searchInput" class="input" style="min-width:215px;" type="text" placeholder="Search payee, IBAN, memo…" value="${S(m.searchQuery)}" />
          <select id="fileFilter" class="select">
            <option value="ALL">All Statements (${m.statements.length})</option>
            ${c}
          </select>
          <select id="dirFilter" class="select">
            <option value="ALL" ${m.dirFilter==="ALL"?"selected":""}>All Dir</option>
            <option value="CRDT" ${m.dirFilter==="CRDT"?"selected":""}>Credits (+)</option>
            <option value="DBIT" ${m.dirFilter==="DBIT"?"selected":""}>Debits (−)</option>
          </select>
        </div>
        <div class="export-controls">
          <button id="btnExportXlsx" class="btn btn-success">Excel (.xlsx)</button>
          <button id="btnExportDatevExtf" class="btn">DATEV EXTF</button>
          <button id="btnExportGermanCsv" class="btn">German CSV (;)</button>
          <button id="btnExportQboCsv" class="btn">QuickBooks CSV</button>
          <button id="btnExportXero" class="btn">Xero CSV</button>
          <button id="btnExportZip" class="btn">Batch ZIP</button>
        </div>
      </div>

      <div class="summary-strip">
        <span>Showing <strong>${e.length}</strong> of <strong>${r}</strong> transactions</span>
        <span>·</span>
        <span>Audited Balanced: <strong>${n} / ${m.statements.filter(o=>o.audit.hasBalances).length}</strong></span>
        <span>·</span>
        <span>Zero-CVE XML Parser · <strong>0 bytes uploaded</strong></span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Dir</th>
              <th style="text-align:right">Amount</th>
              <th>Counterparty / IBAN</th>
              <th>Remittance Info</th>
              <th>Ref / FITID</th>
              <th>Format</th>
            </tr>
          </thead>
          <tbody>
            ${d||'<tr><td colspan="7" style="text-align:center;color:var(--text-soft);padding:20px;">No matching transactions.</td></tr>'}
          </tbody>
        </table>
      </div>
      ${e.length>500?`<p style="font-size:11px;color:var(--text-soft);margin:6px 0 0;">Displaying first 500 rows for smooth rendering. Exports include all ${e.length} rows.</p>`:""}
      ${l}
    </div>
  `}function mt(e,t){const r=m.csvData?.headers??[],n=[`<option value="-1" ${m.csvMap[t]===-1?"selected":""}>(None)</option>`,...r.map((s,a)=>`<option value="${a}" ${m.csvMap[t]===a?"selected":""}>${S(s)}</option>`)].join("");return`
    <div class="field">
      <label>${S(e)}</label>
      <select class="select map-select" data-map-key="${t}">
        ${n}
      </select>
    </div>
  `}function Mn(){const e=m.csvData!==null,t=e?_t():{text:"",filename:"",mappedCount:0,dedupedFitIds:0};return`
    <div class="card compact-pad">
      <div id="csvDropzone" class="dropzone ${e?"compact":""}">
        <div>
          <h3 class="dropzone-title">${e?`Loaded: ${S(m.csvFileName)} (${m.csvData.rows.length} rows, delimiter "${m.csvData.delimiter==="	"?"\\t":m.csvData.delimiter}")`:"Reverse Convert CSV → QuickBooks (.QBO) / .OFX / ISO 20022 CAMT.053"}</h3>
          <p class="dropzone-desc">
            14-digit DTPOSTED timestamps, Checking or Credit Card (<code>CCSTMTRS</code>), FITID deduplication, date-order hint &amp; Flip Sign toggle.
          </p>
        </div>
        <div class="dropzone-actions">
          <input id="csvFileInput" type="file" accept=".csv,.tsv,.txt" style="display:none" />
          <button id="btnSelectCsvFile" class="btn">Choose CSV…</button>
          <button id="btnLoadSampleCsv" class="btn btn-primary">⚡ Load Sample Bank CSV</button>
        </div>
      </div>
    </div>

    ${e?`
    <div class="reverse-grid">
      <div class="card rev-panel">
        <div class="section-label">
          <span>1. Column Mapping</span>
          <label class="check-row"><input id="chkFlipSign" type="checkbox" ${m.csvFlipSign?"checked":""} /> Flip Sign (±)</label>
        </div>
        <div class="field-grid">
          ${mt("Date *","date")}
          ${mt("Signed Amount","amount")}
          ${mt("Credit (Opt)","credit")}
          ${mt("Debit (Opt)","debit")}
          ${mt("Payee / Name","payee")}
          ${mt("Memo","memo")}
          ${mt("IBAN (Opt)","iban")}
          ${mt("Ref / FITID","reference")}
        </div>

        <div class="section-label"><span>2. Account &amp; Format Options</span></div>
        <div class="field-grid">
          <div class="field">
            <label>Date Order</label>
            <select id="revDateFmt" class="select">
              <option value="AUTO" ${m.csvDateFormat==="AUTO"?"selected":""}>Auto Detect</option>
              <option value="EU" ${m.csvDateFormat==="EU"?"selected":""}>EU (DD/MM/YYYY)</option>
              <option value="US" ${m.csvDateFormat==="US"?"selected":""}>US (MM/DD/YYYY)</option>
              <option value="ISO" ${m.csvDateFormat==="ISO"?"selected":""}>ISO (YYYY-MM-DD)</option>
            </select>
          </div>
          <div class="field">
            <label>Account Type</label>
            <select id="revAcctType" class="select">
              <option value="CHECKING" ${m.reverseAccountType==="CHECKING"?"selected":""}>Checking Bank</option>
              <option value="SAVINGS" ${m.reverseAccountType==="SAVINGS"?"selected":""}>Savings Bank</option>
              <option value="CREDITCARD" ${m.reverseAccountType==="CREDITCARD"?"selected":""}>Credit Card (CCSTMTRS)</option>
            </select>
          </div>
        </div>
        <div class="field-grid-3">
          <div class="field">
            <label>Account ID / IBAN</label>
            <input id="revAccountId" class="input mono" value="${S(m.reverseAccountId)}" />
          </div>
          <div class="field">
            <label>BIC / BankID</label>
            <input id="revBankId" class="input mono" value="${S(m.reverseBankId)}" />
          </div>
          <div class="field">
            <label>Ccy / BID</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              <input id="revCurrency" class="input mono" maxlength="3" title="Currency" value="${S(m.reverseCurrency)}" />
              <input id="revIntuBid" class="input mono" maxlength="6" title="INTU.BID (3000 = Wells Fargo)" value="${S(m.reverseIntuBid)}" />
            </div>
          </div>
        </div>
        <div class="field">
          <label>Opening Balance (OPBD)</label>
          <input id="revOpening" class="input mono" value="${S(m.reverseOpeningBalance)}" />
        </div>

        <div class="section-label"><span>3. Output Format &amp; Verify</span></div>
        <div class="segmented" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
          <button class="seg-btn rev-fmt-btn ${m.reverseFormat==="camt053"?"active":""}" data-fmt="camt053">CAMT.053</button>
          <button class="seg-btn rev-fmt-btn ${m.reverseFormat==="qbo"?"active":""}" data-fmt="qbo">.QBO (QB)</button>
          <button class="seg-btn rev-fmt-btn ${m.reverseFormat==="ofx"?"active":""}" data-fmt="ofx">.OFX</button>
        </div>

        <div class="rev-actions">
          <button id="btnDownloadReverse" class="btn btn-primary" style="justify-content:center;">
            Download ${S(t.filename)}
          </button>
          <button id="btnVerifyRoundTrip" class="btn btn-success" style="justify-content:center;">
            ✓ Verify in Tab 1
          </button>
        </div>
      </div>

      <div class="card rev-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:13px;">Live Output Preview</strong>
            <span class="mono" style="margin-left:6px;color:var(--text-soft);">${S(t.filename)}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${t.dedupedFitIds>0?`<span class="badge badge-info">${t.dedupedFitIds} FITID deduped</span>`:""}
            <span class="badge badge-match">${t.mappedCount} tx mapped</span>
          </div>
        </div>
        <pre class="preview-box">${S(t.text)}</pre>
      </div>
    </div>`:""}
  `}function On(){document.getElementById("tabParse")?.addEventListener("click",()=>{m.activeTab="parse",L()}),document.getElementById("tabReverse")?.addEventListener("click",()=>{m.activeTab="reverse",L()});const e=async o=>Promise.all(o.map(async i=>{const u=await i.arrayBuffer(),{text:f,encoding:g}=se(u);return{name:i.name,content:f,encoding:g}})),t=document.getElementById("bankFileInput");document.getElementById("btnSelectBankFiles")?.addEventListener("click",()=>t?.click()),t?.addEventListener("change",async()=>{!t.files||t.files.length===0||Mt(await e(Array.from(t.files)),!1)});const r=document.getElementById("bankDropzone");r?.addEventListener("dragover",o=>{o.preventDefault(),r.classList.add("dragover")}),r?.addEventListener("dragleave",()=>r.classList.remove("dragover")),r?.addEventListener("drop",async o=>{o.preventDefault(),r.classList.remove("dragover");const i=Array.from(o.dataTransfer?.files??[]);i.length!==0&&Mt(await e(i),!1)}),document.getElementById("btnLoadSamplePack")?.addEventListener("click",Rn),document.getElementById("btnClearStatements")?.addEventListener("click",()=>{m.statements=[],m.lastExportPreview=null,L()});const n=document.getElementById("searchInput");n?.addEventListener("input",()=>{m.searchQuery=n.value;const o=n.selectionStart;L();const i=document.getElementById("searchInput");i&&(i.focus(),o!==null&&i.setSelectionRange(o,o))});const s=document.getElementById("fileFilter");s?.addEventListener("change",()=>{m.fileFilter=s.value,L()});const a=document.getElementById("dirFilter");a?.addEventListener("change",()=>{m.dirFilter=a.value,L()}),document.getElementById("btnExportXlsx")?.addEventListener("click",Bn),document.getElementById("btnExportDatevExtf")?.addEventListener("click",()=>Ft("datev_extf")),document.getElementById("btnExportGermanCsv")?.addEventListener("click",()=>Ft("german_csv")),document.getElementById("btnExportQboCsv")?.addEventListener("click",()=>Ft("quickbooks")),document.getElementById("btnExportXero")?.addEventListener("click",()=>Ft("xero")),document.getElementById("btnExportZip")?.addEventListener("click",$n),document.getElementById("btnClosePreview")?.addEventListener("click",()=>{m.lastExportPreview=null,L()});const c=async o=>{const i=await o.arrayBuffer(),{text:u}=se(i);m.csvFileName=o.name;const f=Re(u);m.csvData=f,m.csvMap={...f.suggestedMap},L()},d=document.getElementById("csvFileInput");document.getElementById("btnSelectCsvFile")?.addEventListener("click",()=>d?.click()),d?.addEventListener("change",async()=>{const o=d.files?.[0];o&&await c(o)});const l=document.getElementById("csvDropzone");l?.addEventListener("dragover",o=>{o.preventDefault(),l.classList.add("dragover")}),l?.addEventListener("dragleave",()=>l.classList.remove("dragover")),l?.addEventListener("drop",async o=>{o.preventDefault(),l.classList.remove("dragover");const i=o.dataTransfer?.files?.[0];i&&await c(i)}),document.getElementById("btnLoadSampleCsv")?.addEventListener("click",Sn),document.querySelectorAll(".map-select").forEach(o=>{o.addEventListener("change",()=>{const i=o.dataset.mapKey;m.csvMap[i]=Number(o.value),L()})}),document.getElementById("chkFlipSign")?.addEventListener("change",o=>{m.csvFlipSign=o.target.checked,L()}),document.getElementById("revDateFmt")?.addEventListener("change",o=>{m.csvDateFormat=o.target.value,L()}),document.getElementById("revAcctType")?.addEventListener("change",o=>{const i=o.target.value;m.reverseAccountType=i,i==="CREDITCARD"&&(m.reverseAccountId==="DE89370400440532013000"||!m.reverseAccountId.trim())?(m.reverseAccountId="4111-XXXX-XXXX-8842",m.reverseBankId="",m.reverseCurrency="USD",m.reverseIntuBid="3000"):i!=="CREDITCARD"&&m.reverseAccountId==="4111-XXXX-XXXX-8842"&&(m.reverseAccountId="DE89370400440532013000",m.reverseBankId="COBADEFFXXX",m.reverseCurrency="EUR"),L()}),document.getElementById("revAccountId")?.addEventListener("change",o=>{m.reverseAccountId=o.target.value,L()}),document.getElementById("revBankId")?.addEventListener("change",o=>{m.reverseBankId=o.target.value,L()}),document.getElementById("revCurrency")?.addEventListener("change",o=>{m.reverseCurrency=o.target.value.toUpperCase(),L()}),document.getElementById("revIntuBid")?.addEventListener("change",o=>{m.reverseIntuBid=o.target.value,L()}),document.getElementById("revOpening")?.addEventListener("change",o=>{m.reverseOpeningBalance=o.target.value,L()}),document.querySelectorAll(".rev-fmt-btn").forEach(o=>{o.addEventListener("click",()=>{m.reverseFormat=o.dataset.fmt,L()})}),document.getElementById("btnDownloadReverse")?.addEventListener("click",()=>{const o=_t();o.text&&(Rt(new Blob([o.text],{type:o.mime}),o.filename),pt(`Downloaded ${o.filename} locally.`))}),document.getElementById("btnVerifyRoundTrip")?.addEventListener("click",()=>{const o=_t();o.text&&(m.activeTab="parse",Mt([{name:o.filename,content:o.text,encoding:"UTF-8"}],!0))})}function L(){const e=document.getElementById("app");if(!e)return;const t=m.toast?.level==="error"?"error":m.toast?.level==="warn"?"warn":"";e.innerHTML=`
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-group">
          <div class="brand-icon">BX</div>
          <div>
            <h1 class="brand-title">BankXML Local</h1>
            <div class="brand-subtitle">CAMT.053 · MT940 · OFX · QBO Bidirectional Converter &amp; Balance Auditor</div>
          </div>
        </div>
        <div class="topbar-badges">
          <span class="pill pill-airgap">🔒 0-Byte Local · Air-Gapped (connect-src 'none')</span>
          <span class="pill pill-price">Mac App Store — $29.99 One-Time (No Subscription) Preview</span>
        </div>
      </header>

      <div class="tab-bar-wrap">
        <div class="segmented">
          <button id="tabParse" class="seg-btn ${m.activeTab==="parse"?"active":""}">
            Parse &amp; Audit → Excel / DATEV EXTF / QBO
          </button>
          <button id="tabReverse" class="seg-btn ${m.activeTab==="reverse"?"active":""}">
            Reverse Convert: CSV → QBO / OFX / CAMT.053
          </button>
        </div>
        ${m.toast?`<div class="status-toast ${t}" title="${S(m.toast.message)}">${S(m.toast.message)}</div>`:""}
      </div>

      <main class="main-container">
        ${m.activeTab==="parse"?xn():Mn()}
      </main>

      <footer class="footer-note">
        Strict GDPR / Zero-Upload architecture: zero-CVE pure-TS XML parser, no servers, no PDF OCR, no tracking scripts. All parsing runs deterministically in local memory.
      </footer>
    </div>
  `,On()}L();
