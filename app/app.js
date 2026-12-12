/* NexoStock - Implementación orientada a objetos (JavaScript ES6+) */
"use strict";

const STORAGE_KEY = "nexostock-poo-v1";
const money = value => new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(Number(value)||0);
const uid = prefix => prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase();

class Product {
  constructor(data={}) {
    this.id=data.id||uid("PRO"); this.sku=String(data.sku||"").trim().toUpperCase();
    this.name=String(data.name||"").trim(); this.category=String(data.category||"General").trim();
    this.price=Number(data.price||0); this.stock=Number(data.stock||0);
    this.minimum=Number(data.minimum||0); this.active=data.active!==false;
  }
  validate(products=[]) {
    if(!this.sku||!this.name) throw new Error("El SKU y el nombre son obligatorios.");
    if(products.some(p=>p.sku===this.sku&&p.id!==this.id)) throw new Error("El SKU ya está registrado.");
    if(!Number.isFinite(this.price)||this.price<=0) throw new Error("El precio debe ser mayor que cero.");
    if(!Number.isInteger(this.stock)||this.stock<0||!Number.isInteger(this.minimum)||this.minimum<0) throw new Error("Las existencias y el mínimo deben ser enteros no negativos.");
  }
  get lowStock(){return this.stock<=this.minimum;}
}
class Customer {
  constructor(data={}) {
    this.id=data.id||uid("CLI"); this.name=String(data.name||"").trim();
    this.document=String(data.document||"").trim(); this.email=String(data.email||"").trim();
    this.phone=String(data.phone||"").trim(); this.active=data.active!==false;
  }
  validate(){if(!this.name) throw new Error("El nombre del cliente es obligatorio.");}
}
class Order {
  constructor(data={}) {
    this.id=data.id||uid("PED"); this.number=data.number||this.id.slice(-8);
    this.customerId=data.customerId; this.items=(data.items||[]).map(i=>({...i}));
    this.total=Number(data.total||0); this.status=data.status||"Pendiente";
    this.createdAt=data.createdAt||new Date().toISOString();
  }
}
class Sale {
  constructor(data={}) {
    this.id=data.id||uid("VEN"); this.customerId=data.customerId;
    this.items=(data.items||[]).map(i=>({...i})); this.total=Number(data.total||0);
    this.createdAt=data.createdAt||new Date().toISOString(); this.orderId=data.orderId||null;
  }
}
class StorageService {
  load(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||null;}catch{return null;}}
  save(data){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
}
class NexoStock {
  constructor(storage=new StorageService()) {
    this.storage=storage; const saved=storage.load();
    this.state=saved?this.hydrate(saved):this.demoData(); this.persist();
  }
  hydrate(data){return {products:(data.products||[]).map(p=>new Product(p)),customers:(data.customers||[]).map(c=>new Customer(c)),orders:(data.orders||[]).map(o=>new Order(o)),sales:(data.sales||[]).map(s=>new Sale(s))};}
  demoData(){
    const products=[
      new Product({sku:"CAF-001",name:"Café molido 500 g",category:"Abarrotes",price:18000,stock:24,minimum:8}),
      new Product({sku:"ARR-002",name:"Arroz premium 1 kg",category:"Abarrotes",price:5200,stock:6,minimum:8}),
      new Product({sku:"ACE-003",name:"Aceite vegetal 1 L",category:"Abarrotes",price:9800,stock:18,minimum:5}),
      new Product({sku:"JAB-004",name:"Jabón líquido 500 ml",category:"Aseo",price:12500,stock:3,minimum:5})
    ];
    const customers=[new Customer({name:"Laura Gómez",document:"100200300",email:"laura@example.com",phone:"3000000001"}),new Customer({name:"Carlos Ruiz",document:"100400500",email:"carlos@example.com",phone:"3000000002"})];
    return {products,customers,orders:[],sales:[]};
  }
  persist(){this.storage.save(this.state);}
  addProduct(data){const p=new Product(data);p.validate(this.state.products);this.state.products.push(p);this.persist();return p;}
  updateProduct(id,data){const old=this.product(id);if(!old)throw new Error("Producto no encontrado.");const p=new Product({...old,...data,id});p.validate(this.state.products);this.state.products=this.state.products.map(x=>x.id===id?p:x);this.persist();return p;}
  product(id){return this.state.products.find(p=>p.id===id);}
  adjustStock(id,quantity){const p=this.product(id);if(!p)throw new Error("Producto no encontrado.");const next=p.stock+Number(quantity);if(!Number.isInteger(next)||next<0)throw new Error("El inventario no puede quedar negativo.");p.stock=next;this.persist();}
  deactivateProduct(id){const p=this.product(id);if(p){p.active=false;this.persist();}}
  addCustomer(data){const c=new Customer(data);c.validate();this.state.customers.push(c);this.persist();return c;}
  updateCustomer(id,data){
    const index=this.state.customers.findIndex(x=>x.id===id);
    if(index<0)throw new Error("Cliente no encontrado.");
    // Validar una copia antes de reemplazar el registro evita cambios parciales.
    const updated=new Customer({...this.state.customers[index],...data,id});
    updated.validate();
    this.state.customers[index]=updated;
    this.persist();
    return updated;
  }
  deleteCustomer(id){if(this.state.orders.some(o=>o.customerId===id)||this.state.sales.some(s=>s.customerId===id))throw new Error("No se puede eliminar un cliente con pedidos o ventas asociados.");this.state.customers=this.state.customers.filter(c=>c.id!==id);this.persist();}
  createOrder(customerId,items){const customer=this.state.customers.find(c=>c.id===customerId);if(!customer)throw new Error("Seleccione un cliente.");const lines=this.buildLines(items);const order=new Order({customerId,items:lines,total:lines.reduce((n,i)=>n+i.subtotal,0)});this.state.orders.unshift(order);this.persist();return order;}
  updateOrderStatus(id,status){const order=this.state.orders.find(o=>o.id===id);if(!order)throw new Error("Pedido no encontrado.");if(!["Confirmado","Cancelado"].includes(status))throw new Error("Estado no válido.");if(order.status==="Cancelado")throw new Error("El pedido ya está cancelado.");order.status=status;this.persist();}
  buildLines(items){if(!items.length)throw new Error("Agregue al menos un producto.");return items.map(i=>{const p=this.product(i.productId),qty=Number(i.quantity);if(!p||!p.active)throw new Error("Producto no disponible.");if(!Number.isInteger(qty)||qty<=0)throw new Error("La cantidad debe ser un entero positivo.");return {productId:p.id,name:p.name,sku:p.sku,quantity:qty,unitPrice:p.price,subtotal:p.price*qty};});}
  registerSale(customerId,items,orderId=null){
    if(!this.state.customers.some(c=>c.id===customerId))throw new Error("Seleccione un cliente.");
    const lines=this.buildLines(items);
    // Consolidar cantidades por producto evita que líneas repetidas superen el stock.
    const quantities=new Map();
    for(const line of lines){
      quantities.set(line.productId,(quantities.get(line.productId)||0)+line.quantity);
    }
    // Validar todas las cantidades consolidadas antes de modificar existencias.
    for(const [productId,quantity] of quantities){
      const p=this.product(productId);
      if(p.stock<quantity)throw new Error("Stock insuficiente para "+p.name+". Disponible: "+p.stock+".");
    }
    for(const [productId,quantity] of quantities)this.product(productId).stock-=quantity;
    const sale=new Sale({customerId,items:lines,total:lines.reduce((n,i)=>n+i.subtotal,0),orderId});
    this.state.sales.unshift(sale);
    if(orderId){const order=this.state.orders.find(o=>o.id===orderId);if(order)order.status="Vendido";}
    this.persist();return sale;
  }
  sellOrder(orderId){const o=this.state.orders.find(x=>x.id===orderId);if(!o)throw new Error("Pedido no encontrado.");if(o.status==="Cancelado"||o.status==="Vendido")throw new Error("El pedido no se puede convertir en venta.");return this.registerSale(o.customerId,o.items.map(i=>({productId:i.productId,quantity:i.quantity})),o.id);}
  lowStock(){return this.state.products.filter(p=>p.active&&p.lowStock);}
  dashboard(){return {products:this.state.products.filter(p=>p.active).length,units:this.state.products.reduce((n,p)=>n+p.stock,0),pending:this.state.orders.filter(o=>o.status==="Pendiente").length,sales:this.state.sales.reduce((n,s)=>n+s.total,0)};}
  reset(){this.state=this.demoData();this.persist();}
  exportJSON(){return JSON.stringify({application:"NexoStock",exportedAt:new Date().toISOString(),...this.state},null,2);}
  exportCSV(){const rows=[["Venta","Fecha","Cliente","Producto","SKU","Cantidad","Precio unitario","Subtotal"]];for(const s of this.state.sales){const c=this.state.customers.find(x=>x.id===s.customerId);for(const i of s.items)rows.push([s.id,s.createdAt,c?.name||"Cliente",i.name,i.sku,i.quantity,i.unitPrice,i.subtotal]);}rows.push([]);rows.push(["INVENTARIO"]);rows.push(["SKU","Producto","Categoría","Precio","Existencias","Mínimo"]);for(const p of this.state.products)rows.push([p.sku,p.name,p.category,p.price,p.stock,p.minimum]);return rows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");}
}

class NexoStockUI {
  constructor(model){this.model=model;this.view="dashboard";this.editingId=null;this.bind();this.render();}
  bind(){
    document.querySelector("#navigation").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(b)this.navigate(b.dataset.view);});
    document.querySelector(".brand").addEventListener("click",e=>{e.preventDefault();this.navigate("dashboard");});
    document.querySelector("#reset-demo").addEventListener("click",()=>{if(confirm("¿Restablecer los datos de demostración?")){this.model.reset();this.notify("Datos de demostración restablecidos.");this.render();}});
    document.querySelector("#view").addEventListener("click",e=>this.handleAction(e));
    document.querySelector("#view").addEventListener("input",e=>{if(e.target.matches("[data-search]"))this.renderTable(e.target.dataset.search,e.target.value);});
    document.querySelector("#editor-form").addEventListener("submit",e=>{if(e.submitter?.id!=="save-record")return;e.preventDefault();this.saveEditor();});
  }
  navigate(view){this.view=view;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));this.render();}
  notify(message,type="success"){const n=document.querySelector("#notice");n.textContent=message;n.className="notice show "+type;window.clearTimeout(this.noticeTimer);this.noticeTimer=window.setTimeout(()=>n.className="notice",3500);}
  money(n){return money(n);}
  customerName(id){return this.model.state.customers.find(c=>c.id===id)?.name||"Cliente";}
  pageHead(title,sub,action=""){return `<div class="page-head"><div><div class="eyebrow">NexoStock / Gestión comercial</div><h1>${title}</h1><p class="subtitle">${sub}</p></div>${action}</div>`;}
  render(){const root=document.querySelector("#view");const pages={dashboard:()=>this.dashboard(),products:()=>this.products(),customers:()=>this.customers(),orders:()=>this.orders(),sales:()=>this.sales(),inventory:()=>this.inventory(),reports:()=>this.reports()};root.innerHTML=pages[this.view]();}
  dashboard(){
    const d=this.model.dashboard(),alerts=this.model.lowStock();
    return this.pageHead("Panel principal","Resumen general de la operación del negocio.")+`
    <div class="stats">
      <div class="stat"><div class="stat-label">Productos activos</div><div class="stat-value">${d.products}</div><div class="stat-foot">Referencias del catálogo</div></div>
      <div class="stat"><div class="stat-label">Unidades disponibles</div><div class="stat-value">${d.units}</div><div class="stat-foot">Existencias registradas</div></div>
      <div class="stat"><div class="stat-label">Pedidos pendientes</div><div class="stat-value">${d.pending}</div><div class="stat-foot">Solicitudes por gestionar</div></div>
      <div class="stat"><div class="stat-label">Ventas acumuladas</div><div class="stat-value">${this.money(d.sales)}</div><div class="stat-foot">Total registrado en la demo</div></div>
    </div><div class="columns"><div class="panel"><h2>Accesos rápidos</h2><div class="quick-actions">
      <button class="button button-primary" data-action="new-product">Nuevo producto</button><button class="button button-light" data-action="new-customer">Nuevo cliente</button><button class="button button-light" data-action="new-order">Crear pedido</button><button class="button button-light" data-action="new-sale">Registrar venta</button>
    </div><p class="helper">Los pedidos no reservan existencias. El inventario se descuenta al registrar una venta.</p></div>
    <div class="panel"><h2>Alertas de inventario bajo</h2>${alerts.length?'<div class="alert-list">'+alerts.map(p=>`<div class="alert-row"><span><strong>${this.escape(p.name)}</strong><br><small>${this.escape(p.sku)}</small></span><span>${p.stock} / mín. ${p.minimum}</span></div>`).join("")+'</div>':'<p class="empty">No hay alertas de stock bajo.</p>'}</div></div>
    <div class="panel"><h2>Pedidos recientes</h2>${this.tableOrders(this.model.state.orders.slice(0,5))}</div>`;
  }
  products(){const a=this.model.state.products;return this.pageHead("Productos","Administra referencias, precios y existencias.",'<button class="button button-primary" data-action="new-product">＋ Nuevo producto</button>')+`
    <div class="panel"><div class="toolbar"><input class="search" data-search="products" placeholder="Buscar por nombre, SKU o categoría…"></div><div id="products-table">${this.tableProducts(a)}</div></div>`;}
  tableProducts(items){return items.length?`<div class="table-wrap"><table><thead><tr><th>SKU</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${items.map(p=>`<tr><td>${this.escape(p.sku)}</td><td><strong>${this.escape(p.name)}</strong></td><td>${this.escape(p.category)}</td><td>${this.money(p.price)}</td><td>${p.stock}</td><td><span class="pill ${p.lowStock?'warn':'ok'}">${p.lowStock?'Stock bajo':'Disponible'}</span></td><td><button class="button button-light button-small" data-action="edit-product" data-id="${p.id}">Editar</button><button class="button button-light button-small" data-action="adjust-stock" data-id="${p.id}">Ajustar</button><button class="button button-danger button-small" data-action="deactivate-product" data-id="${p.id}">Desactivar</button></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">No hay productos registrados.</p>';}
  customers(){return this.pageHead("Clientes","Directorio de compradores y datos de contacto.",'<button class="button button-primary" data-action="new-customer">＋ Nuevo cliente</button>')+`
    <div class="panel"><div class="toolbar"><input class="search" data-search="customers" placeholder="Buscar por nombre, documento o correo…"></div><div id="customers-table">${this.tableCustomers(this.model.state.customers)}</div></div>`;}
  tableCustomers(items){return items.length?`<div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Documento</th><th>Correo</th><th>Teléfono</th><th>Acciones</th></tr></thead><tbody>${items.map(c=>`<tr><td><strong>${this.escape(c.name)}</strong></td><td>${this.escape(c.document)}</td><td>${this.escape(c.email)}</td><td>${this.escape(c.phone)}</td><td><button class="button button-light button-small" data-action="edit-customer" data-id="${c.id}">Editar</button><button class="button button-danger button-small" data-action="delete-customer" data-id="${c.id}">Eliminar</button></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">No hay clientes registrados.</p>';}
  tableOrders(items){return items.length?`<div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${items.map(o=>`<tr><td>#${this.escape(o.number)}</td><td>${this.escape(this.customerName(o.customerId))}</td><td>${new Date(o.createdAt).toLocaleDateString("es-CO")}</td><td>${this.money(o.total)}</td><td><span class="pill ${o.status==='Cancelado'?'bad':o.status==='Pendiente'?'warn':'ok'}">${o.status}</span></td><td>${o.status!=="Cancelado"&&o.status!=="Vendido"?`<button class="button button-light button-small" data-action="confirm-order" data-id="${o.id}">Confirmar</button><button class="button button-primary button-small" data-action="sell-order" data-id="${o.id}">Vender</button><button class="button button-danger button-small" data-action="cancel-order" data-id="${o.id}">Cancelar</button>`:"—"}</td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">No hay pedidos registrados.</p>';}
  orders(){return this.pageHead("Pedidos","Crea solicitudes y actualiza su estado.",'<button class="button button-primary" data-action="new-order">＋ Crear pedido</button>')+`<div class="panel">${this.tableOrders(this.model.state.orders)}</div><p class="helper">Regla de negocio: confirmar un pedido no reserva inventario ni descuenta unidades.</p>`;}
  sales(){return this.pageHead("Ventas","Consulta las operaciones registradas y su valor.",'<button class="button button-primary" data-action="new-sale">＋ Registrar venta</button>')+`<div class="panel">${this.tableSales(this.model.state.sales)}</div>`;}
  tableSales(items){return items.length?`<div class="table-wrap"><table><thead><tr><th>Venta</th><th>Cliente</th><th>Fecha</th><th>Detalle</th><th>Total</th></tr></thead><tbody>${items.map(s=>`<tr><td>${this.escape(s.id)}</td><td>${this.escape(this.customerName(s.customerId))}</td><td>${new Date(s.createdAt).toLocaleString("es-CO")}</td><td>${s.items.map(i=>this.escape(i.name)+" × "+i.quantity).join("<br>")}</td><td><strong>${this.money(s.total)}</strong></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">Aún no hay ventas registradas.</p>';}
  inventory(){const a=this.model.state.products.filter(p=>p.active);return this.pageHead("Inventario","Consulta unidades disponibles y niveles mínimos.")+`<div class="stats"><div class="stat"><div class="stat-label">Unidades disponibles</div><div class="stat-value">${a.reduce((n,p)=>n+p.stock,0)}</div></div><div class="stat"><div class="stat-label">Referencias con alerta</div><div class="stat-value">${this.model.lowStock().length}</div></div><div class="stat"><div class="stat-label">Productos agotados</div><div class="stat-value">${a.filter(p=>p.stock===0).length}</div></div><div class="stat"><div class="stat-label">Valor comercial estimado</div><div class="stat-value">${this.money(a.reduce((n,p)=>n+p.stock*p.price,0))}</div></div></div><div class="panel">${this.tableProducts(a)}</div>`;}
  reports(){return this.pageHead("Reportes y respaldos","Descarga información del prototipo para consulta y respaldo.")+`<div class="panel"><div class="report-card"><div><strong>Reporte CSV</strong><p>Incluye ventas e inventario actual.</p></div><button class="button button-primary" data-action="export-csv">Descargar CSV</button></div><div class="report-card"><div><strong>Copia de respaldo JSON</strong><p>Incluye productos, clientes, pedidos y ventas.</p></div><button class="button button-primary" data-action="export-json">Descargar JSON</button></div></div>`;}
  renderTable(type,q){const query=q.toLocaleLowerCase("es");if(type==="products"){const a=this.model.state.products.filter(p=>(p.name+" "+p.sku+" "+p.category).toLocaleLowerCase("es").includes(query));document.querySelector("#products-table").innerHTML=this.tableProducts(a);}if(type==="customers"){const a=this.model.state.customers.filter(c=>(c.name+" "+c.document+" "+c.email).toLocaleLowerCase("es").includes(query));document.querySelector("#customers-table").innerHTML=this.tableCustomers(a);}}
  escape(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  field(name,label,type="text",value="",extra=""){return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${this.escape(value)}" ${extra} required></div>`;}
  selectField(name,label,options){return `<div class="field"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}" required>${options.map(o=>`<option value="${o.value}">${this.escape(o.label)}</option>`).join("")}</select></div>`;}
  openEditor(title,fields,save){this.pendingSave=save;document.querySelector("#editor-title").textContent=title;document.querySelector("#editor-fields").innerHTML=fields;document.querySelector("#editor").showModal();}
  productFields(p={}){return this.field("sku","SKU", "text",p.sku||"") + this.field("name","Nombre", "text",p.name||"") + this.field("category","Categoría","text",p.category||"General") + this.field("price","Precio (COP)","number",p.price??"", 'min="1" step="1"') + this.field("stock","Existencias","number",p.stock??0,'min="0" step="1"') + this.field("minimum","Stock mínimo","number",p.minimum??0,'min="0" step="1"');}
  customerFields(c={}){return this.field("name","Nombre completo","text",c.name||"") + this.field("document","Documento","text",c.document||"",'required') + this.field("email","Correo","email",c.email||"",'') + this.field("phone","Teléfono","tel",c.phone||"",'');}
  lineFields(){const opts=this.model.state.products.filter(p=>p.active).map(p=>({value:p.id,label:p.name+" (stock "+p.stock+")"}));if(!opts.length)throw new Error("Primero registre un producto activo.");return this.selectField("productId","Producto",opts)+this.field("quantity","Cantidad","number",1,'min="1" step="1"');}
  handleAction(e){const b=e.target.closest("[data-action]");if(!b)return;const id=b.dataset.id;try{switch(b.dataset.action){
    case "new-product":this.editingId=null;this.openEditor("Nuevo producto",this.productFields(),d=>this.model.addProduct(d));break;
    case "edit-product":{const p=this.model.product(id);this.editingId=id;this.openEditor("Editar producto",this.productFields(p),d=>this.model.updateProduct(id,d));break;}
    case "adjust-stock":{const p=this.model.product(id);const amount=prompt("Ajuste de existencias para "+p.name+". Use un número positivo para entrada o negativo para salida:","0");if(amount!==null){const n=Number(amount);if(!Number.isInteger(n)||n===0)throw new Error("Ingrese un ajuste entero distinto de cero.");this.model.adjustStock(id,n);this.notify("Existencias actualizadas.");this.render();}break;}
    case "deactivate-product":if(confirm("¿Desactivar este producto?")){this.model.deactivateProduct(id);this.notify("Producto desactivado.");this.render();}break;
    case "new-customer":this.openEditor("Nuevo cliente",this.customerFields(),d=>this.model.addCustomer(d));break;
    case "edit-customer":{const c=this.model.state.customers.find(x=>x.id===id);this.openEditor("Editar cliente",this.customerFields(c),d=>this.model.updateCustomer(id,d));break;}
    case "delete-customer":if(confirm("¿Eliminar este cliente?")){this.model.deleteCustomer(id);this.notify("Cliente eliminado.");this.render();}break;
    case "new-order":this.openTransaction("Crear pedido",false);break;
    case "new-sale":this.openTransaction("Registrar venta",true);break;
    case "confirm-order":this.model.updateOrderStatus(id,"Confirmado");this.notify("Pedido confirmado; no se reservaron existencias.");this.render();break;
    case "cancel-order":if(confirm("¿Cancelar el pedido?")){this.model.updateOrderStatus(id,"Cancelado");this.notify("Pedido cancelado.");this.render();}break;
    case "sell-order":if(confirm("¿Convertir el pedido en venta? Se validará y descontará el inventario.")){this.model.sellOrder(id);this.notify("Venta registrada y existencias descontadas.");this.render();}break;
    case "export-json":this.download("nexostock-respaldo.json",this.model.exportJSON(),"application/json");break;
    case "export-csv":this.download("nexostock-reporte.csv","\uFEFF"+this.model.exportCSV(),"text/csv;charset=utf-8");break;
  }}catch(err){this.notify(err.message,"error");}}
  openTransaction(title,isSale){const customers=this.model.state.customers.map(c=>({value:c.id,label:c.name}));if(!customers.length)throw new Error("Primero registre un cliente.");const customerHtml=this.selectField("customerId","Cliente",customers);this.openEditor(title,customerHtml+this.lineFields(),d=>{const payload=[{productId:d.productId,quantity:Number(d.quantity)}];return isSale?this.model.registerSale(d.customerId,payload):this.model.createOrder(d.customerId,payload);});}
  saveEditor(){try{const form=document.querySelector("#editor-form");const data=Object.fromEntries(new FormData(form).entries());this.pendingSave(data);document.querySelector("#editor").close();this.notify("Registro guardado correctamente.");this.render();}catch(err){this.notify(err.message,"error");}}
  download(name,content,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);this.notify("Archivo generado.");}
}
document.addEventListener("DOMContentLoaded",()=>{window.nexoStock=new NexoStock();window.nexoStockUI=new NexoStockUI(window.nexoStock);});