import React from "react";
import { VegaEmbed } from "react-vega";
import { vegaOptions } from "../../vegaOptions";
import * as vl from "vega-lite-api";
import { useStateGeoData } from "../../hooks/useGeoData";
import type { BrazillianState } from "../../data/data.types";

type Props = {
  uf: BrazillianState;
};
const ChartSimpleMap: React.FC<Props> = ({ uf }) => {
  const { data: features, isPending } = useStateGeoData(uf);

  const map = vl
    .markGeoshape({
      fill: "lightgray",
      stroke: "white",
      strokeWidth: 1,
    })
    .data(features)
    .encode(vl.shape().field("geometry").type("geojson"));

  const mapProjection = map
    .project(vl.projection("mercator").fit(features))
    .width(600)
    .height(400);

  const spec = mapProjection.toSpec();

  if (isPending) return <p>Loading chart...</p>;

  return <VegaEmbed spec={spec} options={vegaOptions} />;
};

export default ChartSimpleMap;
