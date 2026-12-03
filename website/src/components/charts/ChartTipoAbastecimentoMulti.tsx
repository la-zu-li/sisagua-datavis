import React, { useMemo } from "react";
import * as d3 from "d3";
import * as vl from "vega-lite-api";
import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import type { Sample, DataFilters } from "../../data/data.types";
import type { BrazillianState } from "../../constants";
import { VegaEmbed } from "react-vega";
import { useTransformData } from "../../hooks/useTransformData";
import { useJoinData } from "../../hooks/useJoinData";

type Props = DataFilters & { uf: BrazillianState };
const ChartTipoAbastecimentoMulti: React.FC<Props> = ({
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

  const aggregatedSamples = useTransformData(samples, aggregate);
  const aggregatedBarSamples = useTransformData(aggregatedSamples, (samples) =>
    samples.flatMap(({ geocodigo, counts }) =>
      counts.map(({ tipoAbastecimento, count }) => ({
        geocodigo,
        tipoAbastecimento,
        count,
      })),
    ),
  );

  const mapData = useJoinData(
    geoData,
    aggregatedSamples,
    (geoData, samples) => {
      const countsMap = new Map(
        samples.map(({ geocodigo, counts }) => [geocodigo, counts]),
      );

      return geoData.flatMap(
        ({ properties: { geocodigo, nomeMunicipio }, geometry, ...rest }) => {
          const countZero = ["SAA", "SAI", "SAC"].map((tipoAbastecimento) => ({
            tipoAbastecimento,
            count: 0,
            percentage: 0,
          }));

          const counts = countsMap.get(geocodigo) ?? countZero;

          return counts.map(({ count, percentage, tipoAbastecimento }) => ({
            ...rest,
            geometry,
            geocodigo,
            nomeMunicipio,
            tipoAbastecimento,
            percentage,
            count,
          }));
        },
      );
    },
  );

  if (isGeoPending || isSamplesPending) return <p>Chart loading...</p>;
  if (
    !samples ||
    !geoData ||
    !aggregatedSamples ||
    !aggregatedBarSamples ||
    !mapData
  )
    return <p>Reading and processing data...</p>;

  const tipoAbastecimentoFilter = vl
    .selectPoint("tipoAbastecimentoSelection")
    .fields("tipoAbastecimento")
    .toggle(true)
    .clear("dblclick")
    .views(["bars"]);

  const geocodigoFilter = vl
    .selectPoint("geocodigoSelection")
    .fields("geocodigo")
    .toggle(true)
    .clear("dblclick")
    .views(["map"]);

  //
  // Bars
  //

  const barsView = vl
    .markBar()
    .data(aggregatedBarSamples)
    .transform(vl.filter(geocodigoFilter))
    .encode(
      vl
        .y()
        .fieldN("tipoAbastecimento")
        .title("Forma de Abastecimento")
        .sort("-x"),

      vl.x().fieldQ("count").aggregate("sum").title("Número de amostras"),

      vl.color().fieldN("tipoAbastecimento").title("Tipo de abastecimento"),

      vl.tooltip({
        field: "count",
        aggregate: "sum",
        type: "quantitative",
        title: "Número de amostras",
      }),
    )
    .title("Total de amostras por forma de abastecimento")
    .width(500)
    .name("bars");

  //
  // Lines
  //
  const linesView = vl
    .markLine()
    .data(samples)
    .transform(
      vl.calculate("timeFormat(datum.date, '%Y-%m-%d')").as("dia"),
      vl.filter(tipoAbastecimentoFilter),
      vl.filter(geocodigoFilter),
    )
    .encode(
      vl.x().timeUnit("monthdate").fieldT("date").title("Dia"),

      vl.y().aggregate("count").title("Número de amostras"),

      vl.color().fieldN("tipoAbastecimento").title("Tipo de abastecimento"),
    )
    .title("Número de amostras por Dia");

  //
  // State map
  //
  const map = vl
    .markGeoshape({
      stroke: "white",
      strokeWidth: 1,
    })
    .data(mapData)
    .transform(vl.filter(tipoAbastecimentoFilter))
    .encode(
      vl.shape().field("geometry").type("geojson"),
      vl
        .color()
        .fieldQ("count")
        .title("Número de amostras")
        .scale({ scheme: "blues" }),
      vl.tooltip([
        { field: "nomeMunicipio", title: "Município" },
        { field: "count", title: "Total de amostras" },
      ]),
    )
    .name("map");

  const mapProjection = map
    .project(vl.projection("mercator").fit(geoData))
    .width(500)
    .height(500);

  //
  // Concatenate views
  //
  const panel = vl
    .hconcat(mapProjection, vl.vconcat(barsView, linesView))
    .params(tipoAbastecimentoFilter, geocodigoFilter);

  const spec = panel.toSpec();

  console.log(JSON.stringify(cleanSpecDebug(panel.toSpec())));

  return <VegaEmbed spec={spec} />;
};

function aggregate(samples: Sample[]) {
  const records = d3.rollups(
    samples,
    (D) => D.length,
    (d) => d.geocodigo,
    (d) => d.tipoAbastecimento,
  );

  const aggregatedSamples = records.map(([geocodigo, counts]) => {
    const total = d3.sum(counts, ([_, count]) => count);

    return {
      geocodigo,
      counts: counts.map(([tipoAbastecimento, count]) => ({
        tipoAbastecimento,
        count,
        percentage: count / total,
      })),
      total,
    };
  });

  return aggregatedSamples;
}

export default ChartTipoAbastecimentoMulti;

function cleanSpecDebug(spec: Object): Object {
  const cleanedEntries = Object.entries(spec).map(([key, value]) => {
    if (key == "data") return [key, "omittedData"];
    if (key == "projection") return [key, "omittedProjection"];
    if (value instanceof Object) return [key, cleanSpecDebug(value)];
    return [key, value];
  });

  return Object.fromEntries(cleanedEntries);
}
