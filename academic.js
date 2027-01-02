
(function(){
'use strict';
var STORAGE_KEY='levmath_academic_v1';
var AI_ENDPOINT_KEY='levmath_ai_endpoint_v1';
 var THEME_KEY='levmath_academic_theme_v1';
 var academicTheme=localStorage.getItem(THEME_KEY)||'aurora';
var aiEndpoint=localStorage.getItem(AI_ENDPOINT_KEY)||'';
var isGeneratingDaily=false;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var escapeHtml=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var uid=function(){return 'ac_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8)};
var officialBangla='https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-nctb/2026/9/5be8f27e-5220-4c2f-8cf6-7bb42c7d2648.pdf';
var officialEnglish='https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-nctb/2026/9/82c3294f-8f1d-4ab0-a85f-993766ded7bb.pdf';
var officialICT='https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-nctb/2026/9/78491622-b852-466c-af8b-783718732428.pdf';
function chapters(bookId,names,topicMap){
 return names.map(function(name,i){var id=bookId+'-'+String(i+1).padStart(2,'0');return{id:id,title:name,topics:(topicMap&&topicMap[i]||[]).map(function(t){return{id:uid(),title:t,status:'not-started'}}),status:'not-started'}})
}
function book(id,subject,paper,group,names,status,source,topics){
 return{id:id,subject:subject,paper:paper,title:subject+' — '+paper,group:group,status:status,source:source||'',chapters:chapters(id,names,topics||{})}
}
var BOOK_DEFS=[
 book('bangla-1','বাংলা','১ম পত্র','Compulsory',[
 'গদ্য: বাংলার নব লেখকদিগের প্রতি নিবেদন','গদ্য: অপরিচিতা','গদ্য: সাহিত্যে খেলা','গদ্য: বিলাসী','গদ্য: অর্ধাঙ্গী','গদ্য: যৌবনের গান','গদ্য: জীবন ও বৃক্ষ','গদ্য: গন্তব্য কাবুল','গদ্য: মাসি-পিসি','গদ্য: কপিলদাস মুমুর শেষ কাজ','গদ্য: নেকলেস','গদ্য: রেইনকোট',
 'কবিতা: ঋতু বর্ণন','কবিতা: বিভীষণের প্রতি মেঘনাদ','কবিতা: সোনার তরী','কবিতা: বিদ্রোহী','কবিতা: সুচেতনা','কবিতা: প্রতিদান','কবিতা: তাহারেই পড়ে মনে','কবিতা: পদ্মা','কবিতা: আঠারো বছর বয়স','কবিতা: ফেব্রুয়ারি ১৯৬৯','কবিতা: আমি কিংবদন্তির কথা বলছি','কবিতা: প্রত্যাবর্তনের লজ্জা',
 'সহপাঠ: লালসালু (উপন্যাস)','সহপাঠ: সিরাজ-উদ-দৌলা (নাটক)'
 ],'nctb-2026-27',officialBangla),
 book('bangla-2','বাংলা','২য় পত্র','Compulsory',[
 'ব্যাকরণ ও ভাষা','নির্মিতি / রচনামূলক অংশ'
 ],'provisional',''),
 book('english-1','English','1st Paper','Compulsory',[
 'Unit 1 — Myths and Literature','Unit 2 — Education and Life','Unit 3 — Art and Craft','Unit 4 — History','Unit 5 — Human Rights','Unit 6 — Dreams','Unit 7 — Youthful Achievers','Unit 8 — Relationships','Unit 9 — Adolescence','Unit 10 — Lifestyle','Unit 11 — Environment and Nature','Unit 12 — Peace and Conflict'
 ],'nctb-2026-27',officialEnglish,{
 0:['Myths of Bengal','Icarus','The Legend of Gazi','Khona'],
 1:['The Parrot’s Tale','Education and Technology','Children in School','Civic Engagement'],
 2:['What is Beauty','Folk Music','Art','Craft'],
 3:['July Uprising: A Transformative Movement','Transformative Speeches','Great Women'],
 4:['Are We Aware of These Rights-I','Are We Aware of These Rights-II','Rights to Health and Education','Coal Miners','Frederick Douglass'],
 5:['What is a Dream','Dreams in Literature'],
 6:['Brojen Das: On Crossing the English Channel','Scaling a Mountain Peak','The Unbeaten Girls'],
 7:['Family Relationship','Warmth in Relationships','A Mother in Mannville','Love'],
 8:['Storm and Stresses of Adolescence','Adolescence and Some (Related) Problems in Bangladesh','The Story of Shilpi','Say No to Bullying'],
 9:['Manners around the World','Etiquette Netiquette','Food and Culture','Fitness','Consumerism'],
 10:['Water, Water Everywhere','The Greta Effect','Endangered Species','What is Environmental Justice','Limits of the Scientific Method'],
 11:['Situations of Conflict','The Old Man at the Bridge','Stories from Gaza','Peace in Literature','Opinions through Images']
 }),
 book('english-2','English','2nd Paper','Compulsory',[
 'Grammar and language use','Composition and writing'
 ],'provisional','',{
 0:['Parts of speech','Tense and aspect','Articles and determiners','Prepositions','Voice','Narration','Sentence transformation','Clauses and conditionals','Modifiers','Parallelism and punctuation'],
 1:['Paragraph writing','Formal letters and emails','Applications','Reports','Completing stories','Descriptive and argumentative writing']
 }),
 book('ict','তথ্য ও যোগাযোগ প্রযুক্তি','একক পাঠ্যপুস্তক','Compulsory',[
 'তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত','কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং','সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস','ওয়েব ডিজাইন পরিচিতি এবং HTML','প্রোগ্রামিং ভাষা','ডেটাবেজ ম্যানেজমেন্ট সিস্টেম'
 ],'nctb-2026-27',officialICT),
 book('physics-1','পদার্থবিজ্ঞান','১ম পত্র','Science',[
 'ভৌতজগৎ ও পরিমাপ','ভেক্টর','গতিবিদ্যা','নিউটনীয় বলবিদ্যা','কাজ, শক্তি ও ক্ষমতা','মহাকর্ষ ও অভিকর্ষ','পদার্থের গাঠনিক ধর্ম','পর্যাবৃত্ত গতি','তরঙ্গ','আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব'
 ],'provisional',''),
 book('physics-2','পদার্থবিজ্ঞান','২য় পত্র','Science',[
 'তাপগতিবিদ্যা','স্থির তড়িৎ','চল তড়িৎ','তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব','তড়িৎচৌম্বকীয় আবেশ ও পরিবর্তী প্রবাহ','জ্যামিতিক আলোকবিজ্ঞান','ভৌত আলোকবিজ্ঞান','আধুনিক পদার্থবিজ্ঞানের সূচনা','পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান','সেমিকন্ডাক্টর ও ইলেকট্রনিক্স'
 ],'provisional',''),
 book('chemistry-1','রসায়ন','১ম পত্র','Science',[
 'ল্যাবরেটরির নিরাপদ ব্যবহার','গুণগত রসায়ন','মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন','রাসায়নিক পরিবর্তন','কর্মমুখী রসায়ন'
 ],'provisional',''),
 book('chemistry-2','রসায়ন','২য় পত্র','Science',[
 'পরিবেশ রসায়ন','জৈব রসায়ন','পরিমাণগত রসায়ন','তড়িৎ রসায়ন','অর্থনৈতিক রসায়ন'
 ],'provisional',''),
 book('math-1','উচ্চতর গণিত','১ম পত্র','Science',[
 'ম্যাট্রিক্স ও নির্ণায়ক','ভেক্টর','সরলরেখা','বৃত্ত','বিন্যাস ও সমাবেশ','ত্রিকোণমিতিক অনুপাত','সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত','ফাংশন ও ফাংশনের লেখচিত্র','অন্তরীকরণ','যোগজীকরণ'
 ],'provisional','',{
 0:['ম্যাট্রিক্সের প্রকারভেদ','ম্যাট্রিক্সের যোগ, বিয়োগ ও গুণ','নির্ণায়ক','বিপরীত ম্যাট্রিক্স ও সমীকরণ'],
 1:['ভেক্টরের যোগ ও বিয়োগ','ডট গুণন','ক্রস গুণন','ভেক্টরের প্রয়োগ'],
 2:['ঢাল ও সরলরেখার সমীকরণ','দুই বিন্দুর মধ্যবর্তী দূরত্ব','দুটি সরলরেখার কোণ'],
 3:['বৃত্তের সমীকরণ','কেন্দ্র ও ব্যাসার্ধ','স্পর্শক ও জ্যা'],
 4:['মৌলিক গণনা নীতি','বিন্যাস','সমাবেশ'],
 5:['ত্রিকোণমিতিক অনুপাত','ত্রিকোণমিতিক অভেদ','চিহ্ন ও চতুর্ভাগ'],
 6:['যোগ ও বিয়োগ সূত্র','দ্বিগুণ ও অর্ধকোণ সূত্র','যৌগিক কোণের সূত্র'],
 7:['ডোমেইন ও রেঞ্জ','ফাংশনের প্রকার','লেখচিত্র ও রূপান্তর'],
 8:['সীমা','অন্তরজের সংজ্ঞা','অন্তরীকরণের সূত্র','স্পর্শক ও পরিবর্তনের হার'],
 9:['অনির্দিষ্ট যোগজ','নির্দিষ্ট যোগজ','যোগজের প্রয়োগ']
 }),
 book('math-2','উচ্চতর গণিত','২য় পত্র','Science',[
 'বাস্তব সংখ্যা ও অসমতা','যোগাশ্রয়ী প্রোগ্রাম','জটিল সংখ্যা','বহুপদী ও বহুপদী সমীকরণ','দ্বিপদী বিস্তৃতি','কণিক','বিপরীত ত্রিকোণমিতিক ফাংশন ও ত্রিকোণমিতিক সমীকরণ','স্থিতিবিদ্যা','সমতলে বস্তুকণার গতি','বিস্তার পরিমাপ ও সম্ভাবনা'
 ],'provisional','')
];
var OLYMPIAD_BANK=[
 {id:'om01',level:1,category:'Number Theory',type:'number',prompt:'Find the greatest common divisor of 84 and 126.',answer:'42',solution:'84 = 2² × 3 × 7 and 126 = 2 × 3² × 7. The common prime factors with the smaller powers give 2 × 3 × 7 = 42.',explanation:'Use prime factorisation or the Euclidean algorithm.'},
 {id:'om02',level:1,category:'Algebra',type:'mcq',prompt:'Solve 4x − 7 = 13. What is x?',options:['4','5','6','7'],answer:'5',solution:'4x − 7 = 13 gives 4x = 20, so x = 5.',explanation:'Undo subtraction first, then divide by the coefficient.'},
 {id:'om03',level:1,category:'Sequences',type:'number',prompt:'What is the sum of the integers from 1 through 20?',answer:'210',solution:'S = 20 × 21 / 2 = 210.',explanation:'Pair the first and last terms, or use n(n+1)/2.'},
 {id:'om04',level:1,category:'Geometry',type:'mcq',prompt:'Two angles of a triangle are 35° and 65°. What is the third angle?',options:['70°','75°','80°','90°'],answer:'80°',solution:'The interior angles sum to 180°. The third angle is 180° − 35° − 65° = 80°.',explanation:'The angle sum of a triangle is 180°.'},
 {id:'om05',level:1,category:'Number Theory',type:'number',prompt:'How many positive divisors does 36 have?',answer:'9',solution:'36 = 2² × 3². The divisor count is (2+1)(2+1) = 9.',explanation:'For n = pᵃqᵇ, the number of positive divisors is (a+1)(b+1).'},
 {id:'om06',level:1,category:'Geometry',type:'number',prompt:'A right triangle has legs 5 and 12. Find its hypotenuse.',answer:'13',solution:'By Pythagoras, c² = 5² + 12² = 25 + 144 = 169, hence c = 13.',explanation:'Apply the Pythagorean theorem.'},
 {id:'om07',level:2,category:'Number Theory',type:'number',prompt:'Find the remainder when 2¹⁰ is divided by 7.',answer:'2',solution:'Since 2³ = 8 ≡ 1 (mod 7), 2¹⁰ = (2³)³ × 2 ≡ 1 × 2 ≡ 2 (mod 7).',explanation:'Look for a short repeating cycle of powers modulo 7.'},
 {id:'om08',level:2,category:'Combinatorics',type:'mcq',prompt:'How many diagonals does a hexagon have?',options:['6','8','9','12'],answer:'9',solution:'A polygon with n vertices has n(n−3)/2 diagonals. For n=6: 6×3/2 = 9.',explanation:'Count all pairs of vertices, then remove sides.'},
 {id:'om09',level:2,category:'Algebra',type:'number',prompt:'The equation x² − 5x + 6 = 0 has two roots. Enter the larger root.',answer:'3',solution:'Factor: (x−2)(x−3)=0, so the roots are 2 and 3. The larger root is 3.',explanation:'Factor the quadratic into two linear factors.'},
 {id:'om10',level:2,category:'Probability',type:'number',prompt:'Two fair six-sided dice are rolled. What is the probability that their sum is 7? Enter a fraction such as 1/6.',answer:'1/6',solution:'The six ordered outcomes are (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). There are 6 favourable outcomes among 36 equally likely outcomes, so the probability is 1/6.',explanation:'List the favourable ordered pairs and divide by 36.'},
 {id:'om11',level:2,category:'Sequences',type:'number',prompt:'An arithmetic progression has first term 3 and common difference 2. Find the sum of its first 10 terms.',answer:'120',solution:'S₁₀ = 10/2 × [2×3 + 9×2] = 5 × 24 = 120.',explanation:'Use the arithmetic-series sum formula.'},
 {id:'om12',level:2,category:'Geometry',type:'mcq',prompt:'The angles of a triangle are 35°, 65° and x°. Find x.',options:['75°','80°','85°','90°'],answer:'80°',solution:'x = 180° − 35° − 65° = 80°.',explanation:'The angles in a triangle add to 180°.'},
 {id:'om13',level:3,category:'Number Theory',type:'number',prompt:'How many positive integers n satisfy n | (2n + 15)?',answer:'4',solution:'If n divides 2n+15, then n also divides (2n+15)−2n = 15. The positive divisors of 15 are 1, 3, 5 and 15, giving 4 values.',explanation:'Subtract a multiple of n to simplify the divisibility condition.'},
 {id:'om14',level:3,category:'Algebra',type:'number',prompt:'If x + 1/x = 3, find x² + 1/x².',answer:'7',solution:'Square both sides: x² + 2 + 1/x² = 9. Therefore x² + 1/x² = 7.',explanation:'Square the given expression and isolate the required terms.'},
 {id:'om15',level:3,category:'Combinatorics',type:'mcq',prompt:'How many ways can 2 students be selected from a group of 6?',options:['12','15','18','30'],answer:'15',solution:'The number of pairs is ⁶C₂ = 6×5/(2×1) = 15.',explanation:'Selection ignores order, so use combinations.'},
 {id:'om16',level:3,category:'Number Theory',type:'number',prompt:'Find gcd(252, 198).',answer:'18',solution:'252−198=54; 198 mod 54 = 36; 54 mod 36 = 18; 36 mod 18 = 0. Thus the gcd is 18.',explanation:'Apply the Euclidean algorithm.'},
 {id:'om17',level:3,category:'Combinatorics',type:'number',prompt:'How many 3-digit numbers can be formed from 1, 2, 3 and 4 without repeating a digit?',answer:'24',solution:'There are 4 choices for the hundreds digit, 3 for tens and 2 for units. Total = 4×3×2 = 24.',explanation:'Use the multiplication principle.'},
 {id:'om18',level:3,category:'Sequences',type:'number',prompt:'Find n if 1 + 2 + 3 + … + n = 300.',answer:'24',solution:'n(n+1)/2 = 300, so n²+n−600=0. This factors as (n−24)(n+25)=0. Since n is positive, n=24.',explanation:'Use the triangular-number formula and take the positive root.'},
 {id:'om19',level:4,category:'Combinatorics',type:'number',prompt:'How many non-negative integer triples (x,y,z) satisfy x+y+z=10?',answer:'66',solution:'By stars and bars, the number is C(10+3−1, 3−1) = C(12,2) = 66.',explanation:'Distribute 10 identical units among 3 variables.'},
 {id:'om20',level:4,category:'Number Theory',type:'number',prompt:'Find the remainder when 7¹⁰⁰ is divided by 13.',answer:'9',solution:'7³ = 343 ≡ 5 (mod 13), so 7⁶ ≡ 25 ≡ −1 (mod 13). Thus 7¹⁰⁰ = (7⁶)¹⁶ × 7⁴ ≡ 7⁴. Since 7² ≡ 10 and 7⁴ ≡ 100 ≡ 9 (mod 13), the remainder is 9.',explanation:'Find a small exponent that gives 1 or −1 modulo 13.'},
 {id:'om21',level:4,category:'Algebra',type:'mcq',prompt:'Is x² + x + 1 a factor of x⁶ − 1?',options:['Yes','No'],answer:'Yes',solution:'x³−1 = (x−1)(x²+x+1). Also x⁶−1 = (x³−1)(x³+1), so x²+x+1 is a factor.',explanation:'Use the difference of cubes factorisation.'},
 {id:'om22',level:4,category:'Sequences',type:'number',prompt:'Find the next term: 1, 2, 4, 7, 11, …',answer:'16',solution:'The successive differences are 1, 2, 3 and 4. The next difference is 5, so the next term is 11+5=16.',explanation:'Inspect the differences between consecutive terms.'},
 {id:'om23',level:4,category:'Algebra',type:'number',prompt:'If x+y=10 and xy=21, find x³+y³.',answer:'370',solution:'x³+y³ = (x+y)³−3xy(x+y) = 10³−3×21×10 = 1000−630 = 370.',explanation:'Use the identity for the sum of two cubes.'},
 {id:'om24',level:4,category:'Combinatorics',type:'number',prompt:'A grid requires 4 moves right and 3 moves up to travel from one corner to the opposite corner. How many shortest paths are possible?',answer:'35',solution:'Every shortest path contains 7 moves, of which 3 are up (or 4 right). Choose the positions of the 3 up moves: C(7,3)=35.',explanation:'Count arrangements of repeated moves.'},
 {id:'om25',level:5,category:'Mathematical Logic',type:'proof',prompt:'Prove that among any 6 integers, at least two have the same remainder when divided by 5.',answer:'Pigeonhole principle: 5 possible remainders, 6 integers.',solution:'There are only five possible remainders on division by 5: 0, 1, 2, 3 and 4. Treat these as five boxes and place each of the six integers into the box matching its remainder. By the pigeonhole principle, at least one box contains at least two integers. Those two integers have the same remainder modulo 5.',explanation:'A complete proof should identify the five remainder classes and apply the pigeonhole principle.'},
 {id:'om26',level:5,category:'Number Theory',type:'number',prompt:'How many positive divisors does 2⁴ × 3² × 5 have?',answer:'30',solution:'For prime factorisation 2⁴×3²×5¹, the divisor count is (4+1)(2+1)(1+1)=5×3×2=30.',explanation:'Apply the divisor-count formula to each prime exponent.'},
 {id:'om27',level:5,category:'Number Theory',type:'number',prompt:'Find the smallest positive integer n such that n ≡ 2 (mod 3), n ≡ 3 (mod 5), and n ≡ 4 (mod 7).',answer:'53',solution:'Write n=2+3k. The second condition gives 3k≡1 (mod 5), so k≡2 (mod 5), hence k=2+5t and n=8+15t. The last condition gives 1+t≡4 (mod 7), so t≡3 (mod 7). The smallest choice is t=3, giving n=53.',explanation:'Combine congruences one at a time, reducing the unknown after each condition.'},
 {id:'om28',level:5,category:'Combinatorics',type:'number',prompt:'How many subsets of {1,2,3,4,5,6} contain no two consecutive integers?',answer:'21',solution:'Let aₙ be the number of subsets of {1,…,n} with no consecutive elements. Either n is absent (aₙ₋₁ choices) or n is present and n−1 absent (aₙ₋₂ choices). Thus aₙ=aₙ₋₁+aₙ₋₂, with a₀=1 and a₁=2. This gives a₆=21.',explanation:'Use a recurrence by splitting into cases according to whether the largest element is included.'},
 {id:'om29',level:5,category:'Inequalities',type:'proof',prompt:'Let x,y,z be positive real numbers with xy=1 and yz=1. Prove that x+y+z ≥ 2√2.',answer:'From xy=yz=1, x=z=1/y. Then x+y+z=2/y+y ≥ 2√2 by AM–GM.',solution:'Since xy=1 and yz=1 with y>0, x=z=1/y. Therefore x+y+z = 2/y+y. By AM–GM, y+2/y ≥ 2√(y·2/y) = 2√2. Equality holds when y=√2, which also gives x=z=1/√2.',explanation:'Use the two product constraints first, then apply AM–GM.'},
 {id:'om30',level:5,category:'Combinatorics',type:'number',prompt:'A 2-by-5 rectangle is tiled completely by 2-by-1 dominoes. How many tilings are possible?',answer:'8',solution:'Let Tₙ be the number of tilings of a 2-by-n board. If the leftmost column is filled by one vertical domino, the remaining board has width n−1. Otherwise, two horizontal dominoes fill the first two columns, leaving width n−2. Thus Tₙ=Tₙ₋₁+Tₙ₋₂, with T₁=1 and T₂=2. Hence T₅=8.',explanation:'Split the tilings by the arrangement covering the leftmost column.'}
];
var statusNames={'not-started':'Not started','in-progress':'In progress','covered':'Covered'};
function mergeBookData(saved){
 return BOOK_DEFS.map(function(base){
  var old=(saved||[]).find(function(x){return x.id===base.id});
  if(!old)return JSON.parse(JSON.stringify(base));
  var copy=JSON.parse(JSON.stringify(old));
  copy.subject=base.subject;copy.paper=base.paper;copy.title=base.title;copy.group=base.group;
  copy.status=base.status;copy.source=base.source;
  copy.chapters=base.chapters.map(function(c){
   var prior=(old.chapters||[]).find(function(x){return x.id===c.id});
   return prior?Object.assign({},c,prior,{topics:Array.isArray(prior.topics)?prior.topics:c.topics}):c;
  }).concat((old.chapters||[]).filter(function(c){return !base.chapters.some(function(b){return b.id===c.id})}));
  return copy;
 });
}
function loadData(){
 try{
  var saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');
  return{version:1,books:mergeBookData(saved.books),questions:Array.isArray(saved.questions)?saved.questions:[],attempts:Array.isArray(saved.attempts)?saved.attempts:[],dailySets:saved.dailySets&&typeof saved.dailySets==='object'?saved.dailySets:{},hscSets:saved.hscSets&&typeof saved.hscSets==='object'?saved.hscSets:{},activeExam:saved.activeExam||null,viewResultId:saved.viewResultId||null,scoreCorrect:Number(saved.scoreCorrect)>0?Number(saved.scoreCorrect):4,scoreWrong:saved.scoreWrong!==undefined&&Number.isFinite(Number(saved.scoreWrong))&&Number(saved.scoreWrong)<=0?Number(saved.scoreWrong):-1,examDurationMinutes:Number.isFinite(Number(saved.examDurationMinutes))?Math.max(0,Math.min(600,Number(saved.examDurationMinutes))):0};
 }catch(e){console.warn('LevMath Academic data could not be read.',e);return{version:1,books:mergeBookData([]),questions:[],attempts:[],dailySets:{},activeExam:null,viewResultId:null,scoreCorrect:4,scoreWrong:-1,examDurationMinutes:0}}
}
var data=loadData(),page='home',selectedBookId=null,selectedChapterId=null,selectedSetNumber=1,showQuestionForm=false,toastTimer=null,isGeneratingHscSet=false;
 function applyAcademicTheme(){document.body.setAttribute('data-acad-theme',academicTheme)}
 applyAcademicTheme();
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));return true}catch(e){notify('Academic data could not be saved. Export a backup or remove unused data.');return false}}
function notify(message){var el=$('#toast');if(el){el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove('show')},3200)}}
function getBook(id){return data.books.find(function(b){return b.id===id})}
function getChapter(bookId,chapterId){var b=getBook(bookId);return b&&b.chapters.find(function(c){return c.id===chapterId})}
function getChapterQuestions(bookId,chapterId){return data.questions.filter(function(q){return q.bookId===bookId&&(!chapterId||q.chapterId===chapterId)})}
function allChapters(){return data.books.reduce(function(a,b){return a.concat(b.chapters)},[])}
function coveredCount(){return allChapters().filter(function(c){return c.status==='covered'}).length}
function coveragePct(){var all=allChapters().length;return all?Math.round(coveredCount()/all*100):0}
function fmtDate(iso){try{return new Date(iso).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
function fmtElapsed(ms){var sec=Math.max(0,Math.floor(ms/1000)),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return[h,m,s].map(function(x){return String(x).padStart(2,'0')}).join(':')}
function heading(kicker,title,desc,actions){return '<div class="acad-head"><div><div class="acad-kicker">'+escapeHtml(kicker)+'</div><h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(desc)+'</p></div><div class="acad-actions">'+(actions||'')+'</div></div>'}
function pageShell(content){return '<div class="acad-wrap">'+content+'</div>'}
function bookStatus(book){return book.status==='nctb-2026-27'?'<span class="acad-pill official">NCTB list · 2026–27</span>':'<span class="acad-pill provisional">Provisional · check 2028 update</span>'}
function renderHome(){
 var books=data.books.length,all=allChapters().length,qs=data.questions.length,attempts=data.attempts.length;
 var totalQuestions=OLYMPIAD_BANK.length,last=data.attempts[0];
 var bookCards=data.books.map(function(b){
  var done=b.chapters.filter(function(c){return c.status==='covered'}).length,percent=b.chapters.length?Math.round(done/b.chapters.length*100):0;
  return '<button class="acad-card clickable" type="button" data-acad-book="'+escapeHtml(b.id)+'"><div class="acad-book-title"><span class="acad-book-icon">▤</span><span><strong style="font-size:11px">'+escapeHtml(b.title)+'</strong><br><span class="acad-small">'+escapeHtml(b.group)+'</span></span></div>'+bookStatus(b)+'<div class="acad-progress" style="margin:12px 0 6px"><span style="width:'+percent+'%"></span></div><div class="acad-small">'+done+' / '+b.chapters.length+' chapters covered</div></button>';
 }).join('');
 var html=heading('LEVMATH ACADEMIC','HSC + Math Olympiad','Your academic dashboard is now part of the existing LevMath workspace. Study progress and assessments are saved in this browser.','<button class="btn primary" data-acad-page="olympiad">Daily Olympiad · 30 Q</button><button class="btn" data-acad-page="books">Open HSC books</button>');
 html+='<div class="acad-stat-row"><div class="acad-stat"><b>'+books+'</b><span>HSC books</span></div><div class="acad-stat"><b>'+coveredCount()+'/'+all+'</b><span>Chapters covered</span></div><div class="acad-stat"><b>'+qs+'</b><span>Your HSC questions</span></div><div class="acad-stat"><b>'+attempts+'</b><span>Recorded attempts</span></div></div>';
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Math Olympiad</div><h3 style="font-size:18px;margin-top:6px">30 original problems. Five levels.</h3><p class="acad-muted">Mixed MCQ, numerical, short-answer and proof-style questions. Untimed, unlimited attempts, with solutions shown after submission.</p><div class="acad-actions" style="margin-top:12px"><button class="btn primary" data-acad-page="olympiad">Open Olympiad arena</button>'+(data.activeExam?'<button class="btn" data-acad-resume>Resume unfinished exam</button>':'')+'</div><div class="acad-small" style="margin-top:10px">Default marking: +4 correct · −1 incorrect · 0 skipped. You can change it in Academic settings.</div></section><section class="acad-card"><div class="acad-kicker">HSC progress</div><h3 style="font-size:18px;margin-top:6px">'+coveragePct()+'% chapter coverage</h3><div class="acad-progress" style="margin:12px 0"><span style="width:'+coveragePct()+'%"></span></div><p class="acad-muted">Track every paper, chapter and topic. Add your own topic-level questions and build chapter practice exams.</p><div class="acad-actions" style="margin-top:12px"><button class="btn" data-acad-page="questionbank">Question bank</button><button class="btn" data-acad-page="academic-analytics">Performance analytics</button><button class="btn" data-acad-page="academic-settings">Academic settings</button></div></section></div>';
 html+='<div class="acad-head"><div><div class="acad-kicker">Your syllabus</div><h1 style="font-size:19px">HSC books</h1><p>Confirmed NCTB lists are marked separately from provisional textbook chapter outlines.</p></div><button class="btn sm" data-acad-page="books">View all books →</button></div><div class="acad-grid">'+bookCards+'</div>';
 html+='<div class="acad-ai-note"><strong>Curriculum note:</strong> Bangla 1st Paper, English 1st Paper and ICT use the NCTB 2026–27 prescribed lists. The other paper chapter outlines are provisional textbook structures, not a claim that the final HSC 2028 syllabus is settled. The 2028 curriculum review may update these records.</div>';
 return pageShell(html);
}
var dailyContent=null,dailyContentLoading=false,dailyContentError='';
function todayDhaka(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka'}).format(new Date())}
function loadDailyContent(){
 if(dailyContentLoading)return;dailyContentLoading=true;
 fetch('daily-content/latest.json?d='+todayDhaka(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('No daily pack has been published yet.');return r.json()}).then(function(payload){
  if(payload&&payload.date===todayDhaka()&&Array.isArray(payload.packs)){dailyContent=payload;dailyContentError='';}
  else throw new Error('Today’s pack has not been published yet.');
 }).catch(function(){
  return fetch('daily-content/starter.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Starter pack unavailable.');return r.json()}).then(function(payload){dailyContent=payload;dailyContentError='Showing curated starter questions until the Gemini workflow is enabled.'});
 }).catch(function(e){dailyContentError=e.message||'Daily content unavailable.'}).finally(function(){dailyContentLoading=false;if(page==='book'||page==='chapter'||page==='olympiad')render()});
}
function getDailyPack(bookId){return dailyContent&&dailyContent.packs&&dailyContent.packs.find(function(p){return p.bookId===bookId})}
function dailyPackCard(b){
 var p=getDailyPack(b.id);
 if(!p)return '<section class="acad-card"><div class="acad-kicker">Today’s learning pack</div><h3>Daily questions and chapter notes</h3><p class="acad-muted">'+escapeHtml(dailyContentLoading?'Loading today’s pack…':(dailyContentError||'The daily generator has not published today’s pack yet.'))+'</p></section>';
 var ch=b.chapters[p.chapterIndex],note=p.note||{},refs=note.references||[];
 var questions=(p.questions||[]).map(function(q,i){return '<div class="acad-question-row"><div class="row"><b>'+(i+1)+'. '+escapeHtml(q.difficulty||'Practice')+'</b><span class="acad-pill">AI-generated</span></div><p>'+escapeHtml(q.prompt)+'</p><p class="acad-small">Topic: '+escapeHtml(q.topic||p.topic)+'</p></div>'}).join('');
 var refHtml=refs.map(function(r){return '<a href="'+escapeHtml(r.url)+'" target="_blank" rel="noopener">'+escapeHtml(r.title)+' ↗</a> <span class="acad-small">('+escapeHtml(r.kind||'Further reading')+')</span>'}).join('<br>');
 return '<section class="acad-card" style="margin:14px 0"><div class="acad-kicker">'+(dailyContent.date==='starter'?'Curated starter pack · awaiting Gemini setup':'Daily learning · '+escapeHtml(dailyContent.date))+'</div><h3>'+escapeHtml(note.title||('Today’s note · '+p.topic))+'</h3><p class="acad-muted"><b>Focus:</b> '+escapeHtml(ch?ch.title:p.chapter)+' · '+escapeHtml(p.topic)+'</p><div class="acad-note-content" style="line-height:1.75;white-space:normal">'+escapeHtml(note.content||'').replace(/\n/g,'<br>')+'</div><div class="acad-small" style="margin-top:12px"><b>Further reading and research references</b><br>'+refHtml+'</div><div class="acad-kicker" style="margin-top:16px">Today’s questions · '+(p.questions||[]).length+'</div>'+questions+'<div class="acad-actions" style="margin-top:12px"><button class="btn primary" data-acad-start-daily="'+escapeHtml(b.id)+'">Start today’s practice</button><button class="btn" data-acad-save-daily="'+escapeHtml(b.id)+'">Add to chapter question bank</button></div><p class="acad-small" style="margin-top:9px">Provenance: questions and notes generated by Gemini AI for LevMath. They are not official MIT, Harvard, Olympiad or board questions. Links are further-reading sources only.</p></section>';
}
function saveDailyPack(bookId){
 var b=getBook(bookId),p=getDailyPack(bookId);if(!b||!p)return;
 var chapter=b.chapters[p.chapterIndex];if(!chapter){notify('The generated chapter does not match this book outline.');return}
 var added=0;
 (p.questions||[]).forEach(function(q,i){var id=q.id||('daily-'+dailyContent.date+'-'+bookId+'-'+i);if(data.questions.some(function(x){return x.id===id}))return;
  data.questions.push({id:id,bookId:b.id,chapterId:chapter.id,topic:q.topic||p.topic,prompt:q.prompt,type:q.type,options:q.options||[],answer:q.answer,solution:q.solution,explanation:q.explanation,difficulty:q.difficulty||'Moderate',category:b.subject,sourceType:'ai',sourceReference:'AI-generated by Gemini on '+dailyContent.date+'; not an official institution or contest question.',sourceVerified:false,createdAt:dailyContent.generatedAt||new Date().toISOString()});added++;
 });
 save();notify(added?added+' daily questions added to '+chapter.title+'.':'These daily questions are already in your question bank.');
}
function startDailyPack(bookId){
 var b=getBook(bookId),p=getDailyPack(bookId);if(!b||!p)return;
 var chapter=b.chapters[p.chapterIndex];if(!chapter)return;
 var qs=(p.questions||[]).map(function(q,i){return Object.assign({},q,{id:q.id||('daily-'+i),bookId:b.id,chapterId:chapter.id,category:b.subject,sourceType:'ai',sourceLabel:'AI-generated by Gemini',sourceReference:'LevMath daily pack · '+dailyContent.date,sourceVerified:false})});
 startExam('hsc',qs,b.title+' · Daily practice · '+dailyContent.date);
}
function renderBooks(){
 var html=heading('HSC ACADEMIC','HSC book library','Choose a paper to open its chapters, track coverage and build a chapter question bank.','<button class="btn" data-acad-page="hsc">← Dashboard</button>');
 html+='<div class="acad-grid">';
 data.books.forEach(function(b){
  var done=b.chapters.filter(function(c){return c.status==='covered'}).length;
  html+='<button class="acad-card clickable" type="button" data-acad-book="'+escapeHtml(b.id)+'"><div class="acad-book-title"><span class="acad-book-icon">▤</span><span><strong style="font-size:12px">'+escapeHtml(b.title)+'</strong><br><span class="acad-small">'+escapeHtml(b.group)+' · '+b.chapters.length+' chapters/units</span></span></div>'+bookStatus(b)+'<div class="acad-progress" style="margin:12px 0 6px"><span style="width:'+(b.chapters.length?done/b.chapters.length*100:0)+'%"></span></div><div class="acad-small">'+done+' completed</div></button>';
 });
 html+='</div>';
 html+='<div class="acad-ai-note">For provisional subjects, compare the list with your currently issued NCTB book. You can add custom chapters/sections and manage topics from the book view.</div>';
 return pageShell(html);
}
function renderBook(){
 var b=getBook(selectedBookId);if(!b)return renderBooks();
 var done=b.chapters.filter(function(c){return c.status==='covered'}).length,percent=Math.round(done/b.chapters.length*100);
 var html=heading(b.group.toUpperCase()+' · '+b.paper,b.title,'Chapter-by-chapter coverage and topic organization.','<button class="btn" data-acad-page="books">← All books</button>');
 html+='<div class="acad-card"><div class="row" style="justify-content:space-between;gap:12px"><div>'+bookStatus(b)+' <span class="acad-pill">'+b.chapters.length+' chapters/units</span></div><strong>'+done+'/'+b.chapters.length+' covered</strong></div><div class="acad-progress" style="margin-top:11px"><span style="width:'+percent+'%"></span></div></div>';
 html+='<section class="acad-card"><div class="acad-kicker">Customize this paper</div><form class="row" data-acad-form="chapter" style="margin-top:9px"><input class="acad-field grow" name="title" required maxlength="120" placeholder="Add a custom chapter or section"><button class="btn primary" type="submit">Add chapter</button></form></section>';
 html+=dailyPackCard(b);
 html+='<div class="acad-chapter-list">';
 b.chapters.forEach(function(c,i){
  var topics=c.topics||[];
  html+='<div class="acad-chapter"><div class="acad-chapter-num">'+String(i+1).padStart(2,'0')+'</div><div><button class="acad-back" style="font-size:10px;color:var(--ink);text-align:left" data-acad-chapter="'+escapeHtml(c.id)+'">'+escapeHtml(c.title)+'</button><div class="acad-chapter-topics">'+topics.length+' topics · '+getChapterQuestions(b.id,c.id).length+' questions</div></div><div class="acad-status">'+['not-started','in-progress','covered'].map(function(s){return'<button type="button" class="'+(c.status===s?'active':'')+'" data-acad-status="'+s+'" data-acad-chapter-status="'+escapeHtml(c.id)+'">'+statusNames[s]+'</button>'}).join('')+'</div></div>';
 });
 html+='</div>';
 return pageShell(html);
}
function renderQuestionForm(b,c){
 var topics=(c.topics||[]).map(function(t){return'<option value="'+escapeHtml(t.title)+'">'+escapeHtml(t.title)+'</option>'}).join('');
 return '<section class="acad-card" style="margin-top:14px"><div class="acad-kicker">Add to question bank</div><h3>New HSC question</h3><form class="acad-form" data-acad-form="question"><input type="hidden" name="bookId" value="'+escapeHtml(b.id)+'"><input type="hidden" name="chapterId" value="'+escapeHtml(c.id)+'"><div><label class="acad-label">Topic (optional)</label><input class="acad-field" name="topic" list="acadTopics" placeholder="Type a topic or choose one"><datalist id="acadTopics">'+topics+'</datalist></div><div><label class="acad-label">Question</label><textarea class="acad-field area" name="prompt" required placeholder="Write the question clearly."></textarea></div><div class="acad-form-grid"><div><label class="acad-label">Answer format</label><select class="acad-field" name="type"><option value="mcq">MCQ</option><option value="number">Numerical answer</option><option value="short">Short answer</option><option value="written">Written / creative</option><option value="proof">Proof / reasoning</option></select></div><div><label class="acad-label">Difficulty</label><select class="acad-field" name="difficulty"><option>Easy</option><option selected>Moderate</option><option>Hard</option></select></div></div><div class="acad-form-grid"><div><label class="acad-label">Question origin</label><select class="acad-field" name="sourceType"><option value="original">Original / self-written</option><option value="board">Actual board question</option><option value="ai">AI-generated draft</option></select></div><div><label class="acad-label">Source reference (required for board questions)</label><input class="acad-field" name="sourceReference" placeholder="e.g. Dhaka Board 2024 · Paper 1 · CQ 3"></div></div><label class="acad-label"><input type="checkbox" name="sourceVerified" value="1"> I have checked the question, answer and solution.</label><div><label class="acad-label">MCQ options (one per line; only for MCQ)</label><textarea class="acad-field" name="options" rows="3" placeholder="Option A&#10;Option B&#10;Option C&#10;Option D"></textarea></div><div><label class="acad-label">Correct answer / marking points</label><textarea class="acad-field" name="answer" required rows="2" placeholder="For written questions, enter the expected key points."></textarea></div><div><label class="acad-label">Step-by-step solution / explanation</label><textarea class="acad-field area" name="solution" required placeholder="Write the explanation to reveal after the exam."></textarea></div><div class="acad-actions"><button class="btn primary" type="submit">Save question</button><button class="btn" type="button" data-acad-toggle-question-form>Cancel</button></div></form></section>';
}
function renderChapter(){
 var b=getBook(selectedBookId),c=getChapter(selectedBookId,selectedChapterId);if(!b||!c)return renderBooks();
 var qs=getChapterQuestions(b.id,c.id);
 var html=heading(b.title,c.title,'Manage topics, track learning and collect questions for practice.','<button class="btn" data-acad-book="'+escapeHtml(b.id)+'">← '+escapeHtml(b.paper)+'</button>');
 var setBucket=data.hscSets&&data.hscSets[c.id]||{};selectedSetNumber=Math.max(1,Math.min(3000,Number(selectedSetNumber)||1));
 html+='<div class="acad-card"><div class="acad-kicker">Chapter status</div><div class="acad-status" style="margin-top:9px">'+['not-started','in-progress','covered'].map(function(s){return'<button class="'+(c.status===s?'active':'')+'" data-acad-status="'+s+'" data-acad-chapter-status="'+escapeHtml(c.id)+'">'+statusNames[s]+'</button>'}).join('')+'</div><p class="acad-small" style="margin:10px 0 0">Questions in this chapter: '+qs.length+' · Topics: '+(c.topics||[]).length+'</p></div>';
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Topics</div><h3>Topic checklist</h3><form class="row" data-acad-form="topic" style="margin:10px 0"><input class="acad-field grow" name="title" required maxlength="100" placeholder="Add a topic, e.g. Determinants"><button class="btn primary" type="submit">Add</button></form>';
 html+='<div class="acad-chapter-list">'+((c.topics||[]).map(function(t,i){return'<div class="acad-chapter"><div class="acad-chapter-num">'+(i+1)+'</div><div><div class="acad-chapter-title">'+escapeHtml(t.title)+'</div><div class="acad-small">'+statusNames[t.status||'not-started']+'</div></div><button class="btn sm" data-acad-topic-status="'+escapeHtml(t.id)+'">'+(t.status==='covered'?'Reopen':'Mark done')+'</button></div>'}).join('')||'<div class="acad-empty">No topics yet. Add topic names from your textbook.</div>')+'</div></section>';
 html+='<section class="acad-card"><div class="acad-kicker">Chapter practice</div><h3>Build a question set</h3><p class="acad-muted">Questions you add here can be used in untimed practice exams. The system records each attempt and reveals solutions only after submission.</p><div class="acad-actions" style="margin-top:13px"><button class="btn primary" data-acad-start-hsc="'+escapeHtml(c.id)+'">Start chapter practice</button><button class="btn" data-acad-toggle-question-form>Add question</button></div><p class="acad-small" style="margin-top:12px">Objective marking: +'+data.scoreCorrect+' correct / '+data.scoreWrong+' incorrect / 0 skipped.</p></section></div>';
 html+='<section class="acad-card acad-set-card"><div class="row" style="justify-content:space-between"><div><div class="acad-kicker">Chapter exam sets</div><h3>3,000 topic-wise sets · 30 questions each</h3></div><span class="acad-pill">'+Object.keys(setBucket).length+' cached here</span></div><p class="acad-muted">Choose any set from 1 to 3,000. Each set contains 30 topic-wise questions, answers and step-by-step explanations. A set is created when first opened; a configured Cloudflare KV cache keeps it ready for later visits and other devices.</p><div class="acad-set-controls"><label class="acad-label" for="acadSetNumber">Select set (1–3,000)</label><input class="acad-field" id="acadSetNumber" type="number" min="1" max="3000" step="1" value="'+selectedSetNumber+'" aria-label="Set number from 1 to 3000"><label class="acad-label" for="acadSetDuration">Time limit</label><select class="acad-field" id="acadSetDuration">'+[0,15,20,30,40,45,60,75,90,120,150,180].map(function(m){return'<option value="'+m+'" '+(Number(data.examDurationMinutes)===m?'selected':'')+'>'+(m?m+' minutes':'Untimed')+'</option>'}).join('')+'</select><button class="btn primary" type="button" data-acad-start-hsc-set="'+escapeHtml(c.id)+'" '+(isGeneratingHscSet?'disabled':'')+'>'+(isGeneratingHscSet?'Preparing 30 questions…':(setBucket[String(selectedSetNumber)]?'Start saved Set '+selectedSetNumber:'Load / generate Set '+selectedSetNumber))+'</button></div><p class="acad-small">Difficulty mix: 9 Easy · 15 Moderate · 6 Challenging. You can customize the time for each attempt. Diagrams are included when a question needs one.</p></section>';
 if(showQuestionForm)html+=renderQuestionForm(b,c);
 html+='<section class="acad-card"><div class="row" style="justify-content:space-between"><div><div class="acad-kicker">Chapter question bank</div><h3>Saved questions ('+qs.length+')</h3></div><button class="btn sm" data-acad-page="questionbank">All questions →</button></div>';
 html+=qs.map(function(q,i){return'<div class="acad-question-row"><div class="row"><b>'+(i+1)+'. '+escapeHtml(q.type.toUpperCase())+'</b><span class="acad-pill">'+escapeHtml(q.difficulty||'Moderate')+'</span><span class="acad-small">'+escapeHtml(q.topic||'General')+'</span><span class="acad-pill">'+escapeHtml(q.sourceType||'original')+'</span><span class="acad-pill '+(q.sourceVerified===false?'provisional':'official')+'">'+(q.sourceVerified===false?'Unverified':'Checked')+'</span><button class="btn sm" data-acad-verify-question="'+escapeHtml(q.id)+'">'+(q.sourceVerified===false?'Mark checked':'Unverify')+'</button><button class="btn sm warn" style="margin-left:auto" data-acad-delete-question="'+escapeHtml(q.id)+'">Remove</button></div><p>'+escapeHtml(q.prompt)+'</p></div>'}).join('')||'<div class="acad-empty">No questions in this chapter yet. Add verified questions or original practice items here.</div>';
 html+='</section>';
 return pageShell(html);
}
function renderQuestionBank(){
 var html=heading('HSC ACADEMIC','Question bank','Browse your saved questions and generated chapter sets. Every HSC chapter has 3,000 available set numbers, with 30 original topic-wise questions generated when a set is first opened.','<button class="btn" data-acad-page="books">Browse chapters</button>');
 var groups={};data.questions.forEach(function(q){groups[q.bookId]=(groups[q.bookId]||0)+1});
 html+='<div class="acad-stat-row"><div class="acad-stat"><b>'+data.questions.length+'</b><span>Saved questions</span></div><div class="acad-stat"><b>'+Object.keys(groups).length+'</b><span>Papers represented</span></div><div class="acad-stat"><b>'+data.attempts.length+'</b><span>Practice attempts</span></div><div class="acad-stat"><b>Local</b><span>Private browser storage</span></div></div>';
 html+='<div class="acad-card">';
 html+=data.questions.map(function(q,i){var b=getBook(q.bookId),c=getChapter(q.bookId,q.chapterId);return'<div class="acad-question-row"><div class="row"><b>'+(i+1)+'. '+escapeHtml(q.type.toUpperCase())+'</b><span class="acad-pill">'+escapeHtml(q.difficulty||'Moderate')+'</span><span class="acad-small">'+escapeHtml(b?b.title:'Unknown book')+' · '+escapeHtml(c?c.title:'Unknown chapter')+'</span><span class="acad-pill">'+escapeHtml(q.sourceType||'original')+'</span><span class="acad-pill '+(q.sourceVerified===false?'provisional':'official')+'">'+(q.sourceVerified===false?'Unverified':'Checked')+'</span><button class="btn sm" data-acad-verify-question="'+escapeHtml(q.id)+'">'+(q.sourceVerified===false?'Mark checked':'Unverify')+'</button><button class="btn sm warn" style="margin-left:auto" data-acad-delete-question="'+escapeHtml(q.id)+'">Delete</button></div><p>'+escapeHtml(q.prompt)+'</p></div>'}).join('')||'<div class="acad-empty">Your HSC question bank is empty. Open a chapter and add your first question.</div>';
 html+='</div><div class="acad-ai-note"><strong>Secure generation:</strong> The Cloudflare Worker keeps the Gemini API key private. A small recent cache is saved in this browser; with the <code>DAILY_QUESTION_CACHE</code> KV binding, generated sets are retained centrally and can be reused from other devices.</div>';
 return pageShell(html);
}
function analyticsRows(){
 var groups={},mistakes={},days={},all={attempts:0,correct:0,incorrect:0,skipped:0,elapsed:0,questions:0};
 data.attempts.forEach(function(r){
  all.attempts++;all.elapsed+=Number(r.elapsedMs)||0;all.questions+=(r.questions||[]).length;
  var day=String(r.finishedAt||'').slice(0,10);
  if(day){days[day]=days[day]||{attempts:0,score:0,correct:0,incorrect:0};days[day].attempts++;days[day].score+=Number(r.score)||0;days[day].correct+=Number(r.correct)||0;days[day].incorrect+=Number(r.incorrect)||0}
  (r.questions||[]).forEach(function(q){
   if(isManual(q))return;
   var b=getBook(q.bookId),key=q.category||(b?b.title:'Other'),g=groups[key]||(groups[key]={name:key,correct:0,incorrect:0,skipped:0,targetable:!!q.category});
   var a=r.answers&&r.answers[q.id]||'';
   if(!String(a).trim()){g.skipped++;all.skipped++}
   else if(objectiveCorrect(q,a)){g.correct++;all.correct++}
   else{g.incorrect++;all.incorrect++;var reason=(r.mistakes&&r.mistakes[q.id])||'unclassified';mistakes[reason]=(mistakes[reason]||0)+1}
  });
 });
 var grouped=Object.keys(groups).map(function(k){var g=groups[k],n=g.correct+g.incorrect;g.accuracy=n?Math.round(g.correct/n*100):0;return g}).sort(function(a,b){return a.accuracy-b.accuracy});
 var now=Date.now(),cut7=now-7*86400000,cut30=now-30*86400000;
 function period(cut){var arr=data.attempts.filter(function(r){return new Date(r.finishedAt).getTime()>=cut});return{attempts:arr.length,score:arr.reduce(function(a,r){return a+(Number(r.score)||0)},0),correct:arr.reduce(function(a,r){return a+(Number(r.correct)||0)},0),incorrect:arr.reduce(function(a,r){return a+(Number(r.incorrect)||0)},0)}}
 return{all:all,grouped:grouped,mistakes:mistakes,days:days,week:period(cut7),month:period(cut30)};
}
function renderAnalytics(){
 var x=analyticsRows(),n=x.all.correct+x.all.incorrect,accuracy=n?Math.round(x.all.correct/n*100):0,perQ=x.all.questions?fmtElapsed(x.all.elapsed/x.all.questions):'—';
 var html=heading('ASSESSMENT INSIGHTS','Academic performance','Review HSC and Olympiad attempts, time per question, topic accuracy and recurring mistake patterns.','<button class="btn" data-acad-page="home">← Academic overview</button>');
 html+='<div class="acad-stat-row"><div class="acad-stat"><b>'+x.all.attempts+'</b><span>Total attempts</span></div><div class="acad-stat"><b>'+accuracy+'%</b><span>Objective accuracy</span></div><div class="acad-stat"><b>'+perQ+'</b><span>Average time / question</span></div><div class="acad-stat"><b>'+x.all.questions+'</b><span>Questions attempted</span></div></div>';
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Last 7 days</div><h3 style="font-size:20px">'+x.week.attempts+' attempts</h3><p class="acad-muted">'+x.week.correct+' correct · '+x.week.incorrect+' incorrect · net score '+x.week.score+'</p></section><section class="acad-card"><div class="acad-kicker">Last 30 days</div><h3 style="font-size:20px">'+x.month.attempts+' attempts</h3><p class="acad-muted">'+x.month.correct+' correct · '+x.month.incorrect+' incorrect · net score '+x.month.score+'</p></section></div>';
 html+='<section class="acad-card"><div class="acad-kicker">Accuracy by category / paper</div><h3>Focus areas</h3>';
 html+=x.grouped.map(function(g){var count=g.correct+g.incorrect;var action=g.targetable?'<button class="btn sm" data-acad-practice-category="'+escapeHtml(g.name)+'">Practise</button>':'';return '<div class="acad-question-row"><div class="row"><b class="grow">'+escapeHtml(g.name)+'</b><strong>'+g.accuracy+'%</strong><span class="acad-small">'+g.correct+'/'+count+' correct</span>'+action+'</div><div class="acad-progress" style="margin-top:7px"><span style="width:'+g.accuracy+'%"></span></div></div>'}).join('')||'<div class="acad-empty">Complete an exam to see topic and paper accuracy here.</div>';
 html+='</section>';
 var mistakeNames={conceptual:'Conceptual misunderstanding',calculation:'Calculation error',theorem:'Theorem / formula application',logic:'Logical reasoning',incomplete:'Incomplete reasoning',misread:'Misread question',unclassified:'Not classified'};
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Mistake analysis</div><h3>Recorded error patterns</h3>';
 html+=Object.keys(x.mistakes).sort(function(a,b){return x.mistakes[b]-x.mistakes[a]}).map(function(k){return'<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span class="acad-muted">'+escapeHtml(mistakeNames[k]||k)+'</span><b>'+x.mistakes[k]+'</b></div>'}).join('')||'<div class="acad-empty">Label an incorrect answer after review to build this report.</div>';
 html+='</section><section class="acad-card"><div class="acad-kicker">Chapter coverage</div><h3>'+coveragePct()+'% of chapters covered</h3><div class="acad-progress" style="margin:12px 0"><span style="width:'+coveragePct()+'%"></span></div><p class="acad-muted">'+coveredCount()+' of '+allChapters().length+' chapters marked covered.</p><button class="btn" data-acad-page="books">Open syllabus tracker</button></section></div>';
 var recent=Object.keys(x.days).sort().reverse().slice(0,14),recentRows=recent.map(function(k){var d=x.days[k];return'<div class="acad-question-row row"><span class="grow"><b>'+k+'</b><br><span class="acad-small">'+d.attempts+' attempts · '+d.correct+' correct · '+d.incorrect+' incorrect</span></span><b>'+d.score+' pts</b></div>'}).join('');
 html+='<section class="acad-card"><div class="acad-kicker">Daily history</div><h3>Recent performance</h3>'+(recentRows||'<div class="acad-empty">No submitted exam history yet.</div>')+'</section>';
 return pageShell(html);
}
function validateDailySet(qs){
 if(!Array.isArray(qs)||qs.length!==30)return false;
 var counts=[0,0,0,0,0],seen={};
 for(var i=0;i<qs.length;i++){var q=qs[i];if(!q||![1,2,3,4,5].includes(Number(q.level)))return false;counts[Number(q.level)-1]++;if(['mcq','number','written','proof'].indexOf(q.type)<0||!q.prompt||!q.category||!q.answer||!q.solution||!q.explanation)return false;var key=String(q.prompt).trim().toLowerCase();if(seen[key])return false;seen[key]=true;if(q.type==='mcq'&&(!Array.isArray(q.options)||q.options.length<3||q.options.indexOf(q.answer)<0))return false;}
 return counts.every(function(n){return n===6});
}
function testAiEndpoint(){if(!aiEndpoint){notify('Save your Cloudflare Worker URL first.');return}fetch(aiEndpoint.replace(/\/$/,'')+'/health').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(x){if(x.ok&&Array.isArray(x.capabilities)&&x.capabilities.indexOf('hsc-chapter-sets')>=0)notify('Generator is ready for 50-question HSC sets and Olympiad papers.');else if(x.ok)notify('Worker is reachable, but it needs the latest HSC-set update. Redeploy daily-generator/worker.js.');else notify('Unexpected health-check response.')}).catch(function(e){notify('Connection test failed: '+e.message)})}
function renderOlympiad(){
 var last=data.attempts.find(function(a){return a.kind==='olympiad'});
 var todaysOlympiad=dailyContent&&dailyContent.date===todayDhaka()?dailyContent.olympiad:null;
 var today=todayDhaka(),cached=data.dailySets&&data.dailySets[today],dailyLabel=todaysOlympiad?'Daily Gemini paper published · 10 easy / 8 easy-to-moderate / 6 moderate / 4 challenging / 2 hard':(cached?'Cached AI paper available':'Daily question generation awaits GitHub Actions setup; curated starter set remains available');
 var html=heading('MATH OLYMPIAD','Olympiad arena','Daily 30-question practice is generated alongside every HSC paper. The level mix starts accessible and gradually becomes more demanding.','<button class="btn" data-acad-page="hsc">HSC Academic</button>');
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Daily challenge · '+escapeHtml(today)+'</div><h3 style="font-size:20px;margin:7px 0">30 mixed problems</h3><p class="acad-muted">Number Theory, Algebra, Geometry, Combinatorics, Probability, Sequences, Logic and Inequalities · '+(todaysOlympiad?'10 accessible · 8 easy-to-moderate · 6 moderate · 4 challenging · 2 hard':'30 curated starter questions across five levels')+'</p><div class="acad-stat-row" style="margin:12px 0"><div class="acad-stat"><b>30</b><span>Questions</span></div><div class="acad-stat"><b>5</b><span>Difficulty levels</span></div><div class="acad-stat"><b>∞</b><span>Attempts</span></div><div class="acad-stat"><b>0</b><span>Time limit</span></div></div><p class="acad-small">'+escapeHtml(dailyLabel)+'</p><div class="acad-actions">'+(data.activeExam&&data.activeExam.kind==='olympiad'?'<button class="btn primary" data-acad-resume>Resume current attempt</button>':'<button class="btn primary" data-acad-start-olympiad '+(isGeneratingDaily?'disabled':'')+'>'+(isGeneratingDaily?'Generating 30 questions…':(todaysOlympiad?'Start today’s 30 questions':(aiEndpoint&&!cached?'Generate today’s 30 questions':'Start today’s 30 questions')))+'</button>')+'</div><p class="acad-small" style="margin-top:12px">Default scoring: +4 correct · −1 incorrect · 0 skipped. Solutions appear only after you submit.</p></section><section class="acad-card"><div class="acad-kicker">Your performance</div><h3 style="font-size:20px;margin:7px 0">'+(last?last.score+' points':'No attempts yet')+'</h3><p class="acad-muted">'+(last?'Latest attempt · '+fmtDate(last.finishedAt):'Complete your first challenge to start building an Olympiad performance record.')+'</p><div class="acad-result-stats" style="margin-top:12px"><div class="acad-result-stat"><b>'+(last?last.correct:0)+'</b><span>Correct</span></div><div class="acad-result-stat"><b>'+(last?last.incorrect:0)+'</b><span>Incorrect</span></div><div class="acad-result-stat"><b>'+(last?last.skipped:0)+'</b><span>Skipped</span></div><div class="acad-result-stat"><b>'+(last?fmtElapsed(last.elapsedMs):'—')+'</b><span>Elapsed</span></div></div>'+(last?'<button class="btn" style="margin-top:12px" data-acad-result="'+escapeHtml(last.id)+'">Review latest solutions</button>':'')+'</section></div>';
 html+='<div class="acad-head"><div><div class="acad-kicker">Difficulty ladder</div><h1 style="font-size:19px">Progressive challenge groups</h1><p>The problem types and reasoning become more demanding at each level.</p></div></div><div class="acad-grid">';
 var levels=[['Level 1','Foundations','Arithmetic, simple algebra and geometry'],['Level 2','Core techniques','Modular arithmetic, probability and counting'],['Level 3','Intermediate','Divisibility, identities and combinations'],['Level 4','Advanced','Multi-step patterns, algebra and combinatorics'],['Level 5','Challenge','Proofs, inequalities and number theory']];
 levels.forEach(function(l,i){html+='<div class="acad-card"><div class="acad-kicker">'+l[0]+'</div><h3>'+l[1]+'</h3><p class="acad-muted">'+l[2]+'</p><span class="acad-pill">'+(i+1)+' / 5 · six questions</span></div>'});
 html+='</div>';
 if(data.activeExam)html+='<div class="acad-ai-note">You have an unfinished '+(data.activeExam.kind==='olympiad'?'Olympiad':'HSC')+' attempt. Your answers are automatically saved in this browser; resume it at any time.</div>';
 html+='<section class="acad-card"><div class="row" style="justify-content:space-between"><div><div class="acad-kicker">Attempt history</div><h3>Recent Olympiad attempts</h3></div><span class="acad-pill">'+data.attempts.filter(function(a){return a.kind==='olympiad'}).length+' attempts</span></div>';
 var history=data.attempts.filter(function(a){return a.kind==='olympiad'}).slice(0,12);
 html+=history.map(function(a){return'<div class="acad-question-row row"><span class="grow"><b>'+escapeHtml(a.title)+'</b><br><span class="acad-small">'+fmtDate(a.finishedAt)+' · '+a.correct+' right / '+a.incorrect+' wrong / '+a.skipped+' skipped</span></span><b>'+a.score+' pts</b><button class="btn sm" data-acad-result="'+escapeHtml(a.id)+'">Review</button></div>'}).join('')||'<div class="acad-empty">Your submitted attempts will appear here.</div>';
 html+='</section>';
 return pageShell(html);
}

function validateHscSet(pack){
 if(!pack||!Array.isArray(pack.questions)||pack.questions.length!==30||!Array.isArray(pack.topics)||pack.topics.length<4||pack.topics.length>8)return false;
 var topicSet=pack.topics.map(function(t){return normAnswer(t)}),seen={},difficulty={Easy:0,Moderate:0,Challenging:0};
 for(var i=0;i<pack.questions.length;i++){
  var q=pack.questions[i];
  if(!q||['mcq','number','short','written','proof'].indexOf(q.type)<0||!q.prompt||String(q.prompt).trim().length<12||!q.answer||!q.solution||String(q.solution).trim().length<16||!q.explanation||!q.topic)return false;
  if(topicSet.indexOf(normAnswer(q.topic))<0)return false;
  var sig=String(q.prompt).trim().toLowerCase();if(seen[sig])return false;seen[sig]=true;
  if(!Object.prototype.hasOwnProperty.call(difficulty,q.difficulty))return false;difficulty[q.difficulty]++;
  if(q.type==='mcq'&&(!Array.isArray(q.options)||q.options.length!==4||q.options.indexOf(q.answer)<0||new Set(q.options).size!==4))return false;
  if(q.diagram&&(!q.diagram.svg||String(q.diagram.svg).length>16000||!q.diagram.alt||!q.diagram.caption))return false;
 }
 return difficulty.Easy===9&&difficulty.Moderate===15&&difficulty.Challenging===6;
}
function sanitizeDiagramSvg(markup,alt){
 if(typeof markup!=='string'||markup.length>16000)return '';
 try{
  var parsed=new DOMParser().parseFromString(markup,'image/svg+xml'),root=parsed.documentElement;
  if(parsed.querySelector('parsererror')||!root||root.localName.toLowerCase()!=='svg')return '';
  var tags=['svg','g','line','rect','circle','ellipse','path','polyline','polygon','text','tspan'];
  var attrs=['viewbox','width','height','x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','d','points','fill','stroke','stroke-width','font-size','font-family','text-anchor','dominant-baseline','transform','opacity','stroke-dasharray','stroke-linecap','stroke-linejoin'];
  function cloneSafe(node){
   if(node.nodeType===3)return document.createTextNode(String(node.nodeValue||'').slice(0,160));
   if(node.nodeType!==1)return null;
   var tag=node.localName.toLowerCase();if(tags.indexOf(tag)<0)return null;
   var copy=document.createElementNS('http://www.w3.org/2000/svg',tag);
   Array.prototype.forEach.call(node.attributes,function(a){
    var name=a.name.toLowerCase(),value=String(a.value||'').trim().slice(0,1500);
    if(attrs.indexOf(name)<0||/url\s*\(|javascript:|data:|expression/i.test(value))return;
    if(['fill','stroke'].indexOf(name)>=0&&!(/^(none|white|black|red|blue|green|gray|grey|orange|purple|teal|transparent|currentcolor|#[0-9a-f]{3,8})$/i.test(value)))return;
    if(['d','points','viewbox','width','height','x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','stroke-width','font-size','opacity','stroke-dasharray'].indexOf(name)>=0&&!/^[A-Za-z0-9.,+\-\s]+$/.test(value))return;
    if(name==='transform'&&!/^(translate|scale|rotate)\([0-9.,+\-\s]+\)$/i.test(value))return;
    if(name==='font-family'&&!/^[A-Za-z0-9 ,\-]+$/.test(value))return;
    if(name==='text-anchor'&&['start','middle','end'].indexOf(value)<0)return;
    if(name==='dominant-baseline'&&['auto','middle','central','hanging','alphabetic'].indexOf(value)<0)return;
    if(name==='stroke-linecap'&&['butt','round','square'].indexOf(value)<0)return;
    if(name==='stroke-linejoin'&&['miter','round','bevel'].indexOf(value)<0)return;
    copy.setAttribute(name==='viewbox'?'viewBox':name,value);
   });
   Array.prototype.forEach.call(node.childNodes,function(child){var safe=cloneSafe(child);if(safe)copy.appendChild(safe)});
   return copy;
  }
  var clean=cloneSafe(root);if(!clean)return '';
  clean.setAttribute('role','img');clean.setAttribute('aria-label',String(alt||'Question diagram').slice(0,180));
  if(!clean.getAttribute('viewBox'))clean.setAttribute('viewBox','0 0 640 360');
  return new XMLSerializer().serializeToString(clean);
 }catch(e){return ''}
}
function renderQuestionDiagram(q){
 var d=q&&q.diagram;if(!d||!d.svg)return '';
 var svg=sanitizeDiagramSvg(d.svg,d.alt);if(!svg)return '';
 return '<figure class="acad-diagram"><div class="acad-diagram-frame">'+svg+'</div><figcaption>'+escapeHtml(d.caption||d.alt||'Question diagram')+'</figcaption></figure>';
}
function cacheHscSet(chapterId,setNumber,pack){
 data.hscSets=data.hscSets||{};var bucket=data.hscSets[chapterId]||(data.hscSets[chapterId]={});
 pack.lastUsedAt=Date.now();bucket[String(setNumber)]=pack;
 var all=[];Object.keys(data.hscSets).forEach(function(ch){Object.keys(data.hscSets[ch]||{}).forEach(function(k){all.push({chapter:ch,key:k,time:Number(data.hscSets[ch][k].lastUsedAt)||0})})});
 all.sort(function(a,b){return b.time-a.time});
 all.slice(3).forEach(function(item){delete data.hscSets[item.chapter][item.key]});
 Object.keys(data.hscSets).forEach(function(ch){if(!Object.keys(data.hscSets[ch]||{}).length)delete data.hscSets[ch]});
}
function currentQuestions(){return data.activeExam?data.activeExam.questions||[]:[]}
function isManual(q){return q.type==='written'||q.type==='proof'}
function renderExam(){
 var ex=data.activeExam;if(!ex)return renderOlympiad();
 var qs=currentQuestions(),i=Math.max(0,Math.min(ex.index||0,qs.length-1)),q=qs[i],answer=ex.answers[q.id]||'';
 var answered=qs.filter(function(x){return String(ex.answers[x.id]||'').trim()!==''}).length;
 var marked=ex.marked||[];
 var html=heading(ex.kind==='olympiad'?'MATH OLYMPIAD · EXAM':'HSC PRACTICE · EXAM',ex.title,'Untimed assessment · your answers are autosaved · solutions remain hidden until submission.','<button class="btn" data-acad-page="'+(ex.kind==='olympiad'?'olympiad':'hsc')+'">Exit to overview</button>');
 html+='<div class="acad-exam-layout"><section class="acad-exam-main"><div class="acad-card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><span class="acad-pill">Question '+(i+1)+' of '+qs.length+'</span><span class="acad-small">Elapsed: <b id="acadElapsed">'+fmtElapsed(Date.now()-ex.startedAt)+'</b></span><span class="acad-small">'+answered+' answered · '+marked.length+' marked</span></div><div class="acad-progress" style="margin-top:10px"><span style="width:'+(answered/qs.length*100)+'%"></span></div></div>';
 html+='<article class="acad-exam-q"><div class="row"><span class="acad-pill">Level '+(q.level||q.difficulty||'—')+'</span><span class="acad-pill">'+escapeHtml(q.category||'HSC')+'</span><span class="acad-pill">'+escapeHtml(q.type.toUpperCase())+'</span></div>'+(q.topic?'<p class="acad-question-topic">Topic: '+escapeHtml(q.topic)+'</p>':'')+renderQuestionDiagram(q)+'<h2>'+escapeHtml(q.prompt)+'</h2>';
 if(q.type==='mcq'){
  html+='<div class="acad-q-options">'+(q.options||[]).map(function(o,j){return'<label class="acad-option"><input type="radio" name="acad-answer-'+escapeHtml(q.id)+'" data-acad-answer="'+escapeHtml(q.id)+'" value="'+escapeHtml(o)+'" '+(answer===o?'checked':'')+'><span><b>'+String.fromCharCode(65+j)+'.</b> '+escapeHtml(o)+'</span></label>'}).join('')+'</div>';
 }else if(isManual(q)){
  html+='<div class="acad-answer-box"><label class="acad-label">Your written response / proof</label><textarea class="acad-field area" data-acad-answer="'+escapeHtml(q.id)+'" placeholder="Write your reasoning step by step.">'+escapeHtml(answer)+'</textarea><p class="acad-small">Written responses are revealed with the solution after submission. You will be able to self-assess them against the marking points.</p></div>';
 }else{
  html+='<div class="acad-answer-box"><label class="acad-label">'+(q.type==='number'?'Your numerical answer':'Your short answer')+'</label><input class="acad-field" type="text" autocomplete="off" data-acad-answer="'+escapeHtml(q.id)+'" value="'+escapeHtml(answer)+'" placeholder="Enter your answer"></div>';
 }
 html+='<div class="acad-exam-controls"><div class="row"><button class="btn" data-acad-prev '+(i===0?'disabled':'')+'>← Previous</button><button class="btn" data-acad-next '+(i===qs.length-1?'disabled':'')+'>Next →</button></div><button class="btn '+(marked.indexOf(q.id)>=0?'primary':'')+'" data-acad-mark="'+escapeHtml(q.id)+'">'+(marked.indexOf(q.id)>=0?'★ Marked for review':'☆ Mark for review')+'</button></div></article>';
 html+='</section><aside class="acad-card acad-exam-side"><div class="acad-kicker">Question navigator</div><h3>Jump to a question</h3><div class="acad-number-grid">'+qs.map(function(x,j){var cls=(j===i?'current ':'')+(String(ex.answers[x.id]||'').trim()!==''?'answered ':'')+(marked.indexOf(x.id)>=0?'marked':'');return'<button type="button" class="acad-num '+cls+'" data-acad-jump="'+j+'" title="Question '+(j+1)+'">'+(j+1)+'</button>'}).join('')+'</div><div class="acad-small">Green = answered · Amber underline = marked</div><div style="border-top:1px solid var(--line);margin:13px 0;padding-top:13px"><div class="row" style="justify-content:space-between"><span class="acad-muted">Answered</span><b>'+answered+' / '+qs.length+'</b></div><div class="row" style="justify-content:space-between;margin-top:5px"><span class="acad-muted">Marked for review</span><b>'+marked.length+'</b></div></div><button class="btn primary" style="width:100%" data-acad-submit>Submit exam</button><p class="acad-small" style="margin-top:9px">No time limit. Submit when you have checked your answers. You can take another attempt afterwards.</p></aside></div>';
 return pageShell(html);
}
function parseNumeric(v){var s=String(v||'').trim().replace(/,/g,'');if(s.indexOf('/')>0){var p=s.split('/');if(p.length===2){var a=Number(p[0]),b=Number(p[1]);if(Number.isFinite(a)&&Number.isFinite(b)&&b!==0)return a/b}}return Number(s)}
function normAnswer(v){return String(v==null?'':v).toLowerCase().replace(/[\s,;]+/g,'').replace(/[.。]+$/,'')}
function objectiveCorrect(q,a){
 if(isManual(q))return null;
 if(!String(a||'').trim())return false;
 if(q.type==='number'){var expected=parseNumeric(q.answer),given=parseNumeric(a);return Number.isFinite(expected)&&Number.isFinite(given)&&Math.abs(expected-given)<=1e-8*Math.max(1,Math.abs(expected))}
 return normAnswer(a)===normAnswer(q.answer);
}
function summarizeResult(r){
 var correct=0,incorrect=0,skipped=0,manualPending=0,manualScore=0,manualAnswered=0;
 r.questions.forEach(function(q){
  var a=r.answers[q.id]||'';
  if(isManual(q)){
   if(!String(a).trim())skipped++;
   else{manualAnswered++;if(r.manualScores&&Number.isFinite(r.manualScores[q.id]))manualScore+=r.manualScores[q.id];else manualPending++}
  }else if(!String(a).trim())skipped++;
  else if(objectiveCorrect(q,a))correct++;else incorrect++;
 });
 r.correct=correct;r.incorrect=incorrect;r.skipped=skipped;r.manualPending=manualPending;r.manualAnswered=manualAnswered;
 var correctPoints=Number.isFinite(Number(r.scoreCorrect))?Number(r.scoreCorrect):4,wrongPoints=Number.isFinite(Number(r.scoreWrong))?Number(r.scoreWrong):-1;
 r.score=correct*correctPoints+incorrect*wrongPoints+manualScore;
 r.maxScore=r.questions.length*correctPoints;
 return r;
}
function submitExam(force){
 var ex=data.activeExam;if(!ex)return;
 if(!force&&!confirm('Submit this attempt? Correct answers and full solutions will become visible after submission.'))return;
 var result={id:uid(),kind:ex.kind,title:ex.title,questions:ex.questions,answers:ex.answers,marked:ex.marked||[],manualScores:{},scoreCorrect:data.scoreCorrect,scoreWrong:data.scoreWrong,startedAt:ex.startedAt,finishedAt:new Date().toISOString(),elapsedMs:Date.now()-ex.startedAt,sourceDate:ex.sourceDate||''};
 summarizeResult(result);data.attempts.unshift(result);data.viewResultId=result.id;data.activeExam=null;save();page='results';render();
}
function renderResults(){
 var r=data.attempts.find(function(a){return a.id===data.viewResultId})||data.attempts[0];if(!r)return renderOlympiad();summarizeResult(r);save();
 var percent=r.maxScore?Math.max(0,Math.round(r.score/r.maxScore*100)):0;
 var html=heading('ASSESSMENT REVIEW','Your results','Solutions and explanations are now available. Review each answer and record a self-assessment for written proofs.','<button class="btn" data-acad-page="'+(r.kind==='olympiad'?'olympiad':'hsc')+'">← Back</button>');
 html+='<section class="acad-card"><div class="row" style="justify-content:space-between"><div><div class="acad-kicker">'+escapeHtml(r.title)+'</div><h3 style="font-size:24px;margin:5px 0">'+r.score+' points</h3><p class="acad-muted">Objective scoring: +'+r.scoreCorrect+' for a correct answer, '+r.scoreWrong+' for an incorrect answer, 0 for skipped. Written work is self-assessed separately.</p></div><div class="acad-stat" style="min-width:100px;text-align:center"><b>'+percent+'%</b><span>Score ratio</span></div></div><div class="acad-result-stats" style="margin-top:12px"><div class="acad-result-stat"><b>'+r.correct+'</b><span>Correct</span></div><div class="acad-result-stat"><b>'+r.incorrect+'</b><span>Incorrect</span></div><div class="acad-result-stat"><b>'+r.skipped+'</b><span>Skipped</span></div><div class="acad-result-stat"><b>'+fmtElapsed(r.elapsedMs)+'</b><span>Elapsed · '+(r.timeLimitMs?'timed':'untimed')+'</span></div></div>'+(r.manualPending?'<p class="acad-small" style="margin-top:10px">'+r.manualPending+' written response(s) still need your self-assessment.</p>':'')+'</section>';
 r.questions.forEach(function(q,i){
  var a=r.answers[q.id]||'',manual=isManual(q),correct=manual?null:objectiveCorrect(q,a),label=manual?(String(a).trim()?'Written response':'Skipped'):(!String(a).trim()?'Skipped':correct?'Correct':'Incorrect');
  var cls=label==='Correct'?'correct':label==='Incorrect'?'wrong':manual?'manual':'';
  html+='<article class="acad-review-item"><div class="row"><span class="acad-review-label">'+(i+1)+'</span><span class="acad-review-label '+cls+'">'+label+'</span><span class="acad-pill">'+escapeHtml(q.category||'HSC')+'</span><span class="acad-pill">'+escapeHtml(q.type.toUpperCase())+'</span></div>'+(q.topic?'<p class="acad-question-topic">Topic: '+escapeHtml(q.topic)+'</p>':'')+renderQuestionDiagram(q)+'<h3>'+escapeHtml(q.prompt)+'</h3><p><strong>Your answer:</strong> '+(String(a).trim()?escapeHtml(a):'<em>Not answered</em>')+'</p>';
  if(!manual)html+='<p><strong>Correct answer:</strong> '+escapeHtml(q.answer)+'</p>';else html+='<div class="acad-solution acad-model-answer"><strong>Model answer / marking points</strong><p>'+escapeHtml(q.answer)+'</p></div>';
  if(label==='Incorrect'){
   var reason=(r.mistakes&&r.mistakes[q.id])||'';
   html+='<div class="acad-solution"><label class="acad-label">What kind of mistake was this?</label><select class="acad-field" data-acad-mistake="'+escapeHtml(q.id)+'"><option value="">Choose a reason</option><option value="conceptual" '+(reason==='conceptual'?'selected':'')+'>Conceptual misunderstanding</option><option value="calculation" '+(reason==='calculation'?'selected':'')+'>Calculation error</option><option value="theorem" '+(reason==='theorem'?'selected':'')+'>Theorem / formula application</option><option value="logic" '+(reason==='logic'?'selected':'')+'>Logical reasoning</option><option value="incomplete" '+(reason==='incomplete'?'selected':'')+'>Incomplete reasoning</option><option value="misread" '+(reason==='misread'?'selected':'')+'>Misread question</option></select></div>';
  }
  if(manual&&String(a).trim()){
   var score=r.manualScores&&r.manualScores[q.id];
   html+='<div class="acad-solution"><strong>Self-assess your written response</strong><p>Compare your work with the model solution and choose the closest mark out of 4. This is recorded separately from automatic marking.</p><div class="acad-rate">'+[0,1,2,3,4].map(function(n){return'<button type="button" class="'+(score===n?'active':'')+'" data-acad-rate="'+escapeHtml(q.id)+'" data-acad-score="'+n+'">'+n+' / 4</button>'}).join('')+'</div></div>';
  }
  html+='<div class="acad-solution"><strong>Step-by-step solution</strong><p>'+escapeHtml(q.solution||'No solution provided.')+'</p><strong>Key idea</strong><p>'+escapeHtml(q.explanation||'Review the relevant concept and check each step.')+'</p></div></article>';
 });
 html+='<div class="acad-actions"><button class="btn primary" data-acad-page="'+(r.kind==='olympiad'?'olympiad':'hsc')+'">Return to '+(r.kind==='olympiad'?'Olympiad':'HSC')+'</button>'+(r.kind==='olympiad'?'<button class="btn" data-acad-start-olympiad>Start another attempt</button>':'')+'</div>';
 return pageShell(html);
}
function renderSettings(){
 var html=heading('ACADEMIC SETTINGS','Assessment & daily learning','Configure exam timing, scoring, the visual theme and question generation.','<button class="btn" data-acad-page="hsc">← Dashboard</button>');
 html+='<section class="acad-card acad-theme-panel"><div class="acad-kicker">Visual experience</div><h3>Choose your Lab Math atmosphere</h3><p class="acad-muted">Switch the Academic workspace palette instantly. Your choice is saved on this device.</p><div class="acad-theme-options">'+[{id:'aurora',name:'Aurora Glass',desc:'Midnight · cyan · violet'},{id:'nebula',name:'Nebula',desc:'Deep space · magenta · blue'},{id:'paper',name:'Paper Studio',desc:'Warm light · ink · teal'}].map(function(t){return'<button type="button" class="acad-theme-choice '+(academicTheme===t.id?'active':'')+'" data-acad-theme="'+t.id+'"><span class="acad-theme-swatch '+t.id+'"></span><b>'+t.name+'</b><small>'+t.desc+'</small></button>'}).join('')+'</div></section>';
 html+='<section class="acad-card"><div class="acad-kicker">Exam timing</div><h3>Default exam duration</h3><p class="acad-muted">Choose a default for new chapter sets. You can override it before each attempt.</p><div class="acad-set-controls"><label class="acad-label" for="acadDefaultDuration">Default duration</label><select class="acad-field" id="acadDefaultDuration">'+[0,15,20,30,40,45,60,75,90,120,150,180].map(function(m){return'<option value="'+m+'" '+(Number(data.examDurationMinutes)===m?'selected':'')+'>'+(m?m+' minutes':'Untimed')+'</option>'}).join('')+'</select></div><button type="button" class="btn primary" data-acad-save-duration style="margin-top:10px">Save default duration</button></section>';
 html+='<div class="acad-grid two"><section class="acad-card"><div class="acad-kicker">Negative marking</div><h3>Objective scoring</h3><form data-acad-form="scoring" class="acad-form"><div class="acad-form-grid"><div><label class="acad-label">Points for correct</label><input class="acad-field" type="number" step="0.25" name="correct" value="'+data.scoreCorrect+'"></div><div><label class="acad-label">Points for incorrect</label><input class="acad-field" type="number" step="0.25" name="wrong" value="'+data.scoreWrong+'"></div></div><p class="acad-small">Skipped questions score 0. Default: +4 / −1 / 0.</p><button class="btn primary" type="submit">Save scoring rule</button></form></section><section class="acad-card"><div class="acad-kicker">Private browser data</div><h3>Export / import academic data</h3><p class="acad-muted">Your topics, saved questions, attempts and progress remain in this browser. Export a backup before changing devices.</p><div class="acad-actions"><button class="btn primary" data-acad-export>Export academic data</button><button class="btn" data-acad-import>Import academic data</button><input type="file" id="acadImportFile" accept="application/json,.json" style="display:none"></div></section></div>';
 html+='<section class="acad-card"><div class="acad-kicker">Cloudflare · chapter question generator</div><h3>Connect the private question-generation Worker</h3><p class="acad-muted">This connection creates 30-question HSC sets on demand. The Gemini key stays inside Cloudflare and is never placed in this website or public repository.</p><form data-acad-form="ai-endpoint" class="acad-form"><label class="acad-label" for="acadWorkerUrl">Cloudflare Worker base URL</label><input class="acad-field" id="acadWorkerUrl" name="endpoint" type="url" inputmode="url" placeholder="https://your-worker.your-subdomain.workers.dev" value="'+escapeHtml(aiEndpoint)+'"><div class="acad-actions"><button class="btn primary" type="submit">Save Worker URL</button><button class="btn" type="button" data-acad-test-ai>Test connection</button><button class="btn" type="button" data-acad-clear-ai>Disconnect</button></div></form><p class="acad-small">After updating <code>daily-generator/worker.js</code>, redeploy the Worker and add a KV namespace binding named <code>DAILY_QUESTION_CACHE</code> to keep generated sets available across devices.</p></section>';
 html+='<section class="acad-card"><div class="acad-kicker">Gemini · daily automation</div><h3>Generate a new learning pack every day</h3><p class="acad-muted">A GitHub Actions workflow generates fresh questions and a short research-based chapter note for all 11 HSC papers, plus a separate 30-question Math Olympiad set. It runs daily at Bangladesh midnight (subject to GitHub Actions scheduling availability).</p><div class="acad-grid two"><div><b>Daily HSC practice</b><p class="acad-muted">Math, Physics and Chemistry: five questions per paper (2 Easy, 2 Moderate, 1 Stretch). Other papers: two accessible questions each.</p></div><div><b>Daily Math Olympiad</b><p class="acad-muted">30 questions: 10 easy, 8 easy-to-moderate, 6 moderate, 4 challenging and 2 hard.</p></div></div><p class="acad-small">Each daily pack also includes a short chapter note, worked example, common mistake and self-check. Further-reading links are attached from curated resources such as MIT OpenCourseWare, OpenStax, Khan Academy, British Council and official documentation.</p><div class="acad-ai-note"><b>How to add your Gemini key later:</b><ol><li>Open the LevMath GitHub repository → <b>Settings</b>.</li><li>Open <b>Secrets and variables → Actions</b>.</li><li>Select <b>New repository secret</b>.</li><li>Name it exactly <code>GEMINI_API_KEY</code> and paste your key as the secret value.</li><li>Open <b>Actions → Generate daily LevMath learning packs</b> and select <b>Run workflow</b> to test it. Leave the date blank to use Bangladesh’s current date.</li></ol><p class="acad-small">The key is used only by GitHub Actions and is never written into the website, repository files or generated JSON. Do not commit the key in any file.</p></div><p class="acad-small"><a href="https://github.com/mhshafi446-dot/levmath/actions/workflows/daily-learning.yml" target="_blank" rel="noopener">Open daily generator workflow ↗</a> · <a href="https://github.com/mhshafi446-dot/levmath/settings/secrets/actions" target="_blank" rel="noopener">Open repository Actions secrets ↗</a></p></section>';
 html+='<section class="acad-card"><div class="acad-kicker">Question origins and academic integrity</div><h3>Clear source labels</h3><p class="acad-muted">Gemini-generated questions are labelled “AI-generated by Gemini”. MIT, Harvard, MILT, BIT, CIT and Olympiad names are shown as question origins only when a real source document or official page is verified. A university course link in the notes is a further-reading reference, not proof that a generated question came from that university. Adapted questions must be labelled “Adapted from” with a source link; copied questions are not silently presented as original.</p></section>';
 html+='<section class="acad-card"><div class="acad-kicker">Syllabus references</div><h3>NCTB and learning resources</h3><p><a href="'+officialBangla+'" target="_blank" rel="noopener">NCTB Bangla 1st Paper ↗</a></p><p><a href="'+officialEnglish+'" target="_blank" rel="noopener">NCTB English 1st Paper ↗</a></p><p><a href="'+officialICT+'" target="_blank" rel="noopener">NCTB ICT ↗</a></p><p><a href="https://ocw.mit.edu/collections/introductory-science-and-math/" target="_blank" rel="noopener">MIT OpenCourseWare · Introductory Science and Math ↗</a></p><p><a href="https://openstax.org/subjects/science" target="_blank" rel="noopener">OpenStax Science textbooks ↗</a></p></section>';
 return pageShell(html);
}
function render(){
 var content=$('#content');if(!content)return;
 $$('.nav-btn').forEach(function(b){b.classList.remove('active')});
 $$('[data-acad-page]').forEach(function(b){b.classList.toggle('active',b.dataset.acadPage===page)});
 var add=$('#addBtn');if(add)add.style.display='none';
 $('#breadcrumb').textContent='LabMath / Academic / '+({home:'Overview',books:'HSC books',book:'Book',chapter:'Chapter',olympiad:'Olympiad arena',exam:'Exam attempt',results:'Results',questionbank:'Question bank','academic-analytics':'Performance analytics','academic-settings':'Academic settings'}[page]||page);
 $('#sidebar').classList.remove('open');
 if(page==='home')content.innerHTML=renderHome();
 else if(page==='books')content.innerHTML=renderBooks();
 else if(page==='book')content.innerHTML=renderBook();
 else if(page==='chapter')content.innerHTML=renderChapter();
 else if(page==='olympiad')content.innerHTML=renderOlympiad();
 else if(page==='exam')content.innerHTML=renderExam();
 else if(page==='results')content.innerHTML=renderResults();
 else if(page==='questionbank')content.innerHTML=renderQuestionBank();
 else if(page==='academic-analytics')content.innerHTML=renderAnalytics();
 else if(page==='academic-settings')content.innerHTML=renderSettings();
 else content.innerHTML=renderHome();
}
function go(p){page=p;render()}
function shuffleForDay(items,key){
 var list=items.slice(),seed=0;for(var i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
 function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(var j=list.length-1;j>0;j--){var k=Math.floor(random()*(j+1)),tmp=list[j];list[j]=list[k];list[k]=tmp}
 return list;
}
function startExam(kind,questions,title,durationMinutes){
 if(!questions||!questions.length){notify('There are no questions in this chapter yet. Add questions to the chapter bank first.');return}
 if(data.activeExam&&!confirm('Replace the unfinished exam? Its saved answers will be discarded.'))return;
 var duration=Math.max(0,Math.min(600,Number(durationMinutes)||0));data.activeExam={id:uid(),kind:kind,title:title,questions:JSON.parse(JSON.stringify(questions)),answers:{},marked:[],index:0,startedAt:Date.now(),timeLimitMs:duration?duration*60000:0,deadlineAt:duration?Date.now()+duration*60000:0,sourceDate:new Date().toLocaleDateString('en-CA')};
 save();page='exam';render();
}
async function startOlympiad(){
 var day=todayDhaka();
 if(dailyContent&&dailyContent.date===day&&Array.isArray(dailyContent.olympiad)&&dailyContent.olympiad.length===30){startExam('olympiad',dailyContent.olympiad,'Daily Math Olympiad · '+day);return}
 var questions=data.dailySets&&data.dailySets[day];
 if(questions&&validateDailySet(questions)){startExam('olympiad',questions,'Daily Math Olympiad · '+day);return}
 if(aiEndpoint&&!isGeneratingDaily){
  isGeneratingDaily=true;if(page==='olympiad')render();
  try{var response=await fetch(aiEndpoint.replace(/\/$/,'')+'/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({date:day,count:30})});var payload=await response.json();if(!response.ok)throw new Error(payload.error||('HTTP '+response.status));if(payload.date!==day||!validateDailySet(payload.questions))throw new Error('The returned paper did not pass the 30-question quality checks.');questions=payload.questions;data.dailySets=data.dailySets||{};data.dailySets[day]=questions;var keys=Object.keys(data.dailySets).sort();while(keys.length>3){delete data.dailySets[keys.shift()]}save();}
  catch(err){notify('AI generation unavailable: '+err.message+'. Starting the curated practice set instead.');questions=shuffleForDay(OLYMPIAD_BANK,day)}
  finally{isGeneratingDaily=false}
 }else if(!questions){questions=shuffleForDay(OLYMPIAD_BANK,day)}
 startExam('olympiad',questions,'Daily Math Olympiad · '+day);
}
function startTargetedPractice(category){
 var qs=OLYMPIAD_BANK.filter(function(q){return q.category===category});
 if(!qs.length)qs=OLYMPIAD_BANK.slice();
 startExam('olympiad',shuffleForDay(qs,category+'-'+new Date().toLocaleDateString('en-CA')),'Targeted practice · '+category);
}
function startHsc(chapterId){
 var b=getBook(selectedBookId),c=getChapter(selectedBookId,chapterId);
 if(!b||!c)return;
 var questions=getChapterQuestions(b.id,c.id).filter(function(q){return q.sourceType!=='board'||q.sourceVerified===true});
 startExam('hsc',questions,b.title+' · '+c.title+' Practice');
}
async function startHscSet(chapterId,setNumber,durationMinutes){
 var b=getBook(selectedBookId),c=getChapter(selectedBookId,chapterId),n=Math.max(1,Math.min(3000,Number(setNumber)||1)),duration=durationMinutes===undefined?Number(data.examDurationMinutes)||0:Number(durationMinutes)||0;
 if(!b||!c)return;
 var bucket=data.hscSets&&data.hscSets[c.id]||{},pack=bucket[String(n)];
 if(pack&&validateHscSet(pack)){pack.lastUsedAt=Date.now();save();startExam('hsc',pack.questions,b.title+' · '+c.title+' · Set '+n,duration);return}
 if(!aiEndpoint){notify('Open Academic settings and save your private Cloudflare Worker URL first.');return}
 if(isGeneratingHscSet)return;
 isGeneratingHscSet=true;if(page==='chapter')render();
 try{
  var topics=(c.topics||[]).map(function(t){return t.title}).filter(Boolean).slice(0,8);
  var response=await fetch(aiEndpoint.replace(/\/$/,'')+'/generate-hsc-set',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({bookId:b.id,bookName:b.title,subject:b.subject,chapterId:c.id,chapter:c.title,topics:topics,setNumber:n,questionCount:30})});
  var payload=await response.json();if(!response.ok)throw new Error(payload.error||('HTTP '+response.status));
  if(payload.bookId!==b.id||payload.chapterId!==c.id||Number(payload.setNumber)!==n||!validateHscSet(payload))throw new Error('The generated paper did not pass the 30-question quality checks. Please retry.');
  (payload.topics||[]).forEach(function(topic){if(!(c.topics||[]).some(function(t){return normAnswer(t.title)===normAnswer(topic)})){c.topics=c.topics||[];c.topics.push({id:uid(),title:topic,status:'not-started',generated:true})}});
  cacheHscSet(c.id,n,payload);save();
  if(payload.cacheMode!=='shared')notify('Set '+n+' is ready and saved in this browser. Enable the Worker KV cache to keep all 200 sets shared across devices.');
  startExam('hsc',payload.questions,b.title+' · '+c.title+' · Set '+n,duration);
 }catch(err){notify('Could not prepare Set '+n+': '+err.message);if(page==='chapter')render()}
 finally{isGeneratingHscSet=false;if(page==='chapter')render()}
}
function moveExam(delta){var ex=data.activeExam;if(!ex)return;ex.index=Math.max(0,Math.min(ex.questions.length-1,ex.index+delta));save();render()}
function handleClick(e){
 if(e.target.closest('[data-open], [data-playlist-video]'))return;
 var node=e.target.closest('[data-acad-page]');
 if(node){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();go(node.dataset.acadPage);return}
 if(e.target.closest('[data-view]')){$$('.nav-btn').forEach(function(b){b.classList.remove('active')});var add=$('#addBtn');if(add)add.style.display='';return}
 var bookBtn=e.target.closest('[data-acad-book]');
 if(bookBtn){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();selectedBookId=bookBtn.dataset.acadBook;selectedChapterId=null;showQuestionForm=false;go('book');return}
 var chapterBtn=e.target.closest('[data-acad-chapter]');
 if(chapterBtn){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();selectedChapterId=chapterBtn.dataset.acadChapter;showQuestionForm=false;go('chapter');return}
 var statusBtn=e.target.closest('[data-acad-chapter-status]');
 if(statusBtn){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var ch=getChapter(selectedBookId,statusBtn.dataset.acadChapterStatus);if(ch){ch.status=statusBtn.dataset.acadStatus;save();render()}return}
 var topicBtn=e.target.closest('[data-acad-topic-status]');
 if(topicBtn){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var c=getChapter(selectedBookId,selectedChapterId),t=c&&c.topics.find(function(x){return x.id===topicBtn.dataset.acadTopicStatus});if(t){t.status=t.status==='covered'?'not-started':'covered';save();render()}return}
 var verify=e.target.closest('[data-acad-verify-question]');
 if(verify){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var verifyQ=data.questions.find(function(q){return q.id===verify.dataset.acadVerifyQuestion});if(verifyQ){verifyQ.sourceVerified=verifyQ.sourceVerified===false;save();render()}return}
 if(e.target.closest('[data-acad-toggle-question-form]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();showQuestionForm=!showQuestionForm;render();return}
 var practice=e.target.closest('[data-acad-practice-category]');
 if(practice){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();startTargetedPractice(practice.dataset.acadPracticeCategory);return}
 if(e.target.closest('[data-acad-start-olympiad]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();startOlympiad();return}
 var dailyStart=e.target.closest('[data-acad-start-daily]');if(dailyStart){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();startDailyPack(dailyStart.dataset.acadStartDaily);return}
 var dailySave=e.target.closest('[data-acad-save-daily]');if(dailySave){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();saveDailyPack(dailySave.dataset.acadSaveDaily);return}
 if(e.target.closest('[data-acad-test-ai]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();testAiEndpoint();return}
 if(e.target.closest('[data-acad-clear-ai]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();aiEndpoint='';localStorage.removeItem(AI_ENDPOINT_KEY);render();notify('AI generator disconnected.');return}
 var themeBtn=e.target.closest('[data-acad-theme]');if(themeBtn){academicTheme=themeBtn.dataset.acadTheme;localStorage.setItem(THEME_KEY,academicTheme);applyAcademicTheme();render();notify('Theme updated.');return}
 if(e.target.closest('[data-acad-save-duration]')){var durationSelect=$('#acadDefaultDuration');data.examDurationMinutes=Math.max(0,Math.min(600,Number(durationSelect&&durationSelect.value)||0));save();render();notify('Default exam duration saved.');return}
 var startHSet=e.target.closest('[data-acad-start-hsc-set]');
  if(startHSet){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var chosenSet=$('#acadSetNumber'),chosenDuration=$('#acadSetDuration');if(chosenDuration){data.examDurationMinutes=Math.max(0,Math.min(600,Number(chosenDuration.value)||0));save()}startHscSet(startHSet.dataset.acadStartHscSet,chosenSet?chosenSet.value:selectedSetNumber,chosenDuration?chosenDuration.value:data.examDurationMinutes);return}
  var startH=e.target.closest('[data-acad-start-hsc]');
 if(startH){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();startHsc(startH.dataset.acadStartHsc);return}
 if(e.target.closest('[data-acad-resume]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(data.activeExam)go('exam');return}
 if(e.target.closest('[data-acad-submit]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();submitExam();return}
 if(e.target.closest('[data-acad-prev]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();moveExam(-1);return}
 if(e.target.closest('[data-acad-next]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();moveExam(1);return}
 var jump=e.target.closest('[data-acad-jump]');
 if(jump){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(data.activeExam){data.activeExam.index=Number(jump.dataset.acadJump)||0;save();render()}return}
 var mark=e.target.closest('[data-acad-mark]');
 if(mark){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var ex=data.activeExam;if(ex){ex.marked=ex.marked||[];var idx=ex.marked.indexOf(mark.dataset.acadMark);if(idx>=0)ex.marked.splice(idx,1);else ex.marked.push(mark.dataset.acadMark);save();render()}return}
 var result=e.target.closest('[data-acad-result]');
 if(result){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();data.viewResultId=result.dataset.acadResult;save();go('results');return}
 var rate=e.target.closest('[data-acad-rate]');
 if(rate){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var r=data.attempts.find(function(x){return x.id===data.viewResultId});if(r){r.manualScores=r.manualScores||{};r.manualScores[rate.dataset.acadRate]=Number(rate.dataset.acadScore);summarizeResult(r);save();render()}return}
 var del=e.target.closest('[data-acad-delete-question]');
 if(del){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(confirm('Remove this question from your local question bank?')){data.questions=data.questions.filter(function(q){return q.id!==del.dataset.acadDeleteQuestion});save();render()}return}
 if(e.target.closest('[data-acad-export]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();exportAcademic();return}
 if(e.target.closest('[data-acad-import]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();$('#acadImportFile').click();return}
}
function handleInput(e){
 var ans=e.target.closest('[data-acad-answer]');
 if(ans&&data.activeExam){data.activeExam.answers[ans.dataset.acadAnswer]=ans.value;save();return}
}
function handleChange(e){
  if(e.target&&e.target.id==='acadSetNumber'){selectedSetNumber=Math.max(1,Math.min(3000,Number(e.target.value)||1));render();return}
 var ans=e.target.closest('[data-acad-answer]');
 if(ans&&data.activeExam){data.activeExam.answers[ans.dataset.acadAnswer]=ans.value;save();return}
 var mistake=e.target.closest('[data-acad-mistake]');
 if(mistake){var result=data.attempts.find(function(r){return r.id===data.viewResultId});if(result){result.mistakes=result.mistakes||{};if(mistake.value)result.mistakes[mistake.dataset.acadMistake]=mistake.value;else delete result.mistakes[mistake.dataset.acadMistake];save()}}
}
function handleSubmit(e){
 var form=e.target.closest('form[data-acad-form]');
 if(!form)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 var fd=new FormData(form),kind=form.dataset.acadForm;
 if(kind==='ai-endpoint'){
  var endpoint=String(fd.get('endpoint')||'').trim().replace(/\/$/,'');
  if(endpoint){try{var parsed=new URL(endpoint);if(parsed.protocol!=='https:')throw new Error('Use an HTTPS Worker URL.');if(parsed.pathname&&parsed.pathname!=='/')throw new Error('Paste the Worker base URL, not a path.')}catch(err){notify(err.message||'Enter a valid HTTPS Worker URL.');return}}
  aiEndpoint=endpoint;try{if(endpoint)localStorage.setItem(AI_ENDPOINT_KEY,endpoint);else localStorage.removeItem(AI_ENDPOINT_KEY)}catch(e){}render();notify(endpoint?'Generator URL saved. Test the connection before generating a paper.':'AI generator disconnected.');return;
 }
 if(kind==='chapter'){
  var chapterTitle=String(fd.get('title')||'').trim(),bookForChapter=getBook(selectedBookId);
  if(!bookForChapter||!chapterTitle)return;
  if(bookForChapter.chapters.some(function(ch){return ch.title.toLowerCase()===chapterTitle.toLowerCase()})){notify('That chapter or section already exists.');return}
  bookForChapter.chapters.push({id:bookForChapter.id+'-custom-'+uid(),title:chapterTitle,topics:[],status:'not-started',custom:true});save();render();notify('Custom chapter added.');return;
 }
 if(kind==='topic'){
  var title=String(fd.get('title')||'').trim(),c=getChapter(selectedBookId,selectedChapterId);
  if(!c||!title)return;
  if((c.topics||[]).some(function(t){return t.title.toLowerCase()===title.toLowerCase()})){notify('That topic already exists.');return}
  c.topics=c.topics||[];c.topics.push({id:uid(),title:title,status:'not-started'});save();render();notify('Topic added.');return;
 }
 if(kind==='question'){
  var prompt=String(fd.get('prompt')||'').trim(),type=String(fd.get('type')||'mcq'),answer=String(fd.get('answer')||'').trim(),solution=String(fd.get('solution')||'').trim();
  if(!prompt||!answer||!solution){notify('Add the question, answer and solution before saving.');return}
  var opts=String(fd.get('options')||'').split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean);
  if(type==='mcq'&&(opts.length<2||!opts.some(function(x){return normAnswer(x)===normAnswer(answer)}))){notify('For MCQ, enter at least two options and make the correct answer match one option exactly.');return}
  var sourceType=String(fd.get('sourceType')||'original'),sourceReference=String(fd.get('sourceReference')||'').trim(),sourceVerified=fd.get('sourceVerified')==='1';
  if(sourceType==='board'&&!sourceReference){notify('Add the board, year and question reference before saving an actual board question.');return}
  data.questions.push({id:uid(),bookId:String(fd.get('bookId')),chapterId:String(fd.get('chapterId')),topic:String(fd.get('topic')||'').trim(),prompt:prompt,type:type,options:opts,answer:answer,solution:solution,explanation:'Review the concept and compare each step with the solution.',difficulty:String(fd.get('difficulty')||'Moderate'),sourceType:sourceType,sourceReference:sourceReference,sourceVerified:sourceVerified,createdAt:new Date().toISOString()});
  showQuestionForm=false;save();render();notify('Question saved to the chapter bank.');return;
 }
 if(kind==='scoring'){
  var correct=Number(fd.get('correct')),wrong=Number(fd.get('wrong'));
  if(!Number.isFinite(correct)||correct<=0||!Number.isFinite(wrong)||wrong>0){notify('Correct points must be positive; incorrect points must be zero or negative.');return}
  data.scoreCorrect=correct;data.scoreWrong=wrong;save();render();notify('Scoring settings saved.');return;
 }
}
function exportAcademic(){
 var payload={app:'LevMathAcademic',version:1,exportedAt:new Date().toISOString(),data:data};
 var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='levmath-academic-backup-'+new Date().toLocaleDateString('en-CA')+'.json';a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000);notify('Academic backup exported.');
}
function importAcademicFile(file){
 file.text().then(function(txt){var p=JSON.parse(txt);if(!p||p.app!=='LevMathAcademic'||!p.data)throw new Error('This is not a LevMath Academic backup.');if(!confirm('Import this academic backup and replace the academic data in this browser?'))return;data=Object.assign(loadData(),p.data);data.books=mergeBookData(data.books);save();go('home');notify('Academic backup restored.')}).catch(function(err){notify('Import failed: '+err.message)});
}
function exportState(){return data}
function importState(value){if(!value||typeof value!=='object')return;data=Object.assign(loadData(),value);data.books=mergeBookData(data.books);save()}
function injectNav(){
 var tools=$('#toolsNav');if(!tools||$('#levMathAcademicNav'))return;
 tools.insertAdjacentHTML('afterend','<div class="nav-label">Academic</div><nav class="nav-list" id="levMathAcademicNav"><button class="nav-btn" data-acad-page="home"><span class="nav-icon">⌂</span>Academic overview</button><a class="nav-btn" href="study-pathway.html"><span class="nav-icon">⌁</span>Study pathway</a><button class="nav-btn" data-acad-page="books"><span class="nav-icon">▤</span>HSC books</button><button class="nav-btn" data-acad-page="olympiad"><span class="nav-icon">∞</span>Math Olympiad</button><button class="nav-btn" data-acad-page="questionbank"><span class="nav-icon">✎</span>Question bank</button><button class="nav-btn" data-acad-page="academic-analytics"><span class="nav-icon">▥</span>Performance analytics</button><button class="nav-btn" data-acad-page="academic-settings"><span class="nav-icon">⚙</span>Academic settings</button></nav>');
}
document.addEventListener('click',handleClick,true);
document.addEventListener('input',handleInput,true);
document.addEventListener('change',handleChange,true);
document.addEventListener('submit',handleSubmit,true);
document.addEventListener('change',function(e){if(e.target&&e.target.id==='acadImportFile'){var f=e.target.files&&e.target.files[0];if(f)importAcademicFile(f);e.target.value=''}},true);
injectNav();
loadDailyContent();
window.LevMathAcademic={exportState:exportState,importState:importState,open:function(){go('home')},version:'1.0.0'};
setInterval(function(){var ex=data.activeExam,el=$('#acadElapsed'),count=$('#acadCountdown');if(ex&&el){el.textContent=fmtElapsed(Date.now()-ex.startedAt);if(ex.timeLimitMs&&count){var remaining=Math.max(0,(Number(ex.deadlineAt)||0)-Date.now());count.textContent='Remaining: '+fmtElapsed(remaining);count.classList.toggle('expired',remaining<=60000);if(remaining<=0){notify('Time is up. Your attempt has been submitted automatically.');submitExam(true)}}}},1000);
})();
