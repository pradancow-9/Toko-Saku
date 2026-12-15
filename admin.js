const TABS=[['ringkasan','Ringkasan'],['produk','Produk'],['pesanan','Pesanan'],['pengeluaran','Pengeluaran'],['artikel','Artikel'],['toko','Pengaturan Toko']];
const ECAT=['Bahan Baku','Kemasan','Ongkir','Operasional','Lainnya'];
let tab='ringkasan',per='month',cf='',ct='';
const sess=()=>sessionStorage.getItem('ts_login')==='1';
function gate(){const s=sess();$('#login').hidden=s;$('#app').hidden=!s;$('#out').hidden=!s;if(s)show()}
$('#in').onclick=()=>{sessionStorage.setItem('ts_login','1');gate()};
$('#out').onclick=()=>{sessionStorage.removeItem('ts_login');gate()};
function range(){const t=today();if(per==='today')return[t,t];if(per==='week')return[off(-6),t];if(per==='month')return[t.slice(0,8)+'01',t];return[cf||'0000-00-00',ct||'9999-12-31']}
const inR=d=>{const[a,b]=range();return !!d&&d>=a&&d<=b};
function form(title,F,v,onSave){const d=$('#dlg');
d.innerHTML=`<form><h2>${esc(title)}</h2>${F.map(f=>`<label>${f.l}${f.t==='textarea'?`<textarea name="${f.k}" ${f.r?'required':''} maxlength="1000">${esc(v[f.k])}</textarea>`:f.t==='select'?`<select name="${f.k}">${f.o.map(o=>`<option value="${esc(o[0])}"${String(v[f.k]??'')===String(o[0])?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`:`<input name="${f.k}" type="${f.t==='url'?'text':f.t||'text'}" value="${esc(v[f.k])}" ${f.r?'required':''} maxlength="200" ${f.t==='number'?'min="0" step="1"':''}>`}</label>`).join('')}<p id="err" role="alert"></p><div class="row"><button class="btn">Simpan</button><button type="button" class="btn ghost" id="cx">Batal</button></div></form>`;
d.querySelector('#cx').onclick=()=>d.close();
d.querySelector('form').onsubmit=e=>{e.preventDefault();const o={};
for(const f of F){let x=e.target[f.k].value.trim();
if(f.t==='number'){x=Math.floor(Number(x||0));if(!(x>=0)){return err(f.l+' harus angka ≥ 0')}if(f.min&&x<f.min)return err(f.l+' minimal '+f.min)}
if(f.t==='url'&&x&&!safeUrl(x))return err('URL harus diawali https://');
o[f.k]=x}
const m=onSave(o);if(m)return err(m);d.close();show()};
d.showModal()}
const err=m=>{$('#err').textContent=m};
const ok=m=>confirm(m);
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const tot=o=>sum(o.items,i=>i.price*i.qty);
const views={
ringkasan(){const[a,b]=range();const inc=sum(DB.orders.filter(o=>inR(o.paidDate)),o=>o.total),exp=sum(DB.expenses.filter(e=>inR(e.date)),e=>e.amount);
const unp=DB.orders.filter(o=>!o.paidDate);const by={};DB.expenses.filter(e=>inR(e.date)).forEach(e=>by[e.cat]=(by[e.cat]||0)+e.amount);
return`<div class="bar"><select id="per" aria-label="Periode">${[['today','Hari ini'],['week','Minggu ini'],['month','Bulan ini'],['custom','Rentang kustom']].map(x=>`<option value="${x[0]}"${per===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select>${per==='custom'?`<input type="date" id="cf" value="${cf}" aria-label="Dari"><input type="date" id="ct" value="${ct}" aria-label="Sampai">`:''}</div>
<div class="grid g4"><div class="card"><span class="muted">Pemasukan</span><div class="num">${rp(inc)}</div></div><div class="card"><span class="muted">Pengeluaran</span><div class="num">${rp(exp)}</div></div><div class="card olive"><span>Selisih Kas</span><div class="num">${rp(inc-exp)}</div></div><div class="card"><span class="muted">Pesanan Belum Dibayar</span><div class="num">${unp.length}</div><span class="muted">${rp(sum(unp,o=>o.total))}</span></div></div>
<h2 style="margin-top:1.5rem">Pengeluaran per kategori</h2><div class="card">${Object.entries(by).map(([k,v])=>`<div class="item"><span>${esc(k)}</span><b>${rp(v)}</b></div>`).join('')||'<p>Belum ada pengeluaran pada periode ini.</p>'}</div>`},
produk(){return head('Produk','add','Tambah Produk')+list(DB.products,p=>`<div><b>${esc(p.name)}</b> <span class="tag ${p.avail?'ok':'no'}">${p.avail?'Tersedia':'Habis'}</span><br><span class="muted">${esc(p.cat)} · ${rp(p.price)}</span></div>`,'')},
pesanan(){return head('Pesanan','add','Catat Pesanan')+list([...DB.orders].sort((a,b)=>b.date.localeCompare(a.date)),o=>`<div><b>${esc(o.customer)}</b> · ${fd(o.date)}<br><span class="muted">${o.items.map(i=>esc(i.qty+'× '+i.name)).join(', ')}</span><br><b>${rp(o.total)}</b> <span class="tag ${o.paidDate?'ok':'no'}">${o.paidDate?'Lunas · '+fd(o.paidDate):'Belum Dibayar'}</span></div>`,o=>o.paidDate?'':`<button class="btn sm" data-a="pay" data-i="${o.id}">Tandai Lunas</button>`)},
pengeluaran(){return head('Pengeluaran','add','Tambah Pengeluaran')+list([...DB.expenses].sort((a,b)=>b.date.localeCompare(a.date)),e=>`<div><b>${rp(e.amount)}</b> · ${esc(e.cat)}<br><span class="muted">${fd(e.date)} ${esc(e.note)}</span></div>`,'')},
artikel(){return head('Artikel','add','Tulis Artikel')+list(DB.posts,p=>`<div><b>${esc(p.title)}</b> <span class="tag ${p.status==='published'?'ok':''}">${p.status==='published'?'Terbit':'Draf'}</span><br><span class="muted">${fd(p.date)}</span></div>`,'')},
toko(){const s=DB.store;return`<h2>Pengaturan Toko</h2><div class="card"><p><b>${esc(s.name)}</b></p><p>${esc(s.desc)}</p><p>WhatsApp: ${esc(s.wa||'belum diatur')}</p><button class="btn" data-a="store">Ubah</button> <button class="btn ghost" data-a="reset">Reset Data Demo</button></div>`}};
const head=(t,a,l)=>`<div class="row" style="justify-content:space-between"><h2>${t}</h2><button class="btn" data-a="${a}">${l}</button></div>`;
const list=(arr,row,extra)=>`<div class="card">${arr.map(x=>`<div class="item">${row(x)}<div class="row">${typeof extra==='function'?extra(x):''}<button class="btn sm ghost" data-a="edit" data-i="${x.id}">Ubah</button><button class="btn sm ghost" data-a="del" data-i="${x.id}">Hapus</button></div></div>`).join('')||'<p>Belum ada data.</p>'}</div>`;
const COL={produk:'products',pesanan:'orders',pengeluaran:'expenses',artikel:'posts'};
const FORMS={
produk:()=>[{k:'name',l:'Nama',r:1},{k:'cat',l:'Kategori',r:1},{k:'desc',l:'Deskripsi',t:'textarea'},{k:'price',l:'Harga (Rp)',t:'number',r:1},{k:'img',l:'URL gambar (https, opsional)',t:'url'},{k:'avail',l:'Ketersediaan',t:'select',o:[['1','Tersedia'],['0','Habis']]}],
pengeluaran:()=>[{k:'date',l:'Tanggal',t:'date',r:1},{k:'cat',l:'Kategori',t:'select',o:ECAT.map(c=>[c,c])},{k:'amount',l:'Jumlah (Rp)',t:'number',r:1,min:1},{k:'note',l:'Catatan'}],
artikel:()=>[{k:'title',l:'Judul',r:1},{k:'content',l:'Isi',t:'textarea',r:1},{k:'status',l:'Status',t:'select',o:[['draft','Draf'],['published','Terbit']]}]};
function orderFields(){const po=[['','— pilih produk —'],...DB.products.map(p=>[p.id,p.name+' ('+rp(p.price)+')'])];
return[{k:'customer',l:'Nama pelanggan',r:1},{k:'date',l:'Tanggal pesanan',t:'date',r:1},...[1,2,3].flatMap(n=>[{k:'p'+n,l:'Produk '+n,t:'select',o:po},{k:'q'+n,l:'Jumlah '+n,t:'number'}])]}
function act(a,id){const col=COL[tab],arr=DB[col];const cur=arr&&arr.find(x=>x.id===id);
if(a==='del'){if(ok('Hapus data ini? Tindakan tidak bisa dibatalkan.')){arr.splice(arr.indexOf(cur),1);save();show()}return}
if(a==='pay'){if(!cur.paidDate){cur.paidDate=today();save()}show();return}
if(a==='reset'){if(ok('Reset semua data demo ke contoh awal?')){DB=seed();save();show()}return}
if(a==='store'){return form('Pengaturan Toko',[{k:'name',l:'Nama toko',r:1},{k:'desc',l:'Deskripsi',t:'textarea'},{k:'wa',l:'Nomor WhatsApp (contoh 628123456789)',t:'text'}],DB.store,o=>{const w=o.wa.replace(/\D/g,'');if(w&&(w.length<9||w.length>15))return'Nomor WhatsApp tidak valid';Object.assign(DB.store,o,{wa:w});save()})}
if(tab==='pesanan'){
 if(a==='add')return form('Catat Pesanan',orderFields(),{date:today(),q1:1},o=>{const items=[1,2,3].map(n=>{const p=DB.products.find(x=>x.id===o['p'+n]);return p&&o['q'+n]>0?{name:p.name,price:p.price,qty:o['q'+n]}:null}).filter(Boolean);if(!items.length)return'Pilih minimal satu produk dengan jumlah ≥ 1';DB.orders.push({id:uid('o'),customer:o.customer,date:o.date,items,total:sum(items,i=>i.price*i.qty),paidDate:''});save()});
 return form('Ubah Pesanan',[{k:'customer',l:'Nama pelanggan',r:1},{k:'date',l:'Tanggal pesanan',t:'date',r:1},{k:'paidDate',l:'Tanggal bayar (kosongkan = Belum Dibayar)',t:'date'}],cur,o=>{if(o.paidDate&&o.paidDate<o.date)return'Tanggal bayar tidak boleh sebelum tanggal pesanan';Object.assign(cur,o);save()})}
const F=FORMS[tab]();const t=a==='add'?{date:today(),status:'draft',avail:'1',cat:ECAT[0]}:{...cur,avail:cur.avail?'1':'0'};
form(a==='add'?'Tambah':'Ubah',F,t,o=>{if('avail'in o)o.avail=o.avail==='1';if(a==='add'){const n={id:uid(col[0]),...o};if(tab==='artikel')n.date=today();if(tab==='produk')n.emoji='🍰';arr.push(n)}else Object.assign(cur,o);save()})}
function show(){$('#tabs').innerHTML=TABS.map(t=>`<button class="btn sm ${tab===t[0]?'on':'ghost'}" data-t="${t[0]}" aria-current="${tab===t[0]}">${t[1]}</button>`).join('');
$('#main').innerHTML=views[tab]();}
$('#tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;show()}};
$('#main').onclick=e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset.i)};
$('#main').onchange=e=>{if(e.target.id==='per')per=e.target.value;else if(e.target.id==='cf')cf=e.target.value;else if(e.target.id==='ct')ct=e.target.value;else return;show()};
gate();
