// CFN-DRI rules. No DOM here, so a server can reuse the same checks later.
(function(g){
const OPEN="09:00",CLOSE="18:00";
const TOOLS=[["spin","Spin coater","Lithography"],["aligner","Mask aligner (SUSS MJB4)","Lithography"],["wet","Wet bench","Lithography"],
["ebeam","E-beam evaporator (HHV Auto 500)","Deposition"],["sputter","RF sputtering","Deposition"],["thermal","Thermal evaporator","Deposition"],
["plasma","Plasma processing (Oxford PlasmaPro 100 Cobra)","Plasma and annealing"],["rta","Rapid thermal annealer (AnnealSys AS-One)","Plasma and annealing"],
["profiler","Surface profiler (Ambios XP-200)","Inspection"],["micro","Optical microscopes","Inspection"],["bonder","Wire bonder (West Bond)","Packaging"],["scriber","Manual scriber","Packaging"]];
const fail=m=>{throw new Error(m)};
const fresh=()=>({version:1,seq:0,
  users:[{id:"mgr",name:"Demo manager",email:"manager@example.org",affiliation:"CFN",role:"manager",status:"approved",safety:true,tools:[]},
         {id:"op",name:"Demo operator",email:"operator@example.org",affiliation:"CFN",role:"operator",status:"approved",safety:true,tools:[]}],
  tools:TOOLS.map(([id,name,group])=>({id,name,group,status:"unverified"})),bookings:[],audit:[]});
const find=(list,id,what)=>list.find(x=>x.id===id)||fail(what+" not found.");
const actor=(s,id,...roles)=>{const u=find(s.users,id,"User");if(roles.length&&!roles.includes(u.role))fail("Your role cannot do this.");return u};
const note=(s,who,text,now)=>s.audit.unshift({at:now.toISOString(),who,text});
const today=now=>[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
const clock=now=>now.toTimeString().slice(0,5);
const overlap=(a,b)=>a.date===b.date&&a.start<b.end&&b.start<a.end;
const live=b=>b.status==="requested"||b.status==="approved";
const isDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d+"T00:00:00Z").toJSON()?.startsWith(d);
const isTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
function cancelWhere(s,test,why,who,now){
  s.bookings.filter(b=>live(b)&&b.date>=today(now)&&test(b)).forEach(b=>{b.status="cancelled";b.reason=why;note(s,who,"Cancelled "+b.id+": "+why,now)});
}
function register(s,d,now=new Date()){
  const name=(d.name||"").trim(),email=(d.email||"").trim().toLowerCase(),affiliation=(d.affiliation||"").trim();
  if(!name||!affiliation)fail("Enter your name and institution.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail("Enter a valid email address.");
  if(s.users.some(u=>u.email===email))fail("This email is already registered.");
  const u={id:"u"+(++s.seq),name,email,affiliation,role:"user",status:"pending",safety:false,tools:[]};
  s.users.push(u);note(s,u.id,"Registered "+name,now);return u;
}
function setUser(s,by,id,change,now=new Date()){
  actor(s,by,"manager");const u=find(s.users,id,"User");
  if(u.role!=="user")fail("Staff accounts are fixed in this demo.");
  if("status" in change){if(!["pending","approved","suspended"].includes(change.status))fail("Unknown status.");u.status=change.status}
  if("safety" in change)u.safety=!!change.safety;
  if("tools" in change)u.tools=change.tools.filter(t=>s.tools.some(x=>x.id===t));
  note(s,by,"Updated access for "+u.name,now);
  cancelWhere(s,b=>b.user===id&&(u.status!=="approved"||!u.safety||!u.tools.includes(b.tool)),"Access withdrawn",by,now);
}
function setTool(s,by,id,status,now=new Date()){
  actor(s,by,"manager");const t=find(s.tools,id,"Tool");
  if(!["unverified","available","down"].includes(status))fail("Unknown status.");
  t.status=status;note(s,by,t.name+" set to "+status,now);
  if(status!=="available")cancelWhere(s,b=>b.tool===id,"Tool not available",by,now);
}
function book(s,by,d,now=new Date()){
  const u=actor(s,by,"user"),t=find(s.tools,d.tool,"Tool"),purpose=(d.purpose||"").trim();
  if(u.status!=="approved")fail("Your registration is not approved.");
  if(!u.safety)fail("Safety training is not recorded for you.");
  if(!u.tools.includes(t.id))fail("You are not authorised for this tool.");
  if(t.status!=="available")fail("This tool is not open for booking.");
  if(!isDate(d.date)||!isTime(d.start)||!isTime(d.end))fail("Enter a date, start time and end time.");
  if(d.date<today(now)||(d.date===today(now)&&d.start<=clock(now)))fail("Pick a time in the future.");
  if(d.end<=d.start)fail("End time must be after start time.");
  if(d.start<OPEN||d.end>CLOSE)fail("Book between "+OPEN+" and "+CLOSE+".");
  if(!purpose)fail("Say what the session is for.");
  if(s.bookings.some(b=>live(b)&&b.tool===t.id&&overlap(b,d)))fail("That tool is already booked at this time.");
  if(s.bookings.some(b=>live(b)&&b.user===by&&overlap(b,d)))fail("You already have a booking at this time.");
  const b={id:"B"+(++s.seq),user:by,tool:t.id,date:d.date,start:d.start,end:d.end,purpose,status:"requested"};
  s.bookings.push(b);note(s,by,"Requested "+b.id+" for "+t.name,now);return b;
}
function decide(s,by,id,ok,now=new Date()){
  actor(s,by,"manager","operator");const b=find(s.bookings,id,"Booking");
  if(b.status!=="requested")fail("This booking is already "+b.status+".");
  if(ok&&(b.date<today(now)))fail("This date has passed. Reject it instead.");
  b.status=ok?"approved":"rejected";note(s,by,(ok?"Approved ":"Rejected ")+id,now);
}
function cancel(s,by,id,now=new Date()){
  const b=find(s.bookings,id,"Booking"),u=actor(s,by);
  if(b.user!==by&&u.role!=="manager")fail("You can cancel only your own booking.");
  if(!live(b))fail("This booking is already "+b.status+".");
  b.status="cancelled";note(s,by,"Cancelled "+id,now);
}
function logSession(s,by,id,d,now=new Date()){
  actor(s,by,"manager","operator");const b=find(s.bookings,id,"Booking"),notes=(d.notes||"").trim();
  if(b.status!=="approved")fail("Only approved bookings can be logged.");
  if(b.date>today(now)||(b.date===today(now)&&d.end>clock(now)))fail("You cannot log a session before it ends.");
  if(!isTime(d.start)||!isTime(d.end)||d.end<=d.start)fail("Enter the actual start and end times.");
  if(!notes)fail("Add a short session note.");
  b.status="completed";b.log={start:d.start,end:d.end,notes,by};note(s,by,"Logged session "+id,now);
}
const api={fresh,register,setUser,setTool,book,decide,cancel,logSession,today,OPEN,CLOSE};
if(typeof module!=="undefined")module.exports=api;else g.DRI=api;
})(this);
