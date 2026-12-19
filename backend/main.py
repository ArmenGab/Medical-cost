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

    return {"charges" : response}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)