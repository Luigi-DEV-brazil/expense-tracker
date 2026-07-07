import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Person, Transaction } from '../types';

export function Transactions() {
  // useState: Gerencia a lista de pessoas e transações vindas do banco de dados
  const [people, setPeople] = useState<Person[]>([]);
  const [transactionsList, setTransactionsList] = useState<Transaction[]>([]);
  
  // Estados do Formulário de Cadastro (Armazenam os dados digitados pelo usuário)
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [type, setType] = useState<0 | 1>(1); // Padrão inicial: 1 = Despesa
  const [personId, setPersonId] = useState<number | ''>('');
  const [date, setDate] = useState(''); // NOVO: Estado para a data da transação

  // Estados do Painel de Filtros (Controlam a busca dinâmica na tela)
  const [showFilters, setShowFilters] = useState(false);
  const [filterPersonId, setFilterPersonId] = useState<number | ''>('');
  const [filterDescription, setFilterDescription] = useState('');
  const [filterAmount, setFilterAmount] = useState<number | ''>('');
  const [filterType, setFilterType] = useState<'all' | 0 | 1>('all');
  
  // NOVO: Estados para o filtro de período
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // useEffect: Dispara a busca inicial de dados e fica escutando atualizações externas
  useEffect(() => {
    loadPeople();
    loadTransactions();

    // Função que será ativada quando ouvir o "grito" do outro componente
    const handleSystemUpdate = () => {
      loadPeople(); // Atualiza o Dropdown
      loadTransactions(); // Atualiza o Histórico (caso a pessoa tenha sido deletada e levado as transações junto)
    };

    // Fica de ouvidos abertos para o evento 'personUpdated'
    window.addEventListener('personUpdated', handleSystemUpdate);

    return () => {
      window.removeEventListener('personUpdated', handleSystemUpdate);
    };
  }, []);

  async function loadPeople() {
    try {
      const response = await api.get('/people');
      setPeople(response.data);
    } catch (error) {
      console.error('Erro ao carregar pessoas:', error);
    }
  }

  async function loadTransactions() {
    try {
      const response = await api.get('/transactions');
      setTransactionsList(response.data);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    }
  }

  async function handleAddTransaction(e: React.FormEvent) {
    e.preventDefault(); // Impede o recarregamento padrão da página HTML
    if (!description || amount === '' || personId === '' || !date) return;

    //Impede o envio de valores zerados ou negativos para a API
    if (Number(amount) <= 0) {
      alert('O valor da transação deve ser maior que zero.');
      return;
    }

    try {
      await api.post('/transactions', {
        description,
        amount: Number(amount),
        type,
        personId: Number(personId),
        date // NOVO: Enviando a data no formato ISO (YYYY-MM-DD) para o C#
      });

      alert('Transação cadastrada com sucesso!');
      
      // Limpa os campos do formulário para o próximo preenchimento
      setDescription('');
      setAmount('');
      setDate(''); // Limpa a data após enviar
      
      // Atualiza o histórico de lançamentos imediatamente após o cadastro
      loadTransactions();
    } catch (error: any) {
      // Captura e exibe a mensagem de erro da Regra de Negócio configurada no Back-end (C#)
      const errorMessage = error.response?.data?.message || 'Erro ao cadastrar transação.';
      alert(errorMessage);
    }
  }

  // Função utilitária para formatação monetária padrão BRL (R$)
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  // NOVO: Função utilitária para formatar a data para o padrão Brasileiro (DD/MM/YYYY)
  const formatDate = (dateString: string) => {
    // Definimos o timezone como UTC para evitar que o fuso horário atrase a data em 1 dia
    return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  };

  // Lógica de Filtragem: Executada em tempo de renderização na memória do cliente.
  // Varre a lista original e retorna apenas os itens que cumprem todos os critérios ativos.
  const filteredTransactions = transactionsList.filter(t => {
    if (filterPersonId !== '' && t.personId !== filterPersonId) return false;
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterAmount !== '' && t.amount !== filterAmount) return false;
    if (filterDescription !== '' && !t.description.toLowerCase().includes(filterDescription.toLowerCase())) return false;
    
    // Regras de negócio do Filtro por Período
    if (filterStartDate && new Date(t.date) < new Date(filterStartDate)) return false;
    if (filterEndDate && new Date(t.date) > new Date(filterEndDate)) return false;
    
    return true;
  });

  return (
    <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
      <h2>Cadastro de Transações</h2>
      
      <form onSubmit={handleAddTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px', marginBottom: '30px' }}>
        <select value={personId} onChange={(e) => setPersonId(Number(e.target.value))} required style={{ padding: '8px' }}>
          <option value="" disabled>Selecione a pessoa...</option>
          {people.map(person => (
            <option key={person.id} value={person.id}>
              {person.name} (ID: {person.id})
            </option>
          ))}
        </select>

        <input type="text" placeholder="Descrição (ex: Salário, Conta de Luz)" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ padding: '8px' }} />
        
        {/* Segurança UX: O atributo 'min="0"' bloqueia o decremento por setas abaixo de zero */}
        <input 
          type="number" 
          min="0" 
          step="0.01"
          placeholder="Valor (R$)" 
          value={amount} 
          onChange={(e) => {
            // Interpolação via código: Se o usuário tentar digitar manualmente o caractere '-', barramos a atualização do estado
            if (Number(e.target.value) < 0) return;
            setAmount(e.target.value === '' ? '' : Number(e.target.value));
          }} 
          required 
          style={{ padding: '8px' }} 
        />

        {/* NOVO: Input de Data */}
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)} 
          required 
          style={{ padding: '8px' }} 
        />

        <select value={type} onChange={(e) => setType(Number(e.target.value) as 0 | 1)} style={{ padding: '8px' }}>
          <option value={0}>Receita</option>
          <option value={1}>Despesa</option>
        </select>

        <button type="submit" style={{ padding: '10px', cursor: 'pointer', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>
          Registrar Transação
        </button>
      </form>

      <hr style={{ borderColor: '#444', marginBottom: '20px' }} />
      
     {/* Cabeçalho do Histórico com Botões de Ação */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ margin: 0 }}>Histórico de Lançamentos</h3>
        
        {/* Agrupamos os botões em uma div para ficarem lado a lado */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => {
              loadTransactions();
              loadPeople(); // Recarrega as pessoas também para atualizar o 'select' do formulário
            }}
            style={{ padding: '6px 12px', cursor: 'pointer', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            🔄 Atualizar
          </button>
          
          <button 
            onClick={() => setShowFilters(!showFilters)} 
            style={{ padding: '6px 12px', cursor: 'pointer', backgroundColor: showFilters ? '#555' : '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            {showFilters ? 'Ocultar Filtros' : '🔍 Filtrar Lançamentos'}
          </button>
        </div>
      </div>

      {/* Painel de Filtros Opcional (Renderização Condicional Baseada no Estado 'showFilters') */}
      {showFilters && (
        <div style={{ padding: '15px', backgroundColor: '#1a1a1a', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          
          <select value={filterPersonId} onChange={(e) => setFilterPersonId(e.target.value === '' ? '' : Number(e.target.value))} style={{ padding: '6px' }}>
            <option value="">Todas as Pessoas (ID)</option>
            {people.map(p => <option key={p.id} value={p.id}>{p.name} (ID: {p.id})</option>)}
          </select>

          <input type="text" placeholder="Buscar por descrição..." value={filterDescription} onChange={(e) => setFilterDescription(e.target.value)} style={{ padding: '6px' }} />

          <input type="number" min="0" placeholder="Valor exato (R$)" value={filterAmount} onChange={(e) => setFilterAmount(e.target.value === '' ? '' : Number(e.target.value))} style={{ padding: '6px' }} />

          <select value={filterType} onChange={(e) => setFilterType(e.target.value === 'all' ? 'all' : Number(e.target.value) as 0 | 1)} style={{ padding: '6px' }}>
            <option value="all">Todos os Tipos</option>
            <option value={0}>Apenas Receitas</option>
            <option value={1}>Apenas Despesas</option>
          </select>

          {/* NOVO: Filtros de Período (Data Inicial e Final) */}
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9em' }}>De:</span>
            <input type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} style={{ padding: '6px' }} />
            <span style={{ fontSize: '0.9em' }}>Até:</span>
            <input type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} style={{ padding: '6px' }} />
          </div>

          <button 
            onClick={() => { 
              setFilterPersonId(''); 
              setFilterDescription(''); 
              setFilterAmount(''); 
              setFilterType('all');
              setFilterStartDate(''); // Limpa a data inicial
              setFilterEndDate(''); // Limpa a data final
            }}
            style={{ padding: '6px 12px', cursor: 'pointer', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Limpar Filtros
          </button>
        </div>
      )}
      
      {/* Listagem Renderizada Baseada no Array Filtrado */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {filteredTransactions.map(t => {
          const person = people.find(p => p.id === t.personId);
          
          return (
            <li key={t.id} style={{ padding: '10px', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{t.description}</strong>
                <span style={{ fontSize: '0.8em', color: '#888', marginLeft: '10px' }}>
                  {/* Correção de UX / Homônimos: 
                    Como podem existir pessoas cadastradas com o mesmo nome, 
                    apenas exibir a string do nome gera ambiguidade no histórico. 
                    A solução é concatenar a Chave Primária (ID) e a Idade 
                    para garantir uma identificação visual única e precisa.
                  */}
                  ({person ? `${person.name} - ID: ${person.id} (${person.age} anos)` : 'Desconhecido'})
                </span>
                {/* NOVO: Exibição da Data formatada */}
                <div style={{ fontSize: '0.8em', color: '#aaa', marginTop: '4px' }}>
                  📅 {t.date ? formatDate(t.date) : 'Data não informada'}
                </div>
              </div>
              <strong style={{ color: t.type === 0 ? '#4caf50' : '#f44336' }}>
                {t.type === 0 ? '+' : '-'} {formatCurrency(t.amount)}
              </strong>
            </li>
          );
        })}
        {filteredTransactions.length === 0 && <p>Nenhum lançamento encontrado com os filtros aplicados.</p>}
      </ul>
    </div>
  );
}