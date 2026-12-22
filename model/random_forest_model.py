import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from pathlib import Path
from model.evaluate import evaluate

df = pd.read_csv(Path(__file__).parent.parent / "data/insurance.csv")
df = df.drop_duplicates().reset_index(drop=True)

categorical_columns = ["sex", "smoker", "region"]

preprocessor = ColumnTransformer([
    ("categorical", OneHotEncoder(handle_unknown="ignore"), categorical_columns)
], remainder="passthrough")

# Features and target
X = df.drop(columns=["charges"])
Y = df["charges"]

# Train-test split
X_train, X_test, Y_train, Y_test = train_test_split(
    X, Y, test_size=0.2, random_state=42
)

random_forest_model = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestRegressor(
        n_estimators=300,
        max_depth=5,
        min_samples_leaf=7,
        random_state=32
    ))
])

random_forest_model.fit(X_train, Y_train)

random_forest_metrics = evaluate(random_forest_model.predict(X_test), Y_test)
