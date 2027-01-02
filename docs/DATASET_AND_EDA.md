# GameScope Dataset Documentation and Exploratory Data Analysis

## 1. Dataset Overview

GameScope uses the Kaggle **Video Game Sales with Ratings** dataset.

The dataset contains historical information about video games, including their platforms, genres, publishers, release years, sales figures, and review scores.

The original dataset contains:

- 16,719 records.
- 16 columns.

The dataset is used for data understanding, cleaning, exploratory analysis, and machine learning.

## 2. Dataset Source

**Dataset:** Video Game Sales with Ratings

**Source:** Kaggle

The dataset contains historical video game market information. Its sales figures represent historical observations and should not be interpreted as current market statistics.

## 3. Data Understanding

The first notebook, `01_data_understanding.ipynb`, was used to inspect the original dataset.

The analysis included:

- Viewing sample records.
- Inspecting dataset dimensions and column names.
- Checking data types.
- Generating descriptive statistics.
- Identifying missing values.
- Examining unique values and category frequencies.
- Investigating possible data-quality issues.

The purpose was to understand the dataset before applying cleaning operations.

## 4. Missing Values in the Original Dataset

The original dataset contained missing values in several columns.

| Column | Missing values |
|---|---:|
| Name | 2 |
| Year_of_Release | 269 |
| Genre | 2 |
| Publisher | 54 |
| Critic_Score | 8,582 |
| User_Score | 6,704 |
| User_Count | 9,129 |
| Developer | 6,623 |
| Rating | 6,769 |

Missing values were an important consideration because incomplete records can affect analysis and machine learning.

## 5. Data Cleaning and Preprocessing

The second notebook, `02_data_cleaning.ipynb`, prepared the dataset for subsequent analysis.

The cleaned dataset used for the machine learning experiment contains 16,717 records and 16 columns.

The selected machine learning subset contains five columns:

- Platform
- Genre
- Publisher
- Year_of_Release
- Global_Sales

The selected subset contains:

| Property | Value |
|---|---:|
| Records | 16,717 |
| Columns | 5 |
| Missing Platform values | 0 |
| Missing Genre values | 0 |
| Missing Publisher values | 0 |
| Missing Year_of_Release values | 273 |
| Missing Global_Sales values | 0 |

The remaining missing release years are handled through median imputation in the machine learning preprocessing pipeline.

## 6. Exploratory Data Analysis

The third notebook, `03_eda.ipynb`, explores historical sales and market patterns through visualizations.

The EDA work is organized into two main sections.

### 6.1 Sales Analysis

**1. Distribution of Global Sales**

A histogram is used to examine the distribution of global video game sales.

**2. Sales Across Regions**

A bar chart compares video game sales across different geographical regions.

**3. Top 10 Best-Selling Games**

A horizontal bar chart identifies the ten highest-selling games.

**4. Total Sales by Genre**

A bar chart compares the total global sales of different game genres.

**5. Top 10 Platforms by Global Sales**

A bar chart compares the ten leading platforms based on global sales.

### 6.2 Market Analysis

**6. Number of Games Released Per Year**

A line chart examines changes in the number of game releases over time.

**7. Genre Popularity Over Time**

A stacked bar chart explores how the popularity of different genres changes across release years.

**8. Critic Scores vs. User Scores**

A scatter plot explores the relationship between critic ratings and user ratings.

**9. Top 10 Publishers by Global Sales**

A horizontal bar chart compares publishers based on their total global sales.

**10. Relationships Between Numerical Variables**

A scatter plot matrix (pair plot) examines relationships among numerical variables.

## 7. Dashboard Sales Statistics

The backend provides aggregate statistics from the cleaned dataset.

The following values were obtained from the project's analytics:

| Statistic | Value |
|---|---:|
| Total games | 16,717 |
| Total global sales | 8,917.88 million |
| Platforms | 31 |
| Genres | 12 |
| Publishers | 580 |

### Leading genres by global sales

| Genre | Global sales (millions) |
|---|---:|
| Action | 1,745.27 |
| Sports | 1,332.00 |
| Shooter | 1,052.94 |
| Role-Playing | 934.40 |
| Platform | 828.08 |

### Leading platforms by global sales

| Platform | Global sales (millions) |
|---|---:|
| PS2 | 1,255.64 |
| X360 | 971.63 |
| PS3 | 939.43 |
| Wii | 908.13 |
| DS | 807.10 |

## 8. Importance of EDA

Exploratory Data Analysis helps identify patterns, distributions, and relationships in the historical gaming dataset.

It supports:

- Understanding sales distributions.
- Comparing gaming platforms.
- Identifying popular genres.
- Examining publisher performance.
- Exploring changes in gaming markets over time.
- Supporting the selection of machine learning features.

## 9. Conclusion

The data understanding and cleaning stages prepared the original dataset for further analysis.

The EDA stage provided visual exploration of historical sales, regional differences, platform performance, genre popularity, publishers, and rating relationships.

Together, these stages established the data foundation for the machine learning model and the GameScope analytics dashboard.

