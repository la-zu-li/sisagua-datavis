import React, { useMemo } from "react";
import * as d3 from "d3";
import * as vl from "vega-lite-api";
import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import type { Sample, DataFilters } from "../../data/data.types";
import type { BrazillianState } from "../../constants";
import { VegaEmbed } from "react-vega";
import { useTransformData } from "../../hooks/useTransformData";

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

  if (isGeoPending || isSamplesPending) return <p>Chart loading...</p>;
  if (!samples || !geoData || !aggregatedSamples || !aggregatedBarSamples)
    return <p>Reading and processing data...</p>;

  const tipoAbastecimentoFilter = vl
    .selectPoint("tipoAbastecimentoSelection")
    .fields("tipoAbastecimento")
    .toggle(false)
    .clear("dblclick")
    .views(["bars"]);

  //
  // Bars
  //

  const barsView = vl
    .markBar()
    .data(aggregatedBarSamples)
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

  // Limits of municipalities
  // const mapa = vl
  //   .markGeoshape({
  //     fill: "#CBCBCB",
  //     stroke: "white",
  //     strokeWidth: 1,
  //   })
  //   .data(geoData)
  //   .transform(
  //     // vl.filter(tipoAbastecimentoFilter),

  //     vl.lookup("properties.GEOCODIGO_SHORT").from(
  //       vl
  //         .data(samples)
  //         .transform(
  //           vl
  //             .calculate(
  //               'datum["Tipo da Forma de Abastecimento"] === "SAA" ? 1 : 0',
  //             )
  //             .as("isSAA"),

  //           vl
  //             .calculate(
  //               'datum["Tipo da Forma de Abastecimento"] === "SAI" ? 1 : 0',
  //             )
  //             .as("isSAI"),

  //           vl
  //             .calculate(
  //               'datum["Tipo da Forma de Abastecimento"] === "SAC" ? 1 : 0',
  //             )
  //             .as("isSAC"),

  //           vl
  //             .aggregate([
  //               { op: "sum", field: "isSAA", as: "SAA" },
  //               { op: "sum", field: "isSAI", as: "SAI" },
  //               { op: "sum", field: "isSAC", as: "SAC" },
  //             ])
  //             .groupby(["Código IBGE"]),
  //         )
  //         .key("Código IBGE")
  //         .fields(["SAA", "SAI", "SAC"]),
  //     ),
  //     vl.lookup("properties.GEOCODIGO_SHORT").from(
  //       vl
  //         .data(samples)
  //         .transform(
  //           vl.filter(tipoAbastecimentoFilter),
  //           vl
  //             .aggregate([
  //               {
  //                 op: "count",
  //                 as: "total",
  //               },
  //             ])
  //             .groupby("Código IBGE"),
  //         )
  //         .key("Código IBGE")
  //         .fields(["total"]),
  //     ),
  //   )
  //   .encode(
  //     vl
  //       .color()
  //       .fieldQ("total")
  //       .title("Número de leituras")
  //       .scale({ scheme: "blues" }),
  //     vl.tooltip([
  //       { field: "properties.NOME", title: "Município" },

  //       {
  //         field: "SAA",
  //         type: "quantitative",
  //         title: "SAA",
  //       },
  //       {
  //         field: "SAI",
  //         type: "quantitative",
  //         title: "SAI",
  //       },
  //       {
  //         field: "SAC",
  //         type: "quantitative",
  //         title: "SAC",
  //       },
  //       {
  //         field: "total",
  //         type: "quantitative",
  //         title: "Leituras da categoria selecionada",
  //       },
  //     ]),
  //   );

  // const mapProjection = mapa
  //   .project(vl.projection("transverseMercator").rotate([87.5, 0]))
  //   .width(larguraMapa)
  //   .height(500);

  const map = vl
    .markGeoshape({
      fill: "lightgray",
      stroke: "white",
      strokeWidth: 1,
    })
    .data(geoData)
    .encode(vl.shape().field("geometry").type("geojson"));

  const mapProjection = map
    .project(vl.projection("mercator").fit(geoData))
    .width(600)
    .height(400);

  //
  // Concatenate views
  //
  const panel = vl
    .hconcat(mapProjection, vl.vconcat(barsView, linesView))
    // .vconcat(barsView, linesView)

    .params(tipoAbastecimentoFilter);

  const spec = panel.toSpec();

  // const json = JSON.stringify(spec);
  // console.log(spec);
  // console.log("Tipo:", typeof spec);
  // console.log("Chaves:", Object.keys(spec));
  // console.log("toJSON:", typeof spec.toJSON);
  // console.log("toSpec:", typeof spec.toSpec);
  // console.log("Referências a data_1:", json.match(/data_1/g)?.length);

  // console.log(
  //   "Ocorrências:",
  //   [...json.matchAll(/data_1/g)].map((m) =>
  //     json.slice(Math.max(0, m.index - 150), m.index + 200),
  //   ),
  // );

  // console.log("Datasets:", spec.datasets);

  // console.log("Fontes de dados:", spec.data);

  // const mapSpec = spec.hconcat.find((chart: any) => chart.name === "map");

  // console.log("Mapa:", mapSpec);

  // console.log("Dados:", JSON.stringify(mapSpec.data, null, 2));

  // console.log("Transformações:", JSON.stringify(mapSpec.transform, null, 2));

  // function findDataReferences(obj: any, path = "root") {
  //   if (!obj || typeof obj !== "object") return;

  //   for (const [key, value] of Object.entries(obj)) {
  //     if (typeof value === "string" && value.includes("data_")) {
  //       console.log(`${path}.${key}:`, value);
  //     }

  //     findDataReferences(value, `${path}.${key}`);
  //   }
  // }

  // findDataReferences(spec);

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

  console.log(aggregatedSamples);

  return aggregatedSamples;
}

export default ChartTipoAbastecimentoMulti;
