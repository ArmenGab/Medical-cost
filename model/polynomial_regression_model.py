
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, PolynomialFeatures, StandardScaler
from pathlib import Path
from model.evaluate import evaluate

df = pd.read_csv(Path(__file__).parent.parent / "data/insurance.csv")
df = df.drop_duplicates().reset_index(drop=True)

num_cols = ["age", "bmi", "children", "smoker_bmi"]
cat_cols = ["sex", "smoker", "region", "obese"]


def engineer_features(X):
    X = X.copy()

    X["obese"] = (X["bmi"] >= 30).astype(int)
    X["smoker_bmi"] = (X["smoker"] == "yes").astype(int) * X["bmi"]

    return X


X = df.drop(columns=["charges"])
Y = df["charges"]

X_train, X_test, Y_train, Y_test = train_test_split(
    X, Y, test_size=0.2, random_state=42)

preprocessor = ColumnTransformer([
    ("num", Pipeline([
        ("scaler", StandardScaler()),
        ("poly", PolynomialFeatures(degree=2, include_bias=False)),
    ]), num_cols),
    ("categorical", OneHotEncoder(handle_unknown="ignore"), cat_cols),
])

polynomial_model = Pipeline([
    ("features", FunctionTransformer(engineer_features)),
    ("preprocessor", preprocessor),
    ("model", Ridge(alpha=10.0)),
])

polynomial_model.fit(X_train, Y_train)
polynomial_metrics =  evaluate(polynomial_model.predict(X_test),Y_test)