# ==========================================
# Customer Churn Prediction
# ==========================================

# Import Libraries
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

from sklearn.metrics import (
    accuracy_score,
    recall_score,
    roc_auc_score,
    confusion_matrix,
    classification_report,
    RocCurveDisplay
)

# ------------------------------------------
# Load Dataset
# ------------------------------------------

df = pd.read_csv("Telco-Customer-Churn.csv")

print("\nFirst Five Rows")
print(df.head())

print("\nDataset Shape")
print(df.shape)

print("\nDataset Information")
print(df.info())

print("\nMissing Values")
print(df.isnull().sum())

# ------------------------------------------
# Data Cleaning
# ------------------------------------------

# Remove customer ID
df.drop("customerID", axis=1, inplace=True)

# Convert TotalCharges to numeric
df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")

# Fill missing values
df["TotalCharges"] = df["TotalCharges"].fillna(df["TotalCharges"].median())

# Convert target column
df["Churn"] = df["Churn"].map({
    "Yes":1,
    "No":0
})

# Encode categorical / string-like variables robustly
from pandas.api.types import is_object_dtype, is_string_dtype

for col in df.select_dtypes(include=["object", "string"]).columns:
    # ensure values are strings before encoding to avoid unexpected dtype issues
    df[col] = LabelEncoder().fit_transform(df[col].astype(str))

# ------------------------------------------
# Exploratory Data Analysis
# ------------------------------------------

plt.figure(figsize=(5,4))
sns.countplot(x="Churn", data=df)
plt.title("Customer Churn Distribution")
plt.show()

plt.figure(figsize=(7,4))
sns.boxplot(x="Churn", y="MonthlyCharges", data=df)
plt.title("Monthly Charges vs Churn")
plt.show()

plt.figure(figsize=(15,10))
sns.heatmap(df.corr(), cmap="coolwarm")
plt.title("Correlation Heatmap")
plt.show()

# ------------------------------------------
# Split Dataset
# ------------------------------------------

X = df.drop("Churn", axis=1)
y = df["Churn"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)

# ==========================================
# Logistic Regression
# ==========================================

print("\n========== Logistic Regression ==========")

lr = LogisticRegression(max_iter=1000)

lr.fit(X_train, y_train)

pred_lr = lr.predict(X_test)
prob_lr = lr.predict_proba(X_test)[:,1]

print("Accuracy :", accuracy_score(y_test, pred_lr))
print("Recall   :", recall_score(y_test, pred_lr))
print("ROC-AUC  :", roc_auc_score(y_test, prob_lr))

print("\nClassification Report")
print(classification_report(y_test, pred_lr))

# ==========================================
# Random Forest
# ==========================================

print("\n========== Random Forest ==========")

rf = RandomForestClassifier(
    n_estimators=200,
    random_state=42
)

rf.fit(X_train, y_train)

pred_rf = rf.predict(X_test)
prob_rf = rf.predict_proba(X_test)[:,1]

print("Accuracy :", accuracy_score(y_test, pred_rf))
print("Recall   :", recall_score(y_test, pred_rf))
print("ROC-AUC  :", roc_auc_score(y_test, prob_rf))

print("\nClassification Report")
print(classification_report(y_test, pred_rf))

# ==========================================
# XGBoost
# ==========================================

print("\n========== XGBoost ==========")

xgb = XGBClassifier(
    eval_metric='logloss',
    random_state=42
)

xgb.fit(X_train, y_train)

pred_xgb = xgb.predict(X_test)
prob_xgb = xgb.predict_proba(X_test)[:,1]

print("Accuracy :", accuracy_score(y_test, pred_xgb))
print("Recall   :", recall_score(y_test, pred_xgb))
print("ROC-AUC  :", roc_auc_score(y_test, prob_xgb))

print("\nClassification Report")
print(classification_report(y_test, pred_xgb))

# ==========================================
# Confusion Matrix
# ==========================================

cm = confusion_matrix(y_test, pred_xgb)

plt.figure(figsize=(5,4))
sns.heatmap(cm,
            annot=True,
            fmt="d",
            cmap="Blues")

plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.show()

# ==========================================
# ROC Curve
# ==========================================

RocCurveDisplay.from_estimator(
    xgb,
    X_test,
    y_test
)

plt.title("ROC Curve")
plt.show()

# ==========================================
# Feature Importance
# ==========================================

importance = pd.Series(
    rf.feature_importances_,
    index=X.columns
)

importance = importance.sort_values(ascending=False)

plt.figure(figsize=(8,6))
importance.head(10).plot(kind="bar")
plt.title("Top 10 Important Features")
plt.ylabel("Importance")
plt.show()

print("\nTop Important Features")
print(importance.head(10))