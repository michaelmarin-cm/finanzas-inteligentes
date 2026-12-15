
const KEY='fi_mvp_2';const defaultAccounts=[{name:'Bancolombia',currency:'COP',balance:0},{name:'Finandina',currency:'COP',balance:0},{name:'Nequi',currency:'COP',balance:0},{name:'Nu',currency:'COP',balance:0}];let data=load();let parsed=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{accounts:defaultAccounts,movements:[]}}catch(e){return{accounts:defaultAccounts,movements:[]}}}function persist(){localStorage.setItem(KEY,JSON.stringify(data))}function fmt(n,c='COP'){try{return new Intl.NumberFormat('es-CO',{style:'currency',currency:c,maximumFractionDigits:c==='COP'?0:2}).format(n)}catch(e){return n+' '+c}}function dateNow(){return new Date().toISOString().slice(0,10)}function monthNow(){return dateNow().slice(0,7)}function show(id){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===id));render()}function options(){return data.accounts.map((a,i)=>`<option value="${i}">${esc(a.name)} (${a.currency})</option>`).join('')}function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function render(){const monthInput=document.getElementById('monthFilter');if(monthInput&&!monthInput.value)monthInput.value=monthNow();const m=data.movements.filter(x=>x.date?.slice(0,7)===(document.getElementById('monthFilter').value||monthNow()));const inc=m.filter(x=>['income','refund'].includes(x.type)).reduce((s,x)=>s+x.amount,0),exp=m.filter(x=>['expense','investment'].includes(x.type)).reduce((s,x)=>s+x.amount,0);document.getElementById('income').textContent=fmt(inc);document.getElementById('expense').textContent=fmt(exp);document.getElementById('accountPreview').innerHTML=data.accounts.slice(0,4).map(a=>`<div class="account"><div><b>${esc(a.name)}</b><div class="muted" style="font-size:12px">${a.currency}</div></div><b>${fmt(a.balance,a.currency)}</b></div>`).join('')||'<div class="empty">Agrega una cuenta</div>';let recent=[...data.movements].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);document.getElementById('recent').innerHTML=recent.length?recent.map(itemHTML).join(''):'<div class="empty">Todavía no hay movimientos. Registra tu primero.</div>';document.getElementById('allMovements').innerHTML=data.movements.length?[...data.movements].sort((a,b)=>b.date.localeCompare(a.date)).map(itemHTML).join(''):'<div class="empty">Sin movimientos registrados</div>';document.getElementById('allAccounts').innerHTML=data.accounts.map(a=>`<div class="account"><div><b>${esc(a.name)}</b><div class="muted" style="font-size:12px">Saldo inicial + movimientos · ${a.currency}</div></div><b>${fmt(a.balance,a.currency)}</b></div>`).join('');let cats={};m.filter(x=>x.type==='expense').forEach(x=>cats[x.category]=(cats[x.category]||0)+x.amount);let sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);document.getElementById('categories').innerHTML=sorted.length?sorted.map(([k,v])=>`<div style="margin:12px 0"><div class="row"><span>${esc(k)}</span><b>${fmt(v)}</b></div><div class="bar"><i style="width:${Math.max(3,v/sorted[0][1]*100)}%"></i></div></div>`).join(''):'<div class="empty">Tus categorías aparecerán aquí</div>';let daily={};
const net=data.accounts
  .filter(a=>a.currency==='COP')
  .reduce((s,a)=>s+Number(a.balance||0),0);
document.getElementById('net').textContent=fmt(net,'COP');
m.filter(x=>x.type==='expense').forEach(x=>{
  daily[x.date]=(daily[x.date]||0)+x.amount;
});
let dailySorted=Object.entries(daily).sort((a,b)=>a[0].localeCompare(b[0]));
let highestDay=[...dailySorted].sort((a,b)=>b[1]-a[1])[0];
document.getElementById('dailyExpenses').innerHTML=dailySorted.length?
`<p><b>Día de mayor gasto:</b> ${highestDay[0]} · ${fmt(highestDay[1])}</p>`+
dailySorted.map(([day,value])=>`<div class="row" style="margin:12px 0"><span>${day}</span><b>${fmt(value)}</b></div>`).join(''):
'<div class="empty">No hay gastos registrados este mes</div>';document.getElementById('account').innerHTML=options();document.getElementById('toAccount').innerHTML=options()}

