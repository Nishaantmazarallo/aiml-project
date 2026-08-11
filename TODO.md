# Fix PDF Upload Error

## Plan Steps

- [x] 1. Analyze the PDF upload flow (frontend -> AI service on port 8000, not running)
- [x] 2. Plan: add PDF upload endpoint to Spring Boot backend
- [x] 3. Backend: add Apache PDFBox dependency to pom.xml
- [x] 4. Backend: add POST /resume/upload endpoint in PlacementController.java
- [x] 5. Backend: raise multipart upload limits in application.properties
- [x] 6. Frontend: change upload URL from AI service (port 8000) to backend (port 8080) in App.jsx
- [x] 7. Rebuild backend jar (mvn clean package -DskipTests)
- [x] 8. Restart backend on port 8080
- [x] 9. Verify PDF upload works end-to-end
