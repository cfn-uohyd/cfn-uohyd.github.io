(()=>{
  const box=document.getElementById("gcal"),id=(window.SITE.calendarId||"").trim();
  const make=(tag,props)=>Object.assign(document.createElement(tag),props);
  if(!id){box.append(make("a",{className:"btn",textContent:"Email us for dates",href:"mailto:sldvarma@uohyd.ac.in?subject=Workshop%20dates"}));return}
  const q=encodeURIComponent(id);
  box.append(
    make("iframe",{className:"gcal",title:"CFN events in Google Calendar",loading:"lazy",src:"https://calendar.google.com/calendar/embed?src="+q+"&ctz=Asia%2FKolkata"}),
    make("a",{className:"btn",textContent:"Add to Google Calendar",href:"https://calendar.google.com/calendar/u/0/r?cid="+q,target:"_blank",rel:"noopener"}));
})();

// 2027 year view. Week 1 starts on the first day of each quarter.
(()=>{
  const sec=document.getElementById("calendar"),old=sec&&sec.querySelector(".grid");if(!old)return;
  const make=(tag,props)=>Object.assign(document.createElement(tag),props);
  const names={intro:"Intro session (half a day in week 4)",online:"Online course (3 days in weeks 5 to 8)",reg:"Registration closes (week 9)",shop:"Workshop (2 weeks)"};
  // Workshop: two working weeks, starting the first Monday on or after week 12.
  const shops=[0,3,6,9].map(m=>{const a=new Date(2027,m,78);a.setDate(a.getDate()+(8-a.getDay())%7);return[a,new Date(2027,a.getMonth(),a.getDate()+11)]});
  const phase=d=>{
    if(shops.some(([a,b])=>d>=a&&d<=b))return d.getDay()%6?"shop":"";
    const start=new Date(2027,d.getMonth()-d.getMonth()%3,1),w=Math.floor(Math.round((d-start)/864e5)/7)+1;
    return w===4?"intro":w>4&&w<=8?"online":w===9?"reg":"";
  };
  const year=make("div",{className:"year"});
  for(let m=0;m<12;m++){
    const first=new Date(2027,m,1),table=make("table",{}),name=first.toLocaleString("en-IN",{month:"long"});
    table.append(make("caption",{textContent:name}));
    let row=table.insertRow();
    for(const d of ["M","T","W","T","F","S","S"])row.append(make("th",{textContent:d}));
    row=table.insertRow();
    for(let i=0;i<(first.getDay()+6)%7;i++)row.insertCell();
    for(let n=1;n<=new Date(2027,m+1,0).getDate();n++){
      if(row.cells.length===7)row=table.insertRow();
      const cell=row.insertCell(),p=phase(new Date(2027,m,n));
      cell.textContent=n;
      if(p){cell.className=p;cell.title=names[p];cell.setAttribute("aria-label",n+" "+name+": "+names[p])}
    }
    year.append(table);
  }
  const key=make("ul",{className:"key"});
  for(const k in names){const li=make("li",{});li.append(make("span",{className:k}),names[k]);key.append(li)}
  const more=make("details",{className:"after"});
  old.before(make("p",{textContent:"Dates are tentative. They follow the week plan."}),key,year,more);
  more.append(make("summary",{textContent:"Quarter by quarter"}),old);
})();
