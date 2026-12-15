const K='tokosaku_v1';
const $=s=>document.querySelector(s);
const rp=n=>'Rp'+Math.round(n||0).toLocaleString('id-ID');
const fd=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'-';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const off=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const today=()=>off(0);
const safeUrl=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'')?u:'';
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function seed(){
 const P=[['Brownies Fudgy Box','Brownies','Fudgy cokelat pekat, isi 9 potong.',85000,'🍫',1],['Brownies Kukus Original','Brownies','Lembut dan basah, isi 8 potong.',60000,'🧁',1],['Brownies Kacang','Brownies','Taburan kacang tanah sangrai.',75000,'🥜',1],['Brownies Keju','Brownies','Topping keju parut gurih manis.',78000,'🧀',1],['Brownies Matcha','Brownies','Aroma teh hijau yang lembut.',82000,'🍵',0],['Cookies Cokelat Chip','Kue Kering','Toples 250 gram, renyah.',55000,'🍪',1],['Paket Hampers Mini','Hampers','3 brownies mini + kartu ucapan.',150000,'🎁',1]]
 .map((p,i)=>({id:'p'+(i+1),name:p[0],cat:p[1],desc:p[2],price:p[3],emoji:p[4],img:'',avail:!!p[5]}));
 const it=(i,q)=>({name:P[i].name,price:P[i].price,qty:q});
 const O=(c,d,items,paid)=>({id:uid('o'),customer:c,date:off(d),items,total:items.reduce((s,x)=>s+x.price*x.qty,0),paidDate:paid==null?'':off(paid)});
 return{v:1,store:{name:'Brownies Bu Rina',desc:'Brownies rumahan dibuat segar setiap hari di Bekasi. Pesan lewat WhatsApp.',wa:''},products:P,
 orders:[O('Sari',-1,[it(0,2)],0),O('Budi',-2,[it(1,3),it(5,1)],-1),O('Wulan',-3,[it(6,2)],-3),O('Andi',-1,[it(2,1)],null),O('Dewi',0,[it(3,2)],null)],
 expenses:[{id:uid('e'),date:off(-4),cat:'Bahan Baku',amount:250000,note:'Cokelat & tepung'},{id:uid('e'),date:off(-3),cat:'Kemasan',amount:80000,note:'Dus 50 pcs'},{id:uid('e'),date:off(-1),cat:'Ongkir',amount:30000,note:''},{id:uid('e'),date:off(0),cat:'Operasional',amount:45000,note:'Gas oven'}],
 posts:[{id:uid('a'),title:'Menu Natal sudah dibuka',content:'Paket hampers mini tersedia sampai akhir Desember. Pesan lebih awal ya!',status:'published',date:off(-2)},{id:uid('a'),title:'Tips menyimpan brownies',content:'Simpan di wadah tertutup, tahan 3 hari di suhu ruang.',status:'published',date:off(-6)},{id:uid('a'),title:'Draf promo Januari',content:'Belum final.',status:'draft',date:off(0)}]};
}
let DB;
try{DB=JSON.parse(localStorage.getItem(K));if(!DB||DB.v!==1)throw 0}catch(e){DB=seed();try{localStorage.setItem(K,JSON.stringify(DB))}catch(_){}}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(DB));return true}catch(e){alert('Gagal menyimpan: penyimpanan browser penuh atau diblokir.');return false}};
const pic=p=>`<div class="pic">${safeUrl(p.img)?`<img src="${esc(safeUrl(p.img))}" alt="${esc(p.name)}" loading="lazy">`:`<span aria-hidden="true">${esc(p.emoji||'🍰')}</span>`}</div>`;
