
# Osteoporosis Model Explorer

An interactive research demo for exploring machine learning-based osteoporosis risk predictions across eight outcomes.

## The Problem

Osteoporosis and low bone density can go undetected until significant bone loss or fractures occur. Machine learning models offer a potential approach to identifying individuals at risk using patient characteristics.

However, running and comparing multiple predictive models often requires familiarity with programming environments and statistical tools. This project aims to make model predictions more accessible through a simple web interface.

## MVP Scope

**Target completion: November 29, 2026**

The minimum viable product (MVP) focuses on connecting trained logistic regression models to a simple interface for generating and interpreting predictions.

### Core Features

- **Model integration:** Fit and save logistic regression (LR) models for eight prediction outcomes.
- **Patient inputs:** Collect four inputs:
  - Age
  - Height
  - Weight
  - Age at menopause
- **BMI calculation:** Calculate body mass index (BMI) from the user's height and weight.
- **Prediction API:** Build an R Plumber `/predict` endpoint to receive inputs and return predictions.
- **User interface:** Provide a simple webpage for entering patient characteristics and viewing results.
- **Prediction results:** Use JavaScript `fetch` requests to communicate with the backend and display predictions in a results table.
- **Input validation:** Check user inputs and provide understandable error messages.
- **Interpretability:** Include plain-language explanations of predictions, model limitations, and a research-demo-only disclaimer.

### MVP Quality and Documentation

- Correct the osteopenia classification rule and T-score typo.
- Fix model overwriting issues.
- Test the application from a fresh repository clone.
- Document the architecture with a diagram.
- Provide a short demonstration video.

## How It Works

Users enter their age, height, weight, and age at menopause through the web interface. The application calculates BMI from height and weight and sends the patient information to an R Plumber API. The backend processes the inputs, runs the appropriate logistic regression models, and returns prediction results for display.

![System diagram](docs/system-diagram.png)

