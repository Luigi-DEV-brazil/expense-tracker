import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Person } from '../types';

export function People() {
  // useState: Cria variáveis dinâmicas. Quando elas mudam, o React atualiza a tela automaticamente.
  const [people, setPeople] = useState<Person[]>([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');

  // useEffect: Executa uma função assim que o componente aparece na tela (ideal para carregar dados iniciais).
  useEffect(() => {
    loadPeople();
  }, []);

  async function loadPeople() {
    try {
      // Chama o GET /api/people do nosso Back-end em C#
      const response = await api.get('/people');
      setPeople(response.data);
    } catch (error) {
      console.error('Erro ao carregar pessoas:', error);
    }
  }

  async function handleAddPerson(e: React.FormEvent) {
    e.preventDefault(); // Evita que a página recarregue ao enviar o formulário
    
    if (!name || age === '') return;

    try {
      // Chama o POST /api/people enviando o corpo (body) em JSON
      await api.post('/people', { name, age: Number(age) });
      
      // Limpa os campos do formulário e recarrega a lista
      setName('');
      setAge('');
      loadPeople();
      window.dispatchEvent(new Event('personUpdated'));
    } catch (error) {
      console.error('Erro ao adicionar pessoa:', error);
      alert('Ocorreu um erro ao cadastrar.');
    }
  }

  async function handleDeletePerson(id: number) {
    // Boa prática: Confirmação antes de ações destrutivas.
    // O aviso lembra o usuário sobre a regra de 'Cascade Delete' configurada no Back-end.
    if (!window.confirm('Tem certeza? Todas as transações desta pessoa também serão apagadas do sistema.')) return;

    try {
      // Chama o DELETE /api/people/{id}
      await api.delete(`/people/${id}`);
      loadPeople();
      window.dispatchEvent(new Event('personUpdated'));
    } catch (error) {
      console.error('Erro ao deletar pessoa:', error);
    }
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
      <h2>Cadastro de Pessoas</h2>

      {/* Formulário de Criação */}
      <form onSubmit={handleAddPerson} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Nome da pessoa"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ marginRight: '10px', padding: '5px' }}
        />
        <input
          type="number"
          placeholder="Idade"
          value={age}
          onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
          required
          style={{ marginRight: '10px', padding: '5px', width: '80px' }}
        />
        <button type="submit" style={{ padding: '6px 12px', cursor: 'pointer' }}>Cadastrar</button>
      </form>

      {/* Listagem (Read e Delete) */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {people.map((person) => (
          <li key={person.id} style={{ marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
            <span style={{ minWidth: '200px' }}>
              <strong>{person.name}</strong> ({person.age} anos)
            </span>
            <button 
              onClick={() => handleDeletePerson(person.id)}
              style={{ color: 'white', backgroundColor: '#dc3545', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
            >
              Deletar
            </button>
          </li>
        ))}
        {people.length === 0 && <p>Nenhuma pessoa cadastrada ainda.</p>}
      </ul>
    </div>
  );
}