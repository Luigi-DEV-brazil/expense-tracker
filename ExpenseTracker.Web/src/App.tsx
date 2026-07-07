import { People } from './components/People';
import { Transactions } from './components/Transactions';
import { Totals } from './components/Totals';
import './index.css'; // Importa a folha de estilos global

function App() {
  return (
    <div className="dashboard-container">
      <h1 className="dashboard-header">Sistema de Controle de Gastos</h1>
      
      {/* O Grid vai colocar Cadastros na esquerda e Totais na direita */}
      <div className="dashboard-grid">
        
        {/* Coluna da Esquerda: Operacional */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <People />
          <Transactions />
        </div>

        {/* Coluna da Direita: Gerencial */}
        <div>
          <Totals />
        </div>

      </div>
    </div>
  );
}

export default App;