function askFinance(){
 const question=document.getElementById('botQuestion').value.toLowerCase().trim();
 const answer=document.getElementById('botAnswer');
 if(!question){
  answer.textContent='Escríbeme una pregunta primero.';
  return;
 }
 const movements=data.movements;
 const expenses=movements.filter(x=>x.type==='expense');
 const incomes=movements.filter(x=>['income','refund'].includes(x.type));
 const fmtBot=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
 let result='';

 if(/día|dia/.test(question)&&/gast|mayor|más|mas/.test(question)){
  const daily={};
  expenses.forEach(x=>daily[x.date]=(daily[x.date]||0)+x.amount);
  const best=Object.entries(daily).sort((a,b)=>b[1]-a[1])[0];
  result=best?'Tu día de mayor gasto fue el '+best[0]+' con '+fmtBot(best[1])+'.':'Todavía no tienes gastos registrados.';
 }
 else if(/categor[ií]a/.test(question)){
  const cats={};
  expenses.forEach(x=>cats[x.category]=(cats[x.category]||0)+x.amount);
  const best=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];
  result=best?'Tu categoría con más gastos es '+best[0]+', con '+fmtBot(best[1])+'.':'No hay gastos registrados.';
 }
 else if(/ingres|recib/.test(question)){
  result='Tus ingresos registrados suman '+fmtBot(incomes.reduce((s,x)=>s+x.amount,0))+'.';
 }
 else if(/gast|compr|total/.test(question)){
  result='Tus gastos registrados suman '+fmtBot(expenses.reduce((s,x)=>s+x.amount,0))+'.';
 }
 else{
  result='Puedo decirte cuánto has gastado, cuánto has recibido, cuál fue tu día de mayor gasto y qué categoría tiene más gastos.';
 }
 answer.textContent=result;
}
function itemHTML(x){let sign=['income','refund'].includes(x.type)?'+':'−';let cls=sign==='+'?'green':'red';let a=data.accounts[x.account]||{name:'Cuenta'};return `<div class="movement row"><div class="left"><div class="ico">${x.type==='income'?'↙':x.type==='transfer'?'⇄':x.type==='investment'?'▤':'↗'}</div><div><strong>${esc(x.description)}</strong><small>${esc(x.category)} · ${esc(a.name)} · ${esc(x.date)}</small></div></div><div class="amount ${cls}">${sign}${fmt(x.amount,x.currency)}</div></div>`}
function openForm(type='expense'){show('form');document.getElementById('type').value=type;document.getElementById('description').value='';document.getElementById('amount').value='';document.getElementById('date').value=dateNow();document.getElementById('notes').value='';adjustForm()}function adjustForm(){let t=document.getElementById('type').value;document.getElementById('toWrap').classList.toggle('hidden',t!=='transfer');document.getElementById('formTitle').textContent=t==='income'?'Registrar ingreso':t==='transfer'?'Transferir entre cuentas':t==='investment'?'Registrar inversión':'Registrar gasto'}function saveMovement(){let type=document.getElementById('type').value,amount=Number(document.getElementById('amount').value),account=Number(document.getElementById('account').value),to=Number(document.getElementById('toAccount').value),currency=document.getElementById('currency').value;if(!amount||amount<0||!document.getElementById('description').value.trim()){alert('Completa descripción y valor.');return}let x={id:Date.now(),type,amount,account,toAccount:to,currency,description:document.getElementById('description').value.trim(),category:document.getElementById('category').value,date:document.getElementById('date').value||dateNow(),notes:document.getElementById('notes').value,fingerprint:window.pendingFingerprint||null};window.pendingFingerprint=null;data.movements.push(x);if(type==='income'||type==='refund')data.accounts[account].balance+=amount;else if(type==='expense'||type==='investment')data.accounts[account].balance-=amount;else if(type==='transfer'){data.accounts[account].balance-=amount;data.accounts[to].balance+=amount}persist();show('dashboard')}

