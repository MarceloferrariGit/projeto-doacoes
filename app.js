// Utilidades simples
function gerarId() {
  return Date.now().toString();
}

// Tabs
document.querySelectorAll('nav button').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab').forEach(sec => {
      sec.classList.toggle('active', sec.id === tab);
    });
  });
});

// Cadastro de Pessoas
const formPessoa = document.getElementById('formPessoa');
const listaPessoasTbody = document.getElementById('listaPessoas');
const doadorSelect = document.getElementById('doadorSelect');

function carregarPessoas() {
  const pessoas = getLista(APP_CONFIG.storageKeys.pessoas);
  listaPessoasTbody.innerHTML = '';
  doadorSelect.innerHTML = '<option value="">Selecione</option>';

  pessoas.forEach(p => {
    // tabela
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${p.tipo}</td>
      <td>${p.nome}</td>
      <td>${p.contato}</td>
      <td><button data-id="${p.id}" class="btn-remover-pessoa">Remover</button></td>
    `;
    listaPessoasTbody.appendChild(tr);

    // select de doadores
    if (p.tipo === 'doador') {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.nome;
      doadorSelect.appendChild(opt);
    }
  });
}

formPessoa.addEventListener('submit', (e) => {
  e.preventDefault();
  const tipo = document.getElementById('tipoPessoa').value;
  const nome = document.getElementById('nomePessoa').value.trim();
  const contato = document.getElementById('contatoPessoa').value.trim();

  if (!nome || !contato) return;

  const novaPessoa = { id: gerarId(), tipo, nome, contato };
  adicionarItem(APP_CONFIG.storageKeys.pessoas, novaPessoa);
  formPessoa.reset();
  carregarPessoas();
});

listaPessoasTbody.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-remover-pessoa')) {
    const id = e.target.dataset.id;
    removerItemPorId(APP_CONFIG.storageKeys.pessoas, id);
    carregarPessoas();
  }
});

// Gestão de Doações
const formDoacao = document.getElementById('formDoacao');
const listaDoacoesTbody = document.getElementById('listaDoacoes');
const estoqueTbody = document.getElementById('estoqueAlimentos');

function carregarDoacoes() {
  const doacoes = getLista(APP_CONFIG.storageKeys.doacoes);
  listaDoacoesTbody.innerHTML = '';

  const pessoas = getLista(APP_CONFIG.storageKeys.pessoas);
  const mapaPessoas = Object.fromEntries(pessoas.map(p => [p.id, p.nome]));

  const estoque = {};

  doacoes.forEach(d => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${mapaPessoas[d.doadorId] || 'Desconhecido'}</td>
      <td>${d.item}</td>
      <td>${d.quantidade}</td>
      <td>${new Date(d.data).toLocaleString()}</td>
    `;
    listaDoacoesTbody.appendChild(tr);

    // estoque
    if (!estoque[d.item]) estoque[d.item] = 0;
    estoque[d.item] += d.quantidade;
  });

  estoqueTbody.innerHTML = '';
  Object.entries(estoque).forEach(([item, qtd]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${item}</td><td>${qtd}</td>`;
    estoqueTbody.appendChild(tr);
  });

  atualizarResumoImpacto(doacoes);
}

formDoacao.addEventListener('submit', (e) => {
  e.preventDefault();
  const doadorId = doadorSelect.value;
  const item = document.getElementById('tipoItem').value.trim();
  const quantidade = parseInt(document.getElementById('quantidadeItem').value, 10);

  if (!doadorId || !item || !quantidade) return;

  const novaDoacao = {
    id: gerarId(),
    doadorId,
    item,
    quantidade,
    data: new Date().toISOString()
  };

  adicionarItem(APP_CONFIG.storageKeys.doacoes, novaDoacao);
  formDoacao.reset();
  carregarDoacoes();
});

// Relatórios e comunicação
const resumoImpactoDiv = document.getElementById('resumoImpacto');
const btnSimularNotificacao = document.getElementById('btnSimularNotificacao');
const logNotificacoesDiv = document.getElementById('logNotificacoes');

function atualizarResumoImpacto(doacoes) {
  if (!APP_CONFIG.features.relatorioImpactoBasico) return;

  const totalDoacoes = doacoes.length;
  const totalItens = doacoes.reduce((sum, d) => sum + d.quantidade, 0);

  resumoImpactoDiv.innerHTML = `
    <p>Total de registros de doações: <strong>${totalDoacoes}</strong></p>
    <p>Total de itens doados: <strong>${totalItens}</strong></p>
  `;
}

btnSimularNotificacao.addEventListener('click', () => {
  if (!APP_CONFIG.features.notificacoesSimples) return;

  const msg = `Notificação enviada em ${new Date().toLocaleString()}: atualização sobre as doações.`;
  const p = document.createElement('p');
  p.textContent = msg;
  logNotificacoesDiv.prepend(p);
});

// Inicialização
carregarPessoas();
carregarDoacoes();
