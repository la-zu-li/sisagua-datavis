import React from "react";
import Select from "./Select";
import type { ParameterGroup } from "../../data/data.types";
import { PARAMETER_GROUPS } from "../../constants";

export type ParameterGroupSelection = "Todos os grupos" | ParameterGroup;

type props = {
  value: ParameterGroupSelection;
  onChange: (parameterGroup: ParameterGroupSelection) => void;
};

const parameterGroupSelections = [
  "Todos os grupos",
  ...PARAMETER_GROUPS,
] as const;

const parameterGroupOptions = parameterGroupSelections.map((group) => ({
  value: group,
  label: group,
}));

const ParameterGroupSelect: React.FC<props> = ({ value, onChange }) => {
  return (
    <Select
      label="Grupo de parâmetros"
      value={value}
      options={parameterGroupOptions}
      onChange={onChange}
    />
  );
};

export default ParameterGroupSelect;