function parseMessage(){
 const raw=document.getElementById('message').value.trim();
 if(!raw){alert('Pega primero un mensaje.');return}
 const low=raw.toLowerCase();
 const bank=/bancolombia|banco de colombia/.test(low)?'Bancolombia':/finandina/.test(low)?'Finandina':/nequi/.test(low)?'Nequi':/\bnu\b|nu bank/.test(low)?'Nu':'Entidad no identificada';
 const moneyPatterns=[/\$\s*\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?/,/\bCOP\s*\$?\s*\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?\b/i,/(?:\$\s*)\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?/,/\b\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?\s*(?:cop|pesos)?\b/i,/(?:\$\s*)\d+(?:,\d{1,2})?/];
 let token=''; for(const re of moneyPatterns){const m=raw.match(re);if(m){token=m[0];break}}
 let amount=0;
 if(token){let n=token.replace(/[^\d.,]/g,'');if(n.includes(',')&&n.includes('.')){if(n.lastIndexOf('.')>n.lastIndexOf(','))n=n.replace(/,/g,'');else n=n.replace(/\./g,'').replace(',','.')}else if(n.includes(',')){let p=n.split(',');n=p.length===2&&p[1].length<=2?p[0].replace(/\./g,'')+'.'+p[1]:n.replace(/,/g,'')}else if((n.match(/\./g)||[]).length>1)n=n.replace(/\./g,'');else if(n.includes('.')){let p=n.split('.');if(p[1].length===3)n=n.replace(/\./g,'')}amount=Number(n)}
 const isTransfer=/transferencia|traslado|enviaste|env[ií]o a/.test(low);
 const isIncome=/recibiste|te enviaron|abon[oó]|consignaci[oó]n|transferencia recibida|pago recibido|ingreso/.test(low);
 const isRefund=/devoluci[oó]n|revers[oó]|reembolso/.test(low);
 const isCardPayment=/pagaste tu tarjeta|pago de tarjeta|pago tarjeta|abono a tarjeta/.test(low);
 let type=isRefund?'refund':isTransfer?'transfer':isIncome?'income':'expense';
 if(isCardPayment)type='expense';
 const merchantMatch=raw.match(/n[oó]mina\s+de\s+([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ ]{2,45}?)(?=\s+por\s+\$)|(?:en|comercio|establecimiento|compra en)\s+([A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑa-záéíóúñ0-9 .&'-]{2,35})/i);
 let merchant=merchantMatch?(merchantMatch[1]||merchantMatch[2]).trim():'';
 if(/n[oó]mina/i.test(raw))merchant='Nómina - '+merchant;
 let category='Otros';
 if(/n[oó]mina|salario|sueldo|pago de n[oó]mina/.test(low))category='Salario';
 else if(/mercado|supermercado|[ée]xito|carulla|d1|ara|ol[ií]mpica/.test(low))category='Alimentación';
 else if(/gasolina|combustible|gasolinera|estaci[oó]n de servicio|\beds\b|terpel|primax|biomax|texaco|coesco|eds\s|distribuidora de combustible/.test(low))category='Combustible';
 else if(/uber|taxi|peaje|transporte|parqueadero/.test(low))category='Transporte';
 else if(/restaurante|comida|domicilio|rappi|didi food/.test(low))category='Restaurantes';
 else if(/netflix|spotify|cine|juego|entretenimiento/.test(low))category='Entretenimiento';
 else if(/servicio p[uú]blico|energ[ií]a|agua|internet|telefon[ií]a/.test(low))category='Servicios';
 else if(/inter[eé]s|cuota de manejo|tarjeta de cr[eé]dito|pago de tarjeta/.test(low))category='Deudas';
 else if(/rendimiento|intereses recibidos|cdt|inversi[oó]n/.test(low))category='Inversiones';
 else if(type==='income' && category==='Otros')category='Otros ingresos';
 const dateMatch=raw.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
 let smsDate=dateNow();
 if(dateMatch){
  const dd=Number(dateMatch[1]),mm=Number(dateMatch[2]),yy=Number(dateMatch[3]);
  const candidate=new Date(yy,mm-1,dd);
  if(candidate.getFullYear()===yy&&candidate.getMonth()===mm-1&&candidate.getDate()===dd){
   smsDate=yy+'-'+String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0');
  }
 }
 const fingerprint=raw.toLowerCase().replace(/\s+/g,' ').trim();
 const duplicate=data.movements.some(x=>x.fingerprint===fingerprint);
 parsed={amount,type,category,description:merchant||raw.slice(0,70),merchant,bank,currency:/\busd\b|d[óo]lares/.test(low)?'USD':'COP',date:smsDate,fingerprint,raw,duplicate};
 document.getElementById('parsedText').innerHTML=`<b>${type==='income'?'Ingreso':type==='transfer'?'Posible transferencia':type==='refund'?'Devolución':'Posible gasto'} · ${amount?fmt(amount,parsed.currency):'Valor no detectado'}</b><p>Entidad: ${esc(bank)}<br>Comercio: ${esc(merchant||'No identificado')}<br>Categoría sugerida: ${esc(category)}<br>Moneda sugerida: ${esc(parsed.currency)}</p>${duplicate?'<p style="color:var(--red)"><b>Posible duplicado:</b> ya existe un movimiento con el mismo mensaje.</p>':''}<small class="muted">Reconocimiento por reglas locales; puede equivocarse. Verifica los datos antes de guardar.</small>`;
 document.getElementById('parseResult').classList.remove('hidden');
}
function useParsed(){
 if(!parsed?.amount){alert('No pude detectar un valor fiable. Regístralo manualmente.');return}
 if(parsed.duplicate){alert('Este mensaje ya fue importado. No se guardará nuevamente.');return;}
 openForm(parsed.type);document.getElementById('date').value=parsed.date;document.getElementById('description').value=parsed.description;document.getElementById('amount').value=parsed.amount;document.getElementById('category').value=parsed.category;document.getElementById('currency').value=parsed.currency;
 const idx=data.accounts.findIndex(a=>a.name===parsed.bank);if(idx>=0)document.getElementById('account').value=idx;
 document.getElementById('notes').value='Importado de mensaje. Entidad detectada: '+parsed.bank;
 window.pendingFingerprint=parsed.fingerprint;document.getElementById('message').value='';
}

function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='finanzas-inteligentes-respaldo.json';a.click();URL.revokeObjectURL(a.href)}function restoreData(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!Array.isArray(d.accounts)||!Array.isArray(d.movements))throw 0;data=d;persist();render();alert('Respaldo importado.')}catch(_){alert('Archivo de respaldo no válido.')}};r.readAsText(f)}function resetData(){if(confirm('¿Borrar todos los movimientos y saldos locales? Esta acción no se puede deshacer.')){data={accounts:defaultAccounts.map(x=>({...x})),movements:[]};persist();render()}}document.getElementById('date').value=dateNow();render();

