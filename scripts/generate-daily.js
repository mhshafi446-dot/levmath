import fs from "node:fs";
const key=process.env.GEMINI_API_KEY;
if(!key)throw new Error("Missing GEMINI_API_KEY Actions secret.");
const date=process.env.PAPER_DATE||new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka"}).format(new Date());
const books=[
{id:"bangla-1",name:"Bangla 1st Paper",subject:"Bangla",chapters:["গদ্য: বাংলার নব লেখকদিগের প্রতি নিবেদন","গদ্য: অপরিচিতা","গদ্য: সাহিত্যে খেলা","গদ্য: বিলাসী","গদ্য: অর্ধাঙ্গী","গদ্য: যৌবনের গান","গদ্য: জীবন ও বৃক্ষ","গদ্য: গন্তব্য কাবুল","গদ্য: মাসি-পিসি","গদ্য: কপিলদাস মুমুর শেষ কাজ","গদ্য: নেকলেস","গদ্য: রেইনকোট","কবিতা: ঋতু বর্ণন","কবিতা: বিভীষণের প্রতি মেঘনাদ","কবিতা: সোনার তরী","কবিতা: বিদ্রোহী","কবিতা: সুচেতনা","কবিতা: প্রতিদান","কবিতা: তাহারেই পড়ে মনে","কবিতা: পদ্মা","কবিতা: আঠারো বছর বয়স","কবিতা: ফেব্রুয়ারি ১৯৬৯","কবিতা: আমি কিংবদন্তির কথা বলছি","কবিতা: প্রত্যাবর্তনের লজ্জা","সহপাঠ: লালসালু (উপন্যাস)","সহপাঠ: সিরাজ-উদ-দৌলা (নাটক)"],topics:["পাঠ অনুধাবন","মূলভাব ও বক্তব্য","চরিত্র ও প্রেক্ষাপট"],count:2},
{id:"bangla-2",name:"Bangla 2nd Paper",subject:"Bangla",chapters:["ব্যাকরণ ও ভাষা","নির্মিতি / রচনামূলক অংশ"],topics:["শুদ্ধ বানান ও বাক্য","সমাস ও সন্ধি","অনুচ্ছেদ ও সারাংশ"],count:2},
{id:"english-1",name:"English 1st Paper",subject:"English",chapters:["Unit 1 — Myths and Literature","Unit 2 — Education and Life","Unit 3 — Art and Craft","Unit 4 — History","Unit 5 — Human Rights","Unit 6 — Dreams","Unit 7 — Youthful Achievers","Unit 8 — Relationships","Unit 9 — Adolescence","Unit 10 — Lifestyle","Unit 11 — Environment and Nature","Unit 12 — Peace and Conflict"],topics:["main idea and inference","vocabulary in context","short summary"],count:2},
{id:"english-2",name:"English 2nd Paper",subject:"English",chapters:["Grammar and language use","Composition and writing"],topics:["tense and agreement","prepositions and articles","paragraph structure"],count:2},
{id:"ict",name:"ICT",subject:"ICT",chapters:["Number systems and digital devices","Web design and HTML","Programming language","Database management"],topics:["binary conversion","HTML structure","algorithm and logic","tables and keys"],count:2},
{id:"physics-1",name:"Physics 1st Paper",subject:"Physics",chapters:["ভৌতজগৎ ও পরিমাপ","ভেক্টর","গতিবিদ্যা","নিউটনীয় বলবিদ্যা","কাজ, শক্তি ও ক্ষমতা","মহাকর্ষ ও অভিকর্ষ","পদার্থের গাঠনিক ধর্ম","পর্যাবৃত্ত গতি","তরঙ্গ","আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব"],topics:["vector components","motion graphs","Newton's laws","energy conservation","wave properties"],count:5},
{id:"physics-2",name:"Physics 2nd Paper",subject:"Physics",chapters:["তাপগতিবিদ্যা","স্থির তড়িৎ","চল তড়িৎ","তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব","তড়িৎচৌম্বকীয় আবেশ ও পরিবর্তী প্রবাহ","জ্যামিতিক আলোকবিজ্ঞান","ভৌত আলোকবিজ্ঞান","আধুনিক পদার্থবিজ্ঞানের সূচনা","পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান","সেমিকন্ডাক্টর ও ইলেকট্রনিক্স"],topics:["first law of thermodynamics","electric field and potential","Ohm's law","photon energy","diodes and semiconductors"],count:5},
{id:"chemistry-1",name:"Chemistry 1st Paper",subject:"Chemistry",chapters:["ল্যাবরেটরির নিরাপদ ব্যবহার","গুণগত রসায়ন","মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন","রাসায়নিক পরিবর্তন","কর্মমুখী রসায়ন"],topics:["atomic structure","periodic trends","chemical bonding","reaction rate and equilibrium"],count:5},
{id:"chemistry-2",name:"Chemistry 2nd Paper",subject:"Chemistry",chapters:["পরিবেশ রসায়ন","জৈব রসায়ন","পরিমাণগত রসায়ন","তড়িৎ রসায়ন","অর্থনৈতিক রসায়ন"],topics:["air and water chemistry","functional groups","mole calculations","electrochemical cells"],count:5},
{id:"math-1",name:"Higher Mathematics 1st Paper",subject:"Mathematics",chapters:["ম্যাট্রিক্স ও নির্ণায়ক","ভেক্টর","সরলরেখা","বৃত্ত","বিন্যাস ও সমাবেশ","ত্রিকোণমিতিক অনুপাত","সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত","ফাংশন ও ফাংশনের লেখচিত্র","অন্তরীকরণ","যোগজীকরণ"],topics:["matrix operations","vector dot product","slope and line equations","circle equation","counting principles","trigonometric ratios","compound-angle identities","domain and range","derivative as rate of change","basic integration"],count:5},
{id:"math-2",name:"Higher Mathematics 2nd Paper",subject:"Mathematics",chapters:["বাস্তব সংখ্যা ও অসমতা","যোগাশ্রয়ী প্রোগ্রাম","জটিল সংখ্যা","বহুপদী ও বহুপদী সমীকরণ","দ্বিপদী বিস্তৃতি","কণিক","বিপরীত ত্রিকোণমিতিক ফাংশন ও ত্রিকোণমিতিক সমীকরণ","স্থিতিবিদ্যা","সমতলে বস্তুকণার গতি","বিস্তার পরিমাপ ও সম্ভাবনা"],topics:["intervals and inequalities","complex plane","roots of polynomials","binomial coefficients","conic sections","equilibrium","projectile motion","mean and probability"],count:5}
];
const refs={
"bangla-1":[["NCTB HSC curriculum","https://nctb.gov.bd/","Official curriculum"]],
"bangla-2":[["NCTB HSC curriculum","https://nctb.gov.bd/","Official curriculum"]],
"english-1":[["British Council LearnEnglish","https://learnenglish.britishcouncil.org/","Reading reference"]],
"english-2":[["Purdue OWL — General Writing","https://owl.purdue.edu/owl/general_writing/index.html","Writing reference"]],
"ict":[["MDN Web Docs — HTML","https://developer.mozilla.org/en-US/docs/Web/HTML","Web documentation"],["Python tutorial","https://docs.python.org/3/tutorial/","Programming reference"]],
"physics-1":[["MIT OCW — Classical Mechanics","https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/","University course resource"],["Khan Academy Physics","https://www.khanacademy.org/science/physics","Concept explanations"]],
"physics-2":[["MIT OCW — Electricity and Magnetism","https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2019/","University course resource"],["Khan Academy Physics","https://www.khanacademy.org/science/physics","Concept explanations"]],
"chemistry-1":[["MIT OCW — Principles of Chemical Science","https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/","University course resource"],["OpenStax Chemistry 2e","https://openstax.org/details/books/chemistry-2e","Open textbook"]],
"chemistry-2":[["MIT OCW — Principles of Chemical Science","https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/","University course resource"],["OpenStax Chemistry 2e","https://openstax.org/details/books/chemistry-2e","Open textbook"]],
"math-1":[["MIT OCW — Single Variable Calculus","https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/","University course resource"],["Khan Academy Math","https://www.khanacademy.org/math","Concept explanations"]],
"math-2":[["MIT OCW — Mathematics","https://ocw.mit.edu/courses/mathematics/","University course resource"],["Khan Academy Math","https://www.khanacademy.org/math","Concept explanations"]]
};
const schema={type:"OBJECT",properties:{
packs:{type:"ARRAY",minItems:11,maxItems:11,items:{type:"OBJECT",properties:{
bookId:{type:"STRING"},chapterIndex:{type:"INTEGER"},topic:{type:"STRING"},noteTitle:{type:"STRING"},noteMarkdown:{type:"STRING"},
questions:{type:"ARRAY",minItems:2,maxItems:5,items:{type:"OBJECT",properties:{
type:{type:"STRING",enum:["mcq","number","short","written","proof"]},difficulty:{type:"STRING",enum:["Easy","Moderate","Stretch"]},topic:{type:"STRING"},prompt:{type:"STRING"},options:{type:"ARRAY",items:{type:"STRING"}},answer:{type:"STRING"},solution:{type:"STRING"},explanation:{type:"STRING"}
},required:["type","difficulty","topic","prompt","options","answer","solution","explanation"]}}
},required:["bookId","chapterIndex","topic","noteTitle","noteMarkdown","questions"]}},
olympiad:{type:"ARRAY",minItems:30,maxItems:30,items:{type:"OBJECT",properties:{
level:{type:"INTEGER"},type:{type:"STRING",enum:["mcq","number","written","proof"]},category:{type:"STRING"},prompt:{type:"STRING"},options:{type:"ARRAY",items:{type:"STRING"}},answer:{type:"STRING"},solution:{type:"STRING"},explanation:{type:"STRING"}
},required:["level","type","category","prompt","options","answer","solution","explanation"]}}
},required:["packs","olympiad"]};
const chosen=books.map((b,i)=>{const ci=(Number(date.slice(8,10))-1+i)%b.chapters.length;return {...b,chapterIndex:ci,chapter:b.chapters[ci],focus:b.topics[(Number(date.slice(8,10))+i)%b.topics.length]}});
async function fetchResearchExcerpt(url){
 try{
  const response=await fetch(url,{headers:{"user-agent":"LevMathStudyNotes/1.0"},signal:AbortSignal.timeout(7000)});
  if(!response.ok)return "";
  const html=await response.text();
  return html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g," ").trim().slice(0,2600);
 }catch{return ""}
}
const researchContext=await Promise.all(chosen.map(async b=>{
 const ref=refs[b.id][0],excerpt=await fetchResearchExcerpt(ref[1]);
 return {bookId:b.id,sourceTitle:ref[0],url:ref[1],retrievedExcerpt:excerpt};
}));
const prompt="Create today's LevMath learning pack for a Bangladesh HSC student. Date "+date+". Cover every paper and selected chapter: "+JSON.stringify(chosen)+". Retrieved public reference excerpts (summarize; do not quote or reproduce): "+JSON.stringify(researchContext)+". For each paper create exactly its count of original questions. STEM papers: 2 Easy, 2 Moderate, 1 Stretch. Other papers: 1 Easy and 1 Moderate. Start accessibly; don't make every question hard. Keep everything connected to the selected chapter/topic. Use Bangla for Bangla papers; English for English/ICT and clear standard notation for STEM. Add a concise useful chapter note with core concept, key terms/formulas/rules, one worked example/application, common misconception, and a self-check. Do not copy textbook passages. Also create exactly 30 original secondary-school Olympiad-style questions: level distribution 10,8,6,4,2 for levels 1 through 5. Mix number theory, algebra, geometry, combinatorics, probability, sequences and logic. Provide stepwise solutions. IMPORTANT: every generated question is original AI-generated practice. Never claim a question is from MIT, Harvard, MILT, BIT, CIT, an official Olympiad or another institution. External university resources are for further reading only. Avoid copying known contest questions.";
async function callGemini(){
 const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",responseSchema:schema,temperature:0.55,maxOutputTokens:32000}})});
 if(!r.ok)throw new Error("Gemini HTTP "+r.status+" "+(await r.text()).slice(0,500));
 const j=await r.json(),raw=j.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("")||"";
 return JSON.parse(raw);
}
function valid(q,olym=false){if(!q||!["mcq","number","short","written","proof"].includes(q.type)||!q.prompt?.trim()||!q.answer?.trim()||!q.solution?.trim()||!q.explanation?.trim()||(!olym&&!q.topic?.trim()))return false;if(q.type==="mcq"&&(!Array.isArray(q.options)||q.options.length<3||!q.options.includes(q.answer)||new Set(q.options).size!==q.options.length))return false;return true}
const g=await callGemini();
if(!Array.isArray(g.packs)||g.packs.length!==11)throw new Error("Missing one or more HSC papers.");
const lookup=new Map(g.packs.map(p=>[p.bookId,p]));
const packs=chosen.map(b=>{
 const p=lookup.get(b.id);
 if(!p||p.chapterIndex!==b.chapterIndex||!Array.isArray(p.questions)||p.questions.length!==b.count||p.questions.some(q=>!valid(q))||typeof p.noteMarkdown!=="string"||p.noteMarkdown.trim().length<120||!p.noteTitle?.trim())throw new Error("Invalid generated pack: "+b.id);
 const dc=p.questions.reduce((a,q)=>(a[q.difficulty]=(a[q.difficulty]||0)+1,a),{});
 const expected=b.count===5?{Easy:2,Moderate:2,Stretch:1}:{Easy:1,Moderate:1};
 if(Object.keys(expected).some(k=>dc[k]!==expected[k])||Object.keys(dc).some(k=>expected[k]!==dc[k]))throw new Error("Wrong difficulty balance for "+b.id+": "+JSON.stringify(dc));
 return {bookId:b.id,bookName:b.name,subject:b.subject,chapterIndex:b.chapterIndex,chapter:b.chapter,topic:p.topic,note:{title:p.noteTitle,content:p.noteMarkdown,references:refs[b.id].map(x=>({title:x[0],url:x[1],kind:x[2]}))},questions:p.questions.map((q,i)=>({...q,id:b.id+"-"+date+"-"+(i+1),category:b.subject,sourceType:"ai",sourceLabel:"AI-generated by Gemini",sourceReference:"Original LevMath practice; not an official institution or contest question.",sourceVerified:false}))};
});
const distribution=[10,8,6,4,2],counts=[0,0,0,0,0],seen=new Set();
if(!Array.isArray(g.olympiad)||g.olympiad.length!==30)throw new Error("Expected 30 Olympiad questions.");
const olympiad=g.olympiad.map((q,i)=>{if(!valid({...q,topic:"Olympiad"},true)||![1,2,3,4,5].includes(q.level))throw new Error("Invalid Olympiad question "+(i+1));counts[q.level-1]++;const sig=q.prompt.toLowerCase().trim();if(seen.has(sig))throw new Error("Duplicate Olympiad question.");seen.add(sig);return {...q,id:"olympiad-"+date+"-"+(i+1),difficulty:q.level<=2?"Easy":q.level===3?"Moderate":q.level===4?"Challenging":"Hard",category:q.category,sourceType:"ai",sourceLabel:"AI-generated Olympiad-style practice",sourceReference:"Original LevMath practice; not an official contest question.",sourceVerified:false}});
if(counts.some((n,i)=>n!==distribution[i]))throw new Error("Wrong Olympiad level distribution "+counts.join(","));
const out={date,timezone:"Asia/Dhaka",generatedAt:new Date().toISOString(),provider:"Google Gemini",model:"gemini-3.5-flash-lite",provenance:"All questions and notes are AI-generated. Reference links are further-reading resources, not question origins.",packs,olympiad};
fs.mkdirSync("daily-content",{recursive:true});fs.writeFileSync("daily-content/"+date+".json",JSON.stringify(out,null,2)+"\n");fs.writeFileSync("daily-content/latest.json",JSON.stringify(out,null,2)+"\n");
console.log("Generated "+packs.reduce((n,p)=>n+p.questions.length,0)+" HSC questions, 30 Olympiad questions and 11 chapter notes for "+date+".");
