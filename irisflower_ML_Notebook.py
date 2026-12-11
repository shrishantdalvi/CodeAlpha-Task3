import os
from sklearn.model_selection import StratifiedKFold ,cross_val_score
from sklearn.tree import DecisionTreeClassifier #its an algorithm for classification of species through decision tree nodes
from sklearn.model_selection import train_test_split #used to train and test the model by spliting data 
from sklearn.metrics import accuracy_score,confusion_matrix,classification_report  #used to evaluate accuracy from the model
from sklearn.tree import plot_tree
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

#import csv file into pandas dataframe
df = pd.read_csv("Iris.csv")
print("Load csv successfully")

#data validation
print(df.shape)
print(df.describe())
print(df.dtypes)
print(df.head())
print(df.tail())

#checking null and duplicated values 
print("The number of duplicate records:- ",df.drop(columns=["Id"]).duplicated().sum())
print(df[df.drop(columns=["Id"]).duplicated(keep=False)])
print("Number of null values:- ",df.isnull().sum())

#finding minimum value for sepalLength by species
features = ["SepalLengthCm","SepalWidthCm","PetalLengthCm","PetalWidthCm"]
minimum_sepallength = df.groupby("Species")[features].agg(["min", "max", "mean"])
print("minimum sepalLength and SepalWidth:- \n",minimum_sepallength)

#data visualiasation

#Average of all numerical columns by species

fig, axes = plt.subplots(2, 2, figsize=(12, 8))

for feature, ax in zip(features, axes.flatten()):
    sns.barplot(data=df, x='Species', y=feature, ax=ax)
    ax.set_title(f'Average {feature} by Species')

plt.tight_layout()
plt.show()

#boxplot for features to display quartiles,outliers,median by species
plt.figure(figsize=(8,5))
plt.boxplot([df[col] for col in features],
            patch_artist=True,
            boxprops = dict(facecolor="blue"),
            medianprops=dict(color="red",linewidth=2),
            whiskerprops=dict(color="black"),
            capprops=dict(color="black"),
            flierprops=dict(marker="o",markerfacecolor="red",markersize=5),)

plt.xticks(range(1, 5), features ,rotation =15)
plt.title("Boxplot for measurements columns of iris flowers")
plt.grid(axis="y",
         linestyle = "--",
         linewidth = 0.7,
         alpha=0.35)
plt.tight_layout()
plt.show()

#petal length vs Petal width by scatterplot
plt.figure(figsize=(8,5))
sns.scatterplot(data=df,
                x="PetalLengthCm",
                y="PetalWidthCm",
                hue="Species",
                s=80,
                palette="Set1",
                alpha=0.7)

plt.title("PetalLength VS PetalWidth scatterplot")
plt.xlabel("PetalLengthcm",fontsize = 12,fontweight = "bold")
plt.ylabel("PetalWidthcm",fontsize = 12,fontweight = "bold")

plt.grid(axis="y",
         linestyle = "--",
         alpha = 0.7)
plt.tight_layout()
plt.show()
#correlation heatmap for representing the correlation between all numerical columns

correlation_matrix = df[features].corr()
print(correlation_matrix) 

plt.figure(figsize=(8,5))
sns.heatmap(correlation_matrix,
            annot=True,
            cmap="RdBu_r",
            fmt=".2f",
            linewidths=3,
            linecolor="white",
            center=0,
            cbar_kws={"label" : "Correlation"},
            #Vmin =1,
            #Vmax =1
            )
plt.title("Correlation heatmap finding relation between measurement columns")
plt.tight_layout()
plt.show()

#histogram of all features

fig, axes = plt.subplots(2, 2, figsize =(8,5))
for ax, col in zip(axes.flatten(),features):
    sns.histplot(data=df,
                 x=col,
                 hue="Species",
                 kde=True,
                 bins=15,
                 ax=ax,
                 alpha = 0.5)
    ax.set_title(f"{col} Distribution")
    ax.set_xlabel(col)
    ax.set_ylabel("Frequency")

plt.tight_layout()
plt.show() 

#machine learning model making

#storing/assigning required features for training x and targeting output y 

X = df[["SepalLengthCm","SepalWidthCm","PetalLengthCm","PetalWidthCm"]]

#Storing targeted/expected output feature

y = df["Species"]

#verifying data in X and y variables
print(X.shape)
print(y.shape)

#spliting data into traning and testing varaibles in same random pattern
X_train,X_test,y_train,y_test = train_test_split(
    X,y ,test_size=0.2,random_state=42
)

#Verifying traning and testing data
print(X_train.shape)
print(X_test.shape)
print(y_train.shape)
print(y_test.shape)

#creating model who is going to train on the split data model is just a object of a desiciontreeclassifier
model = DecisionTreeClassifier(random_state=42)

#Model traning with fit() on the X_train and Y_train data
model.fit(X_train,y_train)
print(model.classes_)

#predicting the 20% data with model and store y_predict to verify further with y_test
y_pred = model.predict(X_test)
print(y_pred)

#verification of trained model to evaluate the predicting and real value

#total accuracy of models prediction
accuracy = accuracy_score(y_test,y_pred)
print(f"Model species classification accuracy {accuracy * 100:.2f}%") #percentage value with only two digit after decimal

#verifyiing the classification of species for model with Confusion Matrix
CF = confusion_matrix(y_test,y_pred)
print(f"The Confusion Matrix of model \n{CF}")

#visvualisation of confussion matrix
sns.heatmap(
    CF,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=model.classes_,
    yticklabels=model.classes_
)
plt.title("Relation between predicted vs Real values",fontsize=12,fontweight="bold")
plt.xlabel("Predicted series",fontsize = 8,fontweight = "bold")
plt.ylabel("Actual series",fontsize = 8,fontweight = "bold")
plt.tight_layout()
plt.show() 

#classification Report of model 
classification_RP = classification_report(y_test,y_pred)
print(classification_RP)

#Decision tree Visualisation by ploting tree graph
plt.figure(figsize=(18,10))
plot_tree(model,
          feature_names=X.columns,
          class_names=model.classes_,
          filled=True,
          rounded=True,
          fontsize=10
          )
plt.title("Dicision tree graph of species classification model",fontsize=15,fontweight="bold")
plt.show()

#Testing model with new measurements
new_flower = [[5.1,3.5,1.4,0.2]]
prediction = model.predict(new_flower)
print("Prediction of new flower measurements ",prediction)

#cross validation

#create 5-fold cross validation
cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

#create a fresh new iris species classification model 
cv_model = DecisionTreeClassifier(random_state=42)

#performing cross validation
scores = cross_val_score(
    cv_model,
    X_train,
    y_train,
    cv=cv,
    scoring="accuracy"
)

print("Accuracy of each fold :-",scores)
print("Mean of cv Accuracy :-",scores.mean())
print("Standard deviation :-",scores.std())

#saving our iris species classification ML model with joblib

joblib.dump(model,"Iris_model.pkl")
print("Model saved successfully")

#load the saved model
load_model = joblib.load("Iris_model.pkl")
print("Model load successfully")

#testing the loaded model
new_flower = [[5.1,3.5,1.4,0.2]]
prediction = load_model.predict(new_flower)
print("Prediction of new flower measurements ",prediction)

#model comparision between saved and unsaved model
print("model prediction before saved :-", model.predict(new_flower))
print("model prediction after saved :-", load_model.predict(new_flower))
 
 