import os
import cv2
import numpy as np
import json
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CNN_PATH = os.path.join(BASE_DIR, "models", "cnn_model_hybrid.keras")
CLASS_PATH = os.path.join(BASE_DIR, "models", "class_indices.json")

cnn_model = load_model(CNN_PATH)

with open(CLASS_PATH, "r") as f:
    class_indices = json.load(f)

idx_to_class = {int(k): v for k, v in class_indices.items()}

gambar_test = [
    "baik_112.jpg",
    "baik_187.jpg",
    "cukup_058.jpg",
    "cukup_104.jpg",
    "rusak_048.jpg",
    "rusak_087.jpg"
]

for nama in gambar_test:
    path = os.path.join(BASE_DIR, "static", "uploads", nama)

    img = cv2.imread(path)
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, (224, 224))

    arr = np.expand_dims(img, axis=0)
    arr = preprocess_input(arr)

    pred = cnn_model.predict(arr, verbose=0)[0]
    idx = int(np.argmax(pred))

    print("\nFile:", nama)
    print("Prediksi:", idx_to_class[idx])
    print("Confidence:", round(float(np.max(pred) * 100), 2))
    print("Raw pred:", pred)