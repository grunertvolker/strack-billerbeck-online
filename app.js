const BOOKS=[{"id":"mt","label":"Matthäus","band":"I","first":1,"last":1075,"chapters":28},{"id":"mk","label":"Markus","band":"II","first":1,"last":54,"chapters":16},{"id":"lk","label":"Lukas","band":"II","first":55,"last":301,"chapters":24},{"id":"jn","label":"Johannes","band":"II","first":302,"last":587,"chapters":21},{"id":"apg","label":"Apostelgeschichte","band":"II","first":588,"last":853,"chapters":28},{"id":"rom","label":"Römer","band":"III","first":1,"last":320,"chapters":16},{"id":"1kor","label":"1. Korinther","band":"III","first":321,"last":494,"chapters":16},{"id":"2kor","label":"2. Korinther","band":"III","first":494,"last":535,"chapters":13},{"id":"gal","label":"Galater","band":"III","first":535,"last":579,"chapters":6},{"id":"eph","label":"Epheser","band":"III","first":579,"last":618,"chapters":6},{"id":"phil","label":"Philipper","band":"III","first":618,"last":625,"chapters":4},{"id":"kol","label":"Kolosser","band":"III","first":625,"last":631,"chapters":4},{"id":"1thess","label":"1. Thessalonicher","band":"III","first":631,"last":636,"chapters":5},{"id":"2thess","label":"2. Thessalonicher","band":"III","first":637,"last":642,"chapters":3},{"id":"1tim","label":"1. Timotheus","band":"III","first":643,"last":657,"chapters":6},{"id":"2tim","label":"2. Timotheus","band":"III","first":657,"last":666,"chapters":4},{"id":"tit","label":"Titus","band":"III","first":667,"last":667,"chapters":3},{"id":"phlm","label":"Philemon","band":"III","first":668,"last":670,"chapters":1},{"id":"hebr","label":"Hebräer","band":"III","first":671,"last":750,"chapters":13},{"id":"jak","label":"Jakobus","band":"III","first":751,"last":761,"chapters":5},{"id":"1petr","label":"1. Petrus","band":"III","first":762,"last":768,"chapters":5},{"id":"2petr","label":"2. Petrus","band":"III","first":769,"last":775,"chapters":3},{"id":"1jn","label":"1. Johannes","band":"III","first":776,"last":779,"chapters":5},{"id":"2jn","label":"2. Johannes","band":"III","first":779,"last":779,"chapters":1},{"id":"3jn","label":"3. Johannes","band":"III","first":779,"last":779,"chapters":1},{"id":"jud","label":"Judas","band":"III","first":780,"last":788,"chapters":1},{"id":"offb","label":"Offenbarung","band":"III","first":788,"last":857,"chapters":22}]; const OS_MAP={"mt":"Matt","mk":"Mark","lk":"Luke","jn":"John","apg":"Acts","rom":"Rom","1kor":"1Cor","2kor":"2Cor","gal":"Gal","eph":"Eph","phil":"Phil","kol":"Col","1thess":"1Thess","2thess":"2Thess","1tim":"1Tim","2tim":"2Tim","tit":"Titus","phlm":"Phlm","hebr":"Heb","jak":"Jas","1petr":"1Pet","2petr":"2Pet","1jn":"1John","2jn":"2John","3jn":"3John","jud":"Jude","offb":"Rev"};
(()=>{'use strict';
const nav=document.getElementById('book-nav'),side=document.getElementById('side-right'),main=document.getElementById('main'),crumb=document.getElementById('breadcrumbs'),mobile=document.getElementById('mobile-choose');
const books=BOOKS,os=OS_MAP,bookById=Object.fromEntries(books.map(b=>[b.id,b])),indexByBook=Object.fromEntries(books.map(b=>[b.id,[]]));
const H=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ord={study:0,sourcechecked:1,lemma:2,heading:3,paragraph:4,inline:5};
const LOCAL_LUTHER={"mt/1/1":"Dies ist das Buch von der Geburt Jesu Christi, der da ist ein Sohn Davids, des Sohnes Abrahams.","mt/1/2":"Abraham zeugte Isaak. Isaak zeugte Jakob. Jakob zeugte Juda und seine Brüder.","mt/1/3":"Juda zeugte Perez und Serah von Thamar. Perez zeugte Hezron. Hezron zeugte Ram."};
let D=null,idx={},pageSec={},cache=new Map(),studyMap={},currentToken=0,currentKey=null,lastView=null,bibleCache=new Map(),preferredBook='mt';
function label(b){return bookById[b]?.label||b}
function href(b,c,v){return '#'+b+'/'+c+'/'+v}
function splitRef(hash){const x=decodeURIComponent(hash.replace(/^#/,''));const storedPage=x.match(/^sbpage-(I|II|III|IV\.[12])-(\d+)$/);if(storedPage)return{type:'druck',band:storedPage[1],p:+storedPage[2]};const a=x.split('/');if(a.length===5&&a[3]==='quelle'&&bookById[a[0]]&&/^\d+$/.test(a[1])&&/^\d+$/.test(a[2])&&/^\d+$/.test(a[4]))return{type:'source',b:a[0],c:+a[1],v:+a[2],n:+a[4]};if(a.length===3 && bookById[a[0]] && /^\d+$/.test(a[1])&&/^\d+$/.test(a[2]))return{type:'verse',b:a[0],c:+a[1],v:+a[2]};if(a[0]==='druck'&&a.length===3)return{type:'druck',band:a[1],p:+a[2]};if(a[0]==='druck'&&a.length===4&&/^(I|II|III|IV\.[12])$/.test(a[1])&&/^\d+$/.test(a[2])&&/^[a-zA-Z][\w.-]*$/.test(a[3]))return{type:'druck',band:a[1],p:+a[2],anchor:a[3]};if(x.startsWith('suche'))return{type:'suche',q:decodeURIComponent((x.match(/[?&]q=([^&]+)/)||[])[1]||'')};return{type:'home'} }
function fragmentBetween(container, start, end) {
 const range = document.createRange();
 range.setStartBefore(start);
 if (end) range.setEndBefore(end);
 else range.setEnd(container, container.childNodes.length);
 let result = range.cloneContents();
 for (let parent = range.commonAncestorContainer; parent !== container; parent = parent.parentNode) {
  const wrapper = parent.cloneNode(false);
  wrapper.removeAttribute('id');
  wrapper.append(result);
  result = wrapper;
 }
 const rendered = document.createElement('div');
 rendered.append(result);
 return rendered.innerHTML;
}
function allPages(band,p,edition) {
 if (edition === '2kor' && D.letterEd?.['2kor']?.pages?.[String(p)]) {
  return D.letterEd['2kor'].pages[String(p)];
 }
 const section = D.sections[pageSec[band+':'+p]];
 const source = (edition && D.letterEd?.[edition]?.body) || section?.html;
 if (!source) return '';
 const container = document.createElement('div');
 container.innerHTML = source;
 const prefix = 'sbpage-'+band+'-';
 const marks = Array.from(container.querySelectorAll('.page-mark[id],.orig-page[id]'))
  .filter(mark => mark.id.startsWith(prefix) && /^\d+$/.test(mark.id.slice(prefix.length)));
 const index = marks.findIndex(mark => mark.id === prefix+p);
 return index === -1 ? '' : fragmentBetween(container, marks[index], marks[index+1]);
}
function singlePage(band,p,ed){const key=band+':'+p+':'+(ed||'');if(!cache.has(key)){cache.set(key,allPages(band,p,ed)||'')}return cache.get(key)}
function detectStudy(){const root=document.createElement('div');root.innerHTML=D.study;const parent=root.querySelector('#reviewed-body');if(!parent)return;
 let key=null;const chunks={};for(const child of Array.from(parent.children)){
  if(child.matches('h2.lemma')){let t=child.querySelector('.verse')?.textContent||child.textContent;let m=t.match(/Matth(?:ä|ae)us\s*(\d+)\s*,\s*(\d+)/i);if(m)key='mt/'+(+m[1])+'/'+(+m[2]);else key=null;
  }
  if(key){(chunks[key]??=[]).push(child.outerHTML)}
 }
 for(const [key,parts] of Object.entries(chunks))studyMap[key]=parts.join('\n');
}
function build(){for(let i=0;i<D.sections.length;i++)for(const p of D.sections[i].pages)pageSec[D.sections[i].band+':'+p]=i;
 detectStudy();const bk={};for(const b of books)bk[b.id]=new Map();
 for(const hit of D.bibnav.hits){const b=bookById[hit.b];if(!b)continue;const c=+hit.c,v=+hit.v;if(!Number.isInteger(c)||!Number.isInteger(v)||c<1||c>b.chapters||v<1||v>90)continue;
 if(hit.p && (hit.p<b.first||hit.p>b.last))continue;
 const key=c+':'+v;let entry=bk[hit.b].get(key);if(!entry){entry={b:hit.b,c,v,hits:[],p:Infinity,band:b.band};bk[hit.b].set(key,entry)}entry.hits.push(hit);
 }
 for(const b of books){let list=Array.from(bk[b.id].values());for(const e of list){
  e.hits.sort((x,y)=>(ord[x.kind]??9)-(ord[y.kind]??9)||(x.p||9999)-(y.p||9999));
  const serious=e.hits.filter(x=>['study','sourcechecked','lemma','heading','paragraph'].includes(x.kind));
  const matching=(serious.length?serious:e.hits).filter(x=>x.p>0);e.p=matching.length?Math.min(...matching.map(x=>x.p)):b.first;
  e.kind=serious.some(x=>x.kind==='study')?'study':serious.some(x=>x.kind==='sourcechecked')?'sourcechecked':serious.length?'lemma':'mention';
  idx[e.b+'/'+e.c+'/'+e.v]=e;
 }
 indexByBook[b.id]=list.sort((x,y)=>x.c-y.c||x.v-y.v);
 }
}
function bookList(){const groups=[['Evangelien und Apostelgeschichte',0,5],['Paulusbriefe',5,18],['Weitere Briefe und Offenbarung',18,27]];let out='<h2 class="side-title">Neues Testament</h2>';
 for(const [title,a,z] of groups){out+='<div class="bookgroup">'+title+'</div>';for(const b of books.slice(a,z)){const first=indexByBook[b.id][0];out+='<a class="book-link" data-book="'+b.id+'" href="'+(first?href(b.id,first.c,first.v):'#')+'"><span>'+H(b.label)+'</span><small class="book-count">'+indexByBook[b.id].length+'</small></a>'}}
 nav.innerHTML=out;
}
function highlightBook(b){nav.querySelectorAll('a[data-book]').forEach(a=>a.classList.toggle('active',a.dataset.book===b))}
function chapterList(b,c){const book=bookById[b];if(!book)return'';const vs=indexByBook[b]||[];const chapters=new Map();vs.forEach(x=>chapters.set(x.c,(chapters.get(x.c)||0)+1));let html='<div class="ch-head"><h2>'+H(book.label)+'</h2><p>Kapitel auswählen · '+vs.length+' erschlossene Stellen</p></div><div class="chapter-grid">';for(let i=1;i<=book.chapters;i++){let e=vs.find(x=>x.c===i);html+='<button type="button" class="chap '+(i===c?'active ':'')+(!e?'empty':'')+'" data-chapter="'+i+'" '+(!e?'disabled':'')+'>'+i+'</button>'}html+='</div><div class="verse-navlabel">Kommentierte Verse · Kapitel '+c+'</div><div class="verse-grid">';for(const x of vs.filter(x=>x.c===c)){html+='<a class="verse-link" href="'+href(b,c,x.v)+'" data-verse="'+x.v+'">'+x.v+'</a>'}html+='</div><p class="nav-hint">Jede Stelle hat ihre eigene Leseansicht. Mit „Nächster Vers“ geht es zur nächsten erschlossenen Stelle.</p>';return html}
function getLemma(htmltext,book,c,v){const root=document.createElement('div');root.innerHTML=htmltext;if(book==='2kor'){const exact=root.querySelector('[id^="sb2kor-verse-'+c+'-'+v+'-"]');if(exact){let n=exact.nextSibling,parts=[];while(n&&parts.join(' ').length<380){if(n.nodeType===1&&n.classList?.contains('sb2cor-verse-start'))break;parts.push(n.textContent||'');n=n.nextSibling;}const t=parts.join(' ').replace(/\s+/g,' ').trim();if(t)return t.slice(0,380);}}let title=root.querySelector('.lemma[data-verse="'+c+','+v+'"]')||root.querySelector('.lemma');if(title){if(book==="jak"){const le=title.querySelector("p");if(le)return le.textContent.replace(/\s+/g," " ).trim()}let copy=title.cloneNode(true);copy.querySelectorAll('.lemma-label,.verse,.eyebrow,.sb-druck-glosse').forEach(n=>n.remove());let text=copy.textContent.replace(/\s+/g,' ').trim().replace(/^\d+[,.:\s]+\d+\s*[A-C]?\s*:?\s*/,'').trim();if(text&&text.length<580)return text}
 const start=root.querySelector('.sb2cor-verse-start');if(start){let a=start.nextSibling?.textContent?.trim()||'';if(a)return a.slice(0,250)}
 return''}
function includesRevisedPrintPage(range, band, page) {
 const last = range.lastContentPage ?? range.to;
 return page >= range.from && page <= last &&
   (!range.pendingFrom || page < range.pendingFrom) &&
   range.end !== 'sbpage-'+band+'-'+page;
}

function sharedVerseLink(key) {
 const [book, chapter, verse] = key.split('/');
 return '<a href="'+href(book, +chapter, +verse)+'">'+H(bookById[book].label)+' '+chapter+','+verse+'</a>';
}

function reuniteWords(container) {
 for (const [page,word] of [[6,"zukünftigen"],[9,"Herrlichkeit"],[16,"erproben"],[49,"emporstieg"],[59,"bedeutet"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii01-p'+page+'-"]')).at(-1);
  const after=container.querySelector('p[id="sb-iii01-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.parentElement.querySelector('.sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords2(container) {
 for (const [page,word] of [[83, "sündigen"], [85, "Versammlung"], [93, "Vielmehr"], [97, "zukünftigen"], [103, "demselben"], [114, "betraten"], [119, "Folgerung"], [135, "Büßfertigen"], [143, "vernichtet"], [157, "Schändlichkeiten"], [162, "Gerechtigkeit"], [172, "aufgestellt"], [177, "vorher"], [180, "Priestervorstehers"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii02-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii02-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords3(container) {
 for (const [page,word] of [[186, "(Nimrods)"], [197, "Wohltaten"], [200, "Targumischen"], [219, "Verheißung"], [230, "erhalten"], [247, "Annahme"], [248, "(liebreiche)"], [253, "Spießglanz"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii03-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii03-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords4(container) {
 for (const [page,word] of [[268, "deswegen"], [290, "Ausnahme"], [293, "nahebringen"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii04-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii04-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords5(container) {
 for (const [page,word] of [[336, "rechtrede"], [343, "zunächst"], [354, "mütterlicherseits"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii05-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii05-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords6(container) {
 for (const [page,word] of [[405, "gewesen"], [424, "Chaberbundes"], [428, "Hiernach"], [437, "Schutzengel"], [450, "Tempelgesang"], [465, "dolmetschen"], [481, "Angesicht“"], [487, "Pentateuch"], [489, "aufstehen"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii06-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii06-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords7(container) {
 for (const [page,word] of [[502, "Schöpfungswoche"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii07-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii07-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords8(container) {
 for (const [page,word] of [[540, "unfruchtbare"], [548, "Erbberechtigung"], [554, "Buchstabenumstellung"], [557, "Einheit"], [562, "„Gebet“"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii08-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii08-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords9(container) {
 for (const [page,word] of [[589, "vollbringt"], [593, "dereinst"], [595, "nichthalakhischen"], [606, "Habsüchtigen"], [614, "Ehrerbietung"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii09-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii09-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords10(container) {
 for (const [page,word] of []) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii10-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii10-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords11(container) {
 for (const [page,word] of [[649, "Beischlafs"], [660, "Jambrestraditionen"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii11-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii11-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;)]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords12(container) {
 for (const [page,word] of [[703, "besteht"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii12-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii12-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;)]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords13(container) {
 for (const [page,word] of [[704, "Tempelgebäudes"], [705, "bestehen"], [708, "Vorhang"], [722, "Handbreiten"], [732, "Schaubrottisch"], [780, "gefallenen"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii13-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii13-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;)]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function reuniteWords14(container) {
 for (const [page,word] of [[805, "heiligen"], [808, "verflucht"], [833, "Abweichungen"], [841, "verwandelst"]]) {
  const marker=container.querySelector('#sbpage-III-'+(page+1));
  if(!marker)continue;
  const before=Array.from(container.querySelectorAll('p[id^="sb-iii14-p'+page+'-"]')).filter(p=>!p.classList.contains('sb-footnote-paragraph')).at(-1);
  const after=container.querySelector('p[id="sb-iii14-p'+(page+1)+'-1"]');
  if(!before||!after)continue;
  const left=before.lastChild, right=after.firstChild;
  if(left?.nodeType!==3||right?.nodeType!==3)continue;
  const part=left.data.match(/(\S+)-$/u)?.[1];
  if(!part||!word.startsWith(part)||!right.data.startsWith(word.slice(part.length)))continue;
  left.data=left.data.slice(0,-part.length-1)+word;
  right.data=right.data.slice(word.length-part.length);
  const punct=right.data.match(/^[.,!?:;)]+/)?.[0];
  if(punct){left.data+=punct;right.data=right.data.slice(punct.length)}
  if(!after.textContent.trim())after.remove();
  else if(!before.closest('aside')?.contains(marker)&&!before.parentElement.querySelector('.sb-footnote-paragraph')&&!before.parentElement.nextElementSibling?.classList.contains('sb-footnote-paragraph')) {
    before.append(' ',marker,' ',...after.childNodes);
    const wrap=after.parentNode;
    after.remove();
    if(wrap.classList.contains('iii-quote')&&!wrap.querySelector('p'))wrap.remove();
  }
 }
}

function verifiedVerseContent(entry) {
 const key = entry.b+'/'+entry.c+'/'+entry.v;
 const item = D.feinrevisionVerses?.[key];
 if (!item) return null;
 const band = bookById[entry.b].band;
 const sections = new Set();
 const common = item.sharedLead;
 if (common) {
  for (let p = common.page; p <= (common.endPage ?? common.page); p++) {
   const section = pageSec[band+':'+p];
   if (section !== undefined) sections.add(section);
  }
 }
 const pages = [];
 for (let p = item.from; p <= item.to; p++) {
  const section = pageSec[band+':'+p];
  if (section !== undefined) {
   sections.add(section);
   if (includesRevisedPrintPage(item, band, p)) pages.push(p);
  }
 }
 const container = document.createElement('div');
 container.innerHTML = Array.from(sections, i => D.sections[i].html).join('\n');
 const find = id => container.querySelector('[id="'+id+'"]');
 const start = find(item.start);
 const end = find(item.end);
 if (!start || !end || !(start.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING)) return null;
 const lastPage = pages.at(-1);
 const firstPageHref = printTargetHref(band,item.from,item.start);
 const printPageRange = lastPage > item.from
  ? 'Seiten <a href="'+firstPageHref+'">'+item.from+'</a>–<a href="#druck/'+band+'/'+lastPage+
    '" aria-label="Letzte bearbeitete Druckseite '+H(band)+','+lastPage+'">'+lastPage+'</a>'
  : '<a href="'+firstPageHref+'">Seite '+item.from+'</a>';
 const printLocator = '<p class="sb-editorial-locator">Drucknachweis · Band '+H(band)+', '+printPageRange+'</p>';
 let body = fragmentBetween(container, start, end);
 if (item.appendStudy) {
  pages.unshift(item.from - 1);
  body = (studyMap[key] || '') +
    '<div class="source-label">Fortsetzung · Babylonischer Talmud, Sanhedrin 39a</div>'+body;
 } else {
  body = printLocator+body;
 }
 if (item.pendingFrom) {
  const boundary = find('sbpage-'+band+'-'+item.pendingFrom);
  if (!boundary || !(start.compareDocumentPosition(boundary) & Node.DOCUMENT_POSITION_FOLLOWING) ||
      !(boundary.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING)) return null;
  const pendingPages = H(band)+','+item.pendingFrom+
   (item.pendingFrom < item.to ? ' bis '+H(band)+','+item.to : '');
  body = printLocator+
    fragmentBetween(container, start, boundary)+
    '<details class="sb-pending-continuation"><summary>Fortsetzung im bisherigen Arbeitsstand ab '+
    pendingPages+'</summary><p class="sb-editorial-locator"><a href="'+
    printTargetHref(band,item.pendingFrom,boundary.id)+'">Druckseite '+H(band)+','+item.pendingFrom+' öffnen</a></p>'+
    fragmentBetween(container, boundary, end)+'</details>';
 }
 if (entry.b==='offb' && entry.c===14 && [7,9].includes(entry.v)) {
  body='<p class="sb-shared-lemma">Gemeinsamer Druckabschnitt zu Offb 14,6–9. Einzelkommentare zu <a href="#offb/14/6">Vers 6</a> und <a href="#offb/14/8">Vers 8</a>.</p>'+body;
 } else if (item.sharedVerses || item.parallelVerses) {
  const links = ((entry.b==='rom'&&entry.c===1&&[29,31].includes(entry.v))?[29,30,31]:(item.parallelVerses || item.sharedVerses)).map(v => v === entry.v
   ? '<span aria-current="page">'+entry.c+','+v+'</span>'
   : '<a href="'+href(entry.b, entry.c, v)+'">'+entry.c+','+v+'</a>');
  body = '<p class="sb-shared-lemma">Gemeinsamer Druckabschnitt für '+H(bookById[entry.b].label)+' '+
   (links.length>2 ? links.slice(0,-1).join(', ')+' und '+links.at(-1) : links.join(' und '))+'</p>'+body;
 }
 if (common) {
  const leadStart = find(common.start);
  const leadEnd = find(common.end);
  if (!leadStart || !leadEnd || !(leadStart.compareDocumentPosition(leadEnd) & Node.DOCUMENT_POSITION_FOLLOWING) ||
      (leadEnd!==start&&!(leadEnd.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING))) return null;
  const pageLink = '<a href="'+printTargetHref(band, common.page, common.start)+'">'+H(band)+','+common.page+'</a>';
  const endLink = common.endPage > common.page
   ? '–<a href="#druck/'+band+'/'+common.endPage+'" aria-label="Letzte Druckseite des gemeinsamen Abschnitts">'+common.endPage+'</a>'
   : '';
  const original = Object.entries(D.feinrevisionVerses).find(([address, range]) =>
   address.startsWith(entry.b+'/') && range.from === common.page && range.start === common.start);
  const originalLink = original ? ' · '+sharedVerseLink(original[0]) : '';
  body = '<div class="sb-shared-lemma"><p>'+H(common.label || 'Gemeinsames Drucklemma')+' · '+pageLink+endLink+originalLink+'</p>'+
   fragmentBetween(container, leadStart, leadEnd)+'</div>'+body;
 }
 const continuations = Object.entries(D.feinrevisionVerses).filter(([address, range]) =>
  address.startsWith(entry.b+'/') && range.sharedLead?.page === item.from && range.sharedLead.start === item.start);
 if (continuations.length) {
  body = '<p class="sb-shared-lemma">Auch in der Versansicht zu '+
   continuations.map(([address])=>sharedVerseLink(address)).join(', ')+'</p>'+body;
 }
 const essays = D.feinrevisionEssays || [];
 const before = essays.filter(e => e.beforeVerse === key);
 const after = essays.filter(e => e.afterVerse === key || e.relatedVerses?.includes(key));
 body = essayNavigation(before) + body + essayNavigation(after);
 return {html: body, pages, kind: 'sourcechecked', printOutline:item.printOutline};
}
function findVerseContent(e){
 const exact = verifiedVerseContent(e);
 if(exact) return exact;
 if(['1jn','2jn','3jn'].includes(e.b)){
  const root=document.createElement('div');root.innerHTML=D.letterEd.joh.body;
  const selector='.lemma[data-book="'+e.b+'"][data-verse="'+e.c+','+e.v+'"]';
  const matches=Array.from(root.querySelectorAll(selector));
  if(matches.length){const chunks=[],pages=[];
   for(const m of matches){const page=Number(m.getAttribute('data-original-page'));
    if(!pages.includes(page))pages.push(page);
    chunks.push(m.outerHTML);let sibling=m.nextElementSibling;
    while(sibling && !sibling.matches('.lemma,.sbjak-page-start,.ed-heading')){
      chunks.push(sibling.outerHTML);sibling=sibling.nextElementSibling;
    }
   }
   return {html:chunks.join('\n'),pages,kind:'lemma'};
  }
 }
 const key=e.b+'/'+e.c+'/'+e.v;
 if(studyMap[key])return{html:studyMap[key],pages:[],kind:'study'};
 const book=bookById[e.b];let p=e.p;if(!p||p===Infinity)p=book.first;
 let ed=null;if(e.b==='2kor')ed='2kor';else if(e.b==='2tim')ed='2tim';else if(e.b==='jak')ed='jak';else if(['1jn','2jn','3jn'].includes(e.b))ed='joh';
 const later=indexByBook[e.b].filter(v=>v.p>p).map(v=>v.p).sort((a,b)=>a-b);let end=later.length?later[0]-1:book.last;
 end=Math.max(p,Math.min(end,p+19,book.last));if(e.b==='jak'&&[[1,13],[2,7],[3,1],[5,7],[5,16],[5,17]].some(([c,v])=>c===e.c&&v===e.v)){end=Math.min(book.last,Math.max(end,p+1))}let pieces=[],pages=[];for(let i=p;i<=end;i++){const h=singlePage(book.band,i,ed)||singlePage(book.band,i);if(h){pieces.push(h);pages.push(i)}}
 if(!pieces.length){const h=singlePage(book.band,p);if(h){pieces.push(h);pages.push(p)}}
 return{html:pieces.join('\n'),pages,kind:e.kind};
}
function prevNext(e){const list=indexByBook[e.b]||[];const i=list.findIndex(x=>x.c===e.c&&x.v===e.v);return{prev:list[i-1],next:list[i+1],i,n:list.length}}
function pager(e){const n=prevNext(e);return '<div class="pager">'+(n.prev?'<a href="'+href(n.prev.b,n.prev.c,n.prev.v)+'">← '+H(label(n.prev.b))+' '+n.prev.c+','+n.prev.v+'</a>':'<span></span>')+'<span class="pager-position">'+(n.i+1)+' / '+n.n+' Kommentarstellen</span>'+(n.next?'<a href="'+href(n.next.b,n.next.c,n.next.v)+'">Nächster Vers: '+n.next.c+','+n.next.v+' →</a>':'<span></span>')+'</div>'}
function breadcrumb(e){return '<a href="'+href('mt',1,1)+'">Neues Testament</a> &nbsp;›&nbsp; <strong>'+H(label(e.b))+'</strong> &nbsp;›&nbsp; Kapitel '+e.c+' &nbsp;›&nbsp; Vers '+e.v}
/* Quellenuebersicht fuer Phase 3: laufzeitgeneriert aus dem aktuell angezeigten Kommentar.
   Kein Quellenverweis wird zu einer anderen Bibelstelle umgebucht; jede Sprungmarke
   bezeichnet genau das Quellenvorkommen im aktuell sichtbaren Kommentar. */
const SOURCE_EXCLUDE=/^(?:Psalmen?\b|Psalm\b|Genesis\s+\d|Exodus\s+\d|Levitikus\s+\d|Numeri\s+\d|Deuteronomium\s+\d|Jesaja\s+\d|Jeremia\s+\d|Ezechiel\s+\d|Hosea\s+\d|Micha\s+\d|Sacharja\s+\d|Daniel\s+\d|Hiob\s+\d|Ruth\s+\d|1\.\s*(?:Samuel|Könige|Chronik)\s+\d)/i;
const SOURCE_FALLBACK='Im Kommentar als Beleg angeführt. Der konkrete Quellenwortlaut ist hier noch nicht hinreichend eindeutig für eine verlässliche Ein-Satz-Zusammenfassung.';
const SOURCE_COLLECTIONS=[
 [/^Babylonischer Talmud/i,'Babylonischer Talmud · spätantike Endredaktion, etwa 5.–6. Jh. n. d. Z.'],
 [/^Jerusalemer Talmud/i,'Jerusalemer Talmud · spätantike Redaktion, etwa 4.–5. Jh. n. d. Z.'],
 [/^Mischna/i,'Mischna · redigiert etwa um 200 n. d. Z.'],
 [/^Tosefta/i,'Tosefta · redigiert etwa im 3. Jh. n. d. Z.'],
 [/^Josephus/i,'Flavius Josephus · 1. Jh. n. d. Z.'],
 [/^Philo/i,'Philo von Alexandrien · 1. Jh. n. d. Z.'],
 [/^Genesis Rabbah/i,'Genesis Rabbah · spätantiker Midrasch, etwa 5. Jh.'],
 [/^Levitikus Rabbah/i,'Levitikus Rabbah · spätantiker Midrasch, etwa 5. Jh.'],
 [/^Midrasch Tanchuma/i,'Midrasch Tanchuma · mehrschichtige mittelalterliche Sammlung'],
 [/^Pesiqta/i,'Homiletische Midraschsammlung · mehrschichtige Redaktion'],
 [/^Sifra\b|^Sifre\b|^Mekhilta\b/i,'Tannaitische Auslegungstradition · schriftlich später überliefert']
];
const SOURCE_CURATED={
 'Babylonischer Talmud, Qidduschin 69b':'Esra soll die Abstammung jüdischer Familien in Babylonien überprüft haben.',
 'Babylonischer Talmud, Qidduschin 69b und 71a':'Die Überlieferung vergleicht die genealogische Reinheit von Babylonien und dem Land Israel.',
 'Babylonischer Talmud, Qidduschin 71a':'Die Überlieferung diskutiert genealogische Reinheit und die Stellung Babyloniens gegenüber Israel.',
 'Babylonischer Talmud, Qidduschin 75a':'Hillel unterscheidet zehn Gruppen von Familien, die aus Babylonien heraufgezogen sein sollen.',
 'Mischna, Qidduschin 4,1--3':'Die Mischna zählt zehn Familiengruppen auf und regelt ihre möglichen Eheschließungen.',
 'Mischna, Qidduschin 4,4--5':'Für Eheschließungen in priesterlichen Familien werden genealogische Prüfungen der Vorfahren verlangt.',
 'Sanhedrin 39a':'Ein Magier und Amemar diskutieren die dualistische Vorstellung von Ormuzd und Ahriman.',
 'Schabbat 75a':'Die rabbinische Überlieferung verurteilt das Erlernen magischer Lehren.',
 'Jerusalemer Talmud, Taanit 4,5':'Rabbi Aqiba deutet den Stern aus Jakob aus Numeri 24,17 auf Bar Kozeba.',
 'Pirqe de-Rabbi Eliezer 3':'Der Name des Messias wird als bereits vor der Erschaffung der Welt bestehend betrachtet.',
 'Targum Jeruschalmi I, Exodus 7,15':'Pharaos Gang zum Wasser wird als Beobachtung von Wahrsagezeichen gedeutet.',
 'Gittin 1,2':'Der Text beschreibt die geografische Abgrenzung von Osten, Süden und Norden.',
 'Jerusalemer Talmud, Berakhot 2,4':'Die Erzählung verbindet die Geburt des Messias mit der Zerstörung des Tempels.',
 'Midrasch Tanchuma (Buber) Deuteronomium 3a':'Der Stern aus Jakob und die Überwindung Esaus werden in die messianische Zukunft verlegt.',
 'Targum zu Micha 5,1':'Bethlehem wird ausdrücklich als Herkunftsort des künftigen Messias gedeutet.',
 'Midrasch Hohelied 7,9':'Die Überlieferung spricht von Amtsträgern, die das Recht verdrehen.'
};
const SOURCE_CURATED_VERSES={
 'mt/1/1':['Babylonischer Talmud, Qidduschin 69b','Babylonischer Talmud, Qidduschin 69b und 71a','Babylonischer Talmud, Qidduschin 71a','Babylonischer Talmud, Qidduschin 75a','Mischna, Qidduschin 4,1--3','Mischna, Qidduschin 4,4--5'],
 'mt/2/1':['Sanhedrin 39a','Schabbat 75a','Targum Jeruschalmi I, Exodus 7,15','Gittin 1,2','Midrasch Hohelied 7,9'],
 'mt/2/2':['Jerusalemer Talmud, Taanit 4,5','Midrasch Tanchuma (Buber) Deuteronomium 3a'],
 'mt/2/5':['Targum zu Micha 5,1','Pirqe de-Rabbi Eliezer 3','Jerusalemer Talmud, Berakhot 2,4']
};
function sourceClean(s){return String(s||'').replace(/\s+/g,' ').replace(/\u00ad/g,'').trim()}
function sourceAfter(node){let s='',n=node.nextSibling,loops=0;while(n&&loops++<18&&s.length<900){if(n.nodeType===1&&n.matches?.('.source-era,.source-meta')){n=n.nextSibling;continue;}if(n.nodeType===1&&n.matches?.('a.source,span.source-title,.source-raw'))break;if(n.nodeType===1&&n.matches?.('br,hr'))break;s+=n.textContent||'';n=n.nextSibling}return sourceClean(s)}
function sourceNextParagraph(node){const p=node.closest('p');if(!p)return'';let next=p.nextElementSibling,steps=0;while(next&&steps++<3){if(next.matches('p')){if(next.querySelector('.source,.source-title'))return'';return sourceClean(next.textContent)}if(next.matches('hr,.source-divider'))return'';next=next.nextElementSibling}return''}
function sourceCutPrefix(s){const folio=sourceFolio(s);if(folio)return sourceClean(s).slice(folio[0].length).replace(/^[,;:.\s–-]+/,'');return sourceClean(s)
  .replace(/^\[([^\]]{1,160})\]\s*/,'').replace(/^\([^)]{1,35}\)\s*:\s*/,'').replace(/^[A-ZÄÖÜa-zäöü\-]{3,30}\s+§\s*\d{1,3}\s*\([^)]{1,20}\)\s*:\s*/,'')
  .replace(/^(?:\(?\d{1,3}\s*[ab]?\)?\s*(?:[,–-]\s*\d{1,3}\s*[ab]?)?\s*|§\s*\d{1,3}\s*|\d{1,3}\s*\([^)]*\)\s*)[:;.]?\s*/,'')
  .replace(/^[,;:\s-]+/,'')}
function sourceFolio(t){
 return sourceClean(t).match(/^(?:\[[^\]]+\]\s*)?(\d{1,3}\s*,\s*\d{1,3}\s*[a-d](?:\s*,\s*\d{1,3})?|\d{1,3}\s*[a-d](?:\s*,\s*\d{1,3})?|\d{1,3}(?:\s*,\s*\d{1,3})?\s*§\s*\d{1,3}(?:\s*\(\d{1,3}\s*[a-d]?\))?|\d{1,3}(?:\s*,\s*\d{1,3})?\s*\(\d{1,3}\s*[a-d]?\))(?=\s*[:;,.]|\s*$|\s+(?:bei|und|siehe|oben)\b)/);
}
function sourceLocator(s){const folio=sourceFolio(s);if(folio)return sourceClean(folio[1]);const m=sourceClean(s).match(/^(?:\[.{1,140}?\]\s*)?(\d{1,3}(?:\s*[ab]|\s*,\s*\d{1,3})?(?:\s*[-–]\s*\d{1,3}\s*[ab]?)?|§\s*\d{1,3})(?=\s*[:;,.(]|\s+[„“]|\s*$)/);return m?sourceClean(m[1]):''}
function sourceEnough(t){const s=sourceClean(t);return s.length>=24 && (s.match(/[a-zäöüß]/gi)||[]).length>15 && !/[�]{2,}|(?:[a-z][\^<>~]{2,})/i.test(s)}
function sourceSynopsis(raw,title,verseKey){const normalized=sourceClean(title).replace(/–/g,'--');if(SOURCE_CURATED[normalized] && SOURCE_CURATED_VERSES[verseKey]?.includes(normalized))return{summary:SOURCE_CURATED[normalized],mode:'kurz'};
 let t=sourceCutPrefix(raw);
 // Der zitierte Beleg selbst darf verwendet werden, nicht ein vermutetes Thema des Traktats.
 t=t.replace(/^[„“\"'\s]+/,'').replace(/\s+\(vgl\..*$/i,'').trim();
 if(!sourceEnough(t)||/[•^<>]{2,}|(?:[a-zA-Z]\s){5,}/.test(t.slice(0,220)))return{summary:SOURCE_FALLBACK,mode:'open'};
 const leader=t.match(/^(.{5,100}?(?:hat gesagt|lehrte|sagte|sprach|erklärte)\s*:\s*)(.+)$/i);
 if(leader && sourceEnough(leader[2]))t=leader[2].trim();
 const first=t.match(/^(.{24,260}?[.!?])(?:\s|$)/);
 let s=first?first[1]:t;
 if(s.length>210){const prefix=s.slice(0,207);const cut=prefix.lastIndexOf(' ');s=prefix.slice(0,cut>115?cut:207)+'…'}
 s=s.replace(/[\s,;:\-–]+$/,'').trim();
 if(!s.endsWith('.')&&!s.endsWith('!')&&!s.endsWith('?')&&!s.endsWith('…'))s+='.';
 return{summary:s,mode:'excerpt'};
}
function sourceDate(node,title){if(node.matches('.source-raw'))return node.dataset.sourceEra||'Datierung nicht einzeln ausgewiesen';const parent=node.parentElement;const sibling=node.closest('[id^="sb-iii"]')?null:parent?.querySelector('.source-meta,.source-era');const near=node.nextElementSibling?.matches?.('.source-meta,.source-era')?node.nextElementSibling:sibling;
 const era=sourceClean(near?.textContent||'').replace(/^\[|\]$/g,'').replace(/--/g,'–');
 // Eine aus dem Altbestand stammende unspezifische Angabe ist keine Datierung.
 if(era && !/historischer Blattnachweis|Datierung wie oben|die genaue Sammlung ergibt sich/.test(era))return era;
 for(const [re,d] of SOURCE_COLLECTIONS)if(re.test(title))return d;
 if(/^Traktat\s/.test(title)||/^Berakhot$/.test(title))return 'Traktatnachweis · Sammlung und Datierung noch zu bestimmen';
 return era||'Datierung nicht einzeln ausgewiesen';
}
function sourceCitation(node,title){if(node.matches('.source-raw'))return node.dataset.sourceTitle||title;if(node.matches('.source-title'))return title;
 const after=sourceAfter(node),locator=sourceLocator(after);
 if(!locator)return title;
 const end=title.match(/(?:\d{1,3}[ab]|\d+[,.:]\d+|§\s*\d+)$/);
 return end?title:(title+' '+locator);
}
// OCR-Altausgaben: Quellenkürzel direkt im laufenden Absatz nachweisen.
// Nur bekannte Referenzformen verwenden; keine freien Wörter zu Referenzen erfinden.
const RAW_SOURCE_RE=/(^|[\s;—–(:])((?:[bp]\s*\.?\s*)?(?:Sanh(?:edrin)?|Schab(?:bat)?|Berakh(?:ot)?|Taan(?:it)?|Gittin|Sota|Jevam(?:ot)?|Ned(?:arim)?|Qidd(?:uschin)?|Pes(?:achim)?|Joma|Yoma|Sukka|Bava\s+(?:Batra|Metzia|Qamma))\s+\d{1,3}(?:\s*[,.:]\s*\d{1,3})?\s*[ab]?|(?:Midr\.?\s+(?:Hohelied|Ruth|KL|Bereschit))\s+\d{1,3}(?:\s*[,.:]\s*\d{1,3})?|(?:Targ\s+(?:Jerusch\s*I|Micha))\s+\d{1,3}(?:\s*[,.:]\s*\d{1,3})?|Tanch\s+B\s+(?:Deuteronomium|Genesis|Exodus)\s+\d{1,3}\s*[ab]?|(?:Dt\s*R|Gen\s*R|Lev\s*R|Num\s*R)\s+\d{1,3}|(?:Firqe|Pirqe)\s+Eliezer\s+\d{1,3})\b/gi;
function sourceExpandRaw(t){let s=sourceClean(t).replace(/\s+/g,' ');
 const m=s.match(/^([bp])\s*\.?\s*(.+)$/i);
 const books={Sanh:'Sanhedrin',Schab:'Schabbat',Berakh:'Berakhot',Taan:'Taanit',Ned:'Nedarim',Jevam:'Jevamot',Qidd:'Qidduschin',Pes:'Pesachim',Joma:'Joma'};
 let name=s;if(m){name=(m[1].toLowerCase()==='p'?'Jerusalemer Talmud, ':'Babylonischer Talmud, ')+m[2]}
 name=name.replace(/^Midr\.?\s+Hohelied/i,'Midrasch Hohelied').replace(/^Midr\.?\s+Ruth/i,'Midrasch Ruth').replace(/^Midr\.?\s+KL/i,'Midrasch Klagelieder')
 .replace(/^Tanch\s+B/i,'Midrasch Tanchuma (Buber)').replace(/^Targ\s+Jerusch\s*I/i,'Targum Jeruschalmi I').replace(/^Targ\s+Micha/i,'Targum zu Micha')
 .replace(/^Dt\s*R\b/i,'Deuteronomium Rabbah').replace(/^Gen\s*R\b/i,'Genesis Rabbah').replace(/^Lev\s*R\b/i,'Levitikus Rabbah').replace(/^Num\s*R\b/i,'Numeri Rabbah').replace(/^Firqe\s+Eliezer/i,'Pirqe de-Rabbi Eliezer');
 for(const [short,long] of Object.entries(books))name=name.replace(new RegExp('\\b'+short+'\\b','g'),long);
 // Nur dann Babylonisch/Jerusalemer Talmud, wenn das Quellkürzel b/p ausdrücklich vorliegt.
 return name;
}
function sourceDateRaw(name){for(const [re,d] of SOURCE_COLLECTIONS)if(re.test(name))return d;
 if(/^Targum/i.test(name))return 'Targumüberlieferung · Datierung der konkreten Fassung gesondert zu prüfen';
 if(/^Pirqe/i.test(name))return 'Pirqe de-Rabbi Eliezer · frühmittelalterliche Überlieferung';
 if(/^Midrasch/i.test(name)||/Rabbah/i.test(name))return 'Midrasch · genauere Schichtung und Datierung zu prüfen';
 return 'Traktatverweis · genaue Sammlung und Datierung noch zu prüfen';
}
function markRawSources(root){let count=0;
 const paragraphs=root.querySelectorAll('p');
 for(const p of paragraphs){if(p.querySelector('a.source,.source-title,.source-raw'))continue;
  // Freistehende Belegkürzel oder explizite Quellenangaben; keine willkürliche Fließtextsuche.
  const txt=Array.from(p.childNodes).filter(n=>n.nodeType===3);
  for(const node of txt){if(count>650)break;const text=node.nodeValue||'';
   const hits=Array.from(text.matchAll(RAW_SOURCE_RE)).filter(m=>{const where=m.index+m[1].length;return where<500 && (where<70 || /[:;—–]\s*$/.test(text.slice(0,where)) || !!p.closest('.source-block,.source-box'))}).slice(0,5);
   for(const m of hits.reverse()){
    const start=m.index+m[1].length,end=start+m[2].length;
    if(end>text.length)continue;
    const word=m[2],expanded=sourceExpandRaw(word);
    // Split from right to left so the remaining offsets stay stable.
    const span=document.createElement('span');span.className='source-raw';span.textContent=word;
    span.dataset.sourceTitle=expanded;span.dataset.sourceEra=sourceDateRaw(expanded);
    const matched=node.splitText(start);matched.splitText(end-start);matched.replaceWith(span);count++;
   }
  }
 }
}

/* PHASE 4: Conservative, local mapping of explicitly identifiable sources to Sefaria.
   No Sefaria API is required to read the offline edition; URLs open only on click.
   A generic tractate/chapter, ambiguous or edition-specific pagination yields no link.
*/
const SEFARIA_TRACTATES={
 'sanhedrin':'Sanhedrin','sanh':'Sanhedrin',
 'schabbat':'Shabbat','schab':'Shabbat','shabbat':'Shabbat',
 'berakhot':'Berakhot','berakh':'Berakhot','brachot':'Berakhot','ber':'Berakhot',
 'qidduschin':'Kiddushin','kiddushin':'Kiddushin','qidd':'Kiddushin',
 'gittin':'Gittin','git':'Gittin',
 'taanit':'Taanit','taan':'Taanit',
 'pesachim':'Pesachim','pes':'Pesachim','pessachim':'Pesachim',
 'joma':'Yoma','yoma':'Yoma','jom':'Yoma',
 'sukka':'Sukkah','sukkah':'Sukkah',
 'sota':'Sotah','sotah':'Sotah',
 'je vamot':'Yevamot','jevamot':'Yevamot','yevamot':'Yevamot',
 'nedarim':'Nedarim','ned':'Nedarim',
 'bava batra':'Bava_Batra','baba batra':'Bava_Batra',
 'bava metzia':'Bava_Metzia','baba metzia':'Bava_Metzia',
 'bava qamma':'Bava_Kamma','bava kamma':'Bava_Kamma','baba kamma':'Bava_Kamma',
 'avot':'Avot','abbot':'Avot','abot':'Avot',
 'ketubbot':'Ketubot','ketubot':'Ketubot','ket':'Ketubot',
 'chagiga':'Chagigah','chagigah':'Chagigah',
 'eruvin':'Eruvin','erubim':'Eruvin',
 'megilla':'Megillah','megillah':'Megillah',
 'chullin':'Chullin','hullin':'Chullin',
 'menachot':'Menachot','menahot':'Menachot',
 'zevachim':'Zevachim','sebachim':'Zevachim',
 'rosh haschana':'Rosh_Hashanah','rosch haschana':'Rosh_Hashanah','rosh hashanah':'Rosh_Hashanah',
 'moed qatan':'Moed_Katan','moed katan':'Moed_Katan',
 'beza':'Beitzah','beitzah':'Beitzah',
 'avoda zara':'Avodah_Zarah','aboda zara':'Avodah_Zarah','avodah zarah':'Avodah_Zarah',
 'shevuot':'Shevuot','schebuot':'Shevuot',
 'niddah':'Niddah','nidda':'Niddah',
 'makkot':'Makkot','mak':'Makkot',
 'nazir':'Nazir','horayot':'Horayot','keritot':'Keritot',
 'arakhin':'Arakhin','bekhorot':'Bekhorot','temurah':'Temurah',
 'tamid':'Tamid','middot':'Middot','kinnim':'Kinnim',
 'zavim':'Zavim','zabim':'Zavim','mikvaot':'Mikvaot'
};
const SEFARIA_MIDRASH=[
 [/^(?:midrasch\s+)?(?:genesis|bereschit|bereshit)\s+rabbah\b/i,'Bereshit_Rabbah'],
 [/^(?:midrasch\s+)?(?:exodus|schemot|shemot)\s+rabbah\b/i,'Shemot_Rabbah'],
 [/^(?:midrasch\s+)?(?:levitikus|leviticus|vayikra)\s+rabbah\b/i,'Vayikra_Rabbah'],
 [/^(?:midrasch\s+)?(?:numeri|bamidbar)\s+rabbah\b/i,'Bamidbar_Rabbah'],
 [/^(?:midrasch\s+)?(?:deuteronomium|devarim)\s+rabbah\b/i,'Devarim_Rabbah'],
 [/^(?:midrasch\s+)?(?:ruth|rut)\s+rabbah\b/i,'Ruth_Rabbah'],
 [/^(?:midrasch\s+)?(?:hohelied|shir(?:\s+ha[ -]?shirim)?)\s*(?:rabbah)?\b/i,'Shir_HaShirim_Rabbah'],
 [/^(?:midrasch\s+)?(?:klagelieder|eicha|eikhah)\s*(?:rabbah)?\b/i,'Eikhah_Rabbah'],
 [/^(?:midrasch\s+)?(?:psalmen|tehillim)\b/i,'Midrash_Tehillim'],
 [/^(?:pirqe|pirke|pirkei|pirqe)\s+(?:de[ -]?)?rabbi\s+eliezer\b/i,'Pirkei_DeRabbi_Eliezer'],
 [/^(?:sifre|sifrei)\s+zu\s+deuteronomium\b/i,'Sifrei_Devarim']
];
function sefariaSourceName(s){return String(s||'').normalize('NFC').replace(/[\u00ad\u00a0]/g,' ').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();}
function sefariaTractate(s){let k=sefariaSourceName(s).replace(/^traktat\s+/i,'').replace(/[,.:;]+$/g,'').toLowerCase().trim();return SEFARIA_TRACTATES[k]||null;}
function sefariaTarget(book,ref,label){if(!/^[A-Za-z][A-Za-z_\-]*$/.test(book)||!/^[0-9a-z.]+$/i.test(ref))return null;
 return {url:'https://www.sefaria.org/'+book+'.'+ref,label:label||ref,reference:book+'.'+ref};}
function sefariaReferences(citation){
 let s=sefariaSourceName(citation).replace(/^vgl\.?\s+/i,'').replace(/\.$/,'');if(!s||s.length>220)return[];
 let kind='',rest=s;
 const leading=[
 [/^babylonischer\s+talmud\s*,?\s*/i,'b'],[/^jerusalemer\s+talmud\s*,?\s*/i,'j'],
 [/^mischna\s*,?\s*/i,'m'],[/^tosefta\s*,?\s*/i,'t'],
 [/^b\s*(?:\.\s*|\s+)/i,'b'],[/^p\s*(?:\.\s*|\s+)/i,'j']
 ];
 for(const [re,k] of leading){if(re.test(rest)){kind=k;rest=rest.replace(re,'');break;}}
 rest=rest.replace(/^traktat\s+/i,'').replace(/^,\s*/,'');
 const split=rest.match(/^(.+?)\s+(\d{1,3}(?:\s*[ab])?)(.*)$/i);
 if(split){
   const name=split[1].trim(),num=split[2].replace(/\s+/g,''),suffix=split[3]||'';
   const tractate=sefariaTractate(name);
   if(tractate){
     if((kind==='b'||(!kind&&/^[0-9]{1,3}[ab]$/i.test(num)))&&/^\d{1,3}[ab]$/i.test(num)){
       if(tractate==='Avot')return[]; // Avot is Mishnah, not a Bavli folio
       const refs=[num.toLowerCase()];
       const second=suffix.match(/^\s*(?:und|oder|\-|bis)\s*(\d{1,3}[ab])\b/i);
       if(second)refs.push(second[1].toLowerCase());
       return refs.slice(0,2).map(x=>sefariaTarget(tractate,x,x)).filter(Boolean);
     }
     if(kind==='j'||kind==='m'||kind==='t'){
       // Jerusalem Talmud, Mishnah and Tosefta use chapter:halakhah/mishnah;
       // require both numbers. Former folio references like 18c are excluded.
       const sub=suffix.match(/^\s*[,.:]\s*(\d{1,3})(?![a-z0-9])(?:\s*(?:\-+|bis)\s*(\d{1,3})(?![a-z0-9]))?/i);
       if(!sub)return[];
       const ch=+num,first=+sub[1],last=sub[2]?+sub[2]:first;
       if(!Number.isInteger(ch)||ch<1||ch>120||first<1||first>120||last<first||last-first>5)return[];
       const base=kind==='j'?'Jerusalem_Talmud_':kind==='t'?'Tosefta_':'';
       const bk=kind==='m'?(tractate==='Avot'?'Pirkei_Avot':'Mishnah_'+tractate):base+tractate;
       return Array.from({length:last-first+1},(_,i)=>sefariaTarget(bk,ch+'.'+(first+i),ch+','+(first+i))).filter(Boolean);
     }
   }
 }
 // Midrash: links only where the title identifies a work and a numbered unit.
 if(!kind){
   for(const [re,book] of SEFARIA_MIDRASH){const m=s.match(re);if(!m)continue;
     const rest=s.slice(m[0].length).trim();const loc=rest.match(/^(\d{1,3})(?:\s*[,.:]\s*(\d{1,3}))?(?![\d])/);
     if(!loc)return[];const parts=[loc[1]];if(loc[2])parts.push(loc[2]);
     const t=sefariaTarget(book,parts.join('.'),parts.join(','));return t?[t]:[];
   }
   const micah=s.match(/^targum\s+(?:zu\s+)?micha\s+(\d{1,3})\s*[,.:]\s*(\d{1,3})/i);
   if(micah){const x=sefariaTarget('Targum_Jonathan_on_Micah',micah[1]+'.'+micah[2],micah[1]+','+micah[2]);return x?[x]:[];}
 }
 return[];
}

const hebrSourceNotes={
 '671-3':[
 ['Targum Onkelos','Targum Onkelos zu Genesis 49,1','Jakob ruft seine Söhne zusammen. Er will ihnen sagen, was ihnen „am Ende der Tage“ begegnen wird.'],
 ['Targum Jeruschalmi I','Targum Jeruschalmi I zu Genesis 49,1','Für die Zeitangabe verwendet dieser Targum dieselben aramäischen Worte wie Onkelos.']],
 '671-4':[
 ['Targum Onkelos','Targum Onkelos zu Numeri 24,14','Bileam kündigt an, was das eine Volk dem anderen am Ende der Tage tun wird.'],
 ['Targum Jeruschalmi I','Targum Jeruschalmi I zu Numeri 24,14','Die zweite Fassung folgt weiter unten unter b. Sie betont das letzte Ende der Tage.']],
 '671-5':[
 ['Targum Onkelos','Targum Onkelos zu Deuteronomium 31,29','Mose kündigt Israel Unheil für das Ende der Tage an.'],
 ['Targum Jeruschalmi I','Targum Jeruschalmi I zu Deuteronomium 31,29','Der Targum erweitert die Wendung zu „am Ende aller Tage“.']],
 '671-6':[['Targum zu Micha','Targum zu Micha 4,1','Als weitere Belege für die Zeitangabe nennen Strack und Billerbeck die Targumim zu Micha 4,1 und Jesaja 2,2.']],
 '671-7':[
 ['Targum Jeruschalmi II','Targum Jeruschalmi II zu Genesis 3,15','Am letzten Ende der Tage, zur Zeit des Königs Messias, werden die Menschen Frieden schließen.'],
 ['Targum Jeruschalmi I','Targum Jeruschalmi I zu Genesis 3,15','Die Wendung „am Ende“ wird durch die Tage des Königs Messias näher bestimmt.']],
 '671-8':[['Targum','Targum Jeruschalmi I zu Numeri 24,14','Die angekündigte Herrschaft über das andere Volk wird auf das letzte Ende der Tage bezogen.']],
 '671-9':[['Midrasch','Midrasch zum Hohelied 1,8 (89 b)','Der Midrasch bietet eine kürzere Wendung für das allerletzte Ende der Tage.']],
 '689-9':[
 ['Mischna','Mischna, Traktat Joma 8,9','Die Diskussion über die Grenzen der Umkehr ist bei Matthäus 4,17 auf I,171 wiedergegeben.'],
 ['Jesus Sirach','Jesus Sirach 5,4–7','Jesus Sirach warnt davor, die Umkehr aufzuschieben und auf die Nachsicht Gottes zu spekulieren.']],
 '690-2':[['Midrasch','Midrasch zu Psalm 1 § 22 (12 b)','Rabbi Pinechas beschreibt einen Menschen, der so in Sünden verstrickt ist, dass er nicht mehr umkehren kann.']],
 '690-4':[['Tosefta','Tosefta, Traktat Joma 5,11 (191)','Wer viele zur Sünde verführt, soll durch eigene Umkehr den Folgen nicht entgehen, während seine Schüler sie tragen.']],
 '690-7':[['Babylonischer','Babylonischer Talmud, Traktat Bava Batra 15 b','Rabbi Jochanan liest Hiob 1,14 als Hinweis, dass Hiob schon in dieser Welt etwas von der künftigen Welt erfahren hat.']],
 '690-8':[['Babylonischer','Babylonischer Talmud, Traktat Bava Batra 16 b','Abraham, Isaak und Jakob erhielten nach der Baraita schon zu Lebzeiten einen Vorgeschmack der künftigen Welt.']],
 '690-9':[['Pesiqta','Pesiqta 65 b','Die Auslegung von Hiob 1,14 deutet die Szene mit den Rindern und Eselinnen als Vorgeschmack der zukünftigen Welt.']],
 '692-9':[['Josephus','Josephus, Jüdische Altertümer 1,10,2','Josephus deutet Melchisedeks Namen als „gerechter König“ und bringt seine Gerechtigkeit mit dem Priesteramt in Verbindung.']],
 '692-10':[['Philo','Philo, Legis allegoriae 3,25','Der Kommentar zitiert Philos Deutung von Salem als Frieden unten unter C, β.']],
 '692-11':[['Targum','Targum Jeruschalmi I zu Genesis 14,18','Der Targum setzt Melchisedek mit Sem, dem Sohn Noahs, gleich und nennt ihn König von Jerusalem.']],
 '693-2':[['Genesis','Genesis Rabba 43 (26 d,18)','Schalem gilt als ein Ort, der seine Bewohner gerecht macht. So erklärt der Midrasch den Namen Melchisedek.']],
 '693-4':[['Genesis','Genesis Rabba 56 (36 a,44)','Schon als Jerusalem noch Schalem hieß, hatte Gott dort dem Midrasch zufolge eine Hütte, in der er betete.']],
 '693-5':[['Midrasch','Midrasch zu Psalm 76 § 3 (171 a)','Gott betet zunächst um den Erhalt des Heiligtums und nach seiner Zerstörung um die Umkehr seiner Kinder und den Wiederaufbau.']],
 '693-7':[['Philo','Philo, Legis allegoriae 3,25','Philo versteht Salem als Frieden und Melchisedek als „gerechter König“.']],
 '693-9':[['Genesis','Genesis Rabba 43 (26 d)','Der Midrasch liest „schalem“ als „vollkommen“ und deutet dies auf die Überlieferung, Melchisedek sei beschnitten geboren worden.']],
 '704-4':[
 ['Septuaginta','Septuaginta zu Jeremia 31,32','Der Kommentar verweist für den Vergleich der Fassungen auf Römer 2,15 A auf III,89.'],
 ['Targum','Targum zu Jeremia 31,32','Die aramäische Fassung wird zusammen mit der griechischen bei Römer 2,15 A angeführt.'],
 ['Midrasch','Midrasch zu Kohelet 2,1 (12 b)','Der Parallelbeleg steht bei Römer 2,15 A auf III,89 in Anmerkung a.']],
 '704-5':[
 ['Pesiqta','Pesiqta 107 a','In der kommenden Zeit lehrt Gott selbst jeden Israeliten die Tora. Was ins Herz geschrieben ist, wird nicht mehr vergessen.'],
 ['Midrasch','Midrasch Tanchuma, Ausgabe Buber, Jitro § 13 (38 b)','Strack und Billerbeck nennen diese Stelle als Parallele zur Auslegung der Pesiqta.']],
 '704-6':[['Jalqut','Jalqut Schimʿoni zu Jeremia 31,33 (2 § 317)','Menschliche Lehrer sind vergänglich. Was Israel künftig aus Gottes eigenem Mund lernt, wird es nie vergessen.']],
 '704-7':[['Midrasch','Midrasch zum Hohelied 1,2 (82 b)','Am Sinai blieb die unmittelbar von Gott gehörte Tora im Herzen. Der Midrasch verbindet die Sehnsucht nach dieser Erfahrung mit der Verheißung Jeremias.']]
};
function sourceTargets(e){const root=document.getElementById('commenttext');if(!root)return[];
 markRawSources(root);
 const selector='.source-title, a.source:not(.ref-fixed), .source-raw';let markers=Array.from(root.querySelectorAll(selector));
 // Beschriftungen fremder Bibelstellen sind keine rabbinischen Quellen.
 markers=markers.filter(el=>!SOURCE_EXCLUDE.test(sourceClean(el.textContent)) && !/Bibelstelle:|Fehlauflösung von Ps/i.test(el.getAttribute('title')||''));
 const out=[];
 // Zuordnung von Originaldruckseiten in einem einzigen linearen Lauf.
 const all=root.querySelectorAll('.orig-page,.page-mark,.source-title,a.source:not(.ref-fixed),.source-raw');let currentPage=e.p;
 const byNode=new Map();for(const el of all){if(el.matches('.orig-page,.page-mark')){let m=(el.id||'').match(/(?:orig|sbpage)-[IV.0-9]+-(\d+)$/);if(m)currentPage=+m[1]}
 else{byNode.set(el,currentPage)}}
 for(const el of markers){const name=sourceClean(el.dataset.sourceTitle||el.textContent).replace(/^Vergleiche\s+/,'');if(name.length<4||name.length>175)continue;
 const tail=sourceAfter(el),next=sourceNextParagraph(el);
 let raw=tail;
 // Wenn nach der Quellenangabe nur die Band-/Blattzahl steht, steht die Aussage im Folgeabsatz.
 const isUnstructured=el.matches('a.source') && !/^[^:]{0,105}:\s*\S/.test(tail);
 const isBareCrossReference=el.matches('.source-raw') && !/^\s*(?:\([^)]{1,35}\)\s*)?:\s*\S/.test(tail);
 if(isUnstructured||isBareCrossReference)raw='';
 else if(!sourceEnough(sourceCutPrefix(raw)) || /^\s*[\d(§]/.test(raw) && raw.length<75)raw=next||raw;
 let citation=sourceCitation(el,name);
 let synopsis=sourceSynopsis(raw,citation,e.b+'/'+e.c+'/'+e.v);
 if(e.b==='hebr' && e.c<=8){
   const code=(el.closest('p')?.id||'').replace('sb-iii12-p','');
   const edited=hebrSourceNotes[code]?.find(([start])=>name.startsWith(start));
   if(edited){citation=edited[1];synopsis={summary:edited[2],mode:'kurz'}}
   else if(synopsis.mode==='excerpt'){
     synopsis.summary=synopsis.summary.replace(/[ (]+\(\.$/,' …').replace(/\s*\(\.$/,' …');
   }
 }
 const order=out.length+1;
 el.id='sb-quelle-'+order;el.classList.add('source-jump-target');el.setAttribute('tabindex','-1');
 const pg=byNode.get(el);out.push({order,title:citation,date:sourceDate(el,name),summary:synopsis.summary,mode:synopsis.mode,page:pg,ref:href(e.b,e.c,e.v)+'/quelle/'+order});
 }
 return out;
}
/* Externe Links gehoeren zum Beleg im Originalkommentar, nicht zur editorischen Uebersicht. */
function sourceSefariaAtCitation(found){
 const root=document.getElementById('commenttext');if(!root)return;
 for(const x of found){
   if(!x.sefaria.length)continue;
   const el=document.getElementById('sb-quelle-'+x.order);if(!el||!root.contains(el))continue;
   // Fremde Links nicht in bestehende Quellenanker verschachteln.
   const outerLink=el.closest('a');const target=outerLink&&root.contains(outerLink)?outerLink:el;
   if(target.nextElementSibling?.classList.contains('comment-sefaria-actions'))continue;
   const holder=document.createElement('span');holder.className='comment-sefaria-actions';
   for(const s of x.sefaria){
     const a=document.createElement('a');a.className='comment-sefaria-link';a.href=s.url;
     a.target='_blank';a.rel='noopener noreferrer';
     a.textContent='Sefaria'+(x.sefaria.length>1?' '+s.label:'');
     a.title=s.reference+' auf Sefaria oeffnen (externe Website)';
     a.setAttribute('aria-label',s.reference+' auf Sefaria oeffnen');holder.appendChild(a);
   }
   target.insertAdjacentElement('afterend',holder);
 }
}
function sourceOverview(e){
 const found=sourceTargets(e).map(x=>({...x,sefaria:sefariaReferences(x.title)}));
 sourceSefariaAtCitation(found);
 const target=document.querySelector('.comment-head');if(!target)return found;
 const panel=document.createElement('section');panel.id='quellenuebersicht';panel.className='editorial-overview';panel.setAttribute('aria-labelledby','quellenheading');
 let h='<div class="overview-eyebrow">Editorische Orientierung · Volker Grunert</div><h2 id="quellenheading">Quellen auf einen Blick</h2>';
 if(!found.length){panel.innerHTML=h+'<p class="overview-empty">Für diesen Kommentarabschnitt sind noch keine einzeln erschlossenen Quellenbelege verfügbar. Der historische Kommentar ist unmittelbar darunter lesbar.</p>';target.parentNode.insertBefore(panel,target);return found;}
 h+='<p class="overview-intro">Strack–Billerbeck verknüpfen diesen Bibelvers mit folgenden in der Kommentaransicht nachweisbaren Quellen. Der Kurzinhalt folgt der Wiedergabe im historischen Werk.</p>';
 const card=x=>'<tr><td class="overview-ref"><a href="'+x.ref+'" aria-label="Zur Quellenstelle: '+H(x.title)+'">'+H(x.title)+'</a><small>'+H(x.date)+(x.page?' · Druckseite '+x.page:'')+'</small></td><td class="overview-summary">'+H(x.summary)+'</td><td class="overview-go"><a href="'+x.ref+'" title="Die genaue Erwähnung im Kommentar öffnen">Zur Stelle&nbsp;↘</a></td></tr>';
 const table=rows=>'<div class="overview-table-wrap"><table class="overview-table"><thead><tr><th scope="col">Quelle und Einordnung</th><th scope="col">Kurzinhalt</th><th scope="col">Beleg</th></tr></thead><tbody>'+rows.map(card).join('')+'</tbody></table></div>';
 const visible=found.slice(0,8),more=found.slice(8);
 h+='<p class="overview-count">'+found.length+' Quellenbeleg'+(found.length===1?'':'e')+' in diesem Kommentarabschnitt</p>'+table(visible);
 if(more.length)h+='<details class="overview-more"><summary>Weitere '+more.length+' Beleg'+(more.length===1?'':'e')+' anzeigen</summary>'+table(more)+'</details>';
 if(found.some(x=>x.mode==='open'))h+='<p class="overview-note">Einzelne Kurzinhaltseinträge bleiben zurückhaltend, wenn die OCR-Lesung oder der Belegkontext keine sichere Zusammenfassung zulaesst.</p>';
 h+='<p class="overview-note">„Zur Stelle“ führt direkt zur Nennung im historischen Kommentar. Externe Sefaria-Links befinden sich ausschliesslich unmittelbar am jeweiligen Quellenbeleg im Kommentartext. Bei unklaren Quellenangaben wird kein externer Link angezeigt. Datierungen beziehen sich auf die Sammlungen, nicht notwendig auf die angefuehrte Tradition.</p>';
 panel.innerHTML=h;target.parentNode.insertBefore(panel,target);return found;
}
function sourceScroll(n){const el=document.getElementById('sb-quelle-'+n);if(!el)return;
 document.querySelectorAll('.source-jump-target.source-highlight').forEach(x=>x.classList.remove('source-highlight'));
 el.classList.add('source-highlight');el.scrollIntoView({block:'center',behavior:'instant'});el.focus({preventScroll:true});
}

function focusCommentTarget(target) {
 target.tabIndex = -1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start',behavior:'instant'});
}

function printTargetHref(band, page, id) {
 return '#druck/'+band+'/'+page+'/'+encodeURIComponent(id);
}

function applyPrintedOutline(targets, entries) {
 const byId = new Map(entries.map(e=>[e.anchor,e]));
 const lemmas = targets.filter(el=>el.classList.contains('sb-lemma-inline'));
 const grouped = lemmas.length>1;
 for (const el of targets) {
  const item = byId.get(el.id);
  if (!item && !(grouped && lemmas.includes(el))) continue;
  const level = Number(el.dataset.outlineLevel || item?.sectionLevel || 1);
  const title = item?.label || el.querySelector('.sb-lemma-wording')?.textContent.trim() || el.textContent.trim();
  const part = el.querySelector('.verse')?.textContent.trim().match(/ ([A-Z])$/);
  el.dataset.outline = !item && part ? part[1]+'. '+title : title;
  // Open a group only when there are actual children below the heading.
  const next = targets[targets.indexOf(el)+1];
  if (next && Number(next.dataset.outlineLevel || byId.get(next.id)?.sectionLevel || 1) > level) {
   el.dataset.outlineSection = 'true';
  }
  el.dataset.outlineLevel = String(level);
 }
}
function addCommentOutline(comment, band, firstPage, printOutline) {
 const inRevisedText = ':not(.sb-shared-lemma *, .sb-pending-continuation *)';
 const editorial = '[data-outline][id]'+inRevisedText;
 if (printOutline?.length && !comment.querySelector(editorial) &&
     comment.querySelector('.sb-outline-target[id]'+inRevisedText)) {
  const targets = Array.from(comment.querySelectorAll(':is(.sb-lemma-inline,.sb-outline-target)[id]'+inRevisedText));
  applyPrintedOutline(targets, printOutline);
 }
 const editorialCount = comment.querySelectorAll(editorial).length;
 const selector = editorialCount ? editorial : '.sb-lemma-inline[id]'+inRevisedText;
 const targetCount = editorialCount || comment.querySelectorAll(selector).length;
 if (targetCount < (editorialCount ? 1 : 2)) return;
 const outline = document.createElement('nav');
 outline.className = 'sb-comment-outline';
 outline.setAttribute('aria-label', 'Abschnitte im Kommentar');
 const label = document.createElement('div');
 label.className = 'sb-comment-outline-label';
 label.textContent = 'Abschnitte im Kommentar';
 outline.append(label);
 const prefix = 'sbpage-'+band+'-';
 let page = firstPage;
 const lists = [outline], openLevels = [];
 let currentButton;
 const pageMarkers = ':is(.page-mark[id],.orig-page[id])'+inRevisedText;
 for (const target of comment.querySelectorAll(selector+','+pageMarkers)) {
  if (!target.matches(selector)) {
   const number = target.id.slice(prefix.length);
   if (target.id.startsWith(prefix) && /^\d+$/.test(number)) page = Number(number);
   continue;
  }
  const button = document.createElement('button');
  button.type = 'button';
  const wording = target.querySelector('.sb-lemma-wording')?.cloneNode(true);
  wording?.querySelectorAll('.foreign-reading,.sb-druck-glosse').forEach(reading => reading.remove());
  const title = target.dataset.outline || wording?.textContent.trim().replace(/\s*\(\)\s*$/, '') || target.textContent.trim();
  // The first visible item may itself be level 2 or 3. Use printed levels, not the number of open drawers.
  const section = target.hasAttribute('data-outline-section');
  const depth = Number(target.dataset.outlineLevel) || (section ? 1 : 0);
  while (depth && openLevels.length && openLevels.at(-1) >= depth) {
   openLevels.pop();
   lists.pop();
  }
  if (targetCount > 1 && target.hasAttribute('data-outline-section')) {
   const group = document.createElement('details');
   group.className = 'sb-comment-outline-group';
   const summary = document.createElement('summary');
   summary.textContent = title;
   openLevels.push(depth);
   const groupItems = document.createElement('div');
   groupItems.className = 'sb-comment-outline-group-items';
   group.append(summary, groupItems);
   lists.at(-1).append(group);
   lists.push(groupItems);
   button.textContent = 'Zum Abschnitt';
   button.setAttribute('aria-label', 'Zum Abschnitt '+title);
  } else {
   button.textContent = title;
  }
  button.addEventListener('click', () => {
   currentButton?.removeAttribute('aria-current');
   button.setAttribute('aria-current', 'location');
   currentButton = button;
   focusCommentTarget(target);
  });
  const item = document.createElement('span');
  item.className = 'sb-comment-outline-item';
  item.append(button);
  if (page) {
   const locator = document.createElement('a');
   locator.className = 'sb-comment-outline-page';
   locator.href = printTargetHref(band, page, target.id);
   locator.setAttribute('aria-label', title+' · Drucktext '+band+','+page);
   locator.textContent = band+','+page;
   item.append(locator);
  }
  lists.at(-1).append(item);
 }
 comment.before(outline);
}
function renderVerse(e,sourceNo=null){currentKey=e.b+'/'+e.c+'/'+e.v;const token=++currentToken;const book=bookById[e.b];preferredBook=e.b;highlightBook(e.b);side.innerHTML='<h2 class="side-title">Bibelstellen</h2>'+chapterList(e.b,e.c);side.querySelectorAll('a[data-verse]').forEach(a=>a.classList.toggle('active',+a.dataset.verse===e.v));
 const bSel='<select aria-label="Bibelbuch" id="mob-book">'+books.map(b=>'<option value="'+b.id+'" '+(e.b===b.id?'selected':'')+'>'+H(b.label)+'</option>').join('')+'</select>';
 const chSel='<select aria-label="Kapitel" id="mob-chapter">'+Array.from(new Set(indexByBook[e.b].map(x=>x.c))).map(c=>'<option value="'+c+'" '+(c===e.c?'selected':'')+'>Kapitel '+c+'</option>').join('')+'</select>';
 const vsSel='<select aria-label="Vers" id="mob-verse">'+indexByBook[e.b].filter(x=>x.c===e.c).map(x=>'<option value="'+x.v+'" '+(x.v===e.v?'selected':'')+'>Vers '+x.v+'</option>').join('')+'</select>';mobile.innerHTML=bSel+chSel+vsSel;
 crumb.innerHTML=breadcrumb(e);
 const body=findVerseContent(e);let lemma=getLemma(body.html,e.b,e.c,e.v);
 const origin=body.pages.length?book.band+' · S. '+body.pages[0]+(body.pages.length>1?'–'+body.pages[body.pages.length-1]:''):'Studienfassung / Originaldruck';
 const localText=LOCAL_LUTHER[currentKey];const placeholder=localText||lemma||'Der vollständige Wortlaut wird aus der gemeinfreien Lutherbibel von 1912 geladen.';
 const subline=localText?'Lutherbibel 1912 · gemeinfreier Wortlaut, lokal eingebettet.':lemma?'Zum Vergleich zunächst das historische Kommentarlemma; vollständiger Bibeltext wird geladen.':'Vollständiger Bibeltext aus der Lutherfassung 1912 wird geladen.';const kicker=localText?'Bibeltext · Lutherbibel 1912':lemma?'Bibelwort · historisches Kommentarlemma':'Bibeltext · Lutherbibel 1912 wird geladen';
 main.innerHTML='<div class="panel reading"><div class="reading-top"><div class="eyebrow">Neues Testament · '+H(book.label)+'</div><h1>'+H(book.label)+' '+e.c+','+e.v+'</h1><p class="lede">Bibeltext, Quellenübersicht und Kommentar unmittelbar beieinander. Die Quellenangaben führen direkt zu den Belegen.</p>'+pager(e)+'</div><section class="scripture" aria-labelledby="bibkicker"><div class="scripture-kicker" id="bibkicker">'+H(kicker)+'</div><blockquote id="bibverse">'+H(placeholder)+'</blockquote><p class="scripture-note" id="bibnote">'+H(subline)+'</p><a class="tiny-link" href="https://ebible.org/deu1912/" target="_blank" rel="noopener noreferrer">Lutherbibel 1912 · Textquelle</a></section><div class="comment-head"><div class="eyebrow">Strack–Billerbeck</div><h2>Kommentar aus Talmud und Midrasch</h2><p>'+H(origin)+' · Quellenkommentar aus dem historischen Werk</p></div><article class="commentary" id="commenttext">'+(body.html||'<p>Im bisherigen digitalisierten Bestand ist an dieser Stelle noch kein eigener Kommentarabschnitt erschlossen.</p>')+'</article><div class="source-foot">Hermann L. Strack / Paul Billerbeck · Kommentar zum Neuen Testament aus Talmud und Midrasch · digitale Werkstattfassung: Volker Grunert. Die Verszuordnung wird redaktionell fortlaufend verbessert.</div><div class="bottom-pager">'+pager(e)+'</div></div>';
 if(e.b==='rom'&&[2,3].includes(e.c))reuniteWords2(main.querySelector('#commenttext')); if(e.b==='rom'&&[4,5,6,7,8].includes(e.c))reuniteWords3(main.querySelector('#commenttext')); if(e.b==='rom'&&e.c>=9)reuniteWords4(main.querySelector('#commenttext')); if(e.b==='1kor'&&e.c<=9)reuniteWords5(main.querySelector('#commenttext')); if(e.b==='1kor'&&e.c>=10)reuniteWords6(main.querySelector('#commenttext')); if(e.b==='2kor')reuniteWords7(main.querySelector('#commenttext')); if(e.b==='gal')reuniteWords8(main.querySelector('#commenttext')); if(e.b==='eph')reuniteWords9(main.querySelector('#commenttext')); if(['phil','kol','1thess','2thess'].includes(e.b))reuniteWords10(main.querySelector('#commenttext')); if(['1tim','2tim','tit','phlm'].includes(e.b))reuniteWords11(main.querySelector('#commenttext')); if(e.b==='hebr'&&e.c<=8)reuniteWords12(main.querySelector('#commenttext')); if((e.b==='hebr'&&e.c>=9)||['jak','1petr','2petr','1jn','2jn','3jn','jud'].includes(e.b))reuniteWords13(main.querySelector('#commenttext')); if(e.b==='offb')reuniteWords14(main.querySelector('#commenttext')); if(e.b==='rom'&&e.c===1)reuniteWords(main.querySelector('#commenttext')); if(body.kind === 'sourcechecked') addCommentOutline(main.querySelector('#commenttext'), book.band, body.pages[0], body.printOutline);
 const digests=sourceOverview(e);
 if(sourceNo){requestAnimationFrame(()=>sourceScroll(sourceNo));}
 else {window.scrollTo({top:0,behavior:'instant'});}
 loadBible(e.b,e.c,e.v,token,!!lemma)
}
async function loadBible(b,c,v,token,hasLemma){let el=document.getElementById('bibverse'),notice=document.getElementById('bibnote');const book=os[b];if(!book)return;
 try{if(!bibleCache.has(book)){const url='https://raw.githubusercontent.com/midvash/bible-data/main/versions/de/luth1912/books/'+book+'.json';bibleCache.set(book,fetch(url,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Fehler '+r.status);return r.json()}))}
 const data=await bibleCache.get(book);if(token!==currentToken)return;
 const chapter=(data.chapters||[]).find(x=>+x.chapter===c);const verse=chapter?.verses?.find(x=>+x.number===v);
 if(verse?.text){el.textContent=verse.text;document.getElementById('bibkicker').textContent='Bibeltext · Lutherbibel 1912';notice.textContent='Lutherbibel 1912 · gemeinfreier historischer Bibeltext · online geladen. Darunter folgt das Kommentarlemma der Originalausgabe.'}
 else{notice.textContent='Die Lutherfassung 1912 enthält für diese Verszählung derzeit keinen zuordenbaren Eintrag. Angezeigt bleibt das historische Kommentarlemma.'}
 }catch(err){if(token!==currentToken)return;if(LOCAL_LUTHER[b+'/'+c+'/'+v])return;notice.textContent=hasLemma?'Offline-Ansicht: Das historische Kommentarlemma steht hier; für den vollständigen Bibeltext ist bei dieser Werkstattversion eine Internetverbindung nötig.':'Für den vollständigen Bibeltext ist bei dieser Werkstattversion eine Internetverbindung nötig. Der Kommentar darunter ist vollständig lokal enthalten.';console.warn('Bibeltext-Nachladen',err)}
}

function qvLabel(s){return ({pending_text_revision:'Textrevision offen',partially_print_revised:'Einzelbelege am Druck revidiert',inherited_fine_edition:'Vorhandene Feinrevision übernommen',inherited_study_partial:'Vorhandene Studienfassung · Sprachprüfung teilweise offen'})[s]||s}
function qvOrigins(x){const refs=D.crossrefAudit.references;return x.inbound.map(id=>refs.find(r=>r.id===id)).filter(Boolean)}
function qvPrint(band,p,fallback){const x=D.landingPages?.[band+':'+p];if(!x)return fallback;
 const refs=qvOrigins(x),origins=[...new Set(refs.map(r=>r.letter+':'+r.source_page))];
 const label=k=>D.letterEd[k]?.label||k;
 const links=origins.map(t=>{const [k,n]=t.split(':');return '<a href="#druck/III/'+n+'">'+H(label(k))+' · III,'+n+'</a>'}).join(' · ');
 side.innerHTML='<h2 class="side-title">Rückverweise</h2><p class="nav-hint">Diese Druckseite wird hier herangezogen:</p><p class="qv-origin-links">'+links+'</p><p><a href="#querverweise">Alle Verweisziele und Prüfstände</a></p>';
 const checked=x.new_readings.length;
 const revised=!!fallback && !!D.feinrevisionLandingPages?.[band+':'+p];
 return '<aside class="editor-note qv-status"><h3>'+H(revised?'Redaktioneller Paketstand · Einzelprüfungen offen':qvLabel(x.status))+'</h3>'+(checked&&!revised?'<p>'+checked+' Schriftbelege mit lateinischer Umschrift neu am Originaldruck geprüft. Weitere Textprüfung bleibt offen.</p>':'')+'<p><a href="#querverweise">Verweisverzeichnis</a> · '+refs.length+' Nachweis'+(refs.length===1?'':'e')+' aus den bearbeiteten Briefen.</p></aside>'+(revised?fallback:x.html)+'<details class="qv-scan"><summary>Originaldruck '+H(band)+','+p+' zum Vergleichen öffnen</summary><p><button type="button" data-qv-zoom>Scan vergrößern / einpassen</button></p><div class="qv-scan-frame"><img loading="lazy" src="'+x.scan+'" alt="Originaldruck Strack–Billerbeck, Band '+H(band)+', Seite '+p+'"></div></details>';
}
function renderCrossrefs(){++currentToken;currentKey=null;mobile.innerHTML='';crumb.textContent='Werkstatt › Querverweise';side.innerHTML='<h2 class="side-title">Bearbeitungsstand</h2><p class="nav-hint">Direkte Verweisziele aus 2 Kor, 2 Tim, Jak und 1–3 Joh. Implizite Nachweise und unbestimmte Fortsetzungen sind noch nicht vollständig erfasst.</p>';
 const all=Object.values(D.landingPages||{}),counts=D.crossrefAudit.report;
 const labels={pending_text_revision:'Offen',partially_print_revised:'Einzelbelege geprüft',inherited_fine_edition:'Feinrevision übernommen',inherited_study_partial:'Studienfassung übernommen'};
 const rows=all.map(x=>{const refs=qvOrigins(x);const from=[...new Set(refs.map(r=>D.letterEd[r.letter]?.label||r.letter))].join(', ');const detail=refs.map(r=>r.label).join(' · ');return '<tr data-qv-row data-qv-state="'+x.status+'" data-qv-text="'+H((x.band+' '+x.page+' '+from+' '+detail).toLowerCase())+'"><td><a href="#druck/'+x.band+'/'+x.page+'">'+H(x.band)+','+x.page+'</a></td><td>'+H(from)+'<details><summary>'+refs.length+' Nachweis'+(refs.length===1?'':'e')+'</summary><ul>'+refs.map(r=>'<li><a href="#druck/III/'+r.source_page+'">'+H(D.letterEd[r.letter]?.label||r.letter)+' · III,'+r.source_page+'</a>: '+H(r.label)+'</li>').join('')+'</ul></details></td><td>'+H(labels[x.status])+(x.new_readings.length?' · '+x.new_readings.length+' Schriftbelege':'')+'</td></tr>'}).join('');
 main.innerHTML='<div class="panel search-view qv-register"><div class="eyebrow">Redaktion · 12. November 2026 · Verweise aus 2 Kor aktualisiert am 30. Dezember 2026</div><h1>Querverweise der bearbeiteten Briefe</h1><p>'+D.crossrefAudit.references.length+' Nachweise · '+all.length+' Zielseiten · '+counts.new_foreign_units+' im November geprüfte Schriftbelege. Die vollständige Feinrevision aller Zielseiten steht noch aus.</p><div class="qv-filters"><input id="qv-filter" type="search" placeholder="Seite, Brief oder Verweis suchen" aria-label="Verweisziele durchsuchen"><select id="qv-status-filter" aria-label="Prüfstand filtern"><option value="">Alle Prüfstände</option>'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'">'+H(v)+'</option>').join('')+'</select></div><div class="overview-table-wrap"><table class="overview-table"><thead><tr><th>Druckseite</th><th>Verweise aus den Briefen</th><th>Prüfstand</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';window.scrollTo(0,0)
}
function qvFilter(){const q=(document.getElementById('qv-filter')?.value||'').toLowerCase().trim(),state=document.getElementById('qv-status-filter')?.value||'';document.querySelectorAll('[data-qv-row]').forEach(el=>el.hidden=!!((q&&!el.dataset.qvText.includes(q))||(state&&el.dataset.qvState!==state)))}
document.addEventListener('input',ev=>{if(ev.target.id==='qv-filter')qvFilter()});
document.addEventListener('change',ev=>{if(ev.target.id==='qv-status-filter')qvFilter()});
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-qv-zoom]');if(el)el.closest('.qv-scan').classList.toggle('qv-zoom')});

function renderUnindexedVerse(ref) {
 ++currentToken;
 currentKey = null;
 preferredBook = ref.b;
 highlightBook(ref.b);
 const book = bookById[ref.b];
 const title = book.label+' '+ref.c+','+ref.v;
 side.innerHTML = '<h2 class="side-title">Bibelstellen</h2>'+chapterList(ref.b, ref.c);
 mobile.innerHTML = '';
 crumb.textContent = 'Neues Testament › '+title;
 const entries = indexByBook[ref.b] || [];
 const compare = entry => (entry.c - ref.c) || (entry.v - ref.v);
 const previous = entries.findLast(entry => compare(entry) < 0);
 const next = entries.find(entry => compare(entry) > 0);
 const link = (entry, wording) => entry
  ? '<a href="'+href(entry.b, entry.c, entry.v)+'">'+wording+' '+entry.c+','+entry.v+'</a>'
  : '<span></span>';
 main.innerHTML = '<div class="panel reading"><div class="reading-top"><h1>'+H(title)+'</h1>'+
  '<p>Dieser Bibelstelle ist im bisherigen Kommentarindex kein eigener Abschnitt zugeordnet.</p>'+
  '<nav class="pager" aria-label="Benachbarte erschlossene Stellen">'+
  link(previous, '← Vorherige Stelle')+link(next, 'Nächste Stelle')+'</nav></div></div>';
 window.scrollTo(0,0);
}
function renderCurrentRoute(){if(!D)return;if(location.hash.startsWith("#querverweise")){renderCrossrefs();return;}const v=splitRef(location.hash);if(v.type==='verse'||v.type==='source'){const e=idx[v.b+'/'+v.c+'/'+v.v];if(e){renderVerse(e,v.type==='source'?v.n:null);return}renderUnindexedVerse(v);return}
 if(v.type==='druck'){renderPrint(v.band,v.p,v.anchor);return}
 if(v.type==='suche'){renderSearch(v.q);return}
 const first=(!location.hash&&idx["offb/1/4"])||indexByBook.mt[0]||Object.values(idx)[0];if(first)location.replace(href(first.b,first.c,first.v))}
function printOutlineLinks(band, page, anchor, outline, showPage = false) {
 const groups = [];
 const parents = [];
 for (const item of outline) {
  const branch = {item, children:[]};
  const depth = Number(item.sectionLevel) || (item.section ? 1 : 0);
  while (depth && parents.length && parents.at(-1).depth >= depth) parents.pop();
  (parents.at(-1)?.children || groups).push(branch);
  if (item.section) parents.push({depth, children:branch.children});
 }
 const active = item => item.page === page && item.anchor === anchor;
 const hasItemOnPage = showPage && outline.some(item => item.page === page);
 const previousItem = showPage && !hasItemOnPage ? outline.findLast(item => item.page < page) : null;
 const revealed = item => active(item) || item === previousItem || (hasItemOnPage && item.page === page);
 const containsRevealed = branch => revealed(branch.item) || branch.children.some(containsRevealed);
 const link = item => '<a href="'+printTargetHref(band,item.page,item.anchor)+'"'+
  (active(item) ? ' aria-current="location"' : '')+'>'+
  H(item.label)+' · '+H(band)+','+item.page+'</a>';
 const render = branch => {
  const {item, children} = branch;
  if (!children.length) return '<li>'+link(item)+'</li>';
  return '<li><details class="sb-print-outline-section"'+(containsRevealed(branch) ? ' open' : '')+
   '><summary>'+H(item.label)+'</summary><ul><li>'+link(item)+'</li>'+
   children.map(render).join('')+'</ul></details></li>';
 };
 return groups.map(render).join('');
}

function sbRegisterWord(value){
 return String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/[ʿʾ’‘'`]/g,'').trim();
}
function sbRegisterMatches(query){
 const words=sbRegisterWord(query).split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const ranked=[[],[],[]];
 for(const [p,id,term,entry] of D.sbRegister.entries){
  const needle=sbRegisterWord(term), full=sbRegisterWord(entry);
  if(!words.every(w=>full.includes(w)))continue;
  const rank=needle.startsWith(words.join(' '))?0:words.every(w=>needle.includes(w))?1:2;
  ranked[rank].push([p,id,term,entry]);
 }
 return ranked.flat();
}
function sbRegisterFind(q){
 if(!q.trim())return '';
 const list=sbRegisterMatches(q);
 if(!list.length)return '<p>Kein Eintrag gefunden.</p>';
 return '<p>'+list.length+(list.length===1?' Eintrag':' Einträge')+'</p><ol>'+list.map(([p,id,term,entry])=>
  '<li><a href="'+printTargetHref('II',p,id)+'"><span>'+H(entry.length>140?entry.slice(0,137)+'…':entry)+'</span><small>II,'+p+'</small></a></li>').join('')+'</ol>';
}
function sbRegisterMenu(band,p){
 if(band!=='II'||p<854||p>867)return '';
 const letters=Object.keys(D.sbRegister.letters).sort().map(key=>{
  const [page,id]=D.sbRegister.letters[key];
  return '<a href="'+printTargetHref('II',page,id)+'" title="Buchstabe '+key+' · II,'+page+'">'+key+'</a>';
 });
 return '<nav class="sb-register-tools" aria-label="Sach- und Personenverzeichnis"><div class="sb-register-letters">'+letters.join('')+'</div>'+
 '<label for="sb-register-search">In allen '+D.sbRegister.entries.length+' Registereinträgen suchen</label>'+
 '<input type="search" autocomplete="off" id="sb-register-search" placeholder="Stichwort, Name oder Fundstelle" aria-controls="sb-register-results">'+
 '<div id="sb-register-results" aria-live="polite"></div></nav>';
}
function sbRegisterSetup(){
 const input=document.getElementById('sb-register-search');
 if(!input)return;
 const root=document.getElementById('sb-register-results');
 input.addEventListener('input',()=>{root.innerHTML=sbRegisterFind(input.value);root.scrollTop=0;});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=root.querySelector('a');if(a){e.preventDefault();a.click();}}});
}
function sbRegisterBack(band,page){
 const rows=D.sbRegister?.targets?.[band+':'+page];
 if(!rows?.length)return '';
 return '<details class="sb-print-outline sb-register-back"><summary>Registereinträge zu dieser Seite ('+rows.length+')</summary><div>'+
 rows.map(([p,id,term])=>'<a href="'+printTargetHref('II',p,id)+'">'+H(term)+' <small>II,'+p+'</small></a>').join(' ')+'</div></details>';
}

function canonicalPrintAnchor(band, page, anchor) {
 const map = D.feinrevisionAliases?.[band+':'+page];
 return map && Object.prototype.hasOwnProperty.call(map,anchor) ? map[anchor] : anchor;
}
function printBacklinks(band, page, anchor) {
 anchor=canonicalPrintAnchor(band,page,anchor);
 const incoming = D.feinrevisionBacklinks?.[band+':'+page] || [];
 const seen = new Set(), links = [];
 for (const [b,p,id] of incoming) {
  if (anchor && canonicalPrintAnchor(band,page,id) !== anchor) continue;
  const label=b+','+p;
  if (seen.has(label)) continue;
  seen.add(label);
  links.push('<a href="#druck/'+b+'/'+p+'" title="Zur verweisenden Druckseite '+H(label)+'">'+H(label)+'</a>');
 }
 if (!links.length) return '';
 return '<details class="sb-print-outline sb-print-backlinks"><summary>'+
  (anchor ? 'Verweise auf diese Stelle' : 'Verweise auf diese Druckseite')+' ('+links.length+')</summary>'+
  '<div>'+links.join(' ')+'</div></details>';
}

function printVerseNav(band, page, anchor) {
 anchor=canonicalPrintAnchor(band,page,anchor);
 const entries = [];
 for (const [key, range] of Object.entries(D.feinrevisionVerses || {})) {
  const [book, chapter, verse] = key.split('/');
  if (bookById[book]?.band !== band) continue;
  const inRange = includesRevisedPrintPage(range, band, page);
  const group = range.parallelVerses || range.sharedVerses;
  const consecutive = group?.every((number, index) => number === group[0]+index);
  if (consecutive && +verse !== group[0]) continue;
  const lead = range.sharedLead;
  const inLead = lead && page >= lead.page && page <= (lead.endPage ?? lead.page);
  if (inRange || inLead) {
   const label = chapter+','+verse+(consecutive && (!range.parallelVerses || page >= D.feinrevisionVerses[book+'/'+chapter+'/'+group.at(-1)].from) ? '–'+group.at(-1) : '');
   const currentLemma = range.from === page && range.start === anchor;
   const outline = inRange ? range.printOutline : null;
   const currentOutline = outline?.some(item => item.page === page && item.anchor === anchor);
   entries.push({book, chapter:+chapter, verse:+verse, label, currentLemma, currentOutline, outline});
  }
 }
 const backwards=printBacklinks(band,page,anchor)+sbRegisterBack(band,page);
 if (!entries.length && !backwards) return '';
 entries.sort((a,b) => a.book.localeCompare(b.book) || a.chapter-b.chapter || a.verse-b.verse);
 const links = entries.map(({book, chapter, verse, label, currentLemma, currentOutline}) =>
  '<a href="'+href(book, chapter, verse)+'"'+(currentLemma || currentOutline ? ' aria-current="location"' : '')+
  '>'+H(bookById[book].label)+' '+label+'</a>');
 const isCurrent = item => item.page === page && item.anchor === anchor;
 const outlines = entries.filter(entry => entry.outline?.length).map(({book, label, currentLemma, outline}) => {
  const showPage = !anchor && entries.length === 1;
  return '<details class="sb-print-outline"'+(currentLemma || outline.some(isCurrent) || showPage ? ' open' : '')+
   '><summary>Gliederung zu '+H(bookById[book].label)+' '+label+'</summary><ol>'+
   printOutlineLinks(band,page,anchor,outline,showPage)+'</ol></details>';
 });
 return '<nav class="sb-print-verse-nav" aria-label="Versansichten zu dieser Druckseite">'+
  links.join('')+outlines.join('')+backwards+'</nav>';
}


function essayNavigation(essays) {
 if (!essays.length) return '';
 return '<nav class="sb-essay-nav" aria-label="Eigenständige Druckabschnitte">'+
  essays.map(({band,from,to,start,title,lastContentPage,printOutline}) => {
   const last = lastContentPage ?? to;
   const lead = '<a href="'+printTargetHref(band,from,start)+'">'+H(title)+' · '+H(band)+','+from+
    (last === from ? '' : '–'+last)+'</a>';
   if (!printOutline?.length) return lead;
   return lead+'<details><summary>Gliederung · '+printOutline.length+' Abschnitte</summary>'+
    printOutline.map(e => '<a data-level="'+Number(e.sectionLevel || 2)+'" href="'+printTargetHref(band,e.page,e.anchor)+'">'+
     H(band)+','+e.page+' · '+H(e.label)+'</a>').join('')+'</details>';
  }).join('')+'</nav>';
}
function printEssayNav(band, page) {
 const shown = (D.feinrevisionEssays || []).filter(essay =>
  essay.band === band && essay.from <= page && page <= (essay.lastContentPage ?? essay.to));
 const related = shown.flatMap(e => e.beforeVerse && page < e.to ? [e.beforeVerse] : []);
 return essayNavigation(shown) + (related.length
  ? '<div class="sb-editorial-locator">Zum anschließenden Kommentar · '+related.map(sharedVerseLink).join(' · ')+'</div>' : '');
}
function adjacentPrintLinks(band,p){
 const adjacent = (n,title)=>pageSec[band+':'+n]===undefined?'':'<a href="#druck/'+band+'/'+n+'">'+title+'</a>';
 return adjacent(p-1,'← Vorherige Seite')+adjacent(p+1,'Nächste Seite →');
}
function renderPrint(band,p,anchor){const next=D.feinrevisionFollowing?.[band+':'+p]?.[anchor];if(typeof next==='string'){p=+p+1;anchor=next;}anchor=canonicalPrintAnchor(band,p,anchor);++currentToken;mobile.innerHTML='';side.innerHTML='<h2 class="side-title">Originaldruck</h2><p class="nav-hint">Diese Ansicht zeigt die ausgewählte Druckseite im fortlaufenden Bandtext.</p>';crumb.textContent='Originaldruck · Band '+band+' · Seite '+p;let body=(band==='III'&&p>=776&&p<=779)?singlePage(band,p,'joh'):(band==='III'&&p>=495&&p<=534)?singlePage(band,p,'2kor'):(band==='III'&&p>=751&&p<=761)?singlePage(band,p,'jak'):singlePage(band,p);body=qvPrint(band,p,body);main.innerHTML='<div class="panel reading"><div class="reading-top"><div class="eyebrow">Originaldruckseite</div><h1>Band '+H(band)+' · Seite '+p+'</h1><p class="lede">Historische Seitenzählung zum Nachschlagen</p><div class="pager">'+adjacentPrintLinks(band,p)+'</div>'+printVerseNav(band,p,anchor)+printEssayNav(band,p)+sbRegisterMenu(band,p)+'</div><div class="commentary">'+(body||'<p>Diese Seite wurde in der Werkstattdatei nicht gefunden.</p>')+'</div></div>';sbRegisterSetup();const target=anchor&&document.getElementById(anchor);if(target&&main.contains(target))focusCommentTarget(target);else window.scrollTo(0,0)}
function renderSearch(q){++currentToken;currentKey=null;side.innerHTML='<h2 class="side-title">Suche</h2><p class="nav-hint">Volltextsuche im historischen Kommentar über alle fünf Bandteile.</p>';mobile.innerHTML='';crumb.textContent='Neues Testament › Volltextsuche';main.innerHTML='<div class="panel search-view"><h1>Im Kommentar suchen</h1><p>Suchbegriffe, Traktattitel, Namen oder Bibelstellen. Ergebnisse verweisen direkt auf den Originaldruck.</p><form class="search-form" id="sform"><input id="sq" type="search" aria-label="Suchbegriff" placeholder="z. B. Pharisäer, Ketubbot, Sabbat" value="'+H(q)+'" autofocus><button type="submit">Suchen</button></form><div id="results"></div></div>';if(q)runSearch(q);window.scrollTo(0,0)}
function runSearch(q){
 // Gleiche Suchform für typografische Varianten desselben Auszeichnungszeichens.
 const foldTypography=t=>t.replace(/[‐‑]/gu,'-').replace(/’/gu,"'").replace(/[\u00A0\u202F]/gu,' ');
 const x=foldTypography(q.toLocaleLowerCase('de').trim()),box=document.getElementById('results');
 if(!box)return;
 if(x.length<2){box.innerHTML='<p class="empty-message">Bitte mindestens zwei Zeichen eingeben.</p>';return}
 // Nur der Suchschlüssel wird vereinfacht. Der Auszug stammt immer aus dem Drucktext.
 const other=/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(x);
 const fold=t=>foldTypography(t).normalize('NFD')
  .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/gu,'')
  .replace(/(\p{Script=Greek})\p{M}+/gu,'$1').replace(/ς/g,'σ').normalize('NFC');
 const key=other?fold(x):x;
 if(key.length<2){box.innerHTML='<p class="empty-message">Bitte mindestens zwei Buchstaben eingeben.</p>';return}
 const cache=other?(runSearch.keys??=new WeakMap()):null;
 // Nur eine vollständige Stellenangabe wird als solche gesucht.
 // Für jedes Buch gelten der Navigationsname, die Kurzform und Druckvarianten.
 function resolveBibleSearch(){
  const m=x.match(/^(?:([1-3])\s*\.?\s*)?(\p{L}+)\.?\s*([1-9]\d{0,2})\s*[,:]\s*([1-9]\d{0,2})$/u);
  if(!m)return null;
  const extra={mt:['matth'],mk:['mc'],lk:['lc','luk'],jn:['joh'],apg:['act'],
   rom:['röm','roem','roemer'],phlm:['phm'],hebr:['heb'],petr:['pet','pt'],offb:['off','apk']};
  const [,ordinal,word,c,v]=m;
  for(const book of D.bibnav?.books||[]){
   if(book.id.match(/^[1-3]/)?.[0]!==ordinal)continue;
   const base=book.id.replace(/^[1-3]/,'');
   const name=book.label.toLocaleLowerCase('de').replace(/^[1-3]\s*\.?\s*/,'');
   const forms=[base,name,...(extra[base]||[])].filter(s=>/^\p{L}+$/u.test(s));
   if(!forms.includes(word))continue;
   // Nur geprüfte Namen und Ziffern gelangen in den regulären Ausdruck.
   const pattern=new RegExp('(?:'+forms.join('|')+')\\.?\\s*'+c+'\\s*[,:]\\s*'+v+'(?!\\d)','giu');
   const entry=D.feinrevisionVerses?.[book.id+'/'+c+'/'+v];
   const start=entry?.from,anchor=entry?.start;
   function locate(text){
    for(const hit of text.matchAll(pattern)){
     const left=text.slice(0,hit.index);
     const nr=(ordinal||base==='jn')&&/([1-3])\s*\.?\s*$/u.exec(left);
     if(ordinal){
      if(nr&&nr[1]===ordinal&&!/[\p{L}\p{N}_]$/u.test(left.slice(0,nr.index)))return nr.index;
      continue;
     }
     if(!nr&&!/[\p{L}\p{N}_]$/u.test(left))return hit.index;
    }
    return -1;
   }
   return {locate,band:book.band,start,anchor,label:book.label+' '+c+','+v};
  }
  return null;
 }
 const ref=other?null:resolveBibleSearch();
 let n=0,s=[];
 for(const row of D.index){
  const [band,p,t]=row,plain=String(t||'');
  let i;
  if(ref)i=ref.locate(plain);
  else if(!other)i=foldTypography(plain.toLocaleLowerCase('de')).indexOf(x);
  else{
   let norm=cache.get(row);
   if(norm===undefined){
    norm=/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(plain)?fold(plain.toLocaleLowerCase('de')):'';
    cache.set(row,norm);
   }
   i=norm.indexOf(key);
   if(i>=0){
    // Länge des entsprechenden Präfixes im Original, auch bei mehreren Vokalzeichen.
    let lo=i,hi=plain.length;
    while(lo<hi){
     const mid=(lo+hi)>>1;
     if(fold(plain.slice(0,mid).toLocaleLowerCase('de')).length>i)hi=mid;
     else lo=mid+1;
    }
    i=Math.max(0,lo-1);
   }
  }
  const joined=D.feinrevisionPageJoins?.[band+':'+p];
  const across=joined && joined.toLocaleLowerCase('de').includes(x);
  // Der gedruckte Lemmakopf nennt oft nur die Zahlen, ohne Buchnamen.
  const opening=ref&&ref.band===band&&ref.start===p;
  if(i<0&&!across&&!opening)continue;
  n++;

  const text=i<0?'':H(plain.slice(Math.max(0,i-100),Math.min(plain.length,i+140)));
  const title='Band '+H(band)+' · Originalseite'+(across?'n '+p+'–'+(+p+1):' '+p);
  const label=opening?'<small>'+H(ref.label)+' · Kommentaranfang</small>':across?'<small>'+H(joined)+' · am Seitenwechsel getrennt</small>':'';
  const jump=opening&&ref.anchor?'/'+encodeURIComponent(ref.anchor):'';
  s[opening?'unshift':'push']('<a class="search-result" href="#druck/'+H(band)+'/'+p+jump+'"><strong>'+title+'</strong>'+label+
         (text?'<span>'+text+'</span>':'')+'<small>Originalseite öffnen</small></a>');
 }
 let shown=0;
 const more=document.createElement('button');
 more.type='button';
 more.className='sb-search-more';
 const addResults=()=>{
  const upto=Math.min(shown+75,s.length);
  const old=shown;
  more.remove();
  box.insertAdjacentHTML('beforeend',s.slice(shown,upto).join(''));
  shown=upto;
  if(shown<n){
   more.textContent='Weitere '+Math.min(75,n-shown)+' anzeigen';
   box.append(more);
  }
  if(old)box.querySelectorAll('a.search-result')[old]?.focus({preventScroll:true});
 };
 more.addEventListener('click',addResults);
 box.innerHTML='<p>'+n+' passende Druckseiten</p>';
 addResults();
}
function goBook(book){const list=indexByBook[book];if(list?.length)location.hash=href(book,list[0].c,list[0].v)}
function goChapter(book,chapter){const list=indexByBook[book];const first=list?.find(x=>x.c===chapter);if(first)location.hash=href(book,first.c,first.v)}
document.addEventListener('click',ev=>{const btn=ev.target.closest('button');if(btn?.dataset.chapter){const cur=splitRef(location.hash);if(cur.type==='verse')goChapter(cur.b,+btn.dataset.chapter)}
 const a=ev.target.closest('a[href]');if(!a)return;const href0=a.getAttribute('href')||'';
 if(href0.startsWith('#suche?q=')){ev.preventDefault();location.hash='#suche?q='+href0.slice(9);return}
});
document.addEventListener('change',ev=>{if(ev.target.id==='mob-book')goBook(ev.target.value);else if(ev.target.id==='mob-chapter'){const cur=splitRef(location.hash);if(cur.type==='verse')goChapter(cur.b,+ev.target.value)}else if(ev.target.id==='mob-verse'){const cur=splitRef(location.hash);if(cur.type==='verse')location.hash=href(cur.b,cur.c,+ev.target.value)}});
document.addEventListener('submit',ev=>{if(ev.target.id==='sform'){ev.preventDefault();const q=document.getElementById('sq')?.value.trim();const h='#suche?q='+encodeURIComponent(q||'');if(location.hash===h)route();else location.hash=h}});
document.addEventListener('keydown',ev=>{if(ev.altKey&&ev.key==='ArrowRight'){const e=idx[currentKey];const n=e&&prevNext(e).next;if(n){ev.preventDefault();location.hash=href(n.b,n.c,n.v)}}if(ev.altKey&&ev.key==='ArrowLeft'){const e=idx[currentKey];const p=e&&prevNext(e).prev;if(p){ev.preventDefault();location.hash=href(p.b,p.c,p.v)}}});
window.addEventListener('hashchange',route);

const webData = {"core":"sb088-c92b312b-kern.json.gz","sections":{"I":"sb088-c92b312b-band-I.json.gz","II":"sb088-c92b312b-band-II.json.gz","III":"sb088-c92b312b-band-III.json.gz","IV.1":"sb088-c92b312b-band-IV-1.json.gz","IV.2":"sb088-c92b312b-band-IV-2.json.gz"},"landing":{"I":"sb088-c92b312b-querverweise-I.json.gz","II":"sb088-c92b312b-querverweise-II.json.gz","III":"sb088-c92b312b-querverweise-III.json.gz"},"search":"sb088-c92b312b-suchindex.json.gz","archive":"sb088-c92b312b-redaktionsdaten.json.gz"};
const requests=new Map(), readyBands=new Set(), readyLandings=new Set();
let searchReady=false, routeCount=0;
async function fetchJSON(name){
 if(!requests.has(name)) requests.set(name,(async()=>{
  const res=await fetch('./'+name); if(!res.ok)throw Error('Datei '+name+' konnte nicht geladen werden ('+res.status+').');
  const bytes=new Uint8Array(await res.arrayBuffer());
  if(bytes[0]===31 && bytes[1]===139){
   if(!window.DecompressionStream)throw Error('Bitte einen aktuellen Browser verwenden.');
   return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }
  return JSON.parse(new TextDecoder().decode(bytes));
 })().catch(err=>{requests.delete(name);throw err;}));
 return requests.get(name);
}
async function ensureBand(band){
 if(readyBands.has(band)||!webData.sections[band])return;
 const shard=await fetchJSON(webData.sections[band]);
 for(const [i,html] of Object.entries(shard))D.sections[+i].html=html;
 readyBands.add(band);requests.delete(webData.sections[band]);
}
async function ensureLandings(band){
 if(readyLandings.has(band)||!webData.landing[band])return;
 const shard=await fetchJSON(webData.landing[band]);
 for(const [key,data] of Object.entries(shard))Object.assign(D.landingPages[key],data);
 readyLandings.add(band);requests.delete(webData.landing[band]);
}
async function ensureSearch(){
 if(searchReady)return;D.index=await fetchJSON(webData.search);searchReady=true;requests.delete(webData.search);
}
function showWebLoading(label){
 main.innerHTML='<div class="panel search-view" role="status" aria-live="polite"><p>'+H(label)+'</p><progress aria-label="Lade Datenbestand"></progress></div>';
}
function showWebError(err,retry){
 main.innerHTML='<div class="panel search-view"><h1>Die Online-Edition konnte nicht fertig geladen werden.</h1><p>'+H(err.message||err)+'</p><button type="button" id="web-retry">Erneut versuchen</button></div>';
 document.getElementById('web-retry').addEventListener('click',retry,{once:true});console.error(err);
}
async function route(){
 if(!D)return;
 const token=++routeCount, hash=location.hash;
 try{
  if(!hash.startsWith('#querverweise')){
   const v=splitRef(hash);
   if(v.type==='verse'||v.type==='source'){
    const e=idx[v.b+'/'+v.c+'/'+v.v];
    if(e&&!readyBands.has(e.band)){showWebLoading('Band '+e.band+' wird geladen …');await ensureBand(e.band);}
   }else if(v.type==='druck'){
    const shifted=D.feinrevisionFollowing?.[v.band+':'+v.p]?.[v.anchor];
    const page=typeof shifted==='string'?v.p+1:v.p;
    const needL=!!D.landingPages?.[v.band+':'+page]&&!readyLandings.has(v.band);
    if(!readyBands.has(v.band)||needL){showWebLoading('Originaldruck Band '+v.band+' wird geladen …');await Promise.all([ensureBand(v.band),needL?ensureLandings(v.band):Promise.resolve()]);}
   }else if(v.type==='suche'&&v.q&&!searchReady){showWebLoading('Volltextsuchindex wird geladen …');await ensureSearch();}
  }
  if(token===routeCount&&hash===location.hash)renderCurrentRoute();
 }catch(err){if(token===routeCount&&hash===location.hash)showWebError(err,route);}
}
async function boot(){try{
 showWebLoading('Navigation und Textregister werden geladen …');D=await fetchJSON(webData.core);requests.delete(webData.core);build();bookList();await route();
 }catch(err){showWebError(err,boot);}}boot();
})();

(()=>{
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-jump]');if(!a||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button!==0)return;
 const t=document.getElementById(a.dataset.jump);if(!t)return;
 e.preventDefault();t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'start'});
});
})();