const SUPABASE_URL = 'https://wwbclzosrkrkiumwnrcv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_LvXMeXijPuUIp-294lcjGw_IyrOOsAt';

const sbClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
async function syncAccounts(userId) {
  const { data: remoteAccounts, error } = await sbClient
    .from('accounts')
    .select('id, name, currency, balance')
    .eq('user_id', userId);

  if (error) throw error;

  for (const account of data.accounts) {
    let remote = remoteAccounts.find(
      a => a.name === account.name && a.currency === account.currency
    );

    if (!remote) {
      const { data: created, error: insertError } = await sbClient
        .from('accounts')
        .insert({
          user_id: userId,
          name: account.name,
          type: 'bank',
          currency: account.currency,
          balance: account.balance
        })
        .select()
        .single();

      if (insertError) throw insertError;
      remote = created;
      remoteAccounts.push(remote);
    }

    account.supabaseId = remote.id;
    account.balance = Number(remote.balance) || 0;
  }

  persist();
}
function authMessage(message) {
  document.getElementById('authMessage').textContent = message;
}

async function signUp() {
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;

  if (!email || password.length < 6) {
    authMessage('Ingresa un correo y una contraseña de mínimo 6 caracteres.');
    return;
  }

  const { error } = await sbClient.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: 'https://michaelmarin-cm.github.io/finanzas-inteligentes/'
    }
  });

  authMessage(error ? error.message : 'Revisa tu correo para confirmar tu cuenta.');
}
async function syncMovements(userId) {
  const { data: remoteMovements, error } = await sbClient
    .from('movements')
    .select('local_id, account_id, to_account_id, type, amount, category, description, notes, date, installments')
    .eq('user_id', userId);

  if (error) throw error;

  for (const remote of remoteMovements) {
    const exists = data.movements.some(
      x => String(x.id) === String(remote.local_id)
    );

    if (exists) continue;

    const accountIndex = data.accounts.findIndex(
      a => a.supabaseId === remote.account_id
    );

    if (accountIndex < 0) {
      throw new Error('No se encontró la cuenta de un movimiento.');
    }

    const toIndex = remote.to_account_id
      ? data.accounts.findIndex(a => a.supabaseId === remote.to_account_id)
      : -1;

    data.movements.push({
      id: Number(remote.local_id),
      type: remote.type,
      amount: Number(remote.amount),
      account: accountIndex,
      toAccount: toIndex,
      currency: data.accounts[accountIndex].currency,
      description: remote.description || '',
      category: remote.category || 'Otros',
      date: remote.date,
      notes: remote.notes || '',
      fingerprint: null
    });
  }

  persist();
  render();
}
async function sendMovementToCloud(x, userId) {
  const account = data.accounts[x.account];
  const toAccount = data.accounts[x.toAccount];

  if (!account?.supabaseId) {
    throw new Error('No se encontró el identificador de la cuenta.');
  }

  const { data: existing, error: searchError } = await sbClient
    .from('movements')
    .select('id')
    .eq('user_id', userId)
    .eq('local_id', String(x.id))
    .maybeSingle();

  if (searchError) throw searchError;

  if (!existing) {
    const { error } = await sbClient.from('movements').insert({
      user_id: userId,
      local_id: String(x.id),
      account_id: account.supabaseId,
      to_account_id: x.type === 'transfer' ? toAccount?.supabaseId : null,
      type: x.type,
      amount: x.amount,
      category: x.category,
      description: x.description,
      notes: x.notes,
      date: x.date
    });

    if (error) throw error;
  }

  const { error: balanceError } = await sbClient
    .from('accounts')
    .update({ balance: account.balance })
    .eq('id', account.supabaseId);

  if (balanceError) throw balanceError;

  if (x.type === 'transfer' && toAccount?.supabaseId) {
    const { error } = await sbClient
      .from('accounts')
      .update({ balance: toAccount.balance })
      .eq('id', toAccount.supabaseId);

    if (error) throw error;
  }
}
async function migrateLocalHistory() {
  if (!confirm('¿Deseas subir los movimientos de este dispositivo a la nube? Los saldos no se modificarán.')) {
    return;
  }

  try {
    const { data: { user }, error: userError } = await sbClient.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error('Inicia sesión para continuar.');

    const { data: remoteRows, error: searchError } = await sbClient
      .from('movements')
      .select('local_id')
      .eq('user_id', user.id);

    if (searchError) throw searchError;

    const existingIds = new Set(
      remoteRows.map(row => String(row.local_id))
    );

    let uploaded = 0;

    for (const movement of data.movements) {
      const localId = String(movement.id);

      if (existingIds.has(localId)) continue;

      const account = data.accounts[movement.account];

      if (!account?.supabaseId) {
        throw new Error('Falta sincronizar la cuenta: ' + (account?.name || 'desconocida'));
      }

      const toAccount = data.accounts[movement.toAccount];

      if (movement.type === 'transfer' && !toAccount?.supabaseId) {
        throw new Error('Falta sincronizar la cuenta de destino de una transferencia.');
      }

      const { error } = await sbClient.from('movements').insert({
        user_id: user.id,
        local_id: localId,
        account_id: account.supabaseId,
        to_account_id: movement.type === 'transfer' ? toAccount.supabaseId : null,
        type: movement.type,
        amount: movement.amount,
        category: movement.category || 'Otros',
        description: movement.description || '',
        notes: movement.notes || '',
        date: movement.date,
        installments: movement.installments || null
      });

      if (error) throw error;

      existingIds.add(localId);
      uploaded++;
    }

    alert('Migración terminada. Movimientos nuevos subidos: ' + uploaded + '. Los saldos no fueron modificados.');
  } catch (error) {
    alert('La migración se detuvo: ' + error.message + '. Puedes volver a intentarlo; se omitirán los movimientos ya subidos.');
  }
}

