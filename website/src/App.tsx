import ChartTipoAbastecimento from "./components/charts/ChartTipoAbastecimento";
import ChartSimpleMap from "./components/charts/ChartSimpleMap";
import ChartTipoAbastecimentoMulti from "./components/charts/ChartTipoAbastecimentoMulti";
import { useState } from "react";
import type { BrazillianState } from "./constants";

function App() {
  const [uf, setUf] = useState<BrazillianState>("AP");

  return (
    <main>
      <h1>SISAGUA</h1>

      <p>Análise de dados de vigilância da qualidade da água.</p>

      <ChartTipoAbastecimento uf="SC" />
    </main>
  );
}

export default App;
