(()=>{
const D=window.DRI,KEY="cfn-dri-demo-v1",$=id=>document.getElementById(id);
let S,me="guest",stored=true;
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.version===1&&Array.isArray(s.users))return s}catch(e){stored=false}return D.fresh()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));stored=true}catch(e){stored=false}};
const h=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.flat().filter(k=>k!==null&&k!==false&&k!==undefined));return e};
const say=(msg,bad)=>{const m=$("msg");m.textContent=msg;m.className=bad?"bad":""};
// Every change goes through here: apply to a copy, keep it only if the rule passes.
function run(fn,done){
  const before=JSON.stringify(S);
  try{fn();save();say(done);draw();return true}catch(e){S=JSON.parse(before);say(e.message,true);return false}
}
const act=(label,fn,done)=>h("button",{type:"button",className:"btn",textContent:label,onclick:()=>run(fn,done)});
const user=id=>S.users.find(u=>u.id===id),tool=id=>S.tools.find(t=>t.id===id);
const table=(heads,rows,empty)=>rows.length?h("div",{className:"scroll"},h("table",{},h("thead",{},h("tr",{},heads.map(t=>h("th",{textContent:t,scope:"col"})))),
  h("tbody",{},rows.map(r=>h("tr",{},r.map((c,i)=>{const td=h("td",{},c);td.dataset.l=heads[i];return td})))))):h("p",{textContent:empty});
const field=(label,el)=>h("label",{},label,el);
const input=(name,type,extra={})=>h("input",{name,type,required:true,...extra});
const select=(name,opts,value)=>{const s=h("select",{name},opts.map(([v,t])=>h("option",{value:v,textContent:t})));if(value)s.value=value;return s};
const form=(button,fields,submit)=>{const f=h("form",{className:"fields"},fields,h("button",{className:"btn solid",textContent:button}));
  f.onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(f)))};return f};
const STATUS={unverified:"Not yet verified",available:"Open for booking",down:"Out of service"};

