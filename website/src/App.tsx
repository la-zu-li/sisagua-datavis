import ChartTipoAbastecimento from "./components/charts/ChartTipoAbastecimento";
import ChartSimpleMap from "./components/charts/ChartSimpleMap";
import ChartTipoAbastecimentoMulti from "./components/charts/ChartTipoAbastecimentoMulti";
import { useState } from "react";
import type { BrazillianState } from "./constants";
import {BRAZILLIAN_STATES_LIST,type GeoSelection, } from "./constants";
import ChartMapaGrupoParametros from "./components/charts/ChartMapaGrupoParametros";
function App() {
  const [uf, setUf] = useState<BrazillianState>("AP");

  return (
    <main>
      <h1>SISAGUA</h1>

      <p>Análise de dados de vigilância da qualidade da água.</p>
      <ChartTipoAbastecimentoMulti uf="CE" dateStart="2022" dateEnd="2027" />
    </main>
  );
}

export default App;
