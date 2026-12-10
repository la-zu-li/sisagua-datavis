import React from "react";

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
  return (
    <div>
      <label htmlFor="motivo-coleta-select">
        Motivo da coleta:{" "}
      </label>

      <select
        id="motivo-coleta-select"
        value={value}
        onChange={(event) =>
          onChange(event.target.value as MotivoColetaSelection)
        }
      >
        <option value="Todos os motivos">
          Todos os motivos
        </option>

        {MOTIVO_COLETA_GROUPS.map((motivo) => (
          <option key={motivo} value={motivo}>
            {motivo}
          </option>
        ))}
      </select>
    </div>
  );
};

export default MotivoColetaSelect;