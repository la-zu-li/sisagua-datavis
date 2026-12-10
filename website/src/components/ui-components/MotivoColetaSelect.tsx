import React from "react";
import Select from "./Select";

import { MOTIVO_COLETA_GROUPS } from "../../constants";
import type { MotivoColeta } from "../../data/data.types";

export type MotivoColetaSelection =
  | "Todos os motivos"
  | MotivoColeta;

type Props = {
  value: MotivoColetaSelection;
  onChange: (value: MotivoColetaSelection) => void;
};

const MotivoColetaSelect: React.FC<Props> = ({
  value,
  onChange,
}) => {
  const motivoColetaSelections = [
    "Todos os motivos",
    ...MOTIVO_COLETA_GROUPS,
  ] as const;

  const motivoColetaOptions = motivoColetaSelections.map((motivo) => ({
    value: motivo,
    label: motivo,
  }));

  return (
    <Select
      label="Motivo da coleta"
      value={value}
      options={motivoColetaOptions}
      onChange={onChange}
    />
  );
};

export default MotivoColetaSelect;