import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from pathlib import Path
numeric_columns = ["age","bmi","children"]
categorical_columns = ["sex","smoker","region"]

df = pd.read_csv(Path(__file__).parent.parent/"data/insurance.csv")

preprocessor = ColumnTransformer([
    ("num", StandardScaler(),numeric_columns),
    ("categorical", OneHotEncoder(handle_unknown="ignore"),categorical_columns)])


#features and target
X = df.drop(columns=["charges"])
Y = df["charges"]

#train test split
X_train, X_test, Y_train, Y_test = train_test_split(X,Y,
test_size=0.2,random_state=42)

#model
model = Pipeline([
    ("preprocessor",preprocessor),
    ("model", RandomForestRegressor(n_estimators=300, min_samples_leaf=5, random_state=42))
])
model.fit(X_train,Y_train)

response = model.predict(X_test)
