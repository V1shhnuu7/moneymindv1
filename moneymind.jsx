import { useState, useEffect, useRef, useCallback } from "react";

/* ─── THEME ─── */
const T = {
  bg: "#07090a", bg2: "#0d1113", bg3: "#131819", card: "#151c1c",
  border: "rgba(255,255,255,0.055)", border2: "rgba(255,255,255,0.1)",
  text: "#e4e0d8", muted: "#787470", hint: "#3c3a36",
  lime: "#b4e24e", limeGlow: "rgba(180,226,78,0.11)",
  teal: "#4dddb6", amber: "#e6c14e", rose: "#e05555", violet: "#9b54e4",
};

const css = (obj) => Object.entries(obj).map(([k,v])=>`${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}:${v}`).join(';');

/* ─── TOPICS DATA ─── */
const TOPICS_META = [
  { id:"budgeting",  n:"01", title:"Budgeting",         tagline:"Every rupee needs a job.",                        desc:"Allocate your income intentionally with the 50/30/20 framework." },
  { id:"saving",     n:"02", title:"Saving",             tagline:"Build your financial floor.",                     desc:"Emergency funds, savings ladders, and the right instruments to park money." },
  { id:"debt",       n:"03", title:"Debt Management",    tagline:"Know which side of interest you're on.",         desc:"Good vs bad debt, EMI true costs, and the fastest payoff strategies." },
  { id:"investing",  n:"04", title:"Investing",          tagline:"Make money work while you sleep.",               desc:"Asset classes, risk-return tradeoffs, SIPs, and diversification." },
  { id:"compound",   n:"05", title:"Compound Interest",  tagline:"The 8th wonder of the world.",                   desc:"Visualise exponential growth with a live SIP calculator." },
  { id:"retirement", n:"06", title:"Retirement",         tagline:"Compound interest with a deadline.",             desc:"Corpus targets, SIP requirements, PPF, NPS, and EPF explained." },
  { id:"insurance",  n:"07", title:"Insurance",          tagline:"Protect everything you're building.",            desc:"Term life, health, critical illness — what to buy and what to skip." },
  { id:"taxes",      n:"08", title:"Taxes",              tagline:"Don't pay more than you legally owe.",           desc:"Old vs new regime calculator with FY2024-25 slabs and deductions." },
  { id:"credit",     n:"09", title:"Credit Score",       tagline:"Your financial reputation, quantified.",         desc:"What builds and destroys your CIBIL score, and how to go from zero to excellent." },
  { id:"realestate", n:"10", title:"Real Estate",        tagline:"The most emotional investment decision.",        desc:"Price-to-rent calculator, hidden costs, and REITs as a smarter alternative." },
  { id:"networth",   n:"11", title:"Net Worth",          tagline:"The only number that tells the truth.",          desc:"Calculate your true financial position and the four levers to grow it." },
  { id:"mindset",    n:"12", title:"Money Mindset",      tagline:"Why smart people make bad financial decisions.", desc:"Loss aversion, herd mentality, present bias — and how to beat them." },
];

/* ─── UTILS ─── */
const fmtL = v => {
  v = Math.round(v);
  if (v < 0) return "−" + fmtL(-v);
  if (v >= 10000000) return "₹" + (v/10000000).toFixed(2) + "Cr";
  if (v >= 100000)   return "₹" + (v/100000).toFixed(1) + "L";
  if (v >= 1000)     return "₹" + (v/1000).toFixed(0) + "K";
  return "₹" + v.toLocaleString("en-IN");
};

/* ─── GLOBAL STYLES ─── */
const GlobalStyle = () => {
  useEffect(()=>{
    if(!document.getElementById("chartjs-cdn")){
      const s = document.createElement("script");
      s.id = "chartjs-cdn";
      s.src = "https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js";
      document.head.appendChild(s);
    }
  },[]);
  return (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body{font-family:'DM Sans',sans-serif;background:${T.bg};color:${T.text};line-height:1.72;font-size:17px;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
    ::-webkit-scrollbar{width:3px;}
    ::-webkit-scrollbar-thumb{background:rgba(180,226,78,0.22);border-radius:2px;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
    @keyframes pulse{0%,100%{opacity:1;}50%{opacity:.2;}}
    @keyframes bob{0%,100%{transform:translateY(0);}50%{transform:translateY(8px);}}
    @keyframes shimmer{0%{background-position:-200% 0;}100%{background-position:200% 0;}}
    .fade-up{opacity:0;animation:fadeUp .55s ease forwards;}
    input[type=range]{-webkit-appearance:none;height:2px;background:${T.border2};border-radius:2px;outline:none;width:100%;cursor:pointer;}
    input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:${T.lime};cursor:pointer;transition:transform .15s,box-shadow .15s;}
    input[type=range]::-webkit-slider-thumb:hover{transform:scale(1.25);box-shadow:0 0 0 8px rgba(180,226,78,.12);}
    input[type=number],select{background:${T.bg2};border:1px solid ${T.border};color:${T.text};padding:10px 14px;border-radius:8px;font-size:.9rem;font-family:'DM Sans',sans-serif;outline:none;width:100%;}
    input[type=number]:focus,select:focus{border-color:${T.lime};outline:none;}
    canvas{max-width:100%;}
  `}</style>
  );
};

/* ─── SMALL COMPONENTS ─── */
const Mono = ({children, style={}}) => (
  <span style={{fontFamily:"'JetBrains Mono',monospace", ...style}}>{children}</span>
);
const Tag = ({children, color}) => (
  <span style={{display:"inline-block",fontSize:".7rem",padding:"3px 10px",borderRadius:"100px",marginRight:4,fontWeight:500,background:`${color}18`,color}}>{children}</span>
);
const Hl = ({children}) => (
  <div style={{background:"linear-gradient(135deg,rgba(180,226,78,.06),rgba(180,226,78,.02))",border:`1px solid rgba(180,226,78,.16)`,borderRadius:12,padding:"1.5rem 1.75rem",margin:"1.75rem 0",position:"relative",paddingLeft:"2rem"}}>
    <div style={{position:"absolute",left:0,top:0,bottom:0,width:3,background:`linear-gradient(to bottom,${T.lime},rgba(180,226,78,.1))`,borderRadius:0}}/>
    <p style={{color:T.text,margin:0,fontSize:".98rem",lineHeight:1.85}}>{children}</p>
  </div>
);
const Card = ({children, style={}}) => (
  <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:18,padding:"2rem 2.25rem",marginBottom:"1.5rem",...style}}>
    {children}
  </div>
);
const CardH3 = ({children}) => (
  <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",fontWeight:700,marginBottom:"1rem",color:T.text}}>{children}</h3>
);
const CardP = ({children}) => (
  <p style={{color:T.muted,fontSize:".98rem",lineHeight:1.85,marginBottom:"1rem"}}>{children}</p>
);
const KpGrid = ({children}) => (
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:"1rem",margin:"1.75rem 0"}}>{children}</div>
);
const Kp = ({num, title, children}) => (
  <div style={{background:T.bg3,border:`1px solid ${T.border}`,borderRadius:12,padding:"1.4rem"}}>
    <Mono style={{fontSize:".62rem",color:T.lime,letterSpacing:".1em",textTransform:"uppercase",marginBottom:".55rem",display:"block"}}>{num}</Mono>
    <h4 style={{fontSize:".98rem",fontWeight:500,marginBottom:".45rem",color:T.text}}>{title}</h4>
    <p style={{fontSize:".86rem",color:T.muted,lineHeight:1.65,margin:0}}>{children}</p>
  </div>
);
const TW = ({children}) => (
  <div style={{overflowX:"auto",borderRadius:14,border:`1px solid ${T.border}`,margin:"1.75rem 0"}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:".9rem"}}>{children}</table>
  </div>
);
const Th = ({children}) => <th style={{textAlign:"left",padding:"12px 16px",borderBottom:`1px solid ${T.border2}`,color:T.hint,fontWeight:500,fontSize:".72rem",textTransform:"uppercase",letterSpacing:".08em"}}>{children}</th>;
const Td = ({children,first}) => <td style={{padding:"12px 16px",borderBottom:`1px solid ${T.border}`,color:first?T.text:T.muted,fontWeight:first?500:"normal"}}>{children}</td>;

const Vbox = ({type, children}) => {
  const styles = {
    g:{background:"rgba(77,221,182,.07)",border:"1px solid rgba(77,221,182,.18)",color:T.teal},
    w:{background:"rgba(230,193,78,.07)",border:"1px solid rgba(230,193,78,.18)",color:T.amber},
    b:{background:"rgba(224,85,85,.07)",border:"1px solid rgba(224,85,85,.18)",color:T.rose},
  };
  return <div style={{marginTop:"1.5rem",padding:"1.1rem 1.4rem",borderRadius:12,fontSize:".9rem",lineHeight:1.75,...styles[type]}}>{children}</div>;
};

const Rb = ({label, value, color}) => (
  <div style={{background:T.bg2,border:`1px solid ${T.border}`,borderRadius:12,padding:"1.1rem 1.25rem"}}>
    <div style={{fontSize:".68rem",color:T.hint,textTransform:"uppercase",letterSpacing:".1em",marginBottom:".5rem",fontWeight:500}}>{label}</div>
    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.65rem",fontWeight:700,color:color||T.text,lineHeight:1.1}}>{value||"—"}</div>
  </div>
);
const Rg = ({children}) => (
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:".8rem",marginTop:"1.5rem"}}>{children}</div>
);

/* ─── SLIDER ROW ─── */
const Cr = ({label, id, min, max, step, value, onChange, display}) => (
  <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.25rem",flexWrap:"wrap"}}>
    <label style={{fontSize:".9rem",color:T.muted,minWidth:210,flex:"0 0 210px",lineHeight:1.4}}>{label}</label>
    <input type="range" id={id} min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} style={{flex:1,minWidth:80}}/>
    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".85rem",color:T.lime,minWidth:80,textAlign:"right",fontWeight:500,flexShrink:0}}>{display}</span>
  </div>
);

/* ─── CALC WRAPPER ─── */
const Calc = ({title, children}) => (
  <div style={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:18,padding:"2rem 2.25rem",margin:"2rem 0"}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:"1.75rem"}}>
      <div style={{width:20,height:1,background:T.lime,flexShrink:0}}/>
      <Mono style={{fontSize:".67rem",fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:T.lime}}>{title}</Mono>
    </div>
    {children}
  </div>
);

/* ══════════════════════════════════════════════
   CALCULATORS (React hooks)
══════════════════════════════════════════════ */
const BudgetCalc = () => {
  const [inc, setInc] = useState(60000);
  return (
    <Calc title="50/30/20 Budget Calculator">
      <Cr label="Monthly take-home income (₹)" id="b-inc" min={10000} max={300000} step={1000} value={inc} onChange={setInc} display={fmtL(inc)}/>
      <Rg>
        <Rb label="Needs (50%)" value={fmtL(inc*.5)} color={T.teal}/>
        <Rb label="Wants (30%)" value={fmtL(inc*.3)} color={T.violet}/>
        <Rb label="Savings (20%)" value={fmtL(inc*.2)} color={T.amber}/>
      </Rg>
      <div style={{marginTop:"1.1rem",display:"flex",flexDirection:"column",gap:6}}>
        {[["Needs","50%",T.teal,50],["Wants","30%",T.violet,30],["Savings","20%",T.amber,20]].map(([l,p,c,w])=>(
          <div key={l} style={{display:"flex",alignItems:"center",gap:10,fontSize:".72rem",color:T.hint}}>
            <span style={{minWidth:52}}>{l}</span>
            <div style={{flex:1,height:5,background:T.border,borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${w}%`,background:c,borderRadius:3}}/>
            </div>
            <span>{p}</span>
          </div>
        ))}
      </div>
    </Calc>
  );
};

