import type { Feature, FeatureCollection, Geometry } from "geojson";
import {
  BRAZILLIAN_STATES_LIST,
  MOTIVO_COLETA_GROUPS,
  TIPO_ABASTECIMENTO_GROUPS,
} from "../constants";

export type MotivoColeta = (typeof MOTIVO_COLETA_GROUPS)[number];

export type TipoAbastecimento = (typeof TIPO_ABASTECIMENTO_GROUPS)[number];

export type ParameterGroup =
  | "Substâncias Inorgânicas"
  | "Produtos secundários de desinfecção"
  | "Radioatividade"
  | "Parâmetros Organolépticos"
  | "Outros"
  | "Agrotóxicos";

export interface ParameterGroupCount {
  idAmostra: string;
  grupoParametros: ParameterGroup;
  quantidadeLeituras: number;
}

export type BrazillianState = (typeof BRAZILLIAN_STATES_LIST)[number];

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

// Permite selecionar um estado ou o Brasil inteiro
export type GeoSelection = BrazillianState | "BR";
