const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const news=document.getElementById("newslist"),posts=document.getElementById("posts");
news.replaceChildren(...window.SITE.news.map(n=>{
  const c=el("article","","card");c.append(el("h3",n.title),el("span",n.date,"tag"),el("p",n.text));
  if(/^https:\/\//.test(n.link)){const a=el("a","Read more");a.href=n.link;c.append(a)}
  return c}));
if(!news.children.length)news.append(el("p","No announcements right now."));
posts.replaceChildren(...window.SITE.alumni.filter(p=>p.embed.startsWith("https://www.linkedin.com/embed/")).map(p=>{
  const c=el("article","","card"),f=el("iframe","","post");
  f.src=p.embed;f.title="LinkedIn post by "+p.name;f.loading="lazy";
  c.append(el("h3",p.name),el("p",p.batch),f);return c}));
if(!posts.children.length){const d=el("div"),a=el("a","Send us your post","btn");a.href="mailto:nanotechnology@uohyd.ac.in?subject=Workshop%20alumni%20post";d.append(el("p","No alumni posts yet. Attended a workshop? Email us the link to your LinkedIn post."),a);posts.append(d)}