const EfCalc = () => {
  const [exp, setExp] = useState(35000);
  const [months, setMonths] = useState(6);
  const [saved, setSaved] = useState(50000);
  const target = exp * months;
  const gap = Math.max(0, target - saved);
  const pct = target > 0 ? Math.min(100, Math.round(saved/target*100)) : 0;
  return (
    <Calc title="Emergency Fund Calculator">
      <Cr label="Monthly essential expenses (₹)" id="ef-exp" min={5000} max={150000} step={1000} value={exp} onChange={setExp} display={fmtL(exp)}/>
      <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.25rem",flexWrap:"wrap"}}>
        <label style={{fontSize:".9rem",color:T.muted,minWidth:210,flex:"0 0 210px"}}>Employment type</label>
        <select value={months} onChange={e=>setMonths(Number(e.target.value))} style={{flex:1}}>
          <option value={6}>Salaried (6 months)</option>
          <option value={9}>Self-employed (9 months)</option>
          <option value={12}>Sole earner (12 months)</option>
        </select>
      </div>
      <Cr label="Already saved (₹)" id="ef-saved" min={0} max={500000} step={5000} value={saved} onChange={setSaved} display={fmtL(saved)}/>
      <Rg>
        <Rb label="Target fund" value={fmtL(target)} color={T.lime}/>
        <Rb label="Gap remaining" value={gap===0?"Fully funded!":fmtL(gap)} color={gap===0?T.lime:T.rose}/>
        <Rb label="Progress" value={pct+"%"} color={T.amber}/>
      </Rg>
      <div style={{height:7,background:T.border,borderRadius:4,overflow:"hidden",marginTop:".85rem"}}>
        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(to right,${T.teal},${T.lime})`,borderRadius:4,transition:"width .5s ease"}}/>
      </div>
    </Calc>
  );
};

const DebtCalc = () => {
  const [amt, setAmt] = useState(200000);
  const [rate, setRate] = useState(24);
  const [tenure, setTenure] = useState(24);
  const r = rate/100/12;
  const emi = amt*r*Math.pow(1+r,tenure)/(Math.pow(1+r,tenure)-1);
  const total = emi*tenure, interest = total-amt, pct = Math.round(interest/amt*100);
  const vtype = rate>=24?"b":rate>=12?"w":"g";
  const vmsg = rate>=24?`At ${rate}%, you pay ${fmtL(interest)} extra — ${pct}% on top of what you borrowed. Pay this off before any investing.`
    :rate>=12?`Moderate-cost debt. Interest adds ${pct}% to total cost. Consider clearing before low-return instruments.`
    :`Low-cost debt at ${rate}%. Interest adds only ${pct}% over tenure. Manageable — investing surplus may make more sense.`;
  return (
    <Calc title="True Cost of Debt Calculator">
      <Cr label="Loan amount (₹)" id="d-amt" min={10000} max={2000000} step={10000} value={amt} onChange={setAmt} display={fmtL(amt)}/>
      <Cr label="Annual interest rate (%)" id="d-rate" min={6} max={48} step={0.5} value={rate} onChange={setRate} display={rate.toFixed(1)+"%"}/>
      <Cr label="Tenure (months)" id="d-ten" min={3} max={120} step={3} value={tenure} onChange={setTenure} display={tenure+" mo"}/>
      <Rg>
        <Rb label="Monthly EMI" value={fmtL(emi)}/>
        <Rb label="Total paid" value={fmtL(total)}/>
        <Rb label="Interest cost" value={fmtL(interest)} color={T.rose}/>
        <Rb label="Interest %" value={pct+"%"} color={T.rose}/>
      </Rg>
      <Vbox type={vtype}>{vmsg}</Vbox>
    </Calc>
  );
};

const SipCalc = () => {
  const [sip, setSip] = useState(5000);
  const [rateAnn, setRateAnn] = useState(12);
  const [years, setYears] = useState(20);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const rate = rateAnn/100/12, n = years*12;
  const corpus = rate>0?sip*(Math.pow(1+rate,n)-1)/rate*(1+rate):sip*n;
  const invested = sip*n, gains = corpus-invested;

  useEffect(()=>{
    if(!chartRef.current) return;
    const labels=[], cData=[], iData=[];
    for(let y=0;y<=years;y++){
      labels.push(y===0?"Now":"Yr "+y);
      const nm=y*12, c=rate>0&&nm>0?sip*(Math.pow(1+rate,nm)-1)/rate*(1+rate):sip*nm;
      cData.push(Math.round(c)); iData.push(Math.round(sip*nm));
    }
    if(chartInstance.current){
      chartInstance.current.data.labels=labels;
      chartInstance.current.data.datasets[0].data=cData;
      chartInstance.current.data.datasets[1].data=iData;
      chartInstance.current.update(); return;
    }
    if(!window.Chart) return;
    chartInstance.current = new window.Chart(chartRef.current,{
      type:"line",
      data:{labels,datasets:[
        {label:"Corpus",data:cData,borderColor:T.lime,backgroundColor:"rgba(180,226,78,.07)",fill:true,tension:.4,pointRadius:0,borderWidth:2},
        {label:"Invested",data:iData,borderColor:T.violet,backgroundColor:"rgba(155,84,228,.06)",fill:true,tension:0,pointRadius:0,borderWidth:1.5,borderDash:[5,3]},
      ]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>fmtL(c.parsed.y)}}},
        scales:{x:{ticks:{color:T.hint,font:{size:10},maxTicksLimit:9},grid:{color:"rgba(255,255,255,0.035)"}},
                y:{ticks:{color:T.hint,font:{size:10},callback:v=>fmtL(v)},grid:{color:"rgba(255,255,255,0.035)"}}}},
    });
  },[sip,rateAnn,years]);

  return (
    <Calc title="SIP Compound Growth Calculator">
      <Cr label="Monthly investment (₹)" id="sip-amt" min={500} max={100000} step={500} value={sip} onChange={setSip} display={fmtL(sip)}/>
      <Cr label="Expected annual return (%)" id="sip-rate" min={4} max={20} step={0.5} value={rateAnn} onChange={setRateAnn} display={rateAnn.toFixed(1)+"%"}/>
      <Cr label="Investment period (years)" id="sip-yrs" min={1} max={40} step={1} value={years} onChange={setYears} display={years+" yrs"}/>
      <Rg>
        <Rb label="Amount invested" value={fmtL(invested)}/>
        <Rb label="Wealth gained" value={fmtL(gains)} color={T.lime}/>
        <Rb label="Total corpus" value={fmtL(corpus)} color={T.amber}/>
        <Rb label="Multiplier" value={invested>0?(corpus/invested).toFixed(1)+"×":"—"} color={T.violet}/>
      </Rg>
      <div style={{height:260,marginTop:"1.5rem",position:"relative"}}>
        <canvas ref={chartRef}/>
      </div>
      <div style={{display:"flex",gap:"1.5rem",fontSize:".75rem",color:T.hint,marginTop:".75rem",flexWrap:"wrap"}}>
        {[[T.lime,"Total corpus"],[T.violet,"Amount invested"]].map(([c,l])=>(
          <span key={l} style={{display:"flex",alignItems:"center",gap:6}}>
            <span style={{width:12,height:2,background:c,display:"inline-block",borderRadius:2}}/>
            {l}
          </span>
        ))}
      </div>
    </Calc>
  );
};

const RetirementCalc = () => {
  const [age, setAge] = useState(28);
  const [retireAge, setRetireAge] = useState(60);
  const [exp, setExp] = useState(40000);
  const [inf, setInf] = useState(6);
  const ytr = Math.max(1, retireAge-age);
  const futMonthly = exp*Math.pow(1+inf/100, ytr);
  const corpus = futMonthly*12*25;
  const r=.12/12, n=ytr*12;
  const sipNeeded = corpus*r/(Math.pow(1+r,n)-1);
  return (
    <Calc title="Retirement Corpus Calculator">
      <Cr label="Current age" id="r-age" min={22} max={55} step={1} value={age} onChange={setAge} display={String(age)}/>
      <Cr label="Retirement age" id="r-ret" min={45} max={70} step={1} value={retireAge} onChange={setRetireAge} display={String(retireAge)}/>
      <Cr label="Monthly expenses today (₹)" id="r-exp" min={10000} max={200000} step={5000} value={exp} onChange={setExp} display={fmtL(exp)}/>
      <Cr label="Inflation (%/yr)" id="r-inf" min={4} max={9} step={0.5} value={inf} onChange={setInf} display={inf.toFixed(1)+"%"}/>
      <Rg>
        <Rb label="Years to retire" value={String(ytr)}/>
        <Rb label="Monthly exp at retirement" value={fmtL(futMonthly)} color={T.amber}/>
        <Rb label="Corpus needed" value={fmtL(corpus)} color={T.violet}/>
        <Rb label="SIP needed (12%)" value={fmtL(sipNeeded)+"/mo"} color={T.lime}/>
      </Rg>
    </Calc>
  );
};

const TaxCalc = () => {
  const [gross, setGross] = useState(1200000);
  const [c80, setC80] = useState(150000);
  const [c80d, setC80d] = useState(25000);
  const [nps, setNps] = useState(50000);
  const [hra, setHra] = useState(120000);
  const d80c=Math.min(150000,c80), d80d=Math.min(75000,c80d), npsD=Math.min(50000,nps);
  const oldTI=Math.max(0,gross-50000-d80c-d80d-npsD-hra);
  const newTI=Math.max(0,gross-75000);
  const oldTax=ti=>{if(ti<=250000)return 0;let t=0;if(ti>1000000)t+=(ti-1000000)*.3;if(ti>500000)t+=Math.min(ti-500000,500000)*.2;if(ti>250000)t+=Math.min(ti-250000,250000)*.05;if(ti<=500000&&t>0)t=Math.max(0,t-12500);return Math.round(t*1.04);};
  const newTax=ti=>{if(ti<=300000)return 0;let t=0;[[300000,600000,.05],[600000,900000,.1],[900000,1200000,.15],[1200000,1500000,.2],[1500000,Infinity,.3]].forEach(([lo,hi,r])=>{if(ti>lo)t+=(Math.min(ti,hi)-lo)*r;});if(ti<=700000&&t>0)t=Math.max(0,t-25000);return Math.round(t*1.04);};
  const ot=oldTax(oldTI), nt=newTax(newTI), oldWins=ot<nt;
  return (
    <Calc title="Old vs New Regime — FY 2024-25">
      <Cr label="Annual gross income (₹)" id="t-inc" min={300000} max={5000000} step={50000} value={gross} onChange={setGross} display={fmtL(gross)}/>
      <Cr label="Section 80C (PPF, ELSS, EPF…)" id="t-80c" min={0} max={150000} step={10000} value={c80} onChange={setC80} display={fmtL(d80c)}/>
      <Cr label="Section 80D (health insurance)" id="t-80d" min={0} max={75000} step={5000} value={c80d} onChange={setC80d} display={fmtL(d80d)}/>
      <Cr label="NPS 80CCD(1B) (max ₹50K)" id="t-nps" min={0} max={50000} step={5000} value={nps} onChange={setNps} display={fmtL(npsD)}/>
      <Cr label="HRA exemption claimed" id="t-hra" min={0} max={400000} step={10000} value={hra} onChange={setHra} display={fmtL(hra)}/>
      <Rg>
        <Rb label="Old regime tax" value={fmtL(ot)}/>
        <Rb label="New regime tax" value={fmtL(nt)}/>
        <Rb label="Better regime" value={oldWins?"Old regime":"New regime"} color={T.lime}/>
        <Rb label="Annual saving" value={fmtL(Math.abs(nt-ot))} color={T.lime}/>
      </Rg>
      <Vbox type={oldWins?"g":"w"}>
        {oldWins?`Old regime saves you ${fmtL(Math.abs(nt-ot))} annually. Your deductions overcome the lower slab rates of the new regime.`
          :`New regime saves you ${fmtL(Math.abs(nt-ot))} annually. Your deductions aren't high enough to offset the lower slab rates.`}
      </Vbox>
    </Calc>
  );
};

