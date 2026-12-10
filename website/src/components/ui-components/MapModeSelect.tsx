import React from "react";
import Select from "./Select";

export type MapMode = "abastecimento" | "parametros";

type props = {
  value: MapMode;
  onChange: (mapMode: MapMode) => void;
};

const mapModeOptions = [
  { value: "abastecimento" as MapMode, label: "SAA / SAI / SAC predominante" },
  { value: "parametros" as MapMode, label: "Grupos de parâmetros" },
];

const MapModeSelect: React.FC<props> = ({ value, onChange }) => {
  return (
    <Select
      label="Visualização do mapa"
      value={value}
      options={mapModeOptions}
      onChange={onChange}
    />
  );
};

export default MapModeSelect;
