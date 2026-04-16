const config = window.BLINK_CONFIG || {};
const authSection = document.getElementById('authSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const authFeedback = document.getElementById('authFeedback');
const logoutBtn = document.getElementById('logoutBtn');
const tableBody = document.getElementById('candidateTableBody');
const refreshBtn = document.getElementById('refreshBtn');
const cityFilter = document.getElementById('cityFilter');
const availabilityFilter = document.getElementById('availabilityFilter');
const searchInput = document.getElementById('searchInput');

const totalCount = document.getElementById('totalCount');
const immediateCount = document.getElementById('immediateCount');
const analysisCount = document.getElementById('analysisCount');
const approvedCount = document.getElementById('approvedCount');

let supabaseClient = null;
let candidateRows = [];

function setAuthFeedback(type, message) {
  authFeedback.className = 'rounded-2xl px-4 py-3 text-sm font-semibold';
  const palette = {
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    error: 'bg-red-50 text-red-700 border border-red-200',
    warn: 'bg-amber-50 text-amber-800 border border-amber-200'
  };
  authFeedback.className += ` ${palette[type] || palette.warn}`;
  authFeedback.textContent = message;
  authFeedback.classList.remove('hidden');
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(date);
}

function normalize(str) {
  return (str || '').toString().trim().toLowerCase();
}

function uniqueCities(rows) {
  return [...new Set(rows.map(row => row.cidade).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function renderStats(rows) {
  totalCount.textContent = rows.length;
  immediateCount.textContent = rows.filter(r => r.disponibilidade_imediata === 'Sim').length;
  analysisCount.textContent = rows.filter(r => r.status === 'Em análise').length;
  approvedCount.textContent = rows.filter(r => r.status === 'Pré-aprovado').length;
}

function renderCityFilter(rows) {
  const currentValue = cityFilter.value;
  const cities = uniqueCities(rows);
  cityFilter.innerHTML = '<option value="">Todas as cidades</option>' + cities.map(city => `<option value="${city}">${city}</option>`).join('');
  cityFilter.value = currentValue;
}

function filteredRows() {
  const city = cityFilter.value;
  const availability = availabilityFilter.value;
  const search = normalize(searchInput.value);

  return candidateRows.filter(row => {
    const matchesCity = !city || row.cidade === city;
    const matchesAvailability = !availability || row.disponibilidade_imediata === availability;
    const matchesSearch = !search || normalize(row.nome).includes(search) || normalize(row.telefone).includes(search);
    return matchesCity && matchesAvailability && matchesSearch;
  });
}

async function updateStatus(id, status) {
  const { error } = await supabaseClient.from('candidatos_blink').update({ status }).eq('id', id);
  if (error) {
    alert('Não foi possível atualizar o status.');
    console.error(error);
    return;
  }
  await loadCandidates();
}

function renderTable(rows) {
  if (!rows.length) {
    tableBody.innerHTML = `<tr><td colspan="7" class="text-white/75">Nenhum candidato encontrado com os filtros atuais.</td></tr>`;
    return;
  }

  tableBody.innerHTML = rows.map((row) => `
    <tr>
      <td>
        <div class="font-semibold text-white">${row.nome}</div>
        <div class="text-white/55 text-sm">${row.modelo_contratacao || 'PJ'}</div>
      </td>
      <td>
        <a class="text-orange-300 hover:text-orange-200" href="https://wa.me/55${(row.telefone || '').replace(/\D/g, '')}" target="_blank" rel="noopener noreferrer">${row.telefone || '-'}</a>
      </td>
      <td>${row.cidade || '-'}</td>
      <td>
        <span class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${row.disponibilidade_imediata === 'Sim' ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25' : 'bg-amber-500/15 text-amber-200 border border-amber-300/25'}">
          <span class="status-dot ${row.disponibilidade_imediata === 'Sim' ? 'success' : 'pending'}"></span>
          ${row.disponibilidade_imediata || '-'}
        </span>
      </td>
      <td>
        <select data-id="${row.id}" class="statusSelect input-blink !bg-white/95 !py-2 !px-3 !rounded-xl !text-sm !w-auto min-w-[150px]">
          ${['Em análise', 'Pré-aprovado', 'Contato realizado', 'Reprovado'].map(option => `<option value="${option}" ${row.status === option ? 'selected' : ''}>${option}</option>`).join('')}
        </select>
      </td>
      <td>${formatDate(row.created_at)}</td>
      <td>
        <button data-phone="${row.telefone || ''}" data-name="${row.nome || ''}" class="whatsBtn btn-secondary !px-3 !py-2">WhatsApp</button>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.statusSelect').forEach((select) => {
    select.addEventListener('change', async (event) => {
      await updateStatus(event.target.dataset.id, event.target.value);
    });
  });

  document.querySelectorAll('.whatsBtn').forEach((button) => {
    button.addEventListener('click', () => {
      const digits = (button.dataset.phone || '').replace(/\D/g, '');
      const name = button.dataset.name || 'candidato';
      const message = encodeURIComponent(`Olá, ${name}! Aqui é da Blink Logística. Recebemos seu cadastro e queremos falar com você.`);
      window.open(`https://wa.me/55${digits}?text=${message}`, '_blank');
    });
  });
}

async function loadCandidates() {
  const { data, error } = await supabaseClient
    .from('candidatos_blink')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    tableBody.innerHTML = `<tr><td colspan="7" class="text-red-300">Erro ao carregar candidatos.</td></tr>`;
    return;
  }

  candidateRows = data || [];
  renderStats(candidateRows);
  renderCityFilter(candidateRows);
  renderTable(filteredRows());
}

function bindFilters() {
  [cityFilter, availabilityFilter, searchInput].forEach((element) => {
    element.addEventListener('input', () => {
      renderTable(filteredRows());
    });
    element.addEventListener('change', () => {
      renderTable(filteredRows());
    });
  });
}

async function showDashboard() {
  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
  await loadCandidates();
}

async function init() {
  if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY || config.SUPABASE_URL.includes('SEU-PROJETO')) {
    setAuthFeedback('warn', 'Configure o arquivo config.js com suas credenciais do Supabase antes de usar o painel.');
    return;
  }

  supabaseClient = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
  bindFilters();

  const { data } = await supabaseClient.auth.getSession();
  if (data?.session) {
    await showDashboard();
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!supabaseClient) return;

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    console.error(error);
    setAuthFeedback('error', 'Login inválido. Verifique e-mail, senha e usuário criado no Supabase Auth.');
    return;
  }

  setAuthFeedback('success', 'Login realizado com sucesso.');
  await showDashboard();
});

logoutBtn.addEventListener('click', async () => {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  dashboardSection.classList.add('hidden');
  authSection.classList.remove('hidden');
  logoutBtn.classList.add('hidden');
});

refreshBtn?.addEventListener('click', async () => {
  if (!supabaseClient) return;
  await loadCandidates();
});

init();