const ReCalc = () => {
  const [price, setPrice] = useState(8000000);
  const [rent, setRent] = useState(25000);
  const ptr = price/(rent*12), yld=(rent*12/price*100).toFixed(2);
  const vtype = ptr<15?"g":ptr<20?"w":"b";
  const verdict = ptr<15?"Buy":ptr<20?"Borderline":"Rent + invest";
  const vmsg = ptr<15?`PTR of ${ptr.toFixed(1)} strongly favours buying. Property is cheap relative to rent.`
    :ptr<20?`PTR of ${ptr.toFixed(1)} is borderline. Factor in stamp duty, maintenance, and opportunity cost before deciding.`
    :`PTR of ${ptr.toFixed(1)} favours renting and investing the difference. Common in metros where residential yields are 2–3%.`;
  return (
    <Calc title="Price-to-Rent Ratio Calculator">
      <Cr label="Property price (₹)" id="re-p" min={1000000} max={30000000} step={500000} value={price} onChange={setPrice} display={fmtL(price)}/>
      <Cr label="Monthly rent equivalent (₹)" id="re-r" min={5000} max={150000} step={2500} value={rent} onChange={setRent} display={fmtL(rent)}/>
      <Rg>
        <Rb label="Price-to-rent" value={ptr.toFixed(1)}/>
        <Rb label="Annual rent" value={fmtL(rent*12)}/>
        <Rb label="Gross yield" value={yld+"%"}/>
        <Rb label="Verdict" value={verdict} color={ptr<15?T.lime:ptr<20?T.amber:T.rose}/>
      </Rg>
      <Vbox type={vtype}>{vmsg}</Vbox>
    </Calc>
  );
};

const NwCalc = () => {
  const [assets, setAssets] = useState([50000,300000,200000,100000,0,80000]);
  const [liabs, setLiabs] = useState([0,200000,0,15000,0,0]);
  const tA=assets.reduce((a,v)=>a+v,0), tL=liabs.reduce((a,v)=>a+v,0), nw=tA-tL;
  const assetLabels=["Cash & savings","Mutual funds / stocks","EPF / PPF / NPS","Fixed deposits","Property value","Gold / jewellery"];
  const liabLabels=["Home loan","Car loan","Personal loan","Credit card dues","Education loan","Other liabilities"];
  const ColInput = ({label,value,onChange,color}) => (
    <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1rem",flexWrap:"wrap"}}>
      <label style={{fontSize:".85rem",color:T.muted,minWidth:160,flex:"0 0 160px",lineHeight:1.3}}>{label}</label>
      <input type="number" value={value} onChange={e=>onChange(Number(e.target.value)||0)} style={{maxWidth:150,borderColor:color?`${color}44`:"inherit"}}/>
    </div>
  );
  return (
    <Calc title="Net Worth Calculator">
      <p style={{fontSize:".78rem",color:T.hint,marginBottom:"1.75rem",fontFamily:"'JetBrains Mono',monospace",letterSpacing:".04em"}}>Enter approximate current values in ₹</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"2rem"}}>
        <div>
          <p style={{fontSize:".68rem",color:T.teal,textTransform:"uppercase",letterSpacing:".1em",marginBottom:"1rem",fontWeight:500}}>Assets</p>
          {assetLabels.map((l,i)=>(
            <ColInput key={l} label={l} value={assets[i]} color={T.teal} onChange={v=>{const a=[...assets];a[i]=v;setAssets(a);}}/>
          ))}
        </div>
        <div>
          <p style={{fontSize:".68rem",color:T.rose,textTransform:"uppercase",letterSpacing:".1em",marginBottom:"1rem",fontWeight:500}}>Liabilities</p>
          {liabLabels.map((l,i)=>(
            <ColInput key={l} label={l} value={liabs[i]} color={T.rose} onChange={v=>{const lb=[...liabs];lb[i]=v;setLiabs(lb);}}/>
          ))}
        </div>
      </div>
      <div style={{marginTop:"2rem",padding:"2rem",background:T.bg2,borderRadius:12,textAlign:"center",border:`1px solid ${T.border2}`}}>
        <p style={{fontSize:".65rem",color:T.hint,textTransform:"uppercase",letterSpacing:".14em",marginBottom:".55rem",fontWeight:500}}>Your Net Worth</p>
        <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"3.2rem",fontWeight:700,color:nw>=0?T.lime:T.rose}}>{fmtL(nw)}</p>
        <p style={{fontSize:".8rem",color:T.hint,marginTop:".5rem"}}>Assets {fmtL(tA)} − Liabilities {fmtL(tL)}</p>
      </div>
    </Calc>
  );
};

