import { createClient } from '@supabase/supabase-js';
import './style.css';
import './theme.css';

const env = import.meta.env;
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_ANON_KEY;
const $ = (selector) => document.querySelector(selector);
const state = { profile: null, tutors: [], pets: [], modalType: null, editing: null, page: 'dashboard' };
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function toast(message, error = false) {
  const el = $('#toast'); el.textContent = message; el.classList.toggle('is-error', error);
  el.classList.remove('hidden'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.add('hidden'), 3500);
}
function showError(error) { console.error(error); toast(error?.message || 'Ocorreu um erro inesperado.', true); }
function dateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('pt-BR', { dateStyle:'short', timeStyle:'short' });
}
function appointmentTimestamp(value) {
  if (!value) throw new Error('Informe uma data e hora válida.');
  const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2}):([0-9]{2})(?:([.:][0-9]{2}))?$/.exec(value);
  if (!match) throw new Error('Formato de data e hora inválido. Use o seletor exibido pelo campo.');
  const [, year, month, day, hour, minute] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), 0, 0);
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day) || date.getHours() !== Number(hour) || date.getMinutes() !== Number(minute)) {
    throw new Error('Informe uma data e hora válida.');
  }
  return date.toISOString();
}
function statusPill(status) {
  const labels = { AGENDADO:'Agendado', CONFIRMADO:'Confirmado', CONCLUIDO:'Concluído', CANCELADO:'Cancelado' };
  return `<span class="status ${esc(status)}">${labels[status] || esc(status)}</span>`;
}
function table(headers, rows) {
  return `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(row => `<tr>${row.map(cell => `<td>${cell ?? ''}</td>`).join('')}</tr>`).join('') : `<tr><td class="empty" colspan="${headers.length}">Nenhum registro encontrado.</td></tr>`}</tbody></table>`;
}
function requireConfig() {
  if (!supabase) {
    $('#auth-message').textContent = 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de ambiente da Vercel (ou no arquivo .env.local).';
    $('#login-form button').disabled = true;
    return false;
  }
  return true;
}
async function loadProfile(user) {
  const { data, error } = await supabase.from('profiles').select('id,nome,email,perfil,ativo').eq('id', user.id).single();
  if (error) throw new Error('Perfil não encontrado. Execute o SQL de instalação do projeto no Supabase.');
  if (!data.ativo) { await supabase.auth.signOut(); throw new Error('Este usuário está desativado.'); }
  state.profile = data;
  $('#user-name').textContent = data.nome;
  $('#user-role').textContent = data.perfil === 'ADMIN' ? 'Administrador' : 'Atendente';
  $('#user-avatar').textContent = (data.nome || 'P').trim().charAt(0).toUpperCase();
  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', data.perfil !== 'ADMIN'));
  $('#auth-screen').classList.add('hidden'); $('#app-layout').classList.remove('hidden');
  $('#today-label').textContent = new Intl.DateTimeFormat('pt-BR', { dateStyle:'full' }).format(new Date());
  navigate('dashboard');
}
function navigate(page) {
  state.page = page;
  document.querySelectorAll('.page').forEach(el => el.classList.add('hidden'));
  $(`#page-${page}`).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  $('#page-heading').textContent = ({dashboard:'Visão geral',tutores:'Tutores',pets:'Pets',agendamentos:'Agendamentos',usuarios:'Usuários'})[page];
  ({dashboard:loadDashboard,tutores:loadTutors,pets:loadPets,agendamentos:loadAppointments,usuarios:loadUsers})[page]().catch(showError);
}
async function loadDashboard() {
  const start = new Date(); start.setHours(0,0,0,0);
  const end = new Date(start); end.setDate(end.getDate()+1);
  const [t,p,a,n] = await Promise.all([
    supabase.from('tutores').select('id',{count:'exact',head:true}).eq('ativo',true),
    supabase.from('pets').select('id',{count:'exact',head:true}).eq('ativo',true),
    supabase.from('agendamentos').select('id',{count:'exact',head:true}).gte('data_hora',start.toISOString()).lt('data_hora',end.toISOString()).neq('status','CANCELADO'),
    supabase.from('agendamentos').select('id,data_hora,motivo,status,id_pet,id_tutor').gte('data_hora',new Date().toISOString()).neq('status','CANCELADO').order('data_hora').limit(7)
  ]);
  for (const r of [t,p,a,n]) if (r.error) throw r.error;

  const appointments = n.data || [];
  const petIds = [...new Set(appointments.map(x => x.id_pet).filter(Boolean))];
  const tutorIds = [...new Set(appointments.map(x => x.id_tutor).filter(Boolean))];
  const [petsResult, tutorsResult] = await Promise.all([
    petIds.length ? supabase.from('pets').select('id,nome').in('id',petIds) : Promise.resolve({data:[],error:null}),
    tutorIds.length ? supabase.from('tutores').select('id,nome').in('id',tutorIds) : Promise.resolve({data:[],error:null})
  ]);
  if (petsResult.error) throw petsResult.error;
  if (tutorsResult.error) throw tutorsResult.error;
  const petNames = new Map((petsResult.data || []).map(x => [x.id,String(x.nome)]));
  const tutorNames = new Map((tutorsResult.data || []).map(x => [x.id,String(x.nome)]));

  $('#stat-tutores').textContent = t.count ?? 0; $('#stat-pets').textContent = p.count ?? 0; $('#stat-today').textContent = a.count ?? 0;
  $('#dashboard-agenda').innerHTML = table(['Data e hora','Pet','Tutor','Motivo','Status'], appointments.map(x => [dateTime(x.data_hora),esc(petNames.get(x.id_pet)||'—'),esc(tutorNames.get(x.id_tutor)||'—'),esc(x.motivo),statusPill(x.status)]));
}
async function loadTutors() {
  const term = $('#tutor-search').value.trim();
  let query = supabase.from('tutores').select('*').eq('ativo',true).order('nome').limit(500);
  if (term) query = query.or(`nome.ilike.%${term}%,telefone.ilike.%${term}%,email.ilike.%${term}%`);
  const {data,error} = await query; if(error) throw error; state.tutors = data || [];
  $('#tutores-table').innerHTML = table(['Nome','Telefone','E-mail','Documento','Ações'],state.tutors.map(x=>[
    `<b>${esc(x.nome)}</b>`,esc(x.telefone),esc(x.email||'—'),esc(x.documento||'—'),
    `<div class="row-actions"><button class="text-action" data-edit-tutor="${x.id}">Editar</button><button class="text-action danger" data-disable-tutor="${x.id}">Desativar</button></div>`
  ]));
}
async function loadPets() {
  const term = $('#pet-search').value.trim();
  let query = supabase.from('pets').select('*,tutores(nome)').eq('ativo',true).order('nome').limit(500);
  if(term) query=query.or(`nome.ilike.%${term}%,especie.ilike.%${term}%,raca.ilike.%${term}%`);
  const {data,error}=await query; if(error) throw error; state.pets=data||[];
  $('#pets-table').innerHTML=table(['Pet','Espécie / raça','Tutor','Sexo','Ações'],state.pets.map(x=>[
    `<b>${esc(x.nome)}</b>`,`${esc(x.especie)}${x.raca?' / '+esc(x.raca):''}`,esc(x.tutores?.nome),esc(x.sexo||'—'),
    `<div class="row-actions"><button class="text-action" data-edit-pet="${x.id}">Editar</button><button class="text-action danger" data-disable-pet="${x.id}">Desativar</button></div>`
  ]));
}
async function loadAppointments() {
  let query=supabase.from('agendamentos').select('*').order('data_hora',{ascending:false}).limit(500);
  const date=$('#agenda-date').value, status=$('#agenda-status').value;
  if(date){query=query.gte('data_hora',`${date}T00:00:00`).lt('data_hora',`${date}T23:59:59.999`);}
  if(status) query=query.eq('status',status);
  const {data,error}=await query;if(error)throw error;

  const appointments=data||[];
  const petIds=[...new Set(appointments.map(x=>x.id_pet).filter(Boolean))];
  const tutorIds=[...new Set(appointments.map(x=>x.id_tutor).filter(Boolean))];
  const [petsResult,tutorsResult]=await Promise.all([
    petIds.length?supabase.from('pets').select('id,nome').in('id',petIds):Promise.resolve({data:[],error:null}),
    tutorIds.length?supabase.from('tutores').select('id,nome').in('id',tutorIds):Promise.resolve({data:[],error:null})
  ]);
  if(petsResult.error)throw petsResult.error;
  if(tutorsResult.error)throw tutorsResult.error;
  const petNames=new Map((petsResult.data||[]).map(x=>[x.id,String(x.nome)]));
  const tutorNames=new Map((tutorsResult.data||[]).map(x=>[x.id,String(x.nome)]));

  $('#agendamentos-table').innerHTML=table(['Data e hora','Pet','Tutor','Motivo','Status','Atualizar'],appointments.map(x=>[
    dateTime(x.data_hora),esc(petNames.get(x.id_pet)||'—'),esc(tutorNames.get(x.id_tutor)||'—'),esc(x.motivo),statusPill(x.status),
    `<select class="status-select" data-update-status="${x.id}">${['AGENDADO','CONFIRMADO','CONCLUIDO','CANCELADO'].map(s=>`<option value="${s}" ${s===x.status?'selected':''}>${({AGENDADO:'Agendado',CONFIRMADO:'Confirmado',CONCLUIDO:'Concluído',CANCELADO:'Cancelado'})[s]}</option>`).join('')}</select>`
  ]));
}
async function loadUsers() {
  const {data,error}=await supabase.from('profiles').select('id,nome,email,perfil,ativo').order('nome');
  if(error)throw error;
  $('#usuarios-table').innerHTML=table(['Nome','E-mail','Perfil','Situação'],(data||[]).map(x=>[esc(x.nome),esc(x.email),esc(x.perfil),x.ativo?'Ativo':'Inativo']));
}
function inputField(name,label,type='text',value='',wide=false,required=false,options=[]) {
  let control='';
  if(type==='select') control=`<select name="${name}" ${required?'required':''}>${options.map(o=>`<option value="${esc(o.value)}" ${String(o.value)===String(value)?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;
  else if(type==='textarea') control=`<textarea name="${name}">${esc(value)}</textarea>`;
  else control=`<input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''}>`;
  return `<label class="${wide?'wide':''}">${label}${control}</label>`;
}
async function openDialog(type,record=null) {
  state.modalType=type;state.editing=record;$('#dialog-error').textContent='';
  let html='';
  if(type==='tutor') html=inputField('nome','Nome completo','text',record?.nome||'',true,true)+inputField('telefone','Telefone','tel',record?.telefone||'',false,true)+inputField('email','E-mail','email',record?.email||'')+inputField('documento','CPF / documento','text',record?.documento||'')+inputField('endereco','Endereço','text',record?.endereco||'',true);
  if(type==='pet'||type==='agendamento'){
    const [tr,pr]=await Promise.all([supabase.from('tutores').select('id,nome').eq('ativo',true).order('nome'),supabase.from('pets').select('id,nome,id_tutor').eq('ativo',true).order('nome')]);
    if(tr.error)throw tr.error;if(pr.error)throw pr.error;state.tutors=tr.data||[];state.pets=pr.data||[];
    if(type==='pet') html=inputField('id_tutor','Tutor responsável','select',record?.id_tutor||'',true,true,state.tutors.map(x=>({value:x.id,label:x.nome})))+inputField('nome','Nome do pet','text',record?.nome||'',false,true)+inputField('especie','Espécie','text',record?.especie||'',false,true)+inputField('raca','Raça','text',record?.raca||'')+inputField('sexo','Sexo','select',record?.sexo||'NAO_INFORMADO',false,false,[{value:'NAO_INFORMADO',label:'Não informado'},{value:'MACHO',label:'Macho'},{value:'FEMEA',label:'Fêmea'}])+inputField('data_nascimento','Data de nascimento','date',record?.data_nascimento||'')+inputField('observacoes','Observações','textarea',record?.observacoes||'',true);
    else html=inputField('id_tutor','Tutor','select','',false,true,state.tutors.map(x=>({value:x.id,label:x.nome})))+inputField('id_pet','Pet','select','',false,true,state.pets.map(x=>({value:x.id,label:x.nome})))+inputField('data_hora','Data e hora','datetime-local','',false,true)+inputField('motivo','Motivo','text','',true,true)+inputField('observacoes','Observações','textarea','',true);
  }
  $('#dialog-title').textContent=({tutor:record?'Editar tutor':'Novo tutor',pet:record?'Editar pet':'Novo pet',agendamento:'Novo agendamento'})[type];
  $('#dialog-fields').innerHTML=html;
  if(type==='agendamento'){
    const tutorSelect=$('[name="id_tutor"]'),petSelect=$('[name="id_pet"]');
    tutorSelect.addEventListener('change',()=>{petSelect.innerHTML=state.pets.filter(p=>String(p.id_tutor)===tutorSelect.value).map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('');});
    tutorSelect.dispatchEvent(new Event('change'));
  }
  $('#record-dialog').showModal();
}
function closeDialog(){ $('#record-dialog').close();state.modalType=null;state.editing=null; }
async function saveRecord(event) {
  event.preventDefault();const data=Object.fromEntries(new FormData(event.currentTarget).entries());
  try{
    let result;
    if(state.modalType==='tutor'){
      result=state.editing?await supabase.from('tutores').update(data).eq('id',state.editing.id):await supabase.from('tutores').insert(data);
      if(result.error)throw result.error;await loadTutors();
    } else if(state.modalType==='pet'){
      data.id_tutor=Number(data.id_tutor);data.data_nascimento=data.data_nascimento||null;
      result=state.editing?await supabase.from('pets').update(data).eq('id',state.editing.id):await supabase.from('pets').insert(data);
      if(result.error)throw result.error;await loadPets();
    } else if(state.modalType==='agendamento'){
      data.id_tutor=Number(data.id_tutor);data.id_pet=Number(data.id_pet);data.data_hora=appointmentTimestamp(data.data_hora);
      result=await supabase.from('agendamentos').insert(data);if(result.error)throw result.error;await loadAppointments();
    }
    closeDialog();toast('Registro salvo com sucesso.');if(state.page==='dashboard')loadDashboard();
  }catch(error){$('#dialog-error').textContent=error.message;}
}
async function deactivate(tableName,id) {
  if(!confirm('Deseja desativar este cadastro?'))return;
  const {error}=await supabase.from(tableName).update({ativo:false}).eq('id',id);
  if(error)throw error;toast('Cadastro desativado.');tableName==='tutores'?loadTutors():loadPets();
}
$('#login-form').addEventListener('submit',async event=>{
  event.preventDefault();if(!requireConfig())return;
  const form=new FormData(event.currentTarget);
  const {data,error}=await supabase.auth.signInWithPassword({email:form.get('email'),password:form.get('password')});
  if(error){$('#auth-message').textContent='Não foi possível entrar. Confira seu e-mail e senha.';return;}
  try{await loadProfile(data.user);}catch(err){$('#auth-message').textContent=err.message;await supabase.auth.signOut();}
});
$('#logout-button').addEventListener('click',async()=>{await supabase.auth.signOut();location.reload();});
document.querySelectorAll('.nav-item').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.page)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.go)));
$('#new-tutor').addEventListener('click',()=>openDialog('tutor').catch(showError));
$('#new-pet').addEventListener('click',()=>openDialog('pet').catch(showError));
$('#new-agenda').addEventListener('click',()=>openDialog('agendamento').catch(showError));
$('#record-form').addEventListener('submit',saveRecord);
$('#dialog-close').addEventListener('click',closeDialog);$('#dialog-cancel').addEventListener('click',closeDialog);
$('#tutor-search').addEventListener('input',()=>loadTutors().catch(showError));
$('#pet-search').addEventListener('input',()=>loadPets().catch(showError));
$('#agenda-date').addEventListener('change',()=>loadAppointments().catch(showError));
$('#agenda-status').addEventListener('change',()=>loadAppointments().catch(showError));
document.addEventListener('click',event=>{
  const e=event.target.closest('[data-edit-tutor]');if(e){openDialog('tutor',state.tutors.find(x=>x.id===Number(e.dataset.editTutor))).catch(showError);return;}
  const p=event.target.closest('[data-edit-pet]');if(p){openDialog('pet',state.pets.find(x=>x.id===Number(p.dataset.editPet))).catch(showError);return;}
  const dt=event.target.closest('[data-disable-tutor]');if(dt)deactivate('tutores',Number(dt.dataset.disableTutor)).catch(showError);
  const dp=event.target.closest('[data-disable-pet]');if(dp)deactivate('pets',Number(dp.dataset.disablePet)).catch(showError);
});
document.addEventListener('change',async event=>{
  const el=event.target.closest('[data-update-status]');if(!el)return;
  const {error}=await supabase.from('agendamentos').update({status:el.value}).eq('id',Number(el.dataset.updateStatus));
  if(error)showError(error);else{toast('Status atualizado.');loadAppointments().catch(showError);}
});
async function init(){
  if(!requireConfig())return;
  const {data:{session}}=await supabase.auth.getSession();
  if(session){try{await loadProfile(session.user);}catch(error){$('#auth-message').textContent=error.message;}}
  supabase.auth.onAuthStateChange((_event,session)=>{if(!session){$('#app-layout').classList.add('hidden');$('#auth-screen').classList.remove('hidden');}});
}
init();