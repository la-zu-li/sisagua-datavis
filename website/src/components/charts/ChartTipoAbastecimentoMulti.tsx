import React, { useEffect, useMemo, useState } from "react";
import * as d3 from "d3";
import * as vl from "vega-lite-api";
import { VegaEmbed } from "react-vega";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

import { vegaOptions } from "../../vegaOptions";

import { useBrazilGeoData, useStateGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import { useParameterGroupsData } from "../../hooks/useParameterGroups";
import { useTransformData } from "../../hooks/useTransformData";
import { useJoinData } from "../../hooks/useJoinData";

import type {
  Sample,
  DataFilters,
  TipoAbastecimento,
  ParameterGroup,
  MotivoColeta,
  MotivoColetaCount,
} from "../../data/data.types";

import StateSelect, { type GeoSelection } from "../ui-components/StateSelect";
import ParameterGroupSelect, {
  type ParameterGroupSelection,
} from "../ui-components/ParameterGroupSelect";
import MapModeSelect, { type MapMode } from "../ui-components/MapModeSelect";
import MotivoColetaSelect, {
  type MotivoColetaSelection,
} from "../ui-components/MotivoColetaSelect";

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

type Props = Omit<DataFilters, "uf"> & {
  uf?: GeoSelection;
};

const ChartTipoAbastecimentoMulti: React.FC<Props> = ({
  uf = "CE",
  dateStart,
  dateEnd,
}) => {
  //
  // Dropdown states
  //

  const [mapMode, setMapMode] = useState<MapMode>("abastecimento");

  const [selectedGroup, setSelectedGroup] =
    useState<ParameterGroupSelection>("Todos os grupos");
  // Estado selecionado no dropdown
  const [selectedUf, setSelectedUf] = useState<GeoSelection>(uf);
  const [selectedDateStart, setSelectedDateStart] = useState(
    dateStart instanceof Date
      ? formatDateInput(dateStart)
      : /^\d{4}$/.test(dateStart ?? "")
        ? `${dateStart}-01-01`
        : (dateStart ?? ""),
  );
  const [selectedDateEnd, setSelectedDateEnd] = useState(
    dateEnd instanceof Date
      ? formatDateInput(dateEnd)
      : /^\d{4}$/.test(dateEnd ?? "")
        ? `${dateEnd}-12-31`
        : (dateEnd ?? ""),
  );
  const [appliedDateStart, setAppliedDateStart] = useState(selectedDateStart);
  const [appliedDateEnd, setAppliedDateEnd] = useState(selectedDateEnd);
  //
  // Load data
  //
  const [selectedMotivo, setSelectedMotivo] =
    useState<MotivoColetaSelection>("Todos os motivos");
  const { data: geoData, isPending: isGeoPending } =
    selectedUf == "BR" ? useBrazilGeoData() : useStateGeoData(selectedUf);

  const { data: allUfSamples, isPending: isSamplesPending } = useFilterData({
    // Brasil significa não filtrar pela UF
    uf: selectedUf === "BR" ? undefined : selectedUf,
  });

  const dateBounds = useMemo(() => {
    const start = dateStart
      ? dateStart instanceof Date
        ? dateStart
        : /^\d{4}$/.test(dateStart)
          ? new Date(Number(dateStart), 0, 1)
          : new Date(dateStart)
      : allUfSamples
        ? d3.min(allUfSamples, (sample) => sample.date)
        : undefined;
    const end = dateEnd
      ? dateEnd instanceof Date
        ? dateEnd
        : /^\d{4}$/.test(dateEnd)
          ? new Date(Number(dateEnd), 11, 31)
          : new Date(dateEnd)
      : allUfSamples
        ? d3.max(allUfSamples, (sample) => sample.date)
        : undefined;

    return { start, end };
  }, [allUfSamples, dateStart, dateEnd]);

  useEffect(() => {
    const start = dateBounds.start;
    const end = dateBounds.end;
    if (!start || !end) return;

    const startInput = formatDateInput(start);
    const endInput = formatDateInput(end);

    setSelectedDateStart((current) => current || startInput);
    setSelectedDateEnd((current) => current || endInput);
    setAppliedDateStart((current) => current || startInput);
    setAppliedDateEnd((current) => current || endInput);
  }, [dateBounds.start, dateBounds.end]);

  const samples = useMemo(() => {
    if (!allUfSamples) return undefined;

    const start = appliedDateStart ? new Date(appliedDateStart) : undefined;
    const end = appliedDateEnd ? new Date(appliedDateEnd) : undefined;

    return allUfSamples.filter((sample) => {
      if (start && sample.date < start) return false;
      if (end && sample.date > end) return false;
      return true;
    });
  }, [allUfSamples, appliedDateStart, appliedDateEnd]);

  const { data: parameterGroups, isPending: isGroupsPending } =
    useParameterGroupsData();

  //
  // Filter samples by parameter group
  //

  const selectedParameterGroups = useMemo(() => {
    if (!parameterGroups) return undefined;

    if (selectedGroup === "Todos os grupos") {
      return parameterGroups;
    }

    return parameterGroups.filter((d) => d.grupoParametros === selectedGroup);
  }, [parameterGroups, selectedGroup]);

  const filteredSamples = useMemo(() => {
    if (!samples || !selectedParameterGroups) {
      return undefined;
    }

    let filtered = samples;

    // Filtra pelo grupo de parâmetros
    if (selectedGroup !== "Todos os grupos") {
      const selectedIds = new Set(
        selectedParameterGroups.map((d) => String(d.idAmostra)),
      );

      filtered = filtered.filter((sample) =>
        selectedIds.has(String(sample.idAmostra)),
      );
    }

    // Filtra pelo motivo da coleta
    if (selectedMotivo !== "Todos os motivos") {
      filtered = filtered.filter(
        (sample) => sample.motivoColeta === selectedMotivo,
      );
    }

    return filtered;
  }, [samples, selectedParameterGroups, selectedGroup, selectedMotivo]);

  const lineCountMaximum = useMemo(() => {
    if (!allUfSamples) return 1;

    const fixedScaleSamples = allUfSamples.filter((sample) => {
      if (dateBounds.start && sample.date < dateBounds.start) return false;
      if (dateBounds.end && sample.date > dateBounds.end) return false;
      return true;
    });

    const counts = new Map<string, number>();

    fixedScaleSamples.forEach((sample) => {
      const dateKey = sample.date.toISOString().slice(0, 10);
      const key = `${dateKey}|${sample.tipoAbastecimento}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return Math.max(1, ...counts.values());
  }, [allUfSamples, dateBounds.start, dateBounds.end]);

  const lineDateDomain = [
    appliedDateStart ? new Date(appliedDateStart).toISOString() : undefined,
    appliedDateEnd ? new Date(appliedDateEnd).toISOString() : undefined,
  ] as [string | undefined, string | undefined];

  //
  // Join samples and parameter groups
  //

  const joinedParameterData = useJoinData(
    filteredSamples,
    selectedParameterGroups,
    (samples, groups) => {
      const samplesMap = new Map(samples.map((d) => [String(d.idAmostra), d]));

      return groups.flatMap((group) => {
        const sample = samplesMap.get(String(group.idAmostra));

        if (!sample) return [];

        return [
          {
            geocodigo: sample.geocodigo,
            idAmostra: sample.idAmostra,
            grupoParametros: group.grupoParametros,
            quantidadeLeituras: group.quantidadeLeituras,
          },
        ];
      });
    },
  );

  //
  // Aggregate samples by municipality and supply type
  //

  const aggregatedSamples = useTransformData(filteredSamples, aggregateSupply);

  const aggregatedBarSamples = useTransformData(aggregatedSamples, (samples) =>
    samples.flatMap(({ geocodigo, counts }) =>
      counts.map(({ tipoAbastecimento, count }) => ({
        geocodigo,
        tipoAbastecimento,
        count,
      })),
    ),
  );

  const barCountMaximum = useMemo(() => {
    if (!aggregatedBarSamples) return 1;

    const totals = d3.rollups(
      aggregatedBarSamples,
      (values) => d3.sum(values, (sample) => sample.count),
      (sample) => sample.tipoAbastecimento,
    );

    return Math.max(1, d3.max(totals, ([, count]) => count) ?? 1);
  }, [aggregatedBarSamples]);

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
    if (!geoData || !aggregatedSamples || !aggregatedParameters) {
      return undefined;
    }

    const supplyMap = new Map(aggregatedSamples.map((d) => [d.geocodigo, d]));

    const parameterMap = new Map(
      aggregatedParameters.map((d) => [d.geocodigo, d]),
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

          tipoPredominante: supply?.tipoPredominante ?? "Sem dados",

          // Used to coordinate the bar selection with the map
          tipoAbastecimento: supply?.tipoPredominante ?? "Sem dados",

          quantidadeLeituras: parameters?.quantidadeLeituras ?? 0,

          quantidadeAmostrasParametro: parameters?.quantidadeAmostras ?? 0,
        };
      },
    );
  }, [geoData, aggregatedSamples, aggregatedParameters]);

  //
  // Loading states
  //

  if (isGeoPending || isSamplesPending || isGroupsPending) {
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
        .scale({ domain: ["SAA", "SAI", "SAC"] }),

      vl
        .x()
        .fieldQ("count")
        .aggregate("sum")
        .title("Número de amostras")
        .axis({ format: "d", tickMinStep: 1 })
        .scale({ domain: [0, barCountMaximum], nice: false }),

      vl
        .color()
        .fieldN("tipoAbastecimento")
        .title("Tipo de abastecimento")
        .scale({
          domain: ["SAA", "SAI", "SAC"],
          range: ["#3478B9", "#269B70", "#E87532"],
        }),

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

  let lineX = vl
    .x()
    .timeUnit("yearmonthdate")
    .fieldT("date")
    .title("Data da coleta");

  if (lineDateDomain[0] && lineDateDomain[1]) {
    lineX = lineX.scale({ domain: lineDateDomain });
  }

  const linesView = vl
    .markLine({ point: true })
    .data(filteredSamples)
    .transform(vl.filter(tipoAbastecimentoFilter), vl.filter(geocodigoFilter))
    .encode(
      lineX,

      vl
        .y()
        .aggregate("count")
        .title("Número de amostras")
        .axis({ format: "d", tickMinStep: 1 })
        .scale({ domain: [0, lineCountMaximum], nice: false }),

      vl.color().fieldN("tipoAbastecimento").title("Tipo de abastecimento"),

      vl.tooltip([
        {
          field: "date",
          timeUnit: "yearmonthdate",
          type: "temporal",
          title: "Data da coleta",
        },
        {
          field: "*",
          aggregate: "count",
          type: "quantitative",
          title: "Número de amostras",
        },
        {
          field: "tipoAbastecimento",
          type: "nominal",
          title: "Tipo de abastecimento",
        },
      ]),
    )
    .title("Evolução das amostras por abastecimento")
    .width(500);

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
            domain: ["SAA", "SAI", "SAC", "Empate", "Sem dados"],
            range: ["#3478B9", "#269B70", "#E87532", "#8B5CF6", "#D1D5DB"],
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
    .hconcat(mapProjection, vl.vconcat(barsView, linesView))
    .params(tipoAbastecimentoFilter, geocodigoFilter);

  const spec = panel.toSpec();
  const dateInputMin = dateBounds.start
    ? formatDateInput(dateBounds.start)
    : undefined;
  const dateInputMax = dateBounds.end
    ? formatDateInput(dateBounds.end)
    : undefined;

  return (
    <section>
      <h2>Análise de abastecimento e parâmetros</h2>

      <div className="filters-container">
        <StateSelect value={selectedUf} onChange={setSelectedUf} />
        <MapModeSelect value={mapMode} onChange={setMapMode} />
        <ParameterGroupSelect
          value={selectedGroup}
          onChange={setSelectedGroup}
        />
        <MotivoColetaSelect
          value={selectedMotivo}
          onChange={setSelectedMotivo}
        />
      </div>

      {dateInputMin !== undefined && dateInputMax !== undefined && (
        <Form
          className="d-flex align-items-end gap-3 flex-wrap mb-3"
          aria-label="Limites de data"
          onSubmit={(event) => {
            event.preventDefault();
            setAppliedDateStart(selectedDateStart);
            setAppliedDateEnd(selectedDateEnd);
          }}
        >
          <Form.Group controlId="date-start">
            <Form.Label>Data inicial</Form.Label>
            <Form.Control
              type="date"
              required
              min={dateInputMin}
              max={selectedDateEnd || dateInputMax}
              value={formatDateInput(selectedDateStart)}
              onChange={(event) => setSelectedDateStart(event.target.value)}
            />
          </Form.Group>
          <Form.Group controlId="date-end">
            <Form.Label>Data final</Form.Label>
            <Form.Control
              type="date"
              required
              min={selectedDateStart || dateInputMin}
              max={dateInputMax}
              value={formatDateInput(selectedDateEnd)}
              onChange={(event) => setSelectedDateEnd(event.target.value)}
            />
          </Form.Group>
          <Button type="submit" variant="primary">
            Aplicar
          </Button>
        </Form>
      )}

      <VegaEmbed key={selectedUf} spec={spec} options={vegaOptions} />
    </section>
  );
};

function formatDateInput(value: Date | string | undefined): string {
  if (!value) return "";
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    value = date;
  }

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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
      max === 0 ? "Sem dados" : winners.length > 1 ? "Empate" : winners[0].tipo;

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
  const records = d3.group(data, (d) => d.geocodigo);

  return Array.from(records, ([geocodigo, values]) => ({
    geocodigo,

    quantidadeLeituras: d3.sum(values, (d) => d.quantidadeLeituras),

    quantidadeAmostras: new Set(values.map((d) => String(d.idAmostra))).size,
  }));
}

export default ChartTipoAbastecimentoMulti;