/* ══════════════════════════════════════════════
   TOPIC CONTENT
══════════════════════════════════════════════ */
const TsecHeader = ({n, title, sub}) => (
  <div style={{marginBottom:"2.5rem"}}>
    <Mono style={{fontSize:".65rem",color:T.lime,letterSpacing:".18em",textTransform:"uppercase",marginBottom:".9rem",display:"block"}}>{n}</Mono>
    <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(2rem,3.5vw,2.8rem)",fontWeight:700,lineHeight:1.1,letterSpacing:"-.02em",marginBottom:"1rem",color:T.text}}>{title}</h2>
    <p style={{color:T.muted,fontSize:"1.05rem",maxWidth:600,lineHeight:1.85}}>{sub}</p>
  </div>
);

const TopicContent = ({idx}) => {
  const secStyle = {padding:"4.5rem 3rem",borderBottom:`1px solid ${T.border}`,maxWidth:820};
  switch(idx) {
    case 0: return (
      <div style={secStyle}>
        <TsecHeader n="01 — Budgeting" title="Every rupee needs a job." sub="A budget is a plan for your money — you decide in advance where it goes, rather than wondering where it went."/>
        <Card>
          <CardH3>The 50/30/20 Rule</CardH3>
          <CardP>Split your after-tax income into three buckets: <span style={{color:T.teal}}>50%</span> for needs (rent, groceries, utilities, EMIs), <span style={{color:T.violet}}>30%</span> for wants (dining, entertainment, travel), and <span style={{color:T.amber}}>20%</span> for savings and investing.</CardP>
          <CardP>Originally popularised by Elizabeth Warren, this is a guideline — not a law. High-rent cities may need 60% for needs. Start with one honest month of tracking, then set your own targets.</CardP>
        </Card>
        <BudgetCalc/>
        <KpGrid>
          <Kp num="Rule 01" title="Pay yourself first">Move savings automatically on salary day before you can spend it. Automation removes willpower from the equation entirely.</Kp>
          <Kp num="Rule 02" title="Budget irregular expenses">Divide annual costs (insurance, festive spending, vehicle servicing) by 12 and include as a monthly line item.</Kp>
          <Kp num="Rule 03" title="Savings before wants">Decide your savings target first. Wants get whatever remains — not the other way around.</Kp>
        </KpGrid>
      </div>
    );
    case 1: return (
      <div style={secStyle}>
        <TsecHeader n="02 — Saving" title="Build your financial floor." sub="Before any investing, you need an emergency fund. Without it, one bad event wipes out months of progress and forces you into debt."/>
        <Hl><strong>The Emergency Fund Rule:</strong> 3–6 months of essential expenses if salaried. 6–9 months if self-employed. 9–12 months if sole earner. Keep it in a liquid fund or high-yield savings account (SFBs offer 6–7%), not a regular account at 2.7%.</Hl>
        <EfCalc/>
        <Card>
          <CardH3>The Savings Ladder</CardH3>
          {[["Rung 1","Emergency fund — 3–12 months in liquid instruments"],["Rung 2","Capture employer-matched EPF — effectively a 100% guaranteed return"],["Rung 3","Eliminate high-interest debt (anything above 10–12%)"],["Rung 4","Goal-based saving — house down payment, education, major purchase"],["Rung 5","Long-term wealth building — SIPs, PPF, NPS"]].map(([r,d])=>(
            <CardP key={r}><strong style={{color:T.lime}}>{r}:</strong> {d}</CardP>
          ))}
        </Card>
      </div>
    );
    case 2: return (
      <div style={secStyle}>
        <TsecHeader n="03 — Debt Management" title="Know which side of interest you're on." sub="Debt is not inherently bad — it's a tool. Used wisely, it enables growth. Used carelessly, it compounds against you at devastating speed."/>
        <TW>
          <thead><tr><Th>Type</Th><Th>Typical rate (2024–25)</Th><Th>Verdict</Th></tr></thead>
          <tbody>
            {[["Home loan","8.5–9.5%",T.teal,"Good debt"],["Education loan","9–13%",T.teal,"Good debt"],["Car loan","9–11%",T.amber,"Use sparingly"],["Personal loan","11–22%",T.rose,"Bad debt"],["Credit card revolving","36–42% annualised",T.rose,"Dangerous"],["BNPL / payday","24–48%+",T.rose,"Avoid entirely"]].map(([t,r,c,v])=>(
              <tr key={t}><Td first>{t}</Td><Td>{r}</Td><Td><Tag color={c}>{v}</Tag></Td></tr>
            ))}
          </tbody>
        </TW>
        <DebtCalc/>
        <KpGrid>
          <Kp num="Strategy A" title="Debt Avalanche">Pay off highest interest rate first. Mathematically optimal — saves the most money.</Kp>
          <Kp num="Strategy B" title="Debt Snowball">Pay off smallest balance first. Psychologically powerful — momentum from early wins.</Kp>
          <Kp num="Rule" title="Never minimum-only">At 3% minimum on a 36% card, debt barely shrinks. Pay in full every month without exception.</Kp>
        </KpGrid>
      </div>
    );
    case 3: return (
      <div style={secStyle}>
        <TsecHeader n="04 — Investing Basics" title="Make money work while you sleep." sub="The shift from saving to investing is the shift from preserving money to growing it. Every asset class has a risk-return tradeoff — no exceptions."/>
        <TW>
          <thead><tr><Th>Asset class</Th><Th>Historical return</Th><Th>Risk</Th><Th>Horizon</Th></tr></thead>
          <tbody>
            {[["Savings account / FD","4–7.5%",T.teal,"Low","Any"],["PPF / Government bonds","7.1–8%",T.teal,"Very low","5+ yrs"],["Debt mutual funds","6.5–8%",T.amber,"Low-medium","1–3 yrs"],["Nifty 50 index fund","12–14% CAGR (20-yr)",T.amber,"Medium-high","7+ yrs"],["Direct stocks","Varies widely",T.rose,"High","10+ yrs"],["Crypto / alternatives","Highly variable",T.rose,"Very high","Speculative"]].map(([a,r,c,rk,h])=>(
              <tr key={a}><Td first>{a}</Td><Td>{r}</Td><Td><Tag color={c}>{rk}</Tag></Td><Td>{h}</Td></tr>
            ))}
          </tbody>
        </TW>
        <Hl><strong>The SIP Principle:</strong> A Systematic Investment Plan invests a fixed amount monthly regardless of market conditions. When prices fall, you buy more units. When prices rise, your units are worth more. Rupee cost averaging removes the impossible task of timing the market — even professionals consistently fail at it.</Hl>
        <Card>
          <CardH3>Diversification — the only free lunch in investing</CardH3>
          <CardP>A Nifty 50 index fund gives exposure to India's 50 largest companies across all sectors — instant diversification in one instrument. Start here before adding complexity.</CardP>
          <CardP>The biggest mistake: chasing last year's top performer. A fund that returned 45% last year is unlikely to repeat — markets mean-revert. Return chasing causes buying high and selling low, which is exactly backwards.</CardP>
        </Card>
      </div>
    );
    case 4: return (
      <div style={secStyle}>
        <TsecHeader n="05 — Compound Interest" title="The 8th wonder of the world." sub="Compound interest earns returns on your returns. It self-amplifies. The longer it runs, the more dramatic the effect — time is the variable with true exponential power."/>
        <SipCalc/>
        <Hl><strong>Rule of 72:</strong> Divide 72 by your annual return rate to find doubling time. At 7.1% (PPF) doubles in ~10 years. At 12% (equity) doubles in ~6 years. At 36% (credit card) your debt doubles in just 2 years.</Hl>
        <Card>
          <CardH3>The Early Start Advantage</CardH3>
          <CardP>Priya invests 3,000/month from age 25–35 (10 years) then stops. Rahul invests 3,000/month from 35–60 (25 years). At 12% return, <strong style={{color:T.lime}}>Priya ends up with significantly more</strong> — despite investing for only 10 years vs Rahul's 25. Her 10-year head start is mathematically insurmountable.</CardP>
          <CardP>The single most important fact in personal finance: time cannot be bought back at any price.</CardP>
        </Card>
      </div>
    );
    case 5: return (
      <div style={secStyle}>
        <TsecHeader n="06 — Retirement Planning" title="Compound interest with a deadline." sub="You have a fixed number of working years to build a corpus large enough to fund the rest of your life without a salary. Start calculating now."/>
        <Hl><strong>The 25x Rule:</strong> Corpus target = Annual expenses x 25. Based on the 4% safe withdrawal rate from the Trinity Study (1998). For India, factor in higher inflation (6–7%) — many planners conservatively use 28–33x.</Hl>
        <RetirementCalc/>
        <KpGrid>
          <Kp num="PPF" title="Public Provident Fund">7.1% p.a. tax-free (Q1 FY2024-25). EEE status — triple tax benefit. 1.5L annual limit. 15-year lock-in with partial withdrawals from year 7.</Kp>
          <Kp num="NPS" title="National Pension System">Market-linked, 9–12% historical returns. Extra 50K deduction under 80CCD(1B). 60% lump sum tax-free at 60; 40% must be annuitised.</Kp>
          <Kp num="EPF" title="Employee Provident Fund">8.25% p.a. (FY2023-24). Employer matches your 12% contribution. Never withdraw early — decades of compounding make this extremely powerful.</Kp>
        </KpGrid>
      </div>
    );
    case 6: return (
      <div style={secStyle}>
        <TsecHeader n="07 — Insurance" title="Protect everything you're building." sub="Insurance is risk transfer — not an investment. Pay a small certain cost to avoid a large uncertain catastrophe. The moment you treat it as an investment, you make expensive mistakes."/>
        <Card>
          <CardH3>Priority order</CardH3>
          <CardP><strong style={{color:T.teal}}>Critical — Term Life:</strong> Pure protection. 1 Cr cover approx 500–800/month at age 28 for a non-smoker on a 30-year policy. Buy 10–15x annual income. Never substitute with endowment or ULIP.</CardP>
          <CardP><strong style={{color:T.teal}}>Critical — Health Insurance:</strong> Medical inflation runs 10–14%/yr. One ICU stay = 5–20L. Minimum 10L cover per person. Your employer group policy vanishes when you resign.</CardP>
          <CardP><strong style={{color:T.amber}}>Important — Critical Illness:</strong> Pays a tax-free lump sum on diagnosis (cancer, heart attack, stroke). Covers lost income. Aim for 25–50L cover.</CardP>
          <CardP><strong style={{color:T.muted}}>Necessary — Motor and Home:</strong> Third-party motor is legally mandatory. Home insurance is extraordinarily cheap (2–6K/yr for 50L cover) and almost nobody has it.</CardP>
        </Card>
        <Hl><strong>The Big Trap:</strong> Endowment, money-back, and ULIP policies deliver 4–5% returns — below inflation and far below pure equity investing — while providing a fraction of the life cover a term plan delivers for the same premium. <strong style={{color:T.rose}}>Always separate insurance and investing. Always.</strong></Hl>
        <KpGrid>
          <Kp num="Timing" title="Buy young">Premiums at 25 are roughly half those at 40. Pre-existing conditions acquired by 40 may be permanently excluded from coverage.</Kp>
          <Kp num="Health" title="What to look for">Claim settlement ratio above 95%, no room rent capping, no co-payment clause, cashless network at hospitals near you.</Kp>
          <Kp num="Budget" title="2–3% of income">On 10L income: 20–30K/year covers term + health + critical illness. One claim repays a lifetime of premiums many times over.</Kp>
        </KpGrid>
      </div>
    );
    case 7: return (
      <div style={secStyle}>
        <TsecHeader n="08 — Taxes" title="Don't pay more than you legally owe." sub="Most salaried taxpayers overpay taxes simply because they don't understand the deductions available. The government actively incentivises retirement saving and health insurance through the tax code."/>
        <TaxCalc/>
        <Card>
          <CardH3>Key deductions most people leave on the table</CardH3>
          <CardP><strong style={{color:T.lime}}>Section 80C (1.5L limit):</strong> PPF, ELSS, EPF employee share, life insurance, children's tuition fees. At 30% slab — saves 46,800/year.</CardP>
          <CardP><strong style={{color:T.lime}}>Section 80D (25K–75K):</strong> Health insurance premiums. 25K for self/family + 25K for parents (50K if senior citizens).</CardP>
          <CardP><strong style={{color:T.lime}}>Section 80CCD(1B) (50K extra):</strong> NPS above 80C limit. Most underused deduction. Saves 15,600 at 30% slab + cess.</CardP>
          <CardP><strong style={{color:T.lime}}>FY2024-25 update:</strong> New regime standard deduction raised to 75K. Income up to 7L is effectively nil-tax via 87A rebate. New regime is now the default for salaried employees.</CardP>
        </Card>
      </div>
    );
    case 8: return (
      <div style={secStyle}>
        <TsecHeader n="09 — Credit Score" title="Your financial reputation, quantified." sub="A three-digit number (300–900) that determines whether you can borrow, at what cost, and on what terms. A 2% rate difference on a 50L home loan over 20 years = 14L+ extra payments."/>
        <Card>
          <CardH3>What builds your CIBIL score</CardH3>
          {[["~35%","Payment history","One missed payment drops 50–100 points, persists 7 years. Set auto-pay for at least the minimum due."],["~30%","Credit utilisation","Keep below 30%, ideally below 10%. Fastest lever for quick score improvement."],["~15%","History length","Older accounts are valuable. Never close your oldest credit card."],["~10%","Credit mix","Varied credit types signal responsible debt management."],["~10%","New inquiries","Each loan application is a hard inquiry. Space applications 6 months apart."]].map(([p,t,d])=>(
            <CardP key={t}><strong style={{color:T.lime}}>{p} — {t}.</strong> {d}</CardP>
          ))}
        </Card>
        <TW>
          <thead><tr><Th>CIBIL Score</Th><Th>Rating</Th><Th>Approval odds</Th><Th>Rate impact</Th></tr></thead>
          <tbody>
            {[["800–900",T.teal,"Excellent","Very high","Best available"],["750–799",T.teal,"Very good","High","Near-best"],["700–749",T.amber,"Good","Moderate","Slightly higher"],["650–699",T.amber,"Fair","Selective","Noticeably higher"],["Below 650",T.rose,"Poor","Low / rejected","NBFCs at 20–36%+"]].map(([s,c,r,a,ri])=>(
              <tr key={s}><Td first>{s}</Td><Td><Tag color={c}>{r}</Tag></Td><Td>{a}</Td><Td>{ri}</Td></tr>
            ))}
          </tbody>
        </TW>
        <Hl><strong>Building from zero:</strong> Get a secured credit card (backed by an FD from 10,000). Use it for small purchases. Pay the full statement balance every month. Within 6–12 months you have a real, growing credit history. Check your free CIBIL report annually — errors are common and disputing them can improve your score.</Hl>
      </div>
    );
    case 9: return (
      <div style={secStyle}>
        <TsecHeader n="10 — Real Estate" title="The most emotional investment decision." sub="Property never loses value is cultural belief. The reality is more nuanced — real estate can be excellent, mediocre, or a wealth trap depending on price, location, and approach."/>
        <ReCalc/>
        <Card>
          <CardH3>Hidden costs that destroy real estate returns</CardH3>
          <CardP><strong style={{color:T.rose}}>Stamp duty + registration:</strong> 5–7% upfront — on 80L that's 4–5.6L gone before you move in.</CardP>
          <CardP><strong style={{color:T.amber}}>Maintenance:</strong> 1–2% of property value annually. Society charges, painting, plumbing, repairs add up.</CardP>
          <CardP><strong style={{color:T.amber}}>Home loan interest:</strong> On 64L at 9% over 20 years, total interest approx 83L — more than the original loan. The all-in cost of an 80L property is closer to 1.4 Cr.</CardP>
          <CardP><strong style={{color:T.muted}}>Rental yield reality:</strong> Indian metro residential properties yield 2–3% gross. Commercial yields 6–9%. REITs give commercial real estate exposure with full liquidity.</CardP>
        </Card>
        <Hl><strong>REITs:</strong> Embassy REIT, Mindspace REIT, Brookfield REIT, Nexus Select Trust trade on stock exchanges. They offer 6–8% distribution yields, quarterly payouts, full liquidity, and SEBI regulation. For most retail investors, this beats owning a second residential property.</Hl>
      </div>
    );
    case 10: return (
      <div style={secStyle}>
        <TsecHeader n="11 — Net Worth" title="The only number that tells the truth." sub="Net worth = Total assets minus Total liabilities. Not your salary or job title — what you'd have left if you converted everything to cash and settled every debt today."/>
        <NwCalc/>
        <KpGrid>
          <Kp num="Lever 1" title="Increase income">No ceiling. Skills, career capital, side income compound over a lifetime. Early income growth is the most powerful lever.</Kp>
          <Kp num="Lever 2" title="Reduce expenses">Every 1% of income saved reduces time to financial independence non-linearly.</Kp>
          <Kp num="Lever 3" title="Eliminate bad debt">Paying off 14% debt is a guaranteed risk-free 14% return — which no investment reliably beats after tax.</Kp>
          <Kp num="Lever 4" title="Improve returns">Consistent low-cost index investing at 11–12% CAGR statistically outperforms most active managers over 10+ years.</Kp>
        </KpGrid>
      </div>
    );
    case 11: return (
      <div style={{...secStyle,borderBottom:"none"}}>
        <TsecHeader n="12 — Money Mindset" title="Why smart people make bad financial decisions." sub="Money decisions aren't purely rational. They're made by a brain shaped by evolution, emotion, and cognitive shortcuts that served our ancestors but not our investment accounts."/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))",gap:"1rem",margin:"1.75rem 0"}}>
          {[
            ["Loss aversion","Losses feel twice as painful as equivalent gains (Kahneman & Tversky). Causes holding losers and selling winners too early.","Automate investments so you never manually decide during market downturns."],
            ["Present bias","I'll invest more next year is a loop that repeats indefinitely while lifestyle silently inflates.","Automate savings before present-you can spend it. Increase SIPs on every salary hike."],
            ["Anchoring bias","Can't sell for 70L — I paid 80L ignores current market value. Sunk costs are irrelevant.","Ask: would I buy this today at this price if I didn't already own it?"],
            ["Herd mentality","Buying what everyone discusses means the smart money has already bought and is looking to sell to you.","Write an investment policy statement when calm. Follow it regardless of what others are doing."],
            ["Overconfidence","Frequent traders consistently underperform the index after costs and taxes. A rising market feels like skill but often isn't.","Track every decision with explicit reasoning. Review at 12 months. Be humbled by the data."],
            ["Mental accounting","Treating a bonus as free money while carrying 36% credit card debt makes no mathematical sense.","Apply every windfall to your highest-priority financial goal first."]
          ].map(([h,p,f])=>(
            <div key={h} style={{background:T.bg3,border:`1px solid ${T.border}`,borderRadius:12,padding:"1.5rem"}}>
              <h4 style={{fontSize:".98rem",fontWeight:500,color:T.text,marginBottom:".6rem"}}>{h}</h4>
              <p style={{fontSize:".86rem",color:T.muted,lineHeight:1.65,margin:"0 0 .9rem"}}>{p}</p>
              <div style={{fontSize:".82rem",color:T.lime,background:"rgba(180,226,78,.05)",borderRadius:6,padding:"8px 12px",borderLeft:`2px solid rgba(180,226,78,.3)`}}>Fix: {f}</div>
            </div>
          ))}
        </div>
        <Card>
          <CardH3>The hedonic treadmill</CardH3>
          <CardP>Humans adapt rapidly to new income levels. At 5L — stretched. At 10L — still stretched. At 25L — still stretched. Lifestyle has tracked income exactly throughout, and the savings rate remains near zero at every level.</CardP>
          <CardP>The antidote: when your income increases, consciously decide the split between lifestyle and investing before the money arrives. Save at least 50% of every salary increment. The wealth-building habit is not earning more — it is not spending more when you earn more.</CardP>
        </Card>
        <Hl><strong>The core insight of behavioural finance:</strong> Willpower is finite and degrades under stress — exactly when you need it most during market crashes. Systems beat intentions every time. Every financial behaviour that depends on a correct monthly decision will eventually fail. Every behaviour that is automated continues regardless of your emotional state.</Hl>
      </div>
    );
    default: return null;
  }
};

