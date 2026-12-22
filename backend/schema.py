from pydantic import BaseModel,Field
from typing import Literal

ModelName = Literal["Linear_regression", "Polynomial_regression", "Random_forest"]

class PatientFeatures(BaseModel):

    age : int = Field(ge=18 , lt=65)
    bmi : float = Field(ge=15.0 , lt= 56.0)
    children : int = Field(ge = 0, le = 5)
    sex : Literal["male", "female"]
    smoker : Literal["yes", "no"]
    region : Literal["southeast", "southwest","northwest","northeast"]
    model: ModelName


