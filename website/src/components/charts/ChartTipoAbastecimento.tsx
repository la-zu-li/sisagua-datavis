import React, { useMemo } from "react";
import { VegaEmbed } from "react-vega";
import { vegaOptions } from "../../vegaOptions";
import * as vl from "vega-lite-api";
import type {
  Sample,
  SamplesDataFilters,
  BrazillianState,
} from "../../data/data.types";
import { useStateGeoData } from "../../hooks/useGeoData";
import { useFilterSamplesData } from "../../hooks/useFilterData";
import { useTransformData } from "../../hooks/useTransformData";

type Props = SamplesDataFilters & {
  uf: BrazillianState;
};
const ChartTipoAbastecimento: React.FC<Props> = ({
  uf,
  dateStart,
  dateEnd,
}) => {
  const { data: geoData, isPending: isGeoPending } = useStateGeoData(uf);
  const { data: samples, isPending: isSamplesPending } = useFilterSamplesData({
    uf,
    dateStart,
    dateEnd,
  });

  const aggData = useTransformData(samples, aggregate);

  if (isGeoPending || isSamplesPending) return <p>Chart loading...</p>;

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
        .lookup("properties.geocodigo")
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
        { field: "properties.nomeMunicipio", title: "Município" },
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

  return <VegaEmbed spec={spec} options={vegaOptions} />;
};

function aggregate(samples: Sample[]): {
  geocodigo: string;
  SAA: number;
  SAI: number;
  SAC: number;
}[] {
  const municipios = new Map();

  samples.forEach((d) => {
    const { geocodigo, tipoAbastecimento } = d;

    if (!municipios.has(geocodigo)) {
      municipios.set(geocodigo, {
        geocodigo,
        SAA: 0,
        SAI: 0,
        SAC: 0,
      });
    }

    municipios.get(geocodigo)[tipoAbastecimento]++;
  });
  return Array.from(municipios.values());
}

export default ChartTipoAbastecimento;