/* ══════════════════════════════════════════════
   PAGES
══════════════════════════════════════════════ */
const HomePage = ({onNav}) => {
  const heroRef = useRef(null);
  useEffect(()=>{
    if(heroRef.current) heroRef.current.classList.add("fade-up");
  },[]);
  return (
    <div>
      {/* HERO */}
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"5rem 2rem 4rem",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,pointerEvents:"none",background:`radial-gradient(ellipse 65% 50% at 50% 20%,rgba(180,226,78,.07) 0%,transparent 65%),radial-gradient(ellipse 40% 30% at 80% 75%,rgba(77,221,182,.04) 0%,transparent 55%)`}}/>
        <div style={{position:"absolute",inset:0,pointerEvents:"none",opacity:.28,backgroundImage:`linear-gradient(rgba(255,255,255,0.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.045) 1px,transparent 1px)`,backgroundSize:"68px 68px"}}/>
        <div ref={heroRef} style={{position:"relative",maxWidth:820,margin:"0 auto"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:9,fontSize:".72rem",fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:T.lime,border:`1px solid rgba(180,226,78,.22)`,background:"rgba(180,226,78,.05)",padding:"7px 18px",borderRadius:"100px",marginBottom:"2.25rem"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:T.lime,animation:"pulse 2.2s ease-in-out infinite"}}/>
            Financial Literacy Guide
          </div>
          <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(3rem,8vw,6.2rem)",fontWeight:700,lineHeight:1.03,letterSpacing:"-.025em",marginBottom:"1.75rem"}}>
            Master your<br/><em style={{fontStyle:"italic",color:T.lime}}>money</em>,<br/>master your life.
          </h1>
          <p style={{fontSize:"1.1rem",color:T.muted,maxWidth:500,margin:"0 auto 2.75rem",lineHeight:1.85}}>12 deep-dive topics, 8 interactive calculators, zero jargon. Everything you need to understand and grow your personal finances — in one place.</p>
          <div style={{display:"flex",gap:"1rem",justifyContent:"center",flexWrap:"wrap"}}>
            <button onClick={()=>onNav("topics")} style={{display:"inline-flex",alignItems:"center",gap:8,padding:"14px 30px",borderRadius:12,fontSize:".9rem",fontWeight:500,fontFamily:"'DM Sans',sans-serif",cursor:"pointer",transition:"all .25s",background:T.lime,color:T.bg,border:"none",letterSpacing:".02em"}}>
              Discover All Topics →
            </button>
            <button onClick={()=>onNav("about")} style={{display:"inline-flex",alignItems:"center",gap:8,padding:"14px 30px",borderRadius:12,fontSize:".9rem",fontWeight:500,fontFamily:"'DM Sans',sans-serif",cursor:"pointer",background:"transparent",color:T.text,border:`1px solid ${T.border2}`,letterSpacing:".02em"}}>
              The Story Behind This
            </button>
          </div>
          <div style={{display:"flex",marginTop:"3.5rem",paddingTop:"3rem",borderTop:`1px solid ${T.border}`}}>
            {[["12","Topics"],["8+","Calculators"],["∞","Potential"]].map(([n,l],i,arr)=>(
              <div key={l} style={{flex:1,textAlign:"center",padding:"0 2rem",borderRight:i<arr.length-1?`1px solid ${T.border}`:"none"}}>
                <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.8rem",fontWeight:700,color:T.lime,display:"block"}}>{n}</span>
                <div style={{fontSize:".7rem",color:T.hint,textTransform:"uppercase",letterSpacing:".1em",marginTop:3}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop:"2.75rem",color:T.hint,fontSize:".7rem",letterSpacing:".12em",textTransform:"uppercase",animation:"bob 2.5s ease-in-out infinite"}}>↓ scroll to explore</div>
        </div>
      </div>

      {/* TOPIC CARDS */}
      <div style={{padding:"5rem 2.5rem",maxWidth:980,margin:"0 auto"}}>
        <Mono style={{fontSize:".65rem",color:T.lime,letterSpacing:".18em",textTransform:"uppercase",marginBottom:"1rem",display:"block"}}>All 12 topics</Mono>
        <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(2rem,4vw,2.8rem)",fontWeight:700,lineHeight:1.12,letterSpacing:"-.02em",marginBottom:".85rem"}}>Where would you like to start?</h2>
        <p style={{color:T.muted,fontSize:"1rem",maxWidth:560,lineHeight:1.8,marginBottom:"3rem"}}>Each topic includes a deep-dive explanation and an interactive calculator. Tap any card to dive in.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:"1rem"}}>
          {TOPICS_META.map((t,i)=>(
            <button key={t.id} onClick={()=>onNav("topics",i)} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:18,padding:"1.75rem",cursor:"pointer",transition:"all .25s",display:"flex",flexDirection:"column",gap:".75rem",textAlign:"left",color:"inherit",fontFamily:"inherit"}}>
              <Mono style={{fontSize:".63rem",color:T.lime,letterSpacing:".12em",textTransform:"uppercase"}}>{t.n}</Mono>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.35rem",fontWeight:700,color:T.text,lineHeight:1.2}}>{t.title}</div>
              <div style={{fontSize:".88rem",color:T.muted,lineHeight:1.65}}>{t.desc}</div>
              <div style={{color:T.hint,fontSize:".8rem",marginTop:"auto",paddingTop:".5rem"}}>Read topic →</div>
            </button>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <FooterSection onNav={onNav}/>
    </div>
  );
};

