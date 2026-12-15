(() => {
  const {node,read,change,summary,day,uid,money,date,total,imageURL,photo,key,storageError} = Saku;
  const get = id => document.getElementById(id);
  const sections = {overview:'Ringkasan',products:'Produk',orders:'Pesanan',expenses:'Pengeluaran',posts:'Artikel',store:'Pengaturan Toko'};
  const categories = ['Bahan Baku','Kemasan','Ongkir','Operasional','Lainnya'];
  const periodLabels = {today:'Hari ini',week:'Minggu ini',month:'Bulan ini',custom:'Rentang khusus'};
  const authKey = 'toko-saku-demo-session';
  let signedIn = false;
  try { signedIn = sessionStorage.getItem(authKey)==='yes'; } catch { /* Demo can run within this page. */ }
  let page = 'overview';
  let range = {period:'today',start:day(),end:day()};
  const dialog = get('editor');
  const editorForm = get('edit-form');

  function button(label, action, style='secondary') {
    const el = node('button',{type:'button',class:'button compact '+style},label);
    el.addEventListener('click',action);
    return el;
  }
  function input(name,label,attrs={},value='') {
    const el = node('input',{name,...attrs});
    if (el.type==='checkbox') el.checked = Boolean(value);
    else el.value = value;
    return node('label',{class:el.type==='checkbox'?'check':''},label,el);
  }
  function textarea(name,label,value='',max=2500) {
    return node('label',{},label,node('textarea',{name,required:true,maxlength:max,rows:4},value));
  }
  function select(name,label,choices,value='') {
    const el = node('select',{name,required:true,'aria-label':label},...choices.map(([id,text])=>node('option',{value:id},text)));
    el.value = value || choices[0]?.[0] || '';
    return node('label',{},label,el);
  }
  function editor(title,fields,save) {
    get('editor-title').textContent = title;
    get('fields').replaceChildren(...fields);
    get('form-error').textContent = '';
    editorForm.onsubmit = event => {
      event.preventDefault();
      try {
        save(new FormData(editorForm));
        dialog.close();
        render();
        get('feedback').textContent = 'Perubahan disimpan.';
      } catch (error) { get('form-error').textContent = error.message; }
    };
    dialog.showModal();
  }
  get('cancel').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{ if (signedIn && document.activeElement===document.body) get('panel-title')?.focus(); });
  function required(form,key,label) {
    const value = String(form.get(key)??'').trim();
    if (!value) throw Error(label+' wajib diisi.');
    return value;
  }
  function integer(form,key,max=999999999) {
    const value = Number(form.get(key));
    if (!Number.isSafeInteger(value) || value < 1 || value > max) throw Error('Masukkan angka bulat dalam batas yang tersedia.');
    return value;
  }
  function saveRecord(type,record,existing) {
    change(state => {
      if (!existing) { state[type].unshift(record); return; }
      const idx = state[type].findIndex(item=>item.id===record.id);
      if (idx<0) throw Error('Data ini sudah dihapus di tab lain.');
      state[type][idx] = record;
    });
  }
  function remove(type,item,name) {
    if (!window.confirm('Hapus '+name+'?')) return;
    try {
      change(state=>{state[type]=state[type].filter(entry=>entry.id!==item.id);});
      render();
      get('panel-title')?.focus();
      get('feedback').textContent = 'Data dihapus.';
    } catch (error) { get('feedback').textContent = error.message; }
  }
  function auth(value) {
    signedIn = value;
    try {
      if (value) sessionStorage.setItem(authKey,'yes');
      else sessionStorage.removeItem(authKey);
    } catch { /* Login lasts until the page closes or reloads. */ }
    render();
    (value?get('panel-title'):get('enter')).focus();
  }
  get('enter').addEventListener('click',()=>auth(true));
  get('logout').addEventListener('click',()=>auth(false));

  function bounds() {
    const now = new Date();
    if (range.period==='custom') return [range.start,range.end];
    if (range.period==='week') {
      const monday = new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));
      const sunday = new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+6);
      return [day(monday),day(sunday)];
    }
    if (range.period==='month') return [day(new Date(now.getFullYear(),now.getMonth(),1)),day(new Date(now.getFullYear(),now.getMonth()+1,0))];
    return [day(now),day(now)];
  }
  function overview(state) {
    const filters = node('div',{class:'filters'},select('period','Periode',Object.entries(periodLabels),range.period));
    const report = node('div',{class:'report','aria-live':'polite'});
    const period = filters.querySelector('select');
    const startLabel = input('start','Dari tanggal',{type:'date'},range.start);
    const endLabel = input('end','Sampai tanggal',{type:'date'},range.end);
    filters.append(startLabel,endLabel);
    function refresh() {
      const custom = range.period==='custom';
      startLabel.hidden = endLabel.hidden = !custom;
      const [start,end] = bounds();
      if (!start || !end || start>end) {
        report.replaceChildren(node('p',{class:'error'},'Pilih kedua tanggal dan pastikan tanggal awal tidak melebihi tanggal akhir.'));
        return;
      }
      const stats = summary(state,start,end);
      const values = [['Pemasukan',money(stats.income)],['Pengeluaran',money(stats.expense)],['Selisih Kas',money(stats.net)],['Pesanan Belum Dibayar',String(stats.unpaid)]];
      const list = Object.entries(stats.breakdown).sort((a,b)=>b[1]-a[1]);
      report.replaceChildren(node('p',{class:'fine'},date(start)+' – '+date(end)),
        node('div',{class:'metrics'},...values.map(([label,value],i)=>node('article',{class:'metric '+(i===2?'net':'')},node('span',{},label),node('strong',{},value)))),
        node('div',{class:'panel breakdown'},node('h3',{},'Pengeluaran per kategori'),
          ...(list.length?list.map(([label,value])=>node('div',{class:'expense-row'},node('div',{},node('span',{},label),node('strong',{},money(value))),node('progress',{value,max:stats.expense,'aria-label':label}))):[node('p',{},'Belum ada pengeluaran pada periode ini.')])));
    }
    period.addEventListener('change',()=>{ range.period=period.value; refresh(); });
    [startLabel,endLabel].forEach(label=>label.querySelector('input').addEventListener('input',event=>{
      range[event.target.name]=event.target.value;
      refresh();
    }));
    refresh();
    return [filters,report];
  }

  function editProduct(item) {
    editor(item?'Edit produk':'Tambah produk',[
      input('name','Nama produk',{required:true,maxlength:100},item?.name),
      input('category','Kategori',{required:true,maxlength:60},item?.category),
      textarea('description','Deskripsi',item?.description,320),
      input('price','Harga (Rp)',{type:'number',required:true,min:1,max:999999999,step:1},item?.price),
      input('image','URL gambar HTTPS atau jalur gambar bawaan',{maxlength:500,placeholder:'assets/klasik.webp'},item?.image),
      input('available','Tersedia',{type:'checkbox'},item?.available ?? true)
    ], form=>{
      const image = String(form.get('image')).trim();
      if (image && !imageURL(image)) throw Error('Gunakan URL HTTPS atau jalur gambar bawaan yang valid.');
      saveRecord('products',{id:item?.id??uid(),name:required(form,'name','Nama produk'),
        category:required(form,'category','Kategori'),description:required(form,'description','Deskripsi'),
        price:integer(form,'price'),image,available:form.has('available')},item);
    });
  }
  function editExpense(item) {
    editor(item?'Edit pengeluaran':'Tambah pengeluaran',[
      input('date','Tanggal',{type:'date',required:true},item?.date??day()),
      select('category','Kategori',categories.map(c=>[c,c]),item?.category),
      input('amount','Jumlah (Rp)',{type:'number',min:1,max:999999999,step:1,required:true},item?.amount),
      input('notes','Catatan (opsional)',{maxlength:250},item?.notes)
    ], form=>saveRecord('expenses',{id:item?.id??uid(),date:form.get('date'),category:form.get('category'),
      amount:integer(form,'amount'),notes:String(form.get('notes')).trim()},item));
  }
  function editPost(item) {
    editor(item?'Edit artikel':'Tambah artikel',[
      input('title','Judul',{maxlength:130,required:true},item?.title),
      textarea('content','Isi artikel',item?.content),
      select('status','Status',[['draft','Draf'],['published','Terbit']],item?.published?'published':'draft')
    ], form=>{
      const published = form.get('status')==='published';
      saveRecord('posts',{id:item?.id??uid(),title:required(form,'title','Judul'),content:required(form,'content','Isi artikel'),
        published,date:published&&!item?.published?day():item?.date??day()},item);
    });
  }
  function editStore(store) {
    editor('Edit pengaturan toko',[
      input('name','Nama toko',{required:true,maxlength:100},store.name),
      textarea('description','Deskripsi toko',store.description,300),
      input('phone','Nomor WhatsApp (opsional)',{type:'tel',placeholder:'6281234567890',maxlength:30},store.phone),
      node('p',{class:'fine'},'Gunakan nomor WhatsApp toko dengan awalan 62 atau 08. Jika kosong, katalog menampilkan pratinjau pesan.')
    ], form=>{
      const phone = String(form.get('phone')).trim().replace(/[\s()+-]/g,'').replace(/^08/,'628');
      if (phone&&!/^628[0-9]{7,11}$/.test(phone)) throw Error('Masukkan nomor WhatsApp Indonesia yang valid.');
      const next = {name:required(form,'name','Nama toko'),description:required(form,'description','Deskripsi toko'),phone};
      change(state=>{state.store=next;});
    });
  }
  function newOrder(products) {
    const choices = products.map(p=>[p.id,p.name+' · '+money(p.price)]);
    const lines = node('div',{class:'order-lines'});
    const estimate = node('p',{class:'price','aria-live':'polite'},'');
    function updateTotal() {
      const value = Array.from(lines.children).reduce((sum,row)=>{
        const id = row.querySelector('select').value;
        const qty = row.querySelector('input').valueAsNumber;
        return sum+(products.find(p=>p.id===id)?.price??0)*(Number.isInteger(qty)&&qty>0&&qty<=99?qty:0);
      },0);
      estimate.textContent = 'Total '+money(value);
    }
    function addLine() {
      const row = node('div',{class:'order-line'},select('product','Produk',choices),input('qty','Jumlah',{type:'number',min:1,max:99,step:1,required:true},1));
      const removeLine = button('Hapus item',()=>{
        if (lines.children.length<=1) return;
        row.remove();
        updateTotal();
        addItem.focus();
        lines.querySelectorAll('button').forEach(b=>{b.disabled=lines.children.length===1;});
      });
      row.append(removeLine);
      lines.append(row);
      lines.querySelectorAll('button').forEach(b=>{b.disabled=lines.children.length===1;});
      updateTotal();
      return row;
    }
    const addItem = button('Tambah item',()=>addLine().querySelector('select').focus());
    lines.addEventListener('input',updateTotal);
    addLine();
    editor('Catat pesanan terkonfirmasi',[
      input('customer','Nama pelanggan',{required:true,maxlength:100}),
      input('date','Tanggal pesanan',{type:'date',required:true,max:day()},day()),lines,addItem,estimate
    ], form=>{
      const ids = form.getAll('product');
      const quantities = form.getAll('qty').map(Number);
      const record = {id:uid(),customer:required(form,'customer','Nama pelanggan'),date:form.get('date'),paid:'',items:[]};
      change(state=>{
        record.items = ids.map((id,index)=>{
          const p = state.products.find(entry=>entry.id===id);
          const shown = products.find(entry=>entry.id===id);
          if (!p || p.price!==shown?.price || p.name!==shown?.name) throw Error('Produk berubah. Buka kembali formulir untuk memuat data terkini.');
          const qty = quantities[index];
          if (!Number.isInteger(qty)||qty<1||qty>99) throw Error('Jumlah harus 1–99 per baris.');
          return {id,name:p.name,price:p.price,qty};
        });
        if (!record.items.length || !Number.isSafeInteger(total(record))) throw Error('Periksa kembali item dan total pesanan.');
        state.orders.unshift(record);
      });
    });
  }
  function editPayment(order) {
    const status = select('status','Status pembayaran',[['unpaid','Belum Dibayar'],['paid','Lunas']], 'paid');
    const paymentDate = input('paid','Tanggal uang diterima',{type:'date',required:true,min:order.date,max:day()},order.paid||day());
    const statusField = status.querySelector('select');
    const dateField = paymentDate.querySelector('input');
    statusField.addEventListener('change',()=>{
      paymentDate.hidden = dateField.disabled = statusField.value!=='paid';
    });
    editor(order.paid?'Koreksi pembayaran':'Tandai lunas',[status,paymentDate],form=>{
      change(state=>{
        const current = state.orders.find(o=>o.id===order.id);
        if (!current) throw Error('Pesanan tidak ditemukan.');
        current.paid = form.get('status')==='paid'?form.get('paid'):'';
      });
    });
  }

  function row(title,detail,actions,extra=null) {
    return node('article',{class:'record'},extra,node('div',{class:'record-copy'},node('h3',{},title),detail),node('div',{class:'actions'},actions));
  }
  function recordList(items,message) {
    return node('div',{class:'record-list'},...(items.length?items:[node('p',{class:'empty'},message)]));
  }
  function editActions(type,item,title,edit) {
    return [button('Edit',()=>edit(item)),button('Hapus',()=>remove(type,item,title),'danger')];
  }
  function render() {
    get('loading').hidden = true;
    get('login').hidden = signedIn;
    get('dashboard').hidden = get('logout').hidden = !signedIn;
    get('feedback').textContent = '';
    if (!signedIn) return;
    const state = read();
    if (storageError()) get('feedback').textContent = 'Data tersimpan tidak dapat dibaca. Data contoh ditampilkan.';
    get('admin-nav').replaceChildren(...Object.entries(sections).map(([id,label])=>{
      const tab = button(label,()=>{page=id; render(); get('panel-title').focus();});
      if (page===id) tab.setAttribute('aria-current','page');
      return tab;
    }));
    const heading = node('div',{class:'section-head'},node('div',{},node('p',{class:'eyebrow'},state.store.name),node('h1',{id:'panel-title',tabindex:'-1'},sections[page])));
    const panel = get('panel');
    panel.replaceChildren(heading);
    if (page==='overview') panel.append(...overview(state));
    if (page==='products') {
      heading.append(button('Tambah produk',()=>editProduct(),'primary'));
      panel.append(recordList(state.products.map(p=>row(p.name,
        node('p',{},p.category+' · '+money(p.price)+' · '+(p.available?'Tersedia':'Habis'),node('br'),p.description),
        editActions('products',p,p.name,editProduct),photo(p))),'Belum ada produk.'));
    }
    if (page==='expenses') {
      heading.append(button('Tambah pengeluaran',()=>editExpense(),'primary'));
      panel.append(recordList(state.expenses.map(e=>row(e.category,node('p',{},date(e.date)+' · '+money(e.amount),e.notes?node('br'):null,e.notes),
        editActions('expenses',e,e.category,editExpense))),'Belum ada pengeluaran.'));
    }
    if (page==='posts') {
      heading.append(button('Tambah artikel',()=>editPost(),'primary'));
      panel.append(recordList(state.posts.map(p=>row(p.title,node('p',{class:'multiline'},(p.published?'Terbit':'Draf')+' · '+date(p.date),node('br'),p.content),
        editActions('posts',p,p.title,editPost))),'Belum ada artikel.'));
    }
    if (page==='orders') {
      const add = button('Catat pesanan',()=>newOrder(state.products),'primary');
      add.disabled = !state.products.length;
      heading.append(add);
      if (add.disabled) panel.append(node('p',{class:'notice'},'Tambahkan produk sebelum mencatat pesanan.'));
      panel.append(recordList(state.orders.map(order=>row(order.customer,
        node('div',{},node('p',{},date(order.date)+' · '+money(total(order))),
          node('ul',{class:'items'},...order.items.map(item=>node('li',{},item.qty+' × '+item.name+' · '+money(item.price)+' per kotak'))),
          node('span',{class:'badge '+(order.paid?'in':'out')},order.paid?'Lunas · '+date(order.paid):'Belum Dibayar')),
        [button(order.paid?'Koreksi pembayaran':'Tandai lunas',()=>editPayment(order))])),'Belum ada pesanan.'));
    }
    if (page==='store') {
      panel.append(node('div',{class:'panel'},node('h3',{},state.store.name),node('p',{},state.store.description),
        node('p',{},'WhatsApp · '+(state.store.phone||'Belum diatur')),button('Edit pengaturan',()=>editStore(state.store))));
    }
  }
  window.addEventListener('storage',event=>{if ((event.key===key||event.key===null)&&!dialog.open) render();});
  render();
})();
