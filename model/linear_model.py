import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, FunctionTransformer
from pathlib import Path
from model.evaluate import evaluate

df = pd.read_csv(Path(__file__).parent.parent / "data/insurance.csv")
df = df.drop_duplicates().reset_index(drop=True)

categorical_columns = ["sex", "smoker", "region"]


def engineer_features(X):
    X = X.copy()

    smoker = X["smoker"].eq("yes").astype(int)

    X["smoker_obese"] = smoker * X["bmi"].ge(30)
    X["smoker_bmi"] = smoker * X["bmi"]
    X["age_squared"] = X["age"] ** 2
    X["smoker_obese_bmi"] = X["smoker_obese"] * X["bmi"]

    return X


preprocessor = ColumnTransformer([
    ("categorical", OneHotEncoder(
        handle_unknown="ignore",
        sparse_output=False
    ), categorical_columns)
], remainder="passthrough")

# Features and target
X = df.drop(columns=["charges"])
Y = df["charges"]

# Train-test split
X_train, X_test, Y_train, Y_test = train_test_split(
    X, Y, test_size=0.2, random_state=42
)

# Model
linear_model = Pipeline([
    ("features", FunctionTransformer(engineer_features)),
    ("preprocessor", preprocessor),
    ("model", Ridge(alpha=1))
])

linear_model.fit(X_train, Y_train)

linear_metrics =  evaluate(linear_model.predict(X_test),Y_test)