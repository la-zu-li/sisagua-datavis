/**
import React from "react";
import * as d3 from "d3";
import * as vl from "vega-lite-api";
import { VegaEmbed } from "react-vega";

import { vegaOptions } from "../../vegaOptions";

import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import { useParameterGroups } from "../../hooks/useParameterGroups";
import { useTransformData } from "../../hooks/useTransformData";
import { useJoinData } from "../../hooks/useJoinData";

import type {
  Sample,
  DataFilters,
  ParameterGroup,
  ParameterGroupCount,
} from "../../data/data.types";

import { PARAMETER_GROUPS } from "../../data/data.types";
import type { BrazillianState } from "../../constants";

type Props = DataFilters & {
  uf: BrazillianState;
};

type JoinedParameterGroup = {
  geocodigo: string;
  idAmostra: string | number;
  grupoParametros: ParameterGroup;
  quantidadeLeituras: number;
};

type MunicipalityCounts = {
  geocodigo: string;
} & Record<string, string | number>;

const ChartMapaGrupoParametros: React.FC<Props> = ({
  uf,
  dateStart,
  dateEnd,
}) => {
  const { data: geoData, isPending: isGeoPending } =
    useGeoData(uf);

  const { data: samples, isPending: isSamplesPending } =
    useFilterData({
      uf,
      dateStart,
      dateEnd,
    });

  const {
    data: parameterGroups,
    isPending: isGroupsPending,
  } = useParameterGroups();

  //
  // Join samples and parameter groups
  //

  const joinedData = useJoinData(
    samples,
    parameterGroups,
    (samples, parameterGroups) => {
      const groupsBySample = d3.group(
        parameterGroups,
        (d) => String(d.idAmostra),
      );

      return samples.flatMap((sample) => {
        const groups =
          groupsBySample.get(String(sample.idAmostra)) ?? [];

        return groups.map((group) => ({
          geocodigo: sample.geocodigo,
          idAmostra: sample.idAmostra,
          grupoParametros: group.grupoParametros,
          quantidadeLeituras: group.quantidadeLeituras,
        }));
      });
    },
  );

  //
  // Aggregate parameter groups by municipality
  //

  const aggregatedSamples = useTransformData(
    joinedData,
    aggregate,
  );

  //
  // Join aggregated data with municipality geometries
  //

  const mapData = useJoinData(
    geoData,
    aggregatedSamples,
    (geoData, samples) => {
      const countsMap = new Map(
        samples.map((d) => [d.geocodigo, d]),
      );

      return geoData.map(
        ({ properties: { geocodigo, nomeMunicipio }, geometry, ...rest }) => {
          const counts = countsMap.get(geocodigo);

          const countZero = Object.fromEntries(
            PARAMETER_GROUPS.flatMap((group) => [
              [group, 0],
              [`${group}_amostras`, 0],
            ]),
          );

          return {
            ...rest,
            geometry,
            geocodigo,
            nomeMunicipio,
            ...(counts ?? countZero),
          };
        },
      );
    },
  );

  if (isGeoPending || isSamplesPending || isGroupsPending) {
    return <p>Chart loading...</p>;
  }

  if (
    !samples ||
    !parameterGroups ||
    !geoData ||
    !joinedData ||
    !aggregatedSamples ||
    !mapData
  ) {
    return <p>Reading and processing data...</p>;
  }

  //
  // Parameter group dropdown
  //

  const grupoParametros = vl
    .param("grupoParametros")
    .value("Agrotóxicos")
    .bind({
      input: "select",
      options: [...PARAMETER_GROUPS],
      name: "Grupo de parâmetros: ",
    });

  //
  // State map
  //

  const map = vl
    .markGeoshape({
      stroke: "white",
      strokeWidth: 1,
    })
    .data(mapData)
    .transform(
      vl.calculate("datum[grupoParametros]").as("quantidadeLeituras"),

      vl
        .calculate("datum[grupoParametros + '_amostras']")
        .as("quantidadeAmostras"),
    )
    .params(grupoParametros)
    .encode(
      vl.shape().field("geometry").type("geojson"),

      vl
        .color()
        .fieldQ("quantidadeLeituras")
        .title("Número de leituras")
        .scale({
          scheme: "blues",
        }),

      vl.tooltip([
        {
          field: "nomeMunicipio",
          title: "Município",
        },
        {
          field: "quantidadeLeituras",
          title: "Quantidade de leituras",
        },
        {
          field: "quantidadeAmostras",
          title: "Amostras distintas",
        },
      ]),
    )
    .name("map");

  const mapProjection = map
    .project(vl.projection("mercator").fit(geoData))
    .width(600)
    .height(600);

  //
  // Spec
  //

  const spec = mapProjection.toSpec();

  return (
    <section>
      <h2>Distribuição dos grupos de parâmetros</h2>

      <VegaEmbed
        spec={spec}
        options={vegaOptions}
      />
    </section>
  );
};

function aggregate(
  samples: JoinedParameterGroup[],
): MunicipalityCounts[] {
  const records = d3.group(
    samples,
    (d) => d.geocodigo,
  );

  return Array.from(records, ([geocodigo, values]) => {
    const groups = d3.group(
      values,
      (d) => d.grupoParametros,
    );

    const counts: Record<string, string | number> = {
      geocodigo,
    };

    PARAMETER_GROUPS.forEach((group) => {
      const groupRecords = groups.get(group) ?? [];

      counts[group] = d3.sum(
        groupRecords,
        (d) => d.quantidadeLeituras,
      );

      counts[`${group}_amostras`] = new Set(
        groupRecords.map((d) => String(d.idAmostra)),
      ).size;
    });

    return counts as MunicipalityCounts;
  });
}

export default ChartMapaGrupoParametros;
*/
import React, { useMemo, useState } from "react";
import * as d3 from "d3";
import * as vl from "vega-lite-api";
import { VegaEmbed } from "react-vega";

