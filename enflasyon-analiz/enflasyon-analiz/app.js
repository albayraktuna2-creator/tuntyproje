const {rows,forecast,scores,best}=DATA, $=id=>document.getElementById(id);
const AY=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const INK="#14213d", RED="#c1121f", TEAL="#0f7c8c";
const fmt=v=>v.toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
const label=t=>`${AY[+t.slice(5)-1]} ${t.slice(0,4)}`;
const last=rows.at(-1), labels=rows.map(r=>label(r.t));

$("headline").textContent=`${label(last.t)} itibarıyla yıllık enflasyon %${fmt(last.yillik)}`;
const peak=rows.reduce((a,b)=>b.yillik>a.yillik?b:a);
$("stats").innerHTML=[["Son aylık artış","%"+fmt(last.aylik)],["Dönemin zirvesi, "+label(peak.t),"%"+fmt(peak.yillik)],["12 ay sonrası tahmini","%"+fmt(forecast.at(-1).yillik)]]
  .map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");

const years=[...new Set(rows.map(r=>r.t.slice(0,4)))];
const get=(y,m)=>rows.find(r=>r.t===`${y}-${String(m+1).padStart(2,"0")}`);
$("heat").innerHTML="<tr><th>Yıl</th>"+AY.map(a=>`<th>${a}</th>`).join("")+"</tr>"+years.map(y=>"<tr><th>"+y+"</th>"+AY.map((_,m)=>{
  const r=get(y,m); if(!r)return "<td></td>";
  const a=Math.min(Math.max(r.aylik,0)/9,1);
  return `<td style="background:rgba(193,18,31,${.06+a*.94});color:${a>.45?"#fff":INK}">${r.aylik.toFixed(1)}</td>`}).join("")+"</tr>").join("");

const line=(label,data,color,extra={})=>({label,data,borderColor:color,backgroundColor:color,pointRadius:0,borderWidth:2,...extra});
const draw=(id,type,labels,datasets)=>new Chart($(id),{type,data:{labels,datasets},options:{maintainAspectRatio:false,interaction:{mode:"index",intersect:false}}});
draw("annual","line",labels,[line("Yıllık TÜFE (%)",rows.map(r=>r.yillik),RED)]);
draw("monthly","bar",labels,[line("Aylık TÜFE (%)",rows.map(r=>r.aylik),INK)]);

let cmp,ind;
for(const id of ["y1","y2"]) $(id).innerHTML=years.map(y=>`<option>${y}</option>`).join("");
$("y1").value=years.at(-2); $("y2").value=years.at(-1);
function compare(){cmp?.destroy();cmp=draw("compare","bar",AY,[["y1",INK],["y2",RED]].map(([id,c])=>line($(id).value+" aylık (%)",AY.map((_,m)=>get($(id).value,m)?.aylik??null),c)))}
function indicator(){ind?.destroy();ind=draw("indicator","line",labels,[line($("ind").selectedOptions[0].text,rows.map(r=>r[$("ind").value]),TEAL)])}
$("y1").onchange=$("y2").onchange=compare; $("ind").onchange=indicator; compare(); indicator();

const past=rows.slice(-36), pad=Array(past.length-1).fill(null);
draw("forecast","line",[...past,...forecast].map(r=>label(r.t)),[
  line("Gerçekleşen yıllık (%)",past.map(r=>r.yillik),INK),
  line("Tahmin (%)",[...pad,last.yillik,...forecast.map(r=>r.yillik)],RED,{borderDash:[7,5]})]);
$("note").textContent=`Kullanılan model: ${best}. Model aylık artışı tahmin eder; yıllık oran son 12 ayın bileşik etkisinden hesaplanır. Ufuk uzadıkça belirsizlik artar.`;
$("ftable").innerHTML="<tr><th>Ay</th><th>Aylık %</th><th>Yıllık %</th></tr>"+forecast.map(r=>`<tr><th>${label(r.t)}</th><td>${fmt(r.aylik)}</td><td>${fmt(r.yillik)}</td></tr>`).join("");
$("scores").innerHTML="<tr><th>Model (son 24 ay testi)</th><th>MAE</th><th>RMSE</th></tr>"+Object.entries(scores).map(([k,v])=>`<tr><th>${k}</th><td>${fmt(v.mae)}</td><td>${fmt(v.rmse)}</td></tr>`).join("");
