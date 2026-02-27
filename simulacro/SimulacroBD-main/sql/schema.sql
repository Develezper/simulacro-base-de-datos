CREATE TABLE IF NOT EXISTS patients (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  PRIMARY KEY (id),
  UNIQUE KEY uq_patients_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctors (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_doctors_email (email),
  KEY idx_doctors_specialty (specialty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS insurances (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  coverage_percentage DECIMAL(5,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_insurances_name (name),
  CONSTRAINT chk_insurances_coverage_percentage CHECK (coverage_percentage >= 0 AND coverage_percentage <= 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS appointments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  appointment_id VARCHAR(50) NOT NULL,
  appointment_date DATE NOT NULL,
  patient_id INT UNSIGNED NOT NULL,
  doctor_id INT UNSIGNED NOT NULL,
  insurance_id INT UNSIGNED NULL,
  treatment_code VARCHAR(50) NOT NULL,
  treatment_description TEXT NOT NULL,
  treatment_cost DECIMAL(12,2) NOT NULL,
  amount_paid DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_appointments_appointment_id (appointment_id),
  KEY idx_appointments_date (appointment_date),
  KEY idx_appointments_patient_id (patient_id),
  KEY idx_appointments_doctor_id (doctor_id),
  KEY idx_appointments_insurance_id (insurance_id),
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  CONSTRAINT fk_appointments_insurance FOREIGN KEY (insurance_id) REFERENCES insurances(id),
  CONSTRAINT chk_appointments_treatment_cost CHECK (treatment_cost >= 0),
  CONSTRAINT chk_appointments_amount_paid CHECK (amount_paid >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
