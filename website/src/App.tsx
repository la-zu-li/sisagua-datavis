import ChartTipoAbastecimento from "./charts/ChartTipoAbastecimento";

function App() {
  return (
    <main>
      <h1>SISAGUA</h1>

      <p>Análise de dados de vigilância da qualidade da água.</p>

      <ChartTipoAbastecimento tipoAbastecimento="SAA" />
    </main>
  );
}

export default App;
