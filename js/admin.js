(() => {
  'use strict';
  const root = document.getElementById('localAdmin');
  if (!root) return;

  const $ = (s) => root.querySelector(s);
  const money = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(n || 0));
  const esc = (s) => String(s ?? '').replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const orders = () => read('gc-local-orders', []);
  const setOrders = (v) => write('gc-local-orders', v);
  const expenses = () => read('gc-local-expenses', []);
  const setExpenses = (v) => write('gc-local-expenses', v);
  const date = (s) => s ? new Date(s + 'T12:00:00').toLocaleDateString('pt-BR') : '—';
  let view = 'dashboard';

  function open() {
    root.hidden = false;
    $('#laLogin').hidden = sessionStorage.getItem('gc-la-auth') === '1';
    $('#laApp').hidden = !$('#laLogin').hidden;
    if ($('#laApp').hidden) $('#laPassword').focus();
    else render();
  }

  function close() { root.hidden = true; }

  document.getElementById('openLocalAdmin').addEventListener('click', open);
  $('#laBack').onclick = close;
  $('#laClose').onclick = close;

  $('#laLoginForm').onsubmit = (e) => {
    e.preventDefault();
    const pass = $('#laPassword').value;
    if (pass === localStorage.getItem('gc-local-admin-pass') || (!localStorage.getItem('gc-local-admin-pass') && pass === '1234')) {
      sessionStorage.setItem('gc-la-auth', '1');
      $('#laLogin').hidden = true;
      $('#laApp').hidden = false;
      $('#laPassword').value = '';
      render();
    } else {
      alert('Senha incorreta.');
    }
  };

  $('#laLogout').onclick = () => {
    sessionStorage.removeItem('gc-la-auth');
    $('#laApp').hidden = true;
    $('#laLogin').hidden = false;
  };

  root.querySelector('.la-nav').onclick = (e) => {
    const btn = e.target.closest('[data-la-view]');
    if (!btn) return;
    view = btn.dataset.laView;
    root.querySelectorAll('[data-la-view]').forEach((x) => x.classList.toggle('active', x === btn));
    render();
  };

  function stat(t, v) { return `<article class="la-stat"><small>${t}</small><strong>${v}</strong></article>`; }

  function table(rows) {
    if (!rows.length) return '<p class="la-empty">Nenhum pedido cadastrado.</p>';
    return `<div class="la-tablewrap"><table><thead><tr><th>Pedido / Cliente</th><th>Entrega</th><th>Total</th><th>Pago</th><th>Status</th><th>Ações</th></tr></thead><tbody>${rows.map((o) => `
      <tr>
        <td><b>${esc(o.orderNumber || ('GC-' + String(o.id).padStart(5, '0')))}</b><br>${esc(o.customer_name)}<br><small>${esc(o.phone || '')}</small></td>
        <td>${date(o.delivery_date)}<br>${esc(o.delivery_time || '')}</td>
        <td>${money(o.total)}</td>
        <td>${money(o.paid)}</td>
        <td><select data-status-id="${o.id}">${['Aguardando confirmação', 'Confirmado', 'Aguardando sinal', 'Em produção', 'Pronto', 'Entregue', 'Cancelado'].map((x) => `<option ${o.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
        <td><div class="la-actions"><button class="alt" type="button" data-paid-id="${o.id}">Registrar pagamento</button><button class="alt" type="button" data-detail-id="${o.id}">Detalhes</button></div></td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  function bindRows(container) {
    container.querySelectorAll('[data-status-id]').forEach((x) => {
      x.onchange = () => {
        const all = orders();
        const o = all.find((y) => y.id === Number(x.dataset.statusId));
        if (o) {
          o.status = x.value;
          setOrders(all);
        }
      };
    });

    container.querySelectorAll('[data-paid-id]').forEach((x) => {
      x.onclick = () => {
        const all = orders();
        const o = all.find((y) => y.id === Number(x.dataset.paidId));
        if (!o) return;
        const value = Number(prompt('Valor recebido (R$):', Math.max(0, Number(o.total || 0) - Number(o.paid || 0)).toFixed(2).replace('.', ',')));
        if (!Number.isFinite(value) || value <= 0) return;
        o.paid = Number(o.paid || 0) + value;
        setOrders(all);
        render();
      };
    });

    container.querySelectorAll('[data-detail-id]').forEach((x) => {
      x.onclick = () => {
        const o = orders().find((y) => y.id === Number(x.dataset.detailId));
        if (!o) return;
        alert(`Cliente: ${o.customer_name}\nTelefone: ${o.phone}\nEndereço: ${o.address || 'Retirada'}\nLocalidade: ${o.delivery_locality || '—'}\nTaxa de entrega: ${money(o.delivery_fee || 0)}\nItens: ${(o.items || []).map((i) => `${i.qty}x ${i.title}`).join(', ')}\nObservações: ${o.notes || '—'}`);
      };
    });
  }

  function filterOrders() {
    const q = $('#laSearch')?.value.toLowerCase() || '';
    const st = $('#laStatus')?.value || '';
    const arr = orders().filter((o) => (!st || o.status === st) && (!q || `${o.customer_name} ${o.phone} ${o.orderNumber}`.toLowerCase().includes(q)));
    $('#laOrderTable').innerHTML = table(arr);
    bindRows($('#laOrderTable'));
  }

  function render() {
    const os = orders();
    const ex = expenses();
    const today = new Date().toISOString().slice(0, 10);
    const active = os.filter((o) => !['Entregue', 'Cancelado'].includes(o.status));
    const received = os.reduce((acc, o) => acc + Number(o.paid || 0), 0);
    const due = active.reduce((acc, o) => acc + Math.max(0, Number(o.total || 0) - Number(o.paid || 0)), 0);
    const c = $('#laContent');

    if (view === 'dashboard') {
      c.innerHTML = `<div class="la-stats">${stat('Pedidos cadastrados', os.length)}${stat('Em andamento', active.length)}${stat('Recebido', money(received))}${stat('A receber', money(due))}</div><section class="la-panel"><h2>Próximas encomendas</h2>${table(os.filter((o) => o.delivery_date >= today).sort((a, b) => a.delivery_date.localeCompare(b.delivery_date)).slice(0, 8))}</section>`;
    }

    if (view === 'orders') {
      c.innerHTML = `<section class="la-panel"><h2>Pedidos</h2><div class="la-formgrid"><label>Buscar cliente/telefone<input id="laSearch" placeholder="Digite para buscar"></label><label>Status<select id="laStatus"><option value="">Todos</option>${['Aguardando confirmação', 'Confirmado', 'Aguardando sinal', 'Em produção', 'Pronto', 'Entregue', 'Cancelado'].map((x) => `<option>${x}</option>`).join('')}</select></label></div><div id="laOrderTable">${table(os)}</div></section>`;
      $('#laSearch').oninput = filterOrders;
      $('#laStatus').onchange = filterOrders;
      bindRows($('#laOrderTable'));
    }

    if (view === 'calendar') {
      const days = [...new Set(os.map((o) => o.delivery_date).filter(Boolean))].sort();
      c.innerHTML = `<section class="la-panel"><h2>Calendário de encomendas</h2>${days.length ? days.map((d) => `<h3>${date(d)}</h3>${table(os.filter((o) => o.delivery_date === d))}`).join('') : '<p class="la-empty">Ainda não há datas cadastradas.</p>'}</section>`;
    }

    if (view === 'finance') {
      const totalEx = ex.reduce((acc, x) => acc + Number(x.amount || 0), 0);
      c.innerHTML = `<div class="la-stats">${stat('Total recebido', money(received))}${stat('Despesas lançadas', money(totalEx))}${stat('Saldo estimado', money(received - totalEx))}${stat('A receber', money(due))}</div><section class="la-panel"><h2>Adicionar despesa</h2><form id="laExpense" class="la-formgrid"><label>Descrição<input name="description" required></label><label>Valor (R$)<input name="amount" type="number" min="0.01" step="0.01" required></label><label>Data<input name="date" type="date" value="${today}" required></label><button type="submit">Salvar despesa</button></form></section><section class="la-panel"><h2>Despesas</h2>${ex.length ? `<div class="la-tablewrap"><table><thead><tr><th>Data</th><th>Descrição</th><th>Valor</th><th></th></tr></thead><tbody>${ex.map((x) => `<tr><td>${date(x.date)}</td><td>${esc(x.description)}</td><td>${money(x.amount)}</td><td><button class="alt" type="button" data-expense-del="${x.id}">Excluir</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="la-empty">Nenhuma despesa cadastrada.</p>'}</section>`;
      $('#laExpense').onsubmit = (e) => {
        e.preventDefault();
        const form = new FormData(e.target);
        ex.push({ id: Date.now(), description: form.get('description'), amount: Number(form.get('amount')), date: form.get('date') });
        setExpenses(ex);
        render();
      };
      c.querySelectorAll('[data-expense-del]').forEach((b) => {
        b.onclick = () => {
          setExpenses(ex.filter((x) => x.id !== Number(b.dataset.expenseDel)));
          render();
        };
      });
    }

    if (view === 'clients') {
      const map = {};
      os.forEach((o) => {
        const key = o.phone || o.customer_name;
        map[key] = map[key] || { name: o.customer_name, phone: o.phone, count: 0, total: 0 };
        map[key].count += 1;
        map[key].total += Number(o.total || 0);
      });
      c.innerHTML = `<section class="la-panel"><h2>Clientes</h2>${Object.keys(map).length ? `<div class="la-tablewrap"><table><thead><tr><th>Nome</th><th>Telefone</th><th>Pedidos</th><th>Total comprado</th></tr></thead><tbody>${Object.values(map).map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.phone)}</td><td>${x.count}</td><td>${money(x.total)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="la-empty">Os clientes aparecerão após os primeiros pedidos.</p>'}</section>`;
    }

    if (view === 'settings') {
      c.innerHTML = `<section class="la-panel"><h2>Configurações locais</h2><p>Altere a senha de acesso ao painel neste navegador.</p><form id="laPassForm" class="la-formgrid"><label>Nova senha<input name="pass" type="password" minlength="4" required></label><label>Confirmar senha<input name="confirm" type="password" minlength="4" required></label><button type="submit">Alterar senha</button></form><div class="la-notice"><b>Importante:</b> os dados ficam somente neste navegador e neste computador. Não há sincronização online nem proteção de servidor. A senha local serve para evitar acesso casual, não é uma barreira de segurança forte.</div><button type="button" class="alt" id="laClear">Apagar todos os dados locais</button></section>`;
      $('#laPassForm').onsubmit = (e) => {
        e.preventDefault();
        const form = new FormData(e.target);
        if (form.get('pass') !== form.get('confirm')) return alert('As senhas não coincidem.');
        localStorage.setItem('gc-local-admin-pass', form.get('pass'));
        alert('Senha alterada neste navegador.');
        e.target.reset();
      };
      $('#laClear').onclick = () => {
        if (confirm('Isso apagará pedidos, despesas e senha local deste navegador. Deseja continuar?')) {
          ['gc-local-orders', 'gc-local-next-id', 'gc-local-expenses', 'gc-local-admin-pass'].forEach((k) => localStorage.removeItem(k));
          sessionStorage.removeItem('gc-la-auth');
          $('#laApp').hidden = true;
          $('#laLogin').hidden = false;
          alert('Dados locais apagados.');
        }
      };
    }

    if (view === 'dashboard') bindRows($('#laContent'));
    if (view === 'orders') bindRows($('#laOrderTable'));
  }

  $('#laBackup').onclick = () => {
    const data = { orders: orders(), expenses: expenses(), nextId: localStorage.getItem('gc-local-next-id'), exportedAt: new Date().toISOString() };
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.href = url; a.download = 'backup-gostinho-caseiro.json'; a.click(); URL.revokeObjectURL(url);
  };
})();