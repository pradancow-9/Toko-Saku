(() => {
  const {read,node,photo,money,date,day,summary,key,storageError} = Saku;
  const get = id => document.getElementById(id);
  function productCard(product, ordering) {
    const body = node('div',{class:'product-body'},
      node('div',{class:'product-meta'},node('small',{},product.category),
        node('span',{class:'badge '+(product.available?'in':'out')},product.available?'Tersedia':'Habis')),
      node('h3',{},product.name),node('p',{},product.description),node('strong',{class:'price'},money(product.price)));
    if (ordering) {
      const quantity = node('input',{type:'number',min:1,max:99,step:1,value:1,required:true,disabled:!product.available});
      const form = node('form',{class:'order-form'},node('label',{},'Jumlah',quantity),
        node('button',{class:'button',disabled:!product.available},'Pesan via WhatsApp'));
      form.addEventListener('submit',event => {
        event.preventDefault();
        const latest = read();
        const item = latest.products.find(p=>p.id===product.id);
        if (!item?.available) { render(); return; }
        const message = 'Halo '+latest.store.name+', saya ingin pesan '+item.name+' sebanyak '+quantity.valueAsNumber+' kotak. Apakah masih tersedia?';
        if (/^628[0-9]{7,11}$/.test(latest.store.phone)) {
          window.open('https://wa.me/'+latest.store.phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
        } else {
          get('message').textContent = message;
          get('whatsapp-preview').showModal();
        }
      });
      body.append(form);
    }
    return node('article',{class:'product'},photo(product),body);
  }
  function render() {
    const state = read();
    if (document.body.dataset.page === 'home') {
      get('year').textContent = new Date().getFullYear();
      get('showcase-title').textContent = 'Pilihan dari '+state.store.name;
      get('preview-net').textContent = money(summary(state,day(),day()).net);
      get('showcase').replaceChildren(...(state.products.slice(0,3).map(p=>productCard(p,false))));
      if (!state.products.length) get('showcase').append(node('p',{class:'empty'},'Belum ada produk.'));
      const posts = state.posts.filter(p=>p.published).sort((a,b)=>b.date.localeCompare(a.date));
      get('posts').replaceChildren(...posts.map(p=>node('details',{class:'post'},
        node('summary',{},node('small',{},date(p.date)),node('strong',{},p.title)),node('p',{class:'multiline'},p.content))));
      if (!posts.length) get('posts').append(node('p',{class:'empty'},'Belum ada artikel terbit.'));
      return;
    }
    get('store-name').textContent = state.store.name;
    get('store-description').textContent = state.store.description;
    const category = get('category');
    const previous = category.value;
    const categories = [...new Set(state.products.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'id'));
    category.replaceChildren(node('option',{value:''},'Semua kategori'),...categories.map(name=>node('option',{value:name},name)));
    category.value = categories.includes(previous) ? previous : '';
    const query = get('search').value.trim().toLocaleLowerCase('id');
    const matches = state.products.filter(p=>(!category.value || p.category===category.value) &&
      (p.name+' '+p.description+' '+p.category).toLocaleLowerCase('id').includes(query));
    get('catalog-status').textContent = (storageError()?'Penyimpanan browser bermasalah. Katalog contoh ditampilkan. ':'')+matches.length+' produk';
    get('catalog').replaceChildren(...matches.map(p=>productCard(p,true)));
    if (!matches.length) get('catalog').append(node('p',{class:'empty'},'Produk tidak ditemukan.'));
  }
  get('search')?.addEventListener('input',render);
  get('category')?.addEventListener('change',render);
  window.addEventListener('storage',e=>{ if (e.key===key || e.key===null) render(); });
  window.addEventListener('pageshow',e=>{ if (e.persisted) render(); });
  render();
})();