import { vegaOptions } from "../../vegaOptions";

import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import { useParameterGroups } from "../../hooks/useParameterGroups";
import { useTransformData } from "../../hooks/useTransformData";
import { useJoinData } from "../../hooks/useJoinData";

import type {
  Sample,
  DataFilters,
  TipoAbastecimento,
  ParameterGroup,
  ParameterGroupCount,
} from "../../data/data.types";

import { PARAMETER_GROUPS } from "../../data/data.types";
import type { BrazillianState } from "../../constants";

type Props = Omit<DataFilters, "uf"> & {
  uf?: GeoSelection;
};
import {
  BRAZILLIAN_STATES_LIST,
  type GeoSelection,
} from "../../constants";
type MapMode = "abastecimento" | "parametros";

type GroupFilter = "Todos os grupos" | ParameterGroup;

type JoinedParameterGroup = {
  geocodigo: string;
  idAmostra: string | number;
  grupoParametros: ParameterGroup;
  quantidadeLeituras: number;
};

type SupplyCount = {
  tipoAbastecimento: TipoAbastecimento;
  count: number;
};

type AggregatedSupply = {
  geocodigo: string;
  counts: SupplyCount[];
  SAA: number;
  SAI: number;
  SAC: number;
  total: number;
  tipoPredominante: string;
};

type AggregatedParameters = {
  geocodigo: string;
  quantidadeLeituras: number;
  quantidadeAmostras: number;
};