async function saveMovement() {
  const type = document.getElementById('type').value;
  const amount = Number(document.getElementById('amount').value);
  const account = Number(document.getElementById('account').value);
  const to = Number(document.getElementById('toAccount').value);
  const currency = document.getElementById('currency').value;

  if (!amount || amount < 0 ||
      !document.getElementById('description').value.trim()) {
    alert('Completa descripción y valor.');
    return;
  }

  if (!data.accounts[account] ||
      (type === 'transfer' && (!data.accounts[to] || account === to))) {
    alert('Selecciona cuentas válidas para el movimiento.');
    return;
  }

  const x = {
    id: Date.now(),
    type,
    amount,
    account,
    toAccount: to,
    currency,
    description: document.getElementById('description').value.trim(),
    category: document.getElementById('category').value,
    date: document.getElementById('date').value || dateNow(),
    notes: document.getElementById('notes').value,
    fingerprint: window.pendingFingerprint || null
  };

  window.pendingFingerprint = null;
  data.movements.push(x);

  if (type === 'income' || type === 'refund') {
    data.accounts[account].balance += amount;
  } else if (type === 'expense' || type === 'investment') {
    data.accounts[account].balance -= amount;
  } else if (type === 'transfer') {
    data.accounts[account].balance -= amount;
    data.accounts[to].balance += amount;
  }

  persist();
  show('dashboard');

  try {
    const { data: { user } } = await sbClient.auth.getUser();

    if (!user) throw new Error('Inicia sesión nuevamente.');

    await sendMovementToCloud(x, user.id);
    alert('Movimiento guardado y sincronizado en la nube.');
  } catch (error) {
    alert('Se guardó en este dispositivo, pero falló la sincronización: ' + error.message);
  }
}