const TopicsPage = ({initialTopic, onNav}) => {
  const [activeTopic, setActiveTopic] = useState(initialTopic||0);
  const contentRef = useRef(null);
  const sectionRefs = useRef([]);

  useEffect(()=>{
    if(initialTopic!==undefined) setActiveTopic(initialTopic);
  },[initialTopic]);

  useEffect(()=>{
    const el = sectionRefs.current[activeTopic];
    if(el && contentRef.current){
      contentRef.current.scrollTo({top: el.offsetTop - 20, behavior:"smooth"});
    }
  },[activeTopic]);

  const handleContentScroll = () => {
    if(!contentRef.current) return;
    const scrollTop = contentRef.current.scrollTop + 100;
    let cur = 0;
    sectionRefs.current.forEach((el,i)=>{
      if(el && el.offsetTop <= scrollTop) cur = i;
    });
    setActiveTopic(cur);
  };

  return (
    <div style={{display:"flex",minHeight:"calc(100vh - 64px)"}}>
      {/* SIDEBAR */}
      <nav style={{width:240,flexShrink:0,position:"sticky",top:64,height:"calc(100vh - 64px)",overflowY:"auto",padding:"2rem 0",borderRight:`1px solid ${T.border}`,background:T.bg2,scrollbarWidth:"none"}}>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".6rem",color:T.hint,letterSpacing:".16em",textTransform:"uppercase",padding:".25rem 1.5rem 1rem",display:"block"}}>12 Topics</span>
        {TOPICS_META.map((t,i)=>(
          <button key={t.id} onClick={()=>setActiveTopic(i)} style={{display:"flex",alignItems:"center",gap:".75rem",padding:".75rem 1.5rem",cursor:"pointer",border:"none",background:activeTopic===i?T.limeGlow:"none",width:"100%",textAlign:"left",color:activeTopic===i?T.lime:T.muted,fontFamily:"'DM Sans',sans-serif",fontSize:".85rem",fontWeight:400,transition:"all .18s",borderLeft:`2px solid ${activeTopic===i?T.lime:"transparent"}`}}>
            <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".6rem",color:T.hint,minWidth:18}}>{t.n}</span>
            {t.title}
          </button>
        ))}
      </nav>

      {/* CONTENT */}
      <div ref={contentRef} onScroll={handleContentScroll} style={{flex:1,overflowY:"auto",height:"calc(100vh - 64px)"}}>
        {TOPICS_META.map((t,i)=>(
          <div key={t.id} ref={el=>sectionRefs.current[i]=el}>
            <TopicContent idx={i}/>
          </div>
        ))}
        <FooterSection onNav={onNav}/>
      </div>
    </div>
  );
};

