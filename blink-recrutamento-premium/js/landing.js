const config = window.BLINK_CONFIG || {};
const form = document.getElementById('leadForm');
const feedback = document.getElementById('formFeedback');
const submitButton = document.getElementById('submitButton');

function showFeedback(type, message) {
  feedback.className = 'rounded-2xl px-4 py-3 text-sm font-semibold';
  const palette = {
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    error: 'bg-red-50 text-red-700 border border-red-200',
    warn: 'bg-amber-50 text-amber-800 border border-amber-200'
  };
  feedback.className += ` ${palette[type] || palette.warn}`;
  feedback.textContent = message;
  feedback.classList.remove('hidden');
}

function phoneMask(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15);
}

document.getElementById('telefone').addEventListener('input', (e) => {
  e.target.value = phoneMask(e.target.value);
});

if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY || config.SUPABASE_URL.includes('SEU-PROJETO')) {
  showFeedback('warn', 'Configure o arquivo config.js com as credenciais do Supabase antes de publicar.');
}

const supabaseClient = (config.SUPABASE_URL && config.SUPABASE_ANON_KEY && !config.SUPABASE_URL.includes('SEU-PROJETO'))
  ? window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY)
  : null;

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    showFeedback('error', 'Supabase não configurado. Complete o arquivo config.js.');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Enviando candidatura...';

  const payload = {
  nome: document.getElementById('nome').value.trim(),
  telefone: document.getElementById('telefone').value.trim(),
  cidade: document.getElementById('cidade').value.trim(),
  disponibilidade_imediata: document.getElementById('disponibilidade').value,
  
  // NOVOS CAMPOS
  possui_veiculo: document.getElementById('veiculo').value,
  tipo_veiculo: document.getElementById('tipoVeiculo').value,

  modelo_contratacao: 'PJ',
  status: 'Em análise'
};

  try {
    const { error } = await supabaseClient.from('candidatos_blink').insert([payload]);
    if (error) throw error;

    form.reset();
    showFeedback('success', 'Cadastro enviado com sucesso. A equipe Blink pode entrar em contato em breve.');
  } catch (error) {
    console.error(error);
    showFeedback('error', 'Não foi possível enviar agora. Verifique a configuração do banco e tente novamente.');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Enviar candidatura';
  }
});