async function signIn() {
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;

  const { error } = await sbClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    authMessage(error.message);
  }
  if (!error) {
    try {
      const { data: { user } } = await sbClient.auth.getUser();
      if (user) await syncAccounts(user.id);
      if (user) await syncMovements(user.id);
    if (user) await loadCreditCards();
    } catch (e) {
      authMessage('Error al sincronizar: ' + e.message);
    }
  }}

async function resetPassword() {
  const email = document.getElementById('authEmail').value.trim();

  if (!email) {
    authMessage('Primero escribe tu correo electrónico.');
    return;
  }

  const { error } = await sbClient.auth.resetPasswordForEmail(email, {
    redirectTo: 'https://michaelmarin-cm.github.io/finanzas-inteligentes/'
  });

  authMessage(error ? error.message : 'Te enviamos un correo para recuperar tu contraseña.');
}

async function signOut() {
  const { error } = await sbClient.auth.signOut();

  if (error) {
    alert('No se pudo cerrar sesión: ' + error.message);
    return;
  }

  await checkSession();
}

async function checkSession() {
  const { data: { session } } = await sbClient.auth.getSession();

  const loggedIn = !!session;

  document.getElementById('authGate').style.display =
    loggedIn ? 'none' : 'block';

  document.getElementById('appShell').style.display =
    loggedIn ? 'block' : 'none';

  document.querySelector('.nav').style.display =
    loggedIn ? 'flex' : 'none';
}

sbClient.auth.onAuthStateChange(() => {
  checkSession();
});

checkSession();

async function restoreCloudOnOpen() {
  try {
    const { data: { session } } = await sbClient.auth.getSession();

    if (!session?.user) return;

    await syncAccounts(session.user.id);
    await syncMovements(session.user.id);
    await loadCreditCards();
  } catch (e) {
    authMessage('Error al recuperar datos: ' + e.message);
  }
}