const AboutPage = ({onNav}) => (
  <div>
    <div style={{maxWidth:800,margin:"0 auto",padding:"5rem 2.5rem"}}>
      {/* HERO */}
      <div style={{paddingBottom:"3rem",borderBottom:`1px solid ${T.border}`,marginBottom:"4rem"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,fontSize:".7rem",fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:T.teal,border:`1px solid rgba(77,221,182,.2)`,background:"rgba(77,221,182,.05)",padding:"6px 16px",borderRadius:"100px",marginBottom:"2rem"}}>
          Self-initiative · Financial Literacy
        </div>
        <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(2.4rem,5vw,4rem)",fontWeight:700,lineHeight:1.08,letterSpacing:"-.025em",marginBottom:"1.5rem"}}>
          Why I built<br/><em style={{fontStyle:"italic",color:T.lime}}>MoneyMind</em>
        </h1>
        <p style={{fontSize:"1.1rem",color:T.muted,lineHeight:1.85,maxWidth:620}}>A personal note on what drove this project, what it stands for, and why financial literacy matters more than most people realise.</p>
        <div style={{display:"flex",alignItems:"center",gap:"1.5rem",marginTop:"2.5rem",paddingTop:"2.5rem",borderTop:`1px solid ${T.border}`}}>
          <div style={{width:64,height:64,borderRadius:"50%",background:`linear-gradient(135deg,${T.lime},${T.teal})`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",fontWeight:700,color:T.bg,flexShrink:0}}>V</div>
          <div>
            <h4 style={{fontSize:"1.1rem",fontWeight:500,color:T.text,marginBottom:".25rem"}}>Vishnu</h4>
            <p style={{fontSize:".88rem",color:T.muted}}>Creator of MoneyMind · Financial literacy advocate</p>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div style={{display:"flex",flexDirection:"column",gap:"3.5rem"}}>
        {[
          {
            title: "The problem I kept seeing",
            content: [
              "I grew up watching people around me — smart, hardworking people — make avoidable financial mistakes. Not because they were reckless, but because nobody had ever taught them the fundamentals. Money was treated as something you either \"had a knack for\" or you didn't. That framing is wrong, and it costs people dearly.",
              "Credit card debt compounding silently. Insurance policies that were expensive and useless. Savings sitting in a regular bank account earning 2.7% while inflation ate them alive. Taxes overpaid every year because nobody explained 80C. It wasn't a lack of intelligence — it was a lack of access to the right information, explained clearly.",
              "Financial literacy in India is a real problem. Despite a booming middle class and a rapidly growing investment culture, most people navigate major financial decisions — home loans, insurance, retirement — without any structured understanding of what they're doing or why."
            ]
          },
          {
            title: "Why I decided to build this",
            content: [
              "I started learning about personal finance seriously about two years ago — reading books, watching lectures, consuming everything I could. The more I learned, the more I wanted to share it. Not as a content creator or influencer, but as someone who genuinely wished this kind of resource had existed earlier for me and the people I care about.",
              "Most financial content in India falls into two extremes: either hyper-simplified social media posts that miss the nuance, or dense professional material that's impenetrable without a finance background. There's a gap in the middle — rigorous but readable, educational but actionable, comprehensive but not overwhelming.",
              "MoneyMind is my attempt to fill that gap. It's a self-initiative — no sponsorships, no affiliate links, no incentive to push any particular product. Just the distilled understanding I've built, made interactive so it actually clicks.",
            ],
            cards: [
              {icon:"📚", title:"Two years of learning", desc:"Books, courses, research papers, and a lot of making mistakes with my own money — distilled into 12 topics."},
              {icon:"🧮", title:"Interactive, not passive", desc:"Numbers become real when you play with them. Every major concept has a calculator so you can see how it applies to your own life."},
              {icon:"🚫", title:"Zero commercial interest", desc:"No ads, no affiliate commissions, no product recommendations. This exists purely as a reference — for me, and anyone who finds it useful."},
            ]
          },
          {
            title: "What this is and isn't",
            content: [
              "MoneyMind is a financial literacy reference — not financial advice. There is an important distinction. Literacy means understanding concepts, frameworks, and how money works. Advice means applying those concepts to your specific situation, income, tax bracket, goals, and risk appetite.",
              "This guide is built to give you the former so you can make better use of the latter, whether that's from a SEBI-registered financial advisor, your own research, or both. The calculators are illustrative — they use approximate inputs and standard assumptions. Treat the outputs as orientation, not instruction.",
            ],
            principles: [
              ["Everything here is fact-checked","against current government sources, IRDAI data, RBI guidelines, and established academic research. Tax slabs reflect FY 2024-25. EPF and PPF rates reflect current EPFO announcements."],
              ["The behavioural finance section","is drawn from the work of Kahneman, Thaler, and other researchers — not opinions. Understanding why we make irrational decisions is as important as understanding the mechanics of investing."],
              ["This is a living document","Financial rules change. Tax slabs get revised. Interest rates move. Always verify time-sensitive information against current official sources."],
              ["It's for personal reference","I built this primarily for myself and the people in my life. If it helps you too, that's a bonus. If you find an error, it genuinely matters — understanding something wrong is worse than not understanding it."],
            ]
          },
          {
            title: "The one thing I want you to take away",
            content: [
              "If there's a single insight that drove everything in this guide, it's this: financial wellbeing is not about being good with money. It's about setting up systems so that good financial behaviour happens automatically, regardless of your mood, your discipline level, or the market noise on any given day.",
              "Automate your savings. Automate your SIPs. Set auto-pay on your credit cards. Buy term and health insurance early. Fill your 80C every year. Check your CIBIL report annually. These actions take a few hours total. Done once and automated, they run in the background for decades — quietly building the kind of financial security that changes what's possible in your life.",
              "You don't need to be a finance expert. You just need to understand the fundamentals well enough to set things in motion and avoid the expensive mistakes. That's what this is for."
            ]
          }
        ].map(({title, content, cards, principles}) => (
          <div key={title}>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.8rem",fontWeight:700,lineHeight:1.2,letterSpacing:"-.02em",marginBottom:"1.25rem",color:T.text}}>{title}</h2>
            {content.map((p,i)=>(
              <p key={i} style={{fontSize:"1rem",color:T.muted,lineHeight:1.85,marginBottom:"1rem"}}>{p}</p>
            ))}
            {cards && (
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"1rem",marginTop:"1.5rem"}}>
                {cards.map(c=>(
                  <div key={c.title} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"1.5rem"}}>
                    <div style={{fontSize:"1.4rem",marginBottom:".85rem"}}>{c.icon}</div>
                    <h4 style={{fontSize:".95rem",fontWeight:500,color:T.text,marginBottom:".4rem"}}>{c.title}</h4>
                    <p style={{fontSize:".85rem",color:T.muted,lineHeight:1.65,margin:0}}>{c.desc}</p>
                  </div>
                ))}
              </div>
            )}
            {principles && (
              <div style={{display:"flex",flexDirection:"column",gap:".85rem",marginTop:"1.5rem"}}>
                {principles.map(([bold, rest])=>(
                  <div key={bold} style={{display:"flex",gap:"1.25rem",alignItems:"flex-start"}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:T.lime,flexShrink:0,marginTop:".6rem"}}/>
                    <p style={{fontSize:".98rem",color:T.muted,lineHeight:1.8,margin:0}}><strong style={{color:T.text}}>{bold}</strong> {rest}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* DISCLAIMER */}
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"1.75rem 2rem"}}>
          <h4 style={{fontSize:".85rem",fontWeight:500,textTransform:"uppercase",letterSpacing:".1em",color:T.hint,marginBottom:".75rem",fontFamily:"'JetBrains Mono',monospace"}}>Disclaimer</h4>
          <p style={{fontSize:".9rem",color:T.muted,lineHeight:1.8,margin:0}}>MoneyMind is a self-initiated educational resource. Nothing here constitutes financial, tax, or investment advice. All calculators use simplified assumptions for illustrative purposes only. Tax figures reflect FY 2024-25 and may change. Always consult a SEBI-registered investment advisor or qualified tax professional before making financial decisions.</p>
        </div>
      </div>
    </div>
    <FooterSection onNav={onNav}/>
  </div>
);

const FooterSection = ({onNav}) => (
  <footer style={{borderTop:`1px solid ${T.border}`,padding:"3.5rem 2.5rem 2rem"}}>
    <div style={{maxWidth:980,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:"3rem",marginBottom:"2.5rem",flexWrap:"wrap"}}>
        <div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.8rem",fontWeight:700,color:T.lime,marginBottom:".75rem"}}>MoneyMind</div>
          <p style={{color:T.hint,fontSize:".86rem",maxWidth:300,lineHeight:1.7}}>A personal financial literacy reference. 12 topics, interactive calculators, behavioural finance.</p>
        </div>
        <div style={{display:"flex",gap:"3rem",flexWrap:"wrap"}}>
          {[
            {label:"Pages",items:[["Home","home"],["Topics","topics"],["About","about"]]},
            {label:"Key Topics",items:[["Budgeting","topics",0],["Compound Interest","topics",4],["Retirement","topics",5],["Taxes","topics",7],["Mindset","topics",11]]},
          ].map(({label,items})=>(
            <div key={label}>
              <h5 style={{fontSize:".65rem",fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:T.hint,marginBottom:"1rem",fontFamily:"'JetBrains Mono',monospace"}}>{label}</h5>
              {items.map(([name,page,idx])=>(
                <button key={name} onClick={()=>onNav(page,idx)} style={{display:"block",background:"none",border:"none",cursor:"pointer",color:T.muted,fontFamily:"'DM Sans',sans-serif",fontSize:".88rem",marginBottom:".55rem",transition:"color .2s",textAlign:"left",padding:0}}>
                  {name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div style={{paddingTop:"1.75rem",borderTop:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"1rem"}}>
        <p style={{fontSize:".78rem",color:T.hint}}>Not financial advice. All calculators are for educational purposes only. Consult a SEBI-registered financial advisor for personalised guidance.</p>
        <p style={{fontSize:".78rem",color:T.muted}}>Curated by <strong style={{color:T.lime}}>Vishnu</strong></p>
      </div>
    </div>
  </footer>
);

/* ══════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home");
  const [topicIdx, setTopicIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  /* Reading progress bar */
  useEffect(()=>{
    const onScroll = () => {
      const d = document.documentElement;
      const s = d.scrollTop || document.body.scrollTop;
      const t = d.scrollHeight - d.clientHeight;
      const b = document.getElementById("rbar");
      if(b) b.style.width = (t > 0 ? s/t*100 : 0) + "%";
    };
    window.addEventListener("scroll", onScroll, {passive:true});
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navTo = useCallback((p, idx) => {
    setPage(p);
    if(idx !== undefined) setTopicIdx(idx);
    setDrawerOpen(false);
    window.scrollTo({top:0,behavior:"smooth"});
  }, []);

  const navBtns = [["home","Home"],["topics","Topics"],["about","About"]];

  return (
    <>
      <GlobalStyle/>
      <style>{`
        @media(max-width:920px){.topics-sb{display:none!important;}}
        @media(max-width:768px){
          .nav-links-desktop{display:none!important;}
          .ham-btn{display:flex!important;}
          .hero-stats-inner > div{border-right:none!important;border-bottom:1px solid ${T.border};}
          .hero-stats-inner > div:last-child{border-bottom:none!important;}
          .hero-cta{flex-direction:column;align-items:center;}
          .hero-cta button{width:100%;max-width:340px;justify-content:center;}
          .footer-top-inner{flex-direction:column!important;}
          .footer-links{gap:2rem!important;}
          .nw-inner{grid-template-columns:1fr!important;}
        }
        @media(max-width:600px){
          .tsec-inner{padding:3rem 1.25rem!important;}
          .about-inner{padding:3rem 1.25rem!important;}
          .calc-row-inner{flex-direction:column;align-items:flex-start!important;}
          .calc-row-inner label{min-width:100%!important;flex:none!important;}
          .rg-inner{grid-template-columns:1fr 1fr!important;}
          .kpg-inner{grid-template-columns:1fr!important;}
          .bias-inner{grid-template-columns:1fr!important;}
          .topics-home-grid{grid-template-columns:1fr!important;}
        }
      `}</style>

      {/* READING BAR */}
      <div id="rbar" style={{position:"fixed",top:0,left:0,height:2,background:`linear-gradient(90deg,${T.lime},${T.teal})`,zIndex:1000,width:"0%",pointerEvents:"none",transition:"width .1s"}}/>

      {/* HEADER */}
      <header style={{position:"fixed",inset:"0 0 auto",zIndex:900,height:64,padding:"0 2.5rem",display:"flex",alignItems:"center",justifyContent:"space-between",background:"rgba(7,9,10,0.9)",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",borderBottom:`1px solid ${T.border}`}}>
        <button onClick={()=>navTo("home")} style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.45rem",fontWeight:700,color:T.lime,letterSpacing:".04em",cursor:"pointer",border:"none",background:"none",padding:0}}>MoneyMind</button>
        <ul className="nav-links-desktop" style={{display:"flex",gap:".25rem",listStyle:"none"}}>
          {navBtns.map(([p,l])=>(
            <li key={p}><button onClick={()=>navTo(p)} style={{background:page===p?T.limeGlow:"none",border:"none",cursor:"pointer",color:page===p?T.lime:T.hint,fontFamily:"'DM Sans',sans-serif",fontSize:".75rem",fontWeight:500,letterSpacing:".08em",textTransform:"uppercase",padding:"7px 14px",borderRadius:7,transition:"color .2s,background .2s"}}>{l}</button></li>
          ))}
        </ul>
        <button className="ham-btn" onClick={()=>setDrawerOpen(o=>!o)} style={{display:"none",flexDirection:"column",gap:5,background:"none",border:"none",cursor:"pointer",padding:8}}>
          {[0,1,2].map(i=>(
            <span key={i} style={{display:"block",width:22,height:2,background:T.muted,borderRadius:2,transition:"all .25s",
              transform:drawerOpen&&i===0?"rotate(45deg) translate(5px,5px)":drawerOpen&&i===2?"rotate(-45deg) translate(5px,-5px)":"none",
              opacity:drawerOpen&&i===1?0:1
            }}/>
          ))}
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {drawerOpen && (
        <div style={{position:"fixed",inset:"64px 0 0",zIndex:850,background:"rgba(7,9,10,0.97)",backdropFilter:"blur(24px)",padding:"2rem 1.5rem",display:"flex",flexDirection:"column",gap:".6rem",overflowY:"auto"}}>
          {navBtns.map(([p,l])=>(
            <button key={p} onClick={()=>navTo(p)} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:10,color:T.muted,fontFamily:"'DM Sans',sans-serif",fontSize:".88rem",fontWeight:500,letterSpacing:".04em",textTransform:"uppercase",padding:"13px 18px",cursor:"pointer",textAlign:"left"}}>{l}</button>
          ))}
          <div style={{height:1,background:T.border,margin:".5rem 0"}}/>
          {TOPICS_META.map((t,i)=>(
            <button key={t.id} onClick={()=>navTo("topics",i)} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:10,color:T.muted,fontFamily:"'DM Sans',sans-serif",fontSize:".85rem",fontWeight:400,padding:"11px 18px",cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
              <Mono style={{fontSize:".6rem",color:T.hint}}>{t.n}</Mono>
              {t.title}
            </button>
          ))}
        </div>
      )}

      {/* PAGE CONTENT */}
      <div style={{paddingTop:64}}>
        {page==="home"  && <HomePage onNav={navTo}/>}
        {page==="topics"&& <TopicsPage initialTopic={topicIdx} onNav={navTo}/>}
        {page==="about" && <AboutPage onNav={navTo}/>}
      </div>
    </>
  );
}
