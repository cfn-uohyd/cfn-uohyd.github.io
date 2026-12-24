const menu=document.querySelector(".menu"),nav=document.getElementById("nav");
function setMenu(open){nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",open);menu.textContent=open?"Close":"Menu"}
menu.onclick=()=>setMenu(!nav.classList.contains("open"));
nav.onclick=e=>{if(e.target.closest("a"))setMenu(false)};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);menu.focus()}});
const toast=document.querySelector(".toast");let timer;
document.querySelectorAll('main a[href^="mailto:"]').forEach(a=>{
  const addr=a.href.slice(7),b=document.createElement("button");
  b.type="button";b.className="copy";b.textContent="Copy";b.setAttribute("aria-label","Copy "+addr);
  b.onclick=async()=>{let msg="Copied "+addr;try{await navigator.clipboard.writeText(addr)}catch(e){msg="Could not copy. Select the address and copy it."}
    toast.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>toast.textContent="",3000)};
  a.after(b);
});
const viewer=document.getElementById("viewer");
if(viewer&&viewer.showModal){
  document.querySelectorAll("a.zoom").forEach(a=>a.onclick=e=>{e.preventDefault();const i=viewer.querySelector("img");i.src=a.href;i.alt=a.querySelector("img").alt;viewer.showModal()});
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
}

// Quick search: Ctrl/Cmd+K or the Search button
(()=>{
  const pages=[["Home","index.html"],["Recent workshops","index.html#news"],["About us","about.html"],["People","about.html#people"],["Facilities","facilities.html"],["Lithography and wet processing","facilities.html#litho"],["Thin film deposition","facilities.html#deposition"],["Plasma and annealing","facilities.html#plasma-anneal"],["Inspection and packaging","facilities.html#inspect"],["Spin coater","facilities.html#litho"],["Mask aligner","facilities.html#litho"],["Wet bench","facilities.html#litho"],["E-beam evaporator","facilities.html#deposition"],["Sputtering","facilities.html#deposition"],["Thermal evaporator","facilities.html#deposition"],["Plasma processing","facilities.html#plasma-anneal"],["Rapid thermal annealer","facilities.html#plasma-anneal"],["Surface profiler","facilities.html#inspect"],["Optical microscope","facilities.html#inspect"],["Wire bonder","facilities.html#inspect"],["Scriber","facilities.html#inspect"],["Electron beam lithography","facilities.html#analysis"],["Transmission electron microscope","facilities.html#analysis"],["Physical property measurement systems","facilities.html#analysis"],["NMR spectrometer","facilities.html#analysis"],["Scanning near-field optical microscope","facilities.html#analysis"],["SQUID magnetometer","facilities.html#analysis"],["Training and fees","training.html#workshop"],["2027 calendar","training.html#calendar"],["Internships","training.html#internships"],["Booking portal demo","portal.html"],["Common questions","training.html#faq"],["Contact","training.html#contact"]];
  const make=(tag,props)=>Object.assign(document.createElement(tag),props);
  const open=make("button",{type:"button",className:"search",textContent:"Search"});
  const box=make("dialog",{className:"palette"}),input=make("input",{type:"search",placeholder:"Search pages"}),list=make("div",{});
  if(!box.showModal)return;
  box.setAttribute("aria-label","Search the site");input.setAttribute("aria-label","Search pages");
  box.append(input,list);document.body.append(box);nav.append(open);
  const draw=()=>{
    const q=input.value.trim().toLowerCase(),hit=pages.filter(p=>p[0].toLowerCase().includes(q));
    list.replaceChildren(...hit.map(p=>make("a",{href:p[1],textContent:p[0],onclick:()=>box.close()})));
    if(!hit.length)list.append(make("p",{textContent:"No match. Try “deposition” or “contact”."}));
  };
  const show=()=>{if(box.open)return;input.value="";draw();box.showModal()};
  open.onclick=show;input.oninput=draw;
  box.onclick=e=>{if(e.target===box)box.close()};
  box.onkeydown=e=>{
    const a=[input,...list.querySelectorAll("a")],i=a.indexOf(document.activeElement);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();a[(i+(e.key==="ArrowDown"?1:-1)+a.length)%a.length].focus()}
    else if(e.key==="Enter"&&i===0&&a[1]){e.preventDefault();a[1].click()}
  };
  document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();show()}});
})();