1. **Train (offline):** Eight logistic regression models (one per outcome) are fitted, and their coefficients and screening cutoffs (high sensitivity or Youden's index) are exported to `backend/models/lr_bundle.json`.
2. **Enter:** The React frontend collects age, height, weight, optional menopause age, and a screening threshold.
3. **Request:** The frontend sends the inputs as JSON to the Plumber `/predict` endpoint.
4. **Validate:** The API rejects non-numeric or out-of-range values with a clear error message.
5. **Predict:** The API computes BMI, fills in a default menopause age if missing, and calculates a probability for each outcome.
6. **Classify:** Each probability is compared with its cutoff to label it above or below threshold.
7. **Display:** The frontend shows a results table alongside plain-language explanations, model limitations, and a research-demo disclaimer.

## Tech Stack

- **Frontend:** JavaScript, HTML/CSS (React/Vite scaffold currently initialized; final MVP framework to be determined)
- **Backend:** R, Plumber
- **Machine Learning:** Logistic Regression, R, Python, scikit-learn
- **Version Control:** Git, GitHub

## Roadmap

### Completed (MVP)

- [x] Set up project structure (`backend/`, `frontend/`, `docs/`) and `.gitignore` rules.
- [x] Fit logistic regression models for eight outcomes and export coefficients, training means, cutoffs, and metrics to `backend/models/lr_bundle.json`.
- [x] Add `backend/install_packages.R` for R dependencies.
- [x] Build the R Plumber `/predict` endpoint with BMI calculation and a default menopause age.
- [x] Add input validation with HTTP 400 status codes and clear error messages.
- [x] Add cutoff selection (`sens90` or `youden`) and above/below-threshold classification.
- [x] Enable CORS so the frontend can call the API.
- [x] Initialize the React/Vite frontend.
- [x] Build the prediction form with `fetch` requests and a results table.
- [x] Display frontend error messages from the API.
- [x] Add plain-language explanations, model limitations, and a research-demo disclaimer.
- [x] Create the prediction flow and system architecture diagrams.
- [x] Add the Eisenhower prioritization table to `docs/`.
- [x] Write step-by-step setup instructions with example input and output.

### Remaining MVP Tasks

- [ ] Test the application from a fresh repository clone.
- [ ] Add a screenshot of the running web interface.
- [ ] Record and link a short demonstration video.
- [ ] Confirm the osteopenia classification rule and T-score typo corrections.
- [ ] Confirm the model overwriting fix.

### Future Work

*Planned after November 29, 2026.*

- [X] Add one additional feature for the assignment on a separate branch:
  - Screening-cutoff flag indicating when to consider DXA, or
  - A small model performance comparison table.
- [ ] Build a comprehensive model performance page with AUC confidence intervals, calibration, and Brier scores.
- [ ] Address data leakage by splitting data before preprocessing and calculating imputation means using training data only.
- [ ] Explore adding a `has_menopause` flag.
- [ ] Explore cross-validation-based hyperparameter tuning.
- [ ] Evaluate additional algorithms individually:
  - Random Forest
  - LASSO
  - XGBoost
  - Neural Networks
  - K-Nearest Neighbors (KNN)
- [ ] Compare predictions against OSTA for research purposes.

### Out of Scope

- User accounts and database infrastructure.
- Deployment and hosting.
- Unnecessary frontend complexity or frameworks if plain HTML/JavaScript is sufficient.
- Algorithms that cannot be adequately explained or justified.

## Setup and Running Instructions

These steps take a fresh clone to a running app. The app has two parts that run at the same time in two terminals: an R Plumber API (port 8000) and a React/Vite frontend (port 5173).

### 1. Prerequisites

| Tool | Version | Check with |
|------|---------|------------|
| Git | recent version | `git --version` |
| R | 4.1+ | `R --version` |
| Node.js (includes npm) | 20.19+ | `node --version` |

Install R from <https://cran.r-project.org/> and Node.js from <https://nodejs.org/>. No Python is needed to run the app. The trained models are already saved in `backend/models/lr_bundle.json`.

### 2. Clone the repository

```bash
git clone https://github.com/<your-username>/osteoporosis-model-explorer.git
cd osteoporosis-model-explorer
```

Run the backend commands from this folder (the repository root). The API uses the `here` package, which finds the project root through the `.git` folder.

### 3. Install dependencies

```bash
# Backend: installs here, jsonlite, and plumber (may take a few minutes)
Rscript backend/install_packages.R

# Frontend
cd frontend
npm install
cd ..
```

### 4. Start the backend API (Terminal 1)

From the repository root:

```bash
Rscript -e 'plumber::pr_run(plumber::pr("backend/plumber.R"), port = 8000)'
```

Wait for `Running swagger Docs at http://127.0.0.1:8000/__docs__/`. Leave this terminal open.

### 5. Start the frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>) in a browser. The frontend sends requests to `http://localhost:8000/predict`, so the backend must be running first.

### 6. Use the app

1. Enter **age**, **height (cm)**, and **weight (kg)**. Menopause age is optional. If it is blank, a default fill value from the model bundle is used.
2. Choose a screening cutoff (`sens90` or `youden`).
3. The results table shows a probability and an above/below-threshold label for each of the eight outcomes.

### Example: input and output

**Input** (the same request the web form sends):

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"age": 65, "height": 160, "weight": 58, "menopause_age": 50, "cutoff": "sens90"}'
```

**Output** (`1` means the probability is at or above the cutoff):

```json
{
  "probabilities": {
    "leftfn": [0.1154], "rightfn": [0.0948], "ls1": [0.2959], "ls2": [0.3035],
    "ls3": [0.3537], "ls4": [0.2714], "ls": [0.4772], "anydx": [0.5247]
  },
  "classifications": {
    "leftfn": [1], "rightfn": [0], "ls1": [1], "ls2": [1],
    "ls3": [1], "ls4": [1], "ls": [1], "anydx": [1]
  }
}
```

The outcomes are left femoral neck (`leftfn`), right femoral neck (`rightfn`), lumbar spine L1 to L4 (`ls1` to `ls4`), combined lumbar spine (`ls`), and any diagnosis (`anydx`).

**Invalid input example** (age 10) returns HTTP 400 with a clear message:

```bash
curl -X POST http://localhost:8000/predict -H "Content-Type: application/json" \
  -d '{"age": 10, "height": 160, "weight": 58}'
# {"error":["Age must be between 18 and 120."]}
```

### Troubleshooting

- **`there is no package called 'plumber'`:** re-run `Rscript backend/install_packages.R`.
- **Error loading `lr_bundle.json`:** run the API from the repository root, not from `backend/`.
- **Frontend shows a fetch error:** confirm the API is running on port 8000.
- **Port already in use:** stop the other process, or change the port in the R command and in `frontend/src/App.jsx`.

> This is a research demo only and is not medical advice.

## Demo

*Coming soon.*
