import ChartTipoAbastecimento from "./components/charts/ChartTipoAbastecimento";
import ChartSimpleMap from "./components/charts/ChartSimpleMap";
import { loadStateGeoData } from "./data/geodata";

function App() {
  return (
    <main>
      <h1>SISAGUA</h1>

      <p>Análise de dados de vigilância da qualidade da água.</p>

      <ChartSimpleMap uf="MT" />
      {/* <ChartTipoAbastecimento tipoAbastecimento="SAA" /> */}
    </main>
  );
}

export default App;
