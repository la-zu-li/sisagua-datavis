
import React, { useMemo, useState } from "react";
import { VegaEmbed } from "react-vega";
import * as vl from "vega-lite-api";

import { vegaOptions } from "../../vegaOptions";

import type {
  DataFilters,
  ParameterGroup,
} from "../../data/data.types";

import { PARAMETER_GROUPS } from "../../data/data.types";
import type { BrazillianState } from "../../constants";

import { useGeoData } from "../../hooks/useGeoData";
import { useFilterData } from "../../hooks/useFilterData";
import { useParameterGroups } from "../../hooks/useParameterGroups";

type Props = DataFilters & {
  uf: BrazillianState;
};

const ChartMapaGrupoParametros: React.FC<Props> = ({
  uf,
  dateStart,
  dateEnd,
}) => {
  // Grupo de parâmetros selecionado
  const [selectedGroup, setSelectedGroup] =
    useState<ParameterGroup>("Agrotóxicos");

  // Carrega a geometria dos municípios
  const {
    data: geoData,
    isPending: isGeoPending,
  } = useGeoData(uf);

  // Carrega as amostras filtradas
  const {
    data: samples,
    isPending: isSamplesPending,
  } = useFilterData({
    uf,
    dateStart,
    dateEnd,
  });

  // Carrega as leituras agrupadas por amostra e grupo
  const {
    data: parameterGroups,
    isPending: isGroupsPending,
  } = useParameterGroups();

  // Relaciona as leituras às amostras e aos municípios
  const mapData = useMemo(() => {
    if (!geoData || !samples || !parameterGroups) {
      return undefined;
    }

    // Indexa as amostras pelo ID
    const samplesById = new Map(
      samples.map((sample) => [
        String(sample.idAmostra),
        sample,
      ]),
    );

    // Agrupa os resultados por município
    const municipalityCounts = new Map<
      string,
      {
        quantidadeLeituras: number;
        amostras: Set<string>;
      }
    >();

    parameterGroups.forEach((reading) => {
      // Considera somente o grupo selecionado
      if (reading.grupoParametros !== selectedGroup) {
        return;
      }

      // Localiza a amostra correspondente
      const sample = samplesById.get(
        String(reading.idAmostra),
      );

      if (!sample) return;

      const geocodigo = String(sample.geocodigo);

      if (!municipalityCounts.has(geocodigo)) {
        municipalityCounts.set(geocodigo, {
          quantidadeLeituras: 0,
          amostras: new Set<string>(),
        });
      }

      const municipality =
        municipalityCounts.get(geocodigo)!;

      municipality.quantidadeLeituras +=
        reading.quantidadeLeituras;

      municipality.amostras.add(
        String(sample.idAmostra),
      );
    });

    // Adiciona as contagens às geometrias
    return geoData.map((feature) => {
      const geocodigo = String(
        feature.properties.geocodigo,
      );

      const municipality =
        municipalityCounts.get(geocodigo);

      return {
        geometry: feature.geometry,
        geocodigo,
        nomeMunicipio: feature.properties.nomeMunicipio,

        quantidadeLeituras:
          municipality?.quantidadeLeituras ?? 0,

        quantidadeAmostras:
          municipality?.amostras.size ?? 0,
      };
    });
  }, [
    geoData,
    samples,
    parameterGroups,
    selectedGroup,
  ]);

  if (
    isGeoPending ||
    isSamplesPending ||
    isGroupsPending
  ) {
    return <p>Carregando mapa...</p>;
  }

  if (!geoData || !mapData) {
    return <p>Não foi possível carregar os dados do mapa.</p>;
  }

  // Construção do mapa
  const map = vl
    .markGeoshape({
      stroke: "white",
      strokeWidth: 0.8,
    })
    .data(mapData)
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
    );

  const spec = map
    .project(
      vl.projection("mercator").fit(geoData),
    )
    .width(600)
    .height(600)
    .toSpec();

  return (
    <section>
      <h2>Distribuição dos grupos de parâmetros</h2>

      <div>
        <label htmlFor="grupo-parametros">
          Grupo de parâmetros:{" "}
        </label>

        <select
          id="grupo-parametros"
          value={selectedGroup}
          onChange={(event) =>
            setSelectedGroup(
              event.target.value as ParameterGroup,
            )
          }
        >
          {PARAMETER_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
      </div>

      <VegaEmbed
        spec={spec}
        options={vegaOptions}
      />
    </section>
  );
};

export default ChartMapaGrupoParametros;
