"""Mock-ready ML service. Replace heuristic models with trained artifacts through ModelRegistry."""
from fastapi import FastAPI, UploadFile
from pydantic import BaseModel, Field

app = FastAPI(title="HoneyChain AI", version="0.1.0")

class FraudRequest(BaseModel):
    batch_quantity: float = Field(gt=0)
    hive_count: int = Field(gt=0)
    previous_production: float = Field(ge=0)

@app.post('/ai/fraud-detection')
def fraud_detection(data: FraudRequest):
    expected = max(data.previous_production, data.hive_count * 3)
    ratio = data.batch_quantity / expected
    reasons = []
    if ratio > 1.35: reasons.append('Production exceeds historical average')
    if data.hive_count < 3: reasons.append('Small hive count requires manual inspection')
    return {'riskScore': min(98, round(max(4, (ratio - 0.75) * 70))), 'reasons': reasons or ['Production pattern is within expected range']}

@app.post('/ai/productivity-prediction')
def prediction(data: FraudRequest):
    return {'predictedHoneyOutputKg': round(data.hive_count * 5.8, 1), 'confidence': 0.78}

@app.post('/ai/disease-detection')
async def disease_detection(image: UploadFile):
    return {'imageName': image.filename, 'prediction': 'Healthy colony', 'confidence': 0.91, 'model': 'yolo-interface-stub'}
