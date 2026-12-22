export type Sex = 'male' | 'female'
export type Smoker = 'yes' | 'no'
export type Region = 'northeast' | 'northwest' | 'southeast' | 'southwest'
/** Те же названия, что в ModelName в backend/schema.py */
export const models = ['Linear_regression', 'Polynomial_regression', 'Random_forest'] as const
export type ModelName = (typeof models)[number]

/** Признаки — те же колонки, что в data/insurance.csv (без charges), и выбранная модель */
export interface PatientFeatures {
  age: number
  sex: Sex
  bmi: number
  children: number
  smoker: Smoker
  region: Region
  model: ModelName
}

export interface PredictionResponse {
  charges: number
}

/** Метрики одной модели */
export interface ModelMetrics {
  MAE: number
  RMSE: number
  R2: number
}