function panelRegister(){
  return form("Register",[field("Full name",input("name","text",{maxLength:80})),field("Email",input("email","email",{maxLength:120})),
    field("Institution",input("affiliation","text",{maxLength:120}))],d=>{
    let u;if(run(()=>u=D.register(S,d),"Registered. A manager must now approve you. To try that, view as Demo manager.")){me=u.id;draw()}});
}
function panelTools(){
  const mgr=me==="mgr";
  return table(["Tool","Area","Status"],S.tools.map(t=>[t.name,t.group,mgr?(()=>{const s=select("status",Object.entries(STATUS),t.status);
    s.setAttribute("aria-label","Status of "+t.name);s.onchange=()=>run(()=>D.setTool(S,me,t.id,s.value),t.name+" updated.");return s})():h("span",{className:"tag "+t.status,textContent:STATUS[t.status]})]));
}
function panelBook(){
  const u=user(me);
  if(!u||u.role!=="user")return h("p",{textContent:"View as a registered user to book a tool."});
  const open=S.tools.filter(t=>t.status==="available"&&u.tools.includes(t.id));
  if(u.status!=="approved"||!u.safety||!open.length)return h("div",{},h("p",{textContent:"You cannot book yet. You need all of these:"}),
    h("ul",{className:"checks"},[[u.status==="approved","Registration approved"],[u.safety,"Safety training recorded"],[open.length>0,"Authorised for a tool that is open"]].map(([ok,t])=>h("li",{textContent:(ok?"Done: ":"Waiting: ")+t}))));
  return form("Request booking",[field("Tool",select("tool",open.map(t=>[t.id,t.name]))),field("Date",input("date","date",{min:D.today(new Date())})),
    field("Start",input("start","time",{min:D.OPEN,max:D.CLOSE})),field("End",input("end","time",{min:D.OPEN,max:D.CLOSE})),
    field("Purpose",input("purpose","text",{maxLength:160}))],d=>run(()=>D.book(S,me,d),"Booking requested."));
}
function panelBookings(){
  const u=user(me);if(!u)return h("p",{textContent:"Choose who you are viewing as to see bookings."});
  const staff=u.role!=="user",list=S.bookings.filter(b=>staff||b.user===me).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
  return table(["Booking","When","Tool","By","Status","Action"],list.map(b=>{
    const acts=h("div",{});
    if(staff&&b.status==="requested")acts.append(act("Approve",()=>D.decide(S,me,b.id,true),"Approved."),act("Reject",()=>D.decide(S,me,b.id,false),"Rejected."));
    if((b.user===me||u.role==="manager")&&(b.status==="requested"||b.status==="approved"))acts.append(act("Cancel",()=>D.cancel(S,me,b.id),"Cancelled."));
    if(staff&&b.status==="approved")acts.append(h("details",{},h("summary",{textContent:"Log session"}),
      form("Save log",[field("Actual start",input("start","time",{value:b.start})),field("Actual end",input("end","time",{value:b.end})),field("Note",input("notes","text",{maxLength:300}))],d=>run(()=>D.logSession(S,me,b.id,d),"Session logged."))));
    return [b.id,b.date+", "+b.start+" to "+b.end,tool(b.tool).name,user(b.user).name,
      h("span",{},b.status,b.reason?": "+b.reason:"",b.log?h("small",{textContent:" ("+b.log.start+" to "+b.log.end+") "+b.log.notes}):null,h("small",{textContent:" Purpose: "+b.purpose})),acts]}),"No bookings yet.");
}
function panelPeople(){
  const people=S.users.filter(u=>u.role==="user");
  if(!people.length)return h("p",{textContent:"No registrations yet."});
  return h("div",{},people.map(u=>{
    const boxes=S.tools.map(t=>h("label",{className:"check"},h("input",{type:"checkbox",name:"tool",value:t.id,checked:u.tools.includes(t.id)}),t.name));
    const f=h("form",{},h("div",{className:"fields"},field("Registration",select("status",[["pending","Pending"],["approved","Approved"],["suspended","Suspended"]],u.status)),
      h("label",{className:"check"},h("input",{type:"checkbox",name:"safety",checked:u.safety}),"Safety training recorded")),
      h("fieldset",{},h("legend",{textContent:"Authorised tools"}),boxes),h("button",{className:"btn",textContent:"Save access"}));
    f.onsubmit=e=>{e.preventDefault();const d=new FormData(f);run(()=>D.setUser(S,me,u.id,{status:d.get("status"),safety:d.has("safety"),tools:d.getAll("tool")}),"Access saved for "+u.name+".")};
    return h("details",{open:u.status==="pending"},h("summary",{textContent:u.name+", "+u.affiliation+" ("+u.status+")"}),h("p",{textContent:u.email}),f)}));
}
function panelAudit(){
  return table(["Time","By","Action"],S.audit.slice(0,50).map(a=>[new Date(a.at).toLocaleString("en-IN"),(user(a.who)||{name:a.who}).name,a.text]),"Nothing recorded yet.");
}
function draw(){
  if(me!=="guest"&&!user(me))me="guest";
  const who=$("who");
  who.replaceChildren(h("option",{value:"guest",textContent:"New visitor"}),...S.users.map(u=>h("option",{value:u.id,textContent:u.name+(u.role==="user"?" (user)":"")})));
  who.value=me;
  const role=(user(me)||{}).role;
  const show={register:me==="guest",tools:true,book:role==="user",bookings:!!role,people:role==="manager",audit:role==="manager"};
  const make={register:panelRegister,tools:panelTools,book:panelBook,bookings:panelBookings,people:panelPeople,audit:panelAudit};
  for(const k in make){const sec=$(k);sec.hidden=!show[k];sec.querySelector(".body").replaceChildren(...(show[k]?[make[k]()]:[]))}
  if(!stored)say("This browser is not saving data. Changes will be lost when you close the page.",true);
}
S=load();
$("who").onchange=e=>{me=e.target.value;say("");draw()};
$("sample").onclick=()=>{
  if(!confirm("Replace the demo data on this browser with sample data?"))return;
  S=D.fresh();
  run(()=>{const u=D.register(S,{name:"Sample researcher",email:"researcher@example.org",affiliation:"Sample University"});
    ["spin","aligner","thermal"].forEach(t=>D.setTool(S,"mgr",t,"available"));
    D.setUser(S,"mgr",u.id,{status:"approved",safety:true,tools:["spin","aligner","thermal"]});me=u.id},"Sample data loaded. Its tool statuses are examples only.");
};
$("reset").onclick=()=>{if(!confirm("Delete all demo data on this browser?"))return;S=D.fresh();me="guest";save();say("Demo data deleted.");draw()};
$("export").onclick=()=>{const a=h("a",{href:URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:"application/json"})),download:"cfn-dri-demo.json"});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
draw();
})();
