import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { SummaryResponse } from '../types';

export function Totals() {
  const [summary, setSummary] = useState<SummaryResponse | null>(null);

  useEffect(() => {
    loadTotals();
  }, []);

  async function loadTotals() {
    try {
      const response = await api.get('/transactions/totals');
      setSummary(response.data);
    } catch (error) {
      console.error('Erro ao carregar totais:', error);
    }
  }

  // Função utilitária para formatação monetária no padrão BRL (R$)
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  if (!summary) {
    return <p>Carregando totais...</p>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Consulta de Totais</h2>
        {/* Botão para o usuário atualizar os totalizadores sem precisar recarregar toda a página HTML */}
        <button onClick={loadTotals} style={{ height: 'fit-content' }}>
          🔄 Atualizar Valores
        </button>
      </div>

      <h3>Resumo por Pessoa</h3>
      <ul>
        {summary.people.map((person, index) => (
          // CORREÇÃO UX: Fundo claro (#f9fafb) com borda suave para combinar com o tema
          <li key={index} style={{ marginBottom: '10px', padding: '15px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-main)' }}>{person.name}</h4>
            <p style={{ margin: '5px 0' }}>Receitas: <span style={{ color: 'var(--primary-green)', fontWeight: '600' }}>{formatCurrency(person.totalIncome)}</span></p>
            <p style={{ margin: '5px 0' }}>Despesas: <span style={{ color: 'var(--danger)', fontWeight: '600' }}>{formatCurrency(person.totalExpense)}</span></p>
            <p style={{ margin: '5px 0' }}>Saldo: <strong style={{ color: 'var(--text-main)' }}>{formatCurrency(person.balance)}</strong></p>
          </li>
        ))}
        {summary.people.length === 0 && <p>Nenhum dado para exibir.</p>}
      </ul>

      <hr style={{ margin: '20px 0', borderColor: 'var(--border-color)' }} />

      <h3>Total Geral do Sistema</h3>
      {/* CORREÇÃO UX: Fundo claro e detalhe lateral usando o verde do nosso CSS (--primary-green) */}
      <div style={{ padding: '15px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid var(--border-color)', borderLeft: '5px solid var(--primary-green)' }}>
        <p style={{ margin: '5px 0' }}>
          Total de Receitas: <strong style={{ color: 'var(--primary-green)' }}>{formatCurrency(summary.generalTotalIncome)}</strong>
        </p>
        <p style={{ margin: '5px 0' }}>
          Total de Despesas: <strong style={{ color: 'var(--danger)' }}>{formatCurrency(summary.generalTotalExpense)}</strong>
        </p>
        <p style={{ margin: '5px 0', fontSize: '1.2em' }}>
          Saldo Líquido: <strong style={{ color: 'var(--text-main)' }}>{formatCurrency(summary.generalBalance)}</strong>
        </p>
      </div>
    </div>
  );
}