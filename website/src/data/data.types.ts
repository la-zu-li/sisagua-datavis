import type { Feature, FeatureCollection, Geometry } from "geojson";
import {
  BRAZILLIAN_STATES_UF_LIST,
  MOTIVO_COLETA_GROUPS,
  TIPO_ABASTECIMENTO_ACRONYMS,
  PARAMETER_GROUPS,
} from "../constants";

export type MotivoColeta = (typeof MOTIVO_COLETA_GROUPS)[number];
export type TipoAbastecimento = (typeof TIPO_ABASTECIMENTO_ACRONYMS)[number];
export type ParameterGroup = (typeof PARAMETER_GROUPS)[number];
export type BrazillianState = (typeof BRAZILLIAN_STATES_UF_LIST)[number];

export interface MotivoColetaCount {
  motivoColeta: MotivoColeta;
  quantidadeLeituras: number;
}
export interface ParameterGroupCount {
  idAmostra: string;
  grupoParametros: ParameterGroup;
  quantidadeLeituras: number;
}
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

export interface SamplesDataFilters {
  uf?: BrazillianState;
  dateStart?: Date | string;
  dateEnd?: Date | string;
  motivoColeta?: MotivoColeta;
  tipoAbastecimento?: TipoAbastecimento;
}

interface MunicipalityPropertiesRaw {
  GEOCODIGO: string;
  GEOCODIGO_SHORT?: string;
  NOME: string;
  UF: BrazillianState;
}

interface MunicipalityProperties {
  geocodigo: string;
  nomeMunicipio: string;
  uf: BrazillianState;
}

export type MunicipalityFeature = Feature<Geometry, MunicipalityProperties>;

export type MunicipalitiesGeoJSON = FeatureCollection<
  Geometry,
  MunicipalityPropertiesRaw
>;
