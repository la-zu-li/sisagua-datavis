import React, { useMemo } from "react";
import { VegaEmbed } from "react-vega";
import { vegaOptions } from "../../vegaOptions";
import * as vl from "vega-lite-api";
import type { DataFilters } from "../../data/data.types";
import type { BrazillianState } from "../../constants";
import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import { countFormaAbastecimento } from "../../data/loader";

type Props = DataFilters & {
  uf: BrazillianState;
};
const ChartTipoAbastecimento: React.FC<Props> = ({
  uf,
  dateStart,
  dateEnd,
}) => {
  const { data: geoData, isPending: isGeoPending } = useGeoData(uf);
  const { data: samples, isPending: isSamplesPending } = useFilterData({
    uf,
    dateStart,
    dateEnd,
  });

  const aggData = useMemo(() => {
    if (!samples) return undefined;

    return countFormaAbastecimento(samples);
  }, [samples]);

  const tipoAbastecimento = vl
    .param("tipoAbastecimento")
    .value("SAA")
    .bind({
      input: "select",
      options: ["SAA", "SAI", "SAC"],
      name: "Forma de abastecimento: ",
    });

  const map = vl
    .markGeoshape({
      stroke: "white",
      strokeWidth: 0.3,
    })
    .data(geoData)

    .transform(
      vl
        .lookup("properties.GEOCODIGO_SHORT")
        .from(vl.data(aggData).key("geocodigo").fields(["SAA", "SAI", "SAC"]))
        .as(["SAA", "SAI", "SAC"]),

      vl.calculate("datum[tipoAbastecimento]").as("quantidade"),
    )

    .params(tipoAbastecimento)

    .encode(
      vl.shape().field("geometry").type("geojson"),

      vl
        .color()
        .field("quantidade")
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
    .project(vl.projection("mercator").fit(geoData))
    .width(600)
    .height(600);

  const spec = mapProjection.toSpec();

  if (isGeoPending || isSamplesPending) return <p>Chart loading...</p>;

  return <VegaEmbed spec={spec} options={vegaOptions} />;
};

export default ChartTipoAbastecimento;
