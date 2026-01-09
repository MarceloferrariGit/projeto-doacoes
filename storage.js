function getLista(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function salvarLista(key, lista) {
  localStorage.setItem(key, JSON.stringify(lista));
}

function adicionarItem(key, item) {
  const lista = getLista(key);
  lista.push(item);
  salvarLista(key, lista);
}

function removerItemPorId(key, id) {
  const lista = getLista(key).filter(item => item.id !== id);
  salvarLista(key, lista);
}
