import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { BrazillianState } from "../constants";

export type MotivoColeta = "Rotina" | "Denúncia" | "Surto" | "Desastre";
export const MotivoColeta_GROUPS: MotivoColeta[] = [
 "Rotina" , "Denúncia" , "Surto" , "Desastre"
];//pro dropdown
export type TipoAbastecimento = "SAI" | "SAC" | "SAA";
export const TipoAbastecimento_GROUPS: TipoAbastecimento[] = [
 "SAI" , "SAC" , "SAA"
];//pro dropdown
export type ParameterGroup =
  | "Substâncias Inorgânicas"
  | "Produtos secundários de desinfecção"
  | "Radioatividade"
  | "Parâmetros Organolépticos"
  | "Outros"
  | "Agrotóxicos";

export const PARAMETER_GROUPS: ParameterGroup[] = [
  "Substâncias Inorgânicas",
  "Produtos secundários de desinfecção",
  "Radioatividade",
  "Parâmetros Organolépticos",
  "Outros",
  "Agrotóxicos",
];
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
