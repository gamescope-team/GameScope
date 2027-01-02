# Testing and Validation

## 1. Testing Overview

GameScope was tested to verify the functionality of its backend API, dashboard, machine learning prediction feature, and RAG-based chatbot.

Testing included API requests, frontend functionality, input validation, and end-to-end checks of the deployed application.

## 2. Backend API Testing

The FastAPI backend was tested through its available endpoints and Swagger documentation.

The following areas were checked:

- Backend availability and health status.
- Analytics summary and chart data.
- Game records and filtering.
- Machine learning prediction requests.
- Chatbot question handling.

Swagger documentation:

https://gamescope-production-b82830a4.up.railway.app/docs

## 3. RAG Chatbot Testing

The chatbot was tested with questions related to the project's gaming documents.

A normal question about major gaming platforms returned an HTTP 200 response with an answer and retrieved source information. One retrieved source was `gaming_platforms_guide_2024.pdf`, page 5.

An empty or whitespace-only question was also tested. The API correctly returned HTTP 400 with the message:

`Question cannot be empty.`

**Validation note:** An HTTP 200 response alone does not guarantee that retrieval and answer generation were successful. The answer and its retrieved sources must also be checked.

## 4. Frontend and Deployment Testing

The deployed frontend was tested using the Vercel application.

The following functionality was checked:

- Dashboard summary cards.
- Analytics charts.
- Dashboard filters.
- Games data table.
- Global sales prediction.
- RAG chatbot interaction.

The backend was deployed on Railway and the frontend on Vercel.

## 5. Machine Learning Prediction Testing

The prediction endpoint was tested with a sample input:

- Platform: Wii
- Genre: Sports
- Publisher: Nintendo
- Release year: 2006

The tested response returned a predicted global sales value of approximately 8.414 million units.

This is an example prediction, not a guarantee of actual sales.

## 6. Limitations and Observations

- RAG answers may vary depending on the retrieved documents.
- Retrieved sources can sometimes contain duplicate or less relevant information.
- The chatbot may not retrieve the aggregate analytics required to answer every numerical question.
- Machine learning performance is limited, as reflected by the model's relatively low R² score.
- Successful API responses should be evaluated for correctness, not only their HTTP status.

## 7. Conclusion

Testing confirmed that the main GameScope components were operational during the documented checks. Further improvements can focus on retrieval relevance, answer grounding, and prediction accuracy.