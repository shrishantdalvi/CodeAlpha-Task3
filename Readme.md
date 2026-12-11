# 🌸 Iris AI — Where Nature Meets Machine Learning

### An Interactive Botanical AI Platform Powered by Decision Tree Classification

Iris AI is a machine learning-based web application that predicts Iris flower species using four physical measurements: sepal length, sepal width, petal length, and petal width.

The project combines **Data Analysis, Machine Learning, and Web Development** to transform a trained classification model into an interactive botanical AI platform.

## 📊 Dataset

- **Source:** Kaggle — Iris Flower Dataset
- **Total Records:** 150
- **Input Features:** Sepal Length, Sepal Width, Petal Length, Petal Width
- **Target Variable:** Species
- **Classes:** Setosa, Versicolor, Virginica

## 🔍 Data Analysis & EDA

Before model development, the dataset was inspected and prepared through:

- Null value and duplicate detection.
- Data type verification and consistency checks.
- Statistical analysis and feature exploration.

**Visualizations performed:**
- Scatterplots — Feature relationships and species distribution.
- Correlation Heatmap — Relationships between numerical features.
- Histograms — Species-wise distribution of all four measurements.
- Boxplots — Median, quartiles, IQR, and outlier analysis.

## 🤖 Machine Learning

**Algorithm:** Decision Tree Classifier (Scikit-learn)

- Selected four numerical features and the Species target.
- Applied an **80:20 Train-Test Split**.
- Trained the classifier using 80% of the dataset.
- Evaluated predictions using the remaining 20%.
- Visualized the trained decision tree to understand its splitting conditions and classification flow.
- Tested the model using new measurement inputs.

### Model Performance

| Evaluation Metric | Result |
|---|---:|
| Test Accuracy | 100% |
| Test Records | 30 |
| Correct Predictions | 30 |
| Incorrect Predictions | 0 |

**Evaluation techniques:** Accuracy Score, Confusion Matrix, and Classification Report (Precision, Recall, F1-Score).

### 🔄 Cross-Validation

Performed **4-Fold Cross-Validation** to evaluate model consistency across different data partitions.

- Mean CV Accuracy: **93.33%**
- Standard Deviation: **5%**

## 🌐 Iris AI — Web Platform

Developed a dedicated interactive website to bring the trained ML model into a user-friendly environment.

**Frontend**
- HTML, CSS, JavaScript
- Botanical-inspired visual theme.
- Custom typography, layouts, positioning, and interactive elements.
- Measurement input and prediction interface.

**Backend**
- Python and FastAPI.
- Integrated the trained Decision Tree model with the frontend through an API.
- Receives user measurements, processes predictions, and returns the predicted species.

### ⚙️ How It Works

1. User enters four Iris flower measurements.
2. Frontend sends the input to the backend API.
3. Backend passes the measurements to the trained Decision Tree Classifier.
4. Model predicts the flower species.
5. Prediction is returned and displayed on the website.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Backend | FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Dataset | Kaggle |
| Version Control | Git, GitHub |

## 🎯 Project Outcome

Iris AI demonstrates the complete journey from raw dataset exploration to a deployed-style interactive machine learning application.

It brings together statistical analysis, model development, performance evaluation, backend integration, and creative frontend development in one platform.

**Iris AI — Where Nature Meets Machine Learning. 🌸**

## 👨‍💻 Developer

**Shrishant Dalvi**

*Data Analytics | Machine Learning | Python | Web Development*

## output preview

# home page
![home page](/output/homepg.png)

# Smart classification
![Smart classification](/output/smartclassification.png)

# Explore Species
![Explore species](/output/explorespecies.png)

# iris Family
![Iris Family](/output/irisfamily.png)

# Machine Learning page
![Machine Learning](/output/machinelearningpg.png)