restoreCloudOnOpen();
async function saveCreditCard() {
  const bank = document.getElementById('ccBank').value.trim();
  const cardName = document.getElementById('ccName').value.trim();
  const creditLimit = Number(document.getElementById('ccLimit').value);
  const closingDay = Number(document.getElementById('ccClosing').value);
  const dueDay = Number(document.getElementById('ccDue').value);

  if (!bank || !cardName || creditLimit <= 0 ||
      closingDay < 1 || closingDay > 31 ||
      dueDay < 1 || dueDay > 31) {
    alert('Completa todos los datos correctamente.');
    return;
  }

  try {
    const { data: { user }, error: userError } =
      await sbClient.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error('Inicia sesión nuevamente.');

    const { error } = await sbClient.from('credit_cards').insert({
      user_id: user.id,
      bank,
      card_name: cardName,
      credit_limit: creditLimit,
      currency: 'COP',
      closing_day: closingDay,
      due_day: dueDay
    });

    if (error) throw error;

    alert('¡Tarjeta guardada correctamente!');
    document.getElementById('ccBank').value = '';
    document.getElementById('ccName').value = '';
    document.getElementById('ccLimit').value = '';
    document.getElementById('ccClosing').value = '';
    document.getElementById('ccDue').value = '';

    await loadCreditCards();
  } catch (error) {
    alert('No se pudo guardar la tarjeta: ' + error.message);
  }
}

 async function loadCreditCards() {
  try {
    const { data: { user }, error: userError } =
      await sbClient.auth.getUser();

    if (userError) throw userError;
    if (!user) return;

    const { data: cards, error } = await sbClient
      .from('credit_cards')
      .select('id, bank, card_name, credit_limit, currency, closing_day, due_day')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const { data: purchases, error: purchaseError } = await sbClient
      .from('credit_card_purchases')
      .select('credit_card_id, amount')
      .eq('user_id', user.id);

    if (purchaseError) throw purchaseError;

    const totals = {};
    purchases.forEach(p => {
      totals[p.credit_card_id] =
        (totals[p.credit_card_id] || 0) + Number(p.amount);
    });

    const selector = document.getElementById('ccPurchaseCard');

    if (selector) {
      selector.innerHTML =
        '<option value="">Selecciona una tarjeta</option>' +
        cards.map(card =>
          `<option value="${esc(card.id)}">${esc(card.bank)} · ${esc(card.card_name)}</option>`
        ).join('');
    }

    document.getElementById('creditCardsList').innerHTML =
      cards.length
        ? cards.map(card => {
          const used = totals[card.id] || 0;
          const available = Number(card.credit_limit) - used;

          return `
            <div class="account">
              <div>
                <b>${esc(card.bank)} · ${esc(card.card_name)}</b>
                <div class="muted" style="font-size:12px">
                  Cupo total: ${fmt(Number(card.credit_limit), card.currency)}
                  <br>Utilizado: ${fmt(used, card.currency)}
                  <br>Disponible: ${fmt(available, card.currency)}
                  <br>Corte: día ${card.closing_day}
                  · Pago: día ${card.due_day}
                </div>
              </div>
            </div>
          `;
        }).join('')
        : '<div class="empty">Todavía no tienes tarjetas registradas.</div>';

  } catch (error) {
    document.getElementById('creditCardsList').textContent =
      'Error al cargar tarjetas: ' + error.message;
  }
}
async function saveCreditCardPurchase() {
  const cardId = document.getElementById('ccPurchaseCard').value;
  const description = document.getElementById('ccPurchaseDescription').value.trim();
  const amount = Number(document.getElementById('ccPurchaseAmount').value);
  const purchaseDate = document.getElementById('ccPurchaseDate').value;

  if (!cardId || !description || amount <= 0 || !purchaseDate) {
    alert('Completa todos los datos de la compra.');
    return;
  }

  try {
    const { data: { user }, error: userError } =
      await sbClient.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error('Inicia sesión nuevamente.');

    const { error } = await sbClient
      .from('credit_card_purchases')
      .insert({
        user_id: user.id,
        credit_card_id: cardId,
        description,
        amount,
        purchase_date: purchaseDate
      });

    if (error) throw error;

    alert('¡Compra guardada correctamente!');

    document.getElementById('ccPurchaseDescription').value = '';
    document.getElementById('ccPurchaseAmount').value = '';
    document.getElementById('ccPurchaseDate').value = '';

    await loadCreditCards();

  } catch (error) {
    alert('Error al guardar la compra: ' + error.message);
  }
}
