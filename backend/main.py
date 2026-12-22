from fastapi import FastAPI
from backend.schema import PatientFeatures, ModelName
import pandas as pd
from model.linear_model import linear_model, linear_metrics
from model.polynomial_regression_model import polynomial_model, polynomial_metrics
from model.random_forest_model import random_forest_model, random_forest_metrics

app = FastAPI()

metrics = {"Linear_regression": linear_metrics,
           "Polynomial_regression": polynomial_metrics,
           "Random_forest": random_forest_metrics
}
models ={"Linear_regression": linear_model,"Polynomial_regression": polynomial_model, "Random_forest": random_forest_model }

@app.post("/predict")
def  model_response(data : PatientFeatures):

    s = data.model_dump()
    model= s.pop("model")
    df = pd.DataFrame([s])
    responce = round(models[model].predict(df)[0],2)
    return {"charges" : responce }

@app.get("/model/info")
def model_info(model : ModelName):
    return metrics[model]

@app.get("/model")
def all_model_info():
    return metrics