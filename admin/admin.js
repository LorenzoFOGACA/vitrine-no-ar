import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../js/supabase-config.js';
const db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);
const status = message => $('status').textContent = message;
const show = (id, visible) => $(id).classList.toggle('hidden', !visible);
let currentUser = null;

async function checkSession() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return show('login', true), show('dashboard', false);
  const { data: admin, error } = await db.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
  if (error || !admin) {
    await db.auth.signOut();
    show('login', true); show('dashboard', false);
    status('Esta conta não está autorizada como administradora. Confira o cadastro em admin_users.');
    return;
  }
  currentUser = session.user;
  $('who').textContent = session.user.email;
  show('login', false); show('dashboard', true);
  await loadAll();
}

$('loginForm').addEventListener('submit', async event => {
  event.preventDefault(); status('Entrando...');
  const { error } = await db.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
  if (error) return status('Não foi possível entrar: ' + error.message);
  status(''); await checkSession();
});
$('logout').addEventListener('click', async () => { await db.auth.signOut(); currentUser = null; show('dashboard', false); show('login', true); status('Você saiu do painel.'); });

async function loadAll() {
  const { data: settings, error: settingsError } = await db.from('site_settings').select('*').eq('id', 1).maybeSingle();
  if (settingsError) status(settingsError.message);
  if (settings) { $('contactEmail').value = settings.contact_email || ''; $('whatsapp').value = settings.whatsapp || ''; $('aboutText').value = settings.about_text || ''; }
  await Promise.all([loadList('services'), loadList('projects')]);
}
async function loadList(table) {
  const { data, error } = await db.from(table).select('*').order('sort_order');
  if (error) return status('Erro ao carregar ' + table + ': ' + error.message);
  const target = $(table === 'services' ? 'servicesList' : 'projectsList'); target.replaceChildren();
  (data || []).forEach(item => {
    const row = document.createElement('div'); row.className = 'item';
    const info = document.createElement('div'); const title = document.createElement('strong'); title.textContent = item.title;
    const detail = document.createElement('small'); detail.textContent = (item.active ? 'Publicado' : 'Oculto') + (item.description ? ' · ' + item.description : ''); info.append(title, detail);
    const actions = document.createElement('div'); actions.className = 'actions';
    const edit = document.createElement('button'); edit.className = 'secondary'; edit.textContent = 'Editar';
    edit.addEventListener('click', async () => {
      const title = prompt('Título:', item.title); if (title === null) return;
      const description = prompt('Descrição:', item.description || ''); if (description === null) return;
      const changes = { title: title.trim(), description: description.trim() };
      if (table === 'projects') {
        const image = prompt('URL da imagem (deixe vazio para remover):', item.image_url || ''); if (image === null) return;
        const url = prompt('Link do projeto (deixe vazio para remover):', item.project_url || ''); if (url === null) return;
        changes.image_url = image.trim() || null; changes.project_url = url.trim() || null;
      }
      const { error } = await db.from(table).update(changes).eq('id', item.id);
      status(error ? error.message : 'Item atualizado.'); if (!error) loadList(table);
    });
    const toggle = document.createElement('button'); toggle.className = 'secondary'; toggle.textContent = item.active ? 'Ocultar' : 'Publicar';
    toggle.addEventListener('click', async () => { const { error } = await db.from(table).update({ active: !item.active }).eq('id', item.id); status(error ? error.message : 'Status atualizado.'); if (!error) loadList(table); });
    const remove = document.createElement('button'); remove.className = 'danger'; remove.textContent = 'Excluir';
    remove.addEventListener('click', async () => { if (!confirm(`Excluir "${item.title}"?`)) return; const { error } = await db.from(table).delete().eq('id', item.id); status(error ? error.message : 'Item excluído.'); if (!error) loadList(table); });
    actions.append(edit, toggle, remove); row.append(info, actions); target.append(row);
  });
  if (!data?.length) target.textContent = 'Nenhum item cadastrado.';
}

$('settingsForm').addEventListener('submit', async event => {
  event.preventDefault();
  const payload = { id: 1, contact_email: $('contactEmail').value.trim(), whatsapp: $('whatsapp').value.trim(), about_text: $('aboutText').value.trim(), updated_at: new Date().toISOString() };
  const { error } = await db.from('site_settings').upsert(payload); status(error ? error.message : 'Configurações salvas.');
});
$('serviceForm').addEventListener('submit', async event => {
  event.preventDefault();
  const payload = { title: $('serviceTitle').value.trim(), description: $('serviceDescription').value.trim(), sort_order: Number($('serviceOrder').value) || 0, active: true };
  const { error } = await db.from('services').insert(payload); status(error ? error.message : 'Serviço adicionado.');
  if (!error) { event.target.reset(); $('serviceOrder').value = 0; loadList('services'); }
});
$('projectForm').addEventListener('submit', async event => {
  event.preventDefault();
  const payload = { title: $('projectTitle').value.trim(), description: $('projectDescription').value.trim(), image_url: $('projectImage').value.trim() || null, project_url: $('projectUrl').value.trim() || null, sort_order: Number($('projectOrder').value) || 0, active: true };
  const { error } = await db.from('projects').insert(payload); status(error ? error.message : 'Projeto adicionado.');
  if (!error) { event.target.reset(); $('projectOrder').value = 0; loadList('projects'); }
});

db.auth.onAuthStateChange(() => { /* A sessão é validada explicitamente ao carregar e após login. */ });
checkSession();
