import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { BrazillianState } from "../constants";

export type MotivoColeta = "Rotina" | "Denúncia" | "Surto" | "Desastre";
export type TipoAbastecimento = "SAI" | "SAC" | "SAA";
export interface Sample {
  idAmostra: string | number;
  regiaoGeografica: string;
  uf: BrazillianState;
  regionalSaude: string;
  nomeMunicipio: string;
  geocodigo: string;
  motivoColeta: MotivoColeta;
  tipoAbastecimento: TipoAbastecimento;
  nomeAbastecimento: string;
  date: Date;
  procedenciaColeta: string;
  zona: string;
  categoriaArea: string;
  nomeArea: string;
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
