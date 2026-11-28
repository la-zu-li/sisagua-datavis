import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { BrazillianState } from "../constants";

export interface Sample {
  "ID da amostra": string | number;
  "Região Geográfica": string;
  UF: BrazillianState;
  "Regional de Saúde": string;
  Município: string;
  "Código IBGE": string;
  "Motivo da coleta": "Rotina" | "Denúncia" | "Surto" | "Desastre";
  "Tipo da Forma de Abastecimento": "SAI" | "SAC" | "SAA";
  "Nome da Forma de Abastecimento": string;
  "Data da Coleta": string | Date;
  "Procedência da Coleta": string;
  Zona: string;
  "Categoria Área": string;
  Área: string;
}

export type MunicipalityProperties = {
  GEOCODIGO: string;
  GEOCODIGO_SHORT?: string;
  NOME: string;
  UF: string;
};

export type MunicipalityFeature = Feature<Geometry, MunicipalityProperties>;

export type MunicipalitiesGeoJSON = FeatureCollection<
  Geometry,
  MunicipalityProperties
>;
