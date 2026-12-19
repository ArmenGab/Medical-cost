import uvicorn
from fastapi import FastAPI
from backend.schema import PatientFeatures
import pandas as pd

from model.model import model

app = FastAPI()

@app.post("/predict")
def  model_response(data : PatientFeatures):

    df = pd.DataFrame([data.model_dump()])
    response = round(model.predict(df)[0],2)
    if response < 0:
        response = 0
    return {"charges" : response}