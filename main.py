from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib

# Create FastAPI application
app = FastAPI()

# Allow frontend requests from Live Server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://iris-ai-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Load trained model
model = joblib.load("Iris_model.pkl")


# Input data structure
class IrisInput(BaseModel):
    sepal_length: float
    sepal_width: float
    petal_length: float
    petal_width: float


# Backend connection check
@app.get("/")
def home():
    return {
        "message": "Iris AI Backend is connected!"
    }


# Prediction endpoint
@app.post("/predict")
def predict_species(data: IrisInput):

    input_data = [[
        data.sepal_length,
        data.sepal_width,
        data.petal_length,
        data.petal_width
    ]]


    # Species prediction
    prediction = model.predict(input_data)[0]

    # Model probability estimate
    probabilities = model.predict_proba(input_data)[0]
    probability = float(max(probabilities))

    # Feature importance
    feature_names = [
        "Sepal Length",
        "Sepal Width",
        "Petal Length",
        "Petal Width"
    ]

    feature_importance = {
        name: float(value)
        for name, value in zip(
            feature_names,
            model.feature_importances_
        )
    }

    # Decision path
    tree = model.tree_
    node_id = 0
    decision_path = []
    node_details = []

    while tree.children_left[node_id] != tree.children_right[node_id]:

        current_node = node_id

        feature_index = tree.feature[node_id]
        threshold = tree.threshold[node_id]
        feature_value = input_data[0][feature_index]

        if feature_value <= threshold:

            next_node = tree.children_left[node_id]
            direction = "Left"

            decision_path.append(
                f"{feature_names[feature_index]}: "
                f"{feature_value} <= {threshold:.2f} → Left"
            )
            

        else:
            next_node = tree.children_right[node_id]
            direction = "Right"
            decision_path.append(
                f"{feature_names[feature_index]}: "
                f"{feature_value} > {threshold:.2f} → Right"
            )
        

        node_details.append({
            "node_id": int(current_node),
            "feature": feature_names[feature_index],
            "feature_index": int(feature_index),
            "threshold": float(threshold),
            "user_value": float(feature_value),
            "condition": direction,
            "next_node": int(next_node)
        })

        node_id = next_node

    return{
        "predicted_species": str(prediction),
        "confidence": probability,
        "decision_path": decision_path,
        "feature_importance": feature_importance,
        "node_details": node_details
    
        }

        

    decision_path.append(f"Final prediction: {prediction}")


# Complete Trained Decision Tree Structure
@app.get("/tree")
def get_tree_structure():

    tree = model.tree_

    feature_names = [
        "Sepal Length",
        "Sepal Width",
        "Petal Length",
        "Petal Width"
    ]

    class_names = [str(name) for name in model.classes_]

    nodes = []

    for node_id in range(tree.node_count):

        feature_index = int(tree.feature[node_id])

        # Check whether current node is a leaf
        is_leaf = (
            tree.children_left[node_id] ==
            tree.children_right[node_id]
        )

        class_values = tree.value[node_id][0].tolist()

        predicted_class_index = max(
            range(len(class_values)),
            key=lambda i: class_values[i]
        )

        if is_leaf:
            feature_name = None
            threshold = None
            left_child = None
            right_child = None
        else:
            feature_name = feature_names[feature_index]
            threshold = float(tree.threshold[node_id])
            left_child = int(tree.children_left[node_id])
            right_child = int(tree.children_right[node_id])

        nodes.append({
            "node_id": int(node_id),
            "is_leaf": bool(is_leaf),

            "feature": feature_name,
            "feature_index": feature_index if not is_leaf else None,
            "threshold": threshold,

            "left_child": left_child,
            "right_child": right_child,

            "samples": int(tree.n_node_samples[node_id]),
            "weighted_samples": float(
                tree.weighted_n_node_samples[node_id]
            ),

            "impurity": float(tree.impurity[node_id]),

            "class_values": class_values,
            "predicted_class": class_names[predicted_class_index]
        })

    return {
        "tree_node_count": int(tree.node_count),
        "tree_max_depth": int(tree.max_depth),
        "classes": class_names,
        "nodes": nodes
    }


    