const ChartTipoAbastecimentoMulti: React.FC<Props> = ({
  uf = "CE",
  dateStart,
  dateEnd,
}) => {
  //
  // Dropdown states
  //

  const [mapMode, setMapMode] =
    useState<MapMode>("abastecimento");

  const [selectedGroup, setSelectedGroup] =
    useState<GroupFilter>("Todos os grupos");
  // Estado selecionado no dropdown
  const [selectedUf, setSelectedUf] =
    useState<GeoSelection>(uf);
  //
  // Load data
  //

  const { data: geoData, isPending: isGeoPending } =
    useGeoData(selectedUf);

  const { data: samples, isPending: isSamplesPending } =
    useFilterData({
    // Brasil significa não filtrar pela UF
    uf: selectedUf === "BR" ? undefined : selectedUf,
    dateStart,
    dateEnd,
    });

  const {
    data: parameterGroups,
    isPending: isGroupsPending,
  } = useParameterGroups();

  //
  // Filter samples by parameter group
  //

  const selectedParameterGroups = useMemo(() => {
    if (!parameterGroups) return undefined;

    if (selectedGroup === "Todos os grupos") {
      return parameterGroups;
    }

    return parameterGroups.filter(
      (d) => d.grupoParametros === selectedGroup,
    );
  }, [parameterGroups, selectedGroup]);

  const filteredSamples = useMemo(() => {
    if (!samples || !selectedParameterGroups) {
      return undefined;
    }

    // No parameter group filter
    if (selectedGroup === "Todos os grupos") {
      return samples;
    }

    // IDs of samples containing the selected parameter group
    const selectedIds = new Set(
      selectedParameterGroups.map(
        (d) => String(d.idAmostra),
      ),
    );

    return samples.filter((sample) =>
      selectedIds.has(String(sample.idAmostra)),
    );
  }, [samples, selectedParameterGroups, selectedGroup]);

  //
  // Join samples and parameter groups
  //

  const joinedParameterData = useJoinData(
    filteredSamples,
    selectedParameterGroups,
    (samples, groups) => {
      const samplesMap = new Map(
        samples.map((d) => [
          String(d.idAmostra),
          d,
        ]),
      );

      return groups.flatMap((group) => {
        const sample = samplesMap.get(
          String(group.idAmostra),
        );

        if (!sample) return [];

        return [{
          geocodigo: sample.geocodigo,
          idAmostra: sample.idAmostra,
          grupoParametros: group.grupoParametros,
          quantidadeLeituras: group.quantidadeLeituras,
        }];
      });
    },
  );

  //
  // Aggregate samples by municipality and supply type
  //

  const aggregatedSamples = useTransformData(
    filteredSamples,
    aggregateSupply,
  );

  const aggregatedBarSamples = useTransformData(
    aggregatedSamples,
    (samples) =>
      samples.flatMap(({ geocodigo, counts }) =>
        counts.map(({ tipoAbastecimento, count }) => ({
          geocodigo,
          tipoAbastecimento,
          count,
        })),
      ),
  );

  //
  // Aggregate parameter readings by municipality
  //

  const aggregatedParameters = useTransformData(
    joinedParameterData,
    aggregateParameters,
  );

  //
  // Join aggregates with municipality geometries
  //

  const mapData = useMemo(() => {
    if (
      !geoData ||
      !aggregatedSamples ||
      !aggregatedParameters
    ) {
      return undefined;
    }

    const supplyMap = new Map(
      aggregatedSamples.map((d) => [
        d.geocodigo,
        d,
      ]),
    );

    const parameterMap = new Map(
      aggregatedParameters.map((d) => [
        d.geocodigo,
        d,
      ]),
    );

    return geoData.map(
      ({ properties: { geocodigo, nomeMunicipio }, geometry, ...rest }) => {
        const supply = supplyMap.get(geocodigo);
        const parameters = parameterMap.get(geocodigo);

        return {
          ...rest,
          geometry,
          geocodigo,
          nomeMunicipio,

          SAA: supply?.SAA ?? 0,
          SAI: supply?.SAI ?? 0,
          SAC: supply?.SAC ?? 0,
          totalAmostras: supply?.total ?? 0,

          tipoPredominante:
            supply?.tipoPredominante ?? "Sem dados",

          // Used to coordinate the bar selection with the map
          tipoAbastecimento:
            supply?.tipoPredominante ?? "Sem dados",

          quantidadeLeituras:
            parameters?.quantidadeLeituras ?? 0,

          quantidadeAmostrasParametro:
            parameters?.quantidadeAmostras ?? 0,
        };
      },
    );
  }, [geoData, aggregatedSamples, aggregatedParameters]);

  //
  // Loading states
  //

  if (
    isGeoPending ||
    isSamplesPending ||
    isGroupsPending
  ) {
    return <p>Chart loading...</p>;
  }

  if (
    !samples ||
    !filteredSamples ||
    !parameterGroups ||
    !geoData ||
    !aggregatedSamples ||
    !aggregatedBarSamples ||
    !aggregatedParameters ||
    !mapData
  ) {
    return <p>Reading and processing data...</p>;
  }

  //
  // Coordinated selections
  //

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
        .title("Forma de abastecimento")
        .sort("-x"),

      vl
        .x()
        .fieldQ("count")
        .aggregate("sum")
        .title("Número de amostras"),

      vl
        .color()
        .fieldN("tipoAbastecimento")
        .title("Tipo de abastecimento"),

      vl.tooltip({
        field: "count",
        aggregate: "sum",
        type: "quantitative",
        title: "Número de amostras",
      }),
    )
    .title(
      selectedGroup === "Todos os grupos"
        ? "Total de amostras por abastecimento"
        : `Amostras com ${selectedGroup}`,
    )
    .width(500)
    .name("bars");

  //
  // Lines
  //

  const linesView = vl
    .markLine()
    .data(filteredSamples)
    .transform(
      vl.filter(tipoAbastecimentoFilter),
      vl.filter(geocodigoFilter),
    )
    .encode(
      vl
        .x()
        .timeUnit("yearmonthdate")
        .fieldT("date")
        .title("Data da coleta"),

      vl
        .y()
        .aggregate("count")
        .title("Número de amostras"),

      vl
        .color()
        .fieldN("tipoAbastecimento")
        .title("Tipo de abastecimento"),
    )
    .title("Evolução das amostras por abastecimento");

  //
  // Map color encoding
  //

  const mapColor =
    mapMode === "abastecimento"
      ? vl
          .color()
          .fieldN("tipoPredominante")
          .title("Abastecimento predominante")
          .scale({
            domain: [
              "SAA",
              "SAI",
              "SAC",
              "Empate",
              "Sem dados",
            ],
            range: [
              "#3478B9",
              "#269B70",
              "#E87532",
              "#8B5CF6",
              "#D1D5DB",
            ],
          })
      : vl
          .color()
          .fieldQ("quantidadeLeituras")
          .title("Número de leituras")
          .scale({
            scheme: "blues",
          });

  //
  // Municipality map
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

      mapColor,

      vl.tooltip([
        {
          field: "nomeMunicipio",
          title: "Município",
        },
        {
          field: "tipoPredominante",
          title: "Abastecimento predominante",
        },
        {
          field: "SAA",
          title: "Amostras SAA",
        },
        {
          field: "SAI",
          title: "Amostras SAI",
        },
        {
          field: "SAC",
          title: "Amostras SAC",
        },
        {
          field: "quantidadeLeituras",
          title: "Leituras do grupo",
        },
        {
          field: "quantidadeAmostrasParametro",
          title: "Amostras do grupo",
        },
      ]),
    )
    .name("map")
    .title(
      mapMode === "abastecimento"
        ? "Tipo de abastecimento predominante por município"
        : `Leituras por município: ${
            selectedGroup === "Todos os grupos"
              ? "Todos os grupos"
              : selectedGroup
          }`,
    );

  const mapProjection = map
    .project(vl.projection("mercator").fit(geoData))
    .width(500)
    .height(500);

  //
  // Concatenate views
  //

  const panel = vl
    .hconcat(
      mapProjection,
      vl.vconcat(barsView, linesView),
    )
    .params(
      tipoAbastecimentoFilter,
      geocodigoFilter,
    );

  const spec = panel.toSpec();

  return (
    <section>
      <h2>Análise de abastecimento e parâmetros</h2>

      <div
        style={{
          display: "flex",
          gap: "24px",
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: "16px",
        }}
        
      >{/* Dropdown de estado */}
      <div>
        <label htmlFor="state-select">
          Estado:{" "}
        </label>

        <select
          id="state-select"
          value={selectedUf}
          onChange={(event) =>
            setSelectedUf(event.target.value as GeoSelection)
          }
        >
          <option value="BR">Brasil</option>

          {BRAZILLIAN_STATES_LIST.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </div>
        <div>
          <label htmlFor="map-mode">
            Visualização do mapa:{" "}
          </label>

          <select
            id="map-mode"
            value={mapMode}
            onChange={(event) =>
              setMapMode(event.target.value as MapMode)
            }
          >
            <option value="abastecimento">
              SAA / SAI / SAC predominante
            </option>

            <option value="parametros">
              Grupos de parâmetros
            </option>   
            
          </select>
        </div>

        <div>
          <label htmlFor="parameter-group">
            Filtrar por grupo:{" "}
          </label>

          <select
            id="parameter-group"
            value={selectedGroup}
            onChange={(event) =>
              setSelectedGroup(
                event.target.value as GroupFilter,
              )
            }
          >
            <option value="Todos os grupos">
              Todos os grupos (sem filtro)
            </option>

            {PARAMETER_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>
      </div>

      <VegaEmbed
        key = {selectedUf}
        spec={spec}
        options={vegaOptions}
      />
    </section>
  );
};

//
// Aggregate samples by municipality and supply type
//

function aggregateSupply(samples: Sample[]): AggregatedSupply[] {
  const records = d3.rollups(
    samples,
    (D) => D.length,
    (d) => d.geocodigo,
    (d) => d.tipoAbastecimento,
  );

  return records.map(([geocodigo, counts]) => {
    const getCount = (tipo: TipoAbastecimento) =>
      counts.find(([key]) => key === tipo)?.[1] ?? 0;

    const SAA = getCount("SAA");
    const SAI = getCount("SAI");
    const SAC = getCount("SAC");

    const total = SAA + SAI + SAC;
    const max = Math.max(SAA, SAI, SAC);

    const winners = [
      { tipo: "SAA", count: SAA },
      { tipo: "SAI", count: SAI },
      { tipo: "SAC", count: SAC },
    ].filter((d) => d.count === max);

    const tipoPredominante =
      max === 0
        ? "Sem dados"
        : winners.length > 1
          ? "Empate"
          : winners[0].tipo;

    return {
      geocodigo,

      counts: [
        { tipoAbastecimento: "SAA", count: SAA },
        { tipoAbastecimento: "SAI", count: SAI },
        { tipoAbastecimento: "SAC", count: SAC },
      ],

      SAA,
      SAI,
      SAC,
      total,
      tipoPredominante,
    };
  });
}

//
// Aggregate parameter readings by municipality
//

function aggregateParameters(
  data: JoinedParameterGroup[],
): AggregatedParameters[] {
  const records = d3.group(
    data,
    (d) => d.geocodigo,
  );

  return Array.from(records, ([geocodigo, values]) => ({
    geocodigo,

    quantidadeLeituras: d3.sum(
      values,
      (d) => d.quantidadeLeituras,
    ),

    quantidadeAmostras: new Set(
      values.map((d) => String(d.idAmostra)),
    ).size,
  }));
}

export default ChartTipoAbastecimentoMulti;
