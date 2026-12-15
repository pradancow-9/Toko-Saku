(() => {
  const key = 'toko-saku-demo-v1';
  const rupiah = new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', maximumFractionDigits:0});
  const calendar = new Intl.DateTimeFormat('id-ID', {dateStyle:'medium'});
  function day(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  }
  function shifted(offset) {
    const now = new Date();
    now.setDate(now.getDate()+offset);
    return day(now);
  }
  const products = [
    ['klasik','Brownies Fudgy Klasik','Klasik','Cokelat pekat dengan lapisan atas renyah dan bagian tengah yang lembut.',48000,true],
    ['garam','Brownies Sea Salt','Premium','Cokelat hitam dengan taburan garam laut yang menyeimbangkan rasa manis.',56000,true],
    ['almond','Brownies Almond','Premium','Brownies fudgy dengan irisan almond panggang yang renyah.',58000,false]
  ].map(([id,name,category,description,price,available]) => ({id,name,category,description,price,available,image:'assets/'+id+'.webp'}));
  function seed() {
    return {
      store:{name:'Dapur Rara',description:'Brownies panggang rumahan dari Bandung. Dibuat dalam batch kecil dengan cokelat pekat dan bahan pilihan.',phone:''},
      products,
      orders:[
        {id:'o1',customer:'Nadia',date:day(),paid:day(),items:[{id:'klasik',name:products[0].name,price:48000,qty:3}]},
        {id:'o2',customer:'Rizki',date:day(),paid:day(),items:[{id:'garam',name:products[1].name,price:56000,qty:2}]},
        {id:'o3',customer:'Ayu',date:day(),paid:'',items:[{id:'klasik',name:products[0].name,price:48000,qty:1}]}
      ],
      expenses:[
        {id:'e1',date:day(),category:'Bahan Baku',amount:85000,notes:'Cokelat dan mentega'},
        {id:'e2',date:day(),category:'Kemasan',amount:27000,notes:'Kotak dan kertas roti'}
      ],
      posts:[
        {id:'a1',title:'Mulai jualan dengan satu tautan katalog',content:'Tambahkan foto, harga, dan status stok. Bagikan tautan katalog lewat WhatsApp supaya pelanggan bisa memilih produk sebelum menghubungi kamu.',published:true,date:shifted(-2)},
        {id:'a2',title:'Kapan pesanan masuk ke catatan kas?',content:'Catat pesanan saat sudah dikonfirmasi. Tandai lunas pada tanggal uang diterima agar laporan kas mengikuti transaksi yang benar-benar terjadi.',published:true,date:shifted(-5)},
        {id:'a3',title:'Persiapan menu akhir pekan',content:'Perbarui stok sebelum membuka pesanan.',published:false,date:day()}
      ]
    };
  }
  let memory;
  let storageError = false;
  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const state = JSON.parse(raw);
        if (!state.store || !['products','orders','expenses','posts'].every(k => Array.isArray(state[k]))) throw Error();
        return state;
      }
      memory ??= seed();
      if (!storageError) localStorage.setItem(key,JSON.stringify(memory));
    } catch { storageError = true; }
    return memory ??= seed();
  }
  function change(update) {
    const state = JSON.parse(JSON.stringify(read()));
    update(state);
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { throw Error('Perubahan gagal disimpan. Periksa izin penyimpanan browser atau ruang yang tersedia.'); }
    memory = state;
    storageError = false;
  }
  function node(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [name,value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      el.setAttribute(name,value === true ? '' : value);
    }
    for (const child of children.flat()) if (child != null) el.append(child);
    return el;
  }
  function imageURL(value) {
    if (/^assets\/[a-z0-9_-]+\.webp$/i.test(value)) return value;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    } catch { /* Input may be empty or malformed. */ }
    return '';
  }
  function photo(product) {
    const img = node('img',{src:imageURL(product.image)||'assets/klasik.webp',alt:product.name,loading:'lazy',width:600,height:460,referrerpolicy:'no-referrer'});
    img.addEventListener('error',() => { img.removeAttribute('src'); img.classList.add('missing-photo'); },{once:true});
    return img;
  }
  function total(order) { return order.items.reduce((sum,item) => sum+item.price*item.qty,0); }
  function summary(state,start,end) {
    const inside = value => Boolean(value && value >= start && value <= end);
    const income = state.orders.filter(o => inside(o.paid)).reduce((sum,o) => sum+total(o),0);
    const breakdown = Object.create(null);
    let expense = 0;
    state.expenses.filter(e => inside(e.date)).forEach(e => {
      expense += e.amount;
      breakdown[e.category] = (breakdown[e.category] || 0)+e.amount;
    });
    return {income,expense,net:income-expense,unpaid:state.orders.filter(o=>!o.paid&&inside(o.date)).length,breakdown};
  }
  window.Saku = {key,read,change,node,photo,imageURL,total,summary,day,shifted,
    money:v=>rupiah.format(v), date:v=>calendar.format(new Date(v+'T00:00:00')),
    uid:()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2),
    storageError:()=>storageError
  };
})();
