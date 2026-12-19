export type Sex = 'male' | 'female'
export type Smoker = 'yes' | 'no'
export type Region = 'northeast' | 'northwest' | 'southeast' | 'southwest'

/** Признаки — те же колонки, что в data/insurance.csv (без charges) */
export interface PatientFeatures {
  age: number
  sex: Sex
  bmi: number
  children: number
  smoker: Smoker
  region: Region
}

export interface PredictionResponse {
  charges: number
}
