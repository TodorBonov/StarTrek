-- Create the lab schema
CREATE SCHEMA IF NOT EXISTS lab;

-- Create the healthcare_dataset table with the correct structure matching the CSV
CREATE TABLE IF NOT EXISTS lab.healthcare_dataset (
    id SERIAL PRIMARY KEY,
    "Name" VARCHAR(100),
    "Age" INTEGER,
    "Gender" VARCHAR(10),
    "Blood Type" VARCHAR(5),
    "Medical Condition" VARCHAR(200),
    "Date of Admission" DATE,
    "Doctor" VARCHAR(100),
    "Hospital" VARCHAR(100),
    "Insurance Provider" VARCHAR(100),
    "Billing Amount" DECIMAL(10,2),
    "Room Number" VARCHAR(10),
    "Admission Type" VARCHAR(50),
    "Discharge Date" DATE,
    "Medication" VARCHAR(200),
    "Test Results" VARCHAR(200)
);

-- Load data from the actual CSV file
COPY lab.healthcare_dataset ("Name","Age","Gender","Blood Type","Medical Condition","Date of Admission","Doctor","Hospital","Insurance Provider","Billing Amount","Room Number","Admission Type","Discharge Date","Medication","Test Results")
FROM '/docker-entrypoint-initdb.d/healthcare_dataset.csv' CSV HEADER;
