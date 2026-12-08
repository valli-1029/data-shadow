CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(150) NOT NULL,
  role VARCHAR(150) NOT NULL,
  location VARCHAR(150) NOT NULL DEFAULT '',
  applicationDate DATE NULL,
  status ENUM('Applied','Assessment','Interview','Selected','Rejected') NOT NULL DEFAULT 'Applied',
  interviewDate DATE NULL,
  interviewRound VARCHAR(100) NOT NULL DEFAULT '',
  followUpDate DATE NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);