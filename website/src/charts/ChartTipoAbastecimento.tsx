import React from "react";
import { VegaEmbed } from "react-vega";
import { vegaOptions } from "../vegaOptions";
import * as vl from "vega-lite-api";
import { aggDataFormaAbastecimento } from "../data/loader";
import { filteredGeoFeatures } from "../data/geodata";

type TipoAbastecimentoProps = {
  tipoAbastecimento: "SAA" | "SAI" | "SAC";
};
const ChartTipoAbastecimento: React.FC<TipoAbastecimentoProps> = ({
  tipoAbastecimento,
}) => {
  const map = vl
    .markGeoshape({
      stroke: "white",
      strokeWidth: 0.3,
    })
    .data(filteredGeoFeatures)
    .transform(
      vl
        .lookup("properties.GEOCODIGO_SHORT")
        .from(
          vl
            .data(aggDataFormaAbastecimento)
            .key("geocodigo")
            .fields(["SAA", "SAI", "SAC"]),
        )
        .as(["SAA", "SAI", "SAC"]),
    )
    .encode(
      vl.shape().field("geometry").type("geojson"),

      vl
        .color()
        .field(tipoAbastecimento)
        .type("quantitative")
        .scale({ scheme: "blues" })
        .legend({ title: "Número de amostras" }),

      vl.tooltip([
        { field: "properties.NOME", title: "Município" },
        { field: "SAA", title: "Amostras SAA" },
        { field: "SAI", title: "Amostras SAI" },
        { field: "SAC", title: "Amostras SAC" },
      ]),
    );

  const mapProjection = map
    .project(vl.projection("mercator").fit(aggDataFormaAbastecimento))
    .width(600)
    .height(600);

  const spec = mapProjection.toSpec();

  return <VegaEmbed spec={spec} options={vegaOptions} />;
};

export default ChartTipoAbastecimento;
