export type NodeType =
  | 'Condition'
  | 'Procedure'
  | 'Medication'
  | 'LabTest'
  | 'Guideline'
  | 'CodeSystem'

export type EdgeType =
  | 'IS_A'
  | 'MAPS_TO'
  | 'TREATS'
  | 'INDICATES'
  | 'MEASURES'
  | 'CONTRAINDICATED_WITH'

export interface GraphPoint {
  id: string
  type: NodeType
  name: string
  code?: string
  code_system?: string
  domain?: string
  evidence_score: number
  usage_weight?: number
  [key: string]: unknown
}

export interface GraphLink {
  source: string
  target: string
  type: EdgeType
}

export interface GraphData {
  points: GraphPoint[]
  links: GraphLink[]
}
