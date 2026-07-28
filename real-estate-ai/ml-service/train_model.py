import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score, mean_absolute_error


# ===============================
# LOAD DATASET
# ===============================

df = pd.read_csv("../datasets/bangalore_house_prices.csv")

print("\nDataset Shape:", df.shape)
print("\nMissing Values:\n", df.isnull().sum())


# ===============================
# BASIC CLEANING
# ===============================

df = df.dropna()

# remove invalid rows
df = df[df["area"] > 0]
df = df[df["price"] > 0]


# ===============================
# FEATURE ENGINEERING
# ===============================

df["price_per_sqft"] = df["price"] / df["area"]


# ===============================
# ENCODE CATEGORICAL VARIABLES
# ===============================

le_location = LabelEncoder()
le_furnishing = LabelEncoder()
le_property = LabelEncoder()

df["location_encoded"] = le_location.fit_transform(df["location"])
df["furnishing_encoded"] = le_furnishing.fit_transform(df["furnishing"])
df["property_encoded"] = le_property.fit_transform(df["property_type"])


# ===============================
# FEATURE SELECTION
# ===============================

features = [
    "area",
    "bhk",
    "bath",
    "balcony",
    "parking",
    "age",
    "location_encoded",
    "furnishing_encoded",
    "property_encoded"
]

target = "price"

X = df[features]
y = df[target]


# ===============================
# TRAIN TEST SPLIT
# ===============================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)


# ===============================
# TRAIN MODEL
# ===============================

model = RandomForestRegressor(
    n_estimators=200,
    max_depth=15,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)


# ===============================
# MODEL EVALUATION
# ===============================

predictions = model.predict(X_test)

r2 = r2_score(y_test, predictions)
mae = mean_absolute_error(y_test, predictions)

print("\nModel Performance")
print("R2 Score:", r2)
print("MAE:", mae)


# ===============================
# FEATURE IMPORTANCE
# ===============================

importance = model.feature_importances_

plt.figure()
plt.barh(features, importance)
plt.title("Feature Importance")
plt.show()


# ===============================
# SAVE MODEL AND ENCODERS
# ===============================

joblib.dump(model, "price_model.pkl")
joblib.dump(le_location, "location_encoder.pkl")
joblib.dump(le_furnishing, "furnishing_encoder.pkl")
joblib.dump(le_property, "property_encoder.pkl")

print("\nModel and encoders saved.")


# ===============================
# TEST SAMPLE PREDICTION
# ===============================

sample = pd.DataFrame([{
    "area": 2000,
    "bhk": 3,
    "bath": 2,
    "balcony": 1,
    "parking": 1,
    "age": 5,
    "location_encoded": le_location.transform(["Yelahanka"])[0],
    "furnishing_encoded": le_furnishing.transform(["Semi-Furnished"])[0],
    "property_encoded": le_property.transform(["Villa"])[0]
}])

pred_price = model.predict(sample)

print("\nSample Prediction")
print("Predicted Price:", int(pred_price[0]))