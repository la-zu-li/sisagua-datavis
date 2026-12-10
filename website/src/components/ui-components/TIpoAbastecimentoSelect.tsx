import React from "react";
import Select from "./Select";
import type { TipoAbastecimento } from "../../data/data.types";
import {
  TIPO_ABASTECIMENTO_ACRONYMS,
  TIPO_ABASTECIMENTO_NAMES,
} from "../../constants";

type props = {
  value: TipoAbastecimento;
  onChange: (uf: TipoAbastecimento) => void;
};

const tipoAbastecimentoOptions = TIPO_ABASTECIMENTO_ACRONYMS.map(
  (acronym, i) => ({
    value: acronym,
    label: TIPO_ABASTECIMENTO_NAMES[i],
  }),
);

const TipoAbastecimentoSelect: React.FC<props> = ({ value, onChange }) => {
  return (
    <Select
      label="Tipo de Abastecimento"
      value={value}
      options={tipoAbastecimentoOptions}
      onChange={onChange}
    />
  );
};

export default TipoAbastecimentoSelect;
