# GameScope Machine Learning Methodology and Results

## 1. Objective

GameScope uses machine learning to predict the global sales of a video game based on selected game attributes.

The problem is formulated as a supervised regression task because the target variable, `Global_Sales`, is numerical.

## 2. Dataset

The machine learning process uses the cleaned video game sales dataset.

| Property | Value |
|---|---:|
| Original dataset records | 16,719 |
| Records in ML dataset | 16,717 |
| Selected input features | 4 |
| Target variable | Global_Sales |

The selected input features are:

- `Platform`
- `Genre`
- `Publisher`
- `Year_of_Release`

The target variable is `Global_Sales`, measured in millions of units.

## 3. Data Preprocessing

The following preprocessing operations were applied:

### Missing values

- Missing `Year_of_Release` values were handled using median imputation.
- Missing categorical values were handled using most-frequent imputation.

### Categorical encoding

The categorical features were converted into numerical representations using One-Hot Encoding.

### Feature preparation

The preprocessing operations were combined with the regression model in a machine learning pipeline to ensure consistent transformations during training and prediction.

The processed feature representation contained 582 features.

## 4. Train-Test Split

The dataset was divided into training and testing subsets using an 80:20 split.

| Dataset | Records |
|---|---:|
| Training set | 13,373 |
| Testing set | 3,344 |

The random state was set to 42 to support reproducibility.

## 5. Machine Learning Algorithm

The project uses a Random Forest Regressor.

Random Forest is an ensemble learning algorithm that combines predictions from multiple decision trees.

The model configuration was:

| Parameter | Value |
|---|---:|
| Number of estimators | 150 |
| Maximum depth | 20 |
| Minimum samples per leaf | 2 |
| Random state | 42 |

## 6. Baseline Model

A baseline model was evaluated to establish a reference performance level before assessing the Random Forest model.

The baseline achieved:

| Metric | Baseline |
|---|---:|
| MAE | 0.6137 |
| RMSE | 2.0325 |
| R² | -0.0003 |

## 7. Random Forest Results

The Random Forest model achieved the following testing results:

| Metric | Random Forest |
|---|---:|
| MAE | 0.5278 |
| RMSE | 1.9475 |
| R² | 0.0816 |

### Metric interpretation

**Mean Absolute Error (MAE)**

MAE measures the average absolute difference between predicted and actual sales.

The model's MAE of 0.5278 means that its predictions differ from actual global sales by approximately 0.528 million units on average.

**Root Mean Squared Error (RMSE)**

RMSE gives greater weight to larger prediction errors.

The model achieved an RMSE of 1.9475 million units.

**R-squared (R²)**

R² measures the proportion of variation in the target variable explained by the model.

The R² value of 0.0816 indicates that the model explains approximately 8.16% of the variation in global sales.

## 8. Baseline Comparison

| Metric | Baseline | Random Forest |
|---|---:|---:|
| MAE | 0.6137 | 0.5278 |
| RMSE | 2.0325 | 1.9475 |
| R² | -0.0003 | 0.0816 |

The Random Forest model reduced MAE by approximately 14% and RMSE by approximately 4.18% compared with the baseline.

Its R² score also improved from -0.0003 to 0.0816.

These results show that Random Forest performed better than the baseline on the evaluated test set.

## 9. Model Deployment

The trained preprocessing and prediction pipeline is saved as:

`backend/models/global_sales_pipeline.joblib`

The FastAPI backend loads this pipeline and uses it through the `/predict` endpoint.

Users provide:

- Platform
- Genre
- Publisher
- Release year

The API returns the predicted global sales in million units.

## 10. Limitations

The model has several limitations:

1. The R² score is relatively low, indicating limited explanatory performance.
2. Video game sales are influenced by many factors not included in the selected features.
3. Historical data may not represent current gaming market conditions.
4. Publisher, platform, genre, and release year alone cannot capture all commercial influences.
5. Predictions should be interpreted as estimates rather than guaranteed future sales.

## 11. Conclusion

The Random Forest Regressor performed better than the baseline model in the evaluated experiment.

However, its relatively low R² score indicates that substantial variation in global sales remains unexplained.

The model demonstrates the application of machine learning to video game sales estimation, while also highlighting the challenges of predicting commercial performance from a limited set of features.

