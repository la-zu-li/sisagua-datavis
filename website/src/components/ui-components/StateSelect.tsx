import React from "react";
import Select from "./Select";
import type { BrazillianState } from "../../data/data.types";
import {
  BRAZILLIAN_STATES_UF_LIST,
  BRAZILLIAN_STATES_NAMES_LIST,
} from "../../constants";

export type GeoSelection = BrazillianState | "BR";

type props = {
  value: GeoSelection;
  onChange: (uf: GeoSelection) => void;
};

const geoValueOptions = ["BR", ...BRAZILLIAN_STATES_UF_LIST] as const;
const geoLabelOptions = ["Brasil", ...BRAZILLIAN_STATES_NAMES_LIST] as const;

const brazillianStatesOptions = geoValueOptions.map((uf, i) => ({
  value: uf,
  label: geoLabelOptions[i],
}));

const StateSelect: React.FC<props> = ({ value, onChange }) => {
  return (
    <Select
      label="Estado"
      value={value}
      options={brazillianStatesOptions}
      onChange={onChange}
    />
  );
};

export default StateSelect;
