from fastapi import FastAPI
import pandas as pd
import joblib

app = FastAPI(title="Real Estate Price Prediction API")

# Load model
model = joblib.load("price_model.pkl")

# Load encoders
location_encoder = joblib.load("location_encoder.pkl")
furnishing_encoder = joblib.load("furnishing_encoder.pkl")
property_encoder = joblib.load("property_encoder.pkl")


@app.get("/")
def home():
    return {"message": "ML API is running"}


@app.post("/predict-price")
def predict_price(data: dict):

    location = location_encoder.transform([data["location"]])[0]
    furnishing = furnishing_encoder.transform([data["furnishing"]])[0]
    property_type = property_encoder.transform([data["property_type"]])[0]

    input_data = pd.DataFrame([{
        "area": data["area"],
        "bhk": data["bhk"],
        "bath": data["bath"],
        "balcony": data["balcony"],
        "parking": data["parking"],
        "age": data["age"],
        "location_encoded": location,
        "furnishing_encoded": furnishing,
        "property_encoded": property_type
    }])

    prediction = model.predict(input_data)[0]

    return {
        "predicted_price": int(prediction)
    }