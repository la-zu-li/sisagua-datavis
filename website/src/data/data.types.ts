import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { BrazillianState } from "../constants";

export type MotivoColeta = "Rotina" | "Denúncia" | "Surto" | "Desastre";
export type TipoAbastecimento = "SAI" | "SAC" | "SAA";
export interface Sample {
  "ID da amostra": string | number;
  "Região Geográfica": string;
  UF: BrazillianState;
  "Regional de Saúde": string;
  Município: string;
  "Código IBGE": string;
  "Motivo da coleta": MotivoColeta;
  "Tipo da Forma de Abastecimento": TipoAbastecimento;
  "Nome da Forma de Abastecimento": string;
  date: Date;
  "Procedência da Coleta": string;
  Zona: string;
  "Categoria Área": string;
  Área: string;
}

export interface DataFilters {
  uf?: BrazillianState;
  dateStart?: Date | string;
  dateEnd?: Date | string;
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
