const { sequelize, User, Doctor, Patient, Diagnosis } = require('../models');

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to database and syncing models...');
    await sequelize.sync({ force: true });
    console.log('✅ Database synchronized.');

    console.log('🌱 Seeding Users (Credentials)...');
    const users = await User.bulkCreate([
      {
        username: 'admin',
        email: 'admin@medicore.com',
        password: 'password123', // Will be hashed by Sequelize model hook
        role: 'admin'
      },
      {
        username: 'clinician',
        email: 'doctor.smith@medicore.com',
        password: 'password123',
        role: 'clinician'
      },
      {
        username: 'receptionist',
        email: 'frontdesk@medicore.com',
        password: 'password123',
        role: 'receptionist'
      }
    ], { individualHooks: true });
    console.log(`✅ Seeded ${users.length} system users.`);

    console.log('🌱 Seeding Doctors...');
    const doctors = await Doctor.bulkCreate([
      {
        doctorId: 'DOC-101',
        name: 'Dr. Sarah Connor',
        specialty: 'Cardiology',
        department: 'Cardiovascular Care',
        contact_info: 'Phone: +1 (555) 019-2834\nEmail: s.connor@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-102',
        name: 'Dr. Alistair Vance',
        specialty: 'Neurology',
        department: 'Neurological Sciences',
        contact_info: 'Phone: +1 (555) 012-9988\nEmail: a.vance@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-103',
        name: 'Dr. Evelyn Foster',
        specialty: 'Pediatrics',
        department: 'Pediatric Medicine',
        contact_info: 'Phone: +1 (555) 014-5511\nEmail: e.foster@medicore.com',
        availability: 'On Call'
      },
      {
        doctorId: 'DOC-104',
        name: 'Dr. James Carter',
        specialty: 'Orthopedics',
        department: 'Orthopedic Surgery',
        contact_info: 'Phone: +1 (555) 018-7744\nEmail: j.carter@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-105',
        name: 'Dr. Maya Patel',
        specialty: 'General Medicine',
        department: 'Family Practice',
        contact_info: 'Phone: +1 (555) 017-3322\nEmail: m.patel@medicore.com',
        availability: 'Away'
      }
    ]);
    console.log(`✅ Seeded ${doctors.length} clinical doctors.`);

    console.log('🌱 Seeding Patients...');
    const patientData = [
      {
        patientId: 'PAT-201',
        name: 'John Doe',
        dob: '1981-06-15',
        gender: 'Male',
        contact_info: 'Phone: +1 (555) 234-5678\nAddress: 123 Pinecrest Avenue, Seattle, WA\nEmergency Contact: Jane Doe (Wife) - +1 (555) 234-5679',
        doctor_id: doctors[0].id, // Dr. Sarah Connor
        registrationDate: '2026-01-15'
      },
      {
        patientId: 'PAT-202',
        name: 'Alice Smith',
        dob: '1997-03-22',
        gender: 'Female',
        contact_info: 'Phone: +1 (555) 345-6789\nAddress: 789 Oakridge Drive, Bellevue, WA\nEmergency Contact: Robert Smith (Father) - +1 (555) 987-6543',
        doctor_id: doctors[2].id, // Dr. Evelyn Foster
        registrationDate: '2026-02-10'
      },
      {
        patientId: 'PAT-203',
        name: 'Robert Chen',
        dob: '1964-09-10',
        gender: 'Male',
        contact_info: 'Phone: +1 (555) 456-7890\nAddress: 456 Maple Leaf Court, Tacoma, WA\nEmergency Contact: Lisa Chen (Daughter) - +1 (555) 654-3210',
        doctor_id: doctors[1].id, // Dr. Alistair Vance
        registrationDate: '2026-03-01'
      },
      {
        patientId: 'PAT-204',
        name: 'Emily Watson',
        dob: '2018-04-12',
        gender: 'Female',
        contact_info: 'Phone: +1 (555) 567-8901\nAddress: 101 Cedar Lane, Kirkland, WA\nEmergency Contact: Thomas Watson (Father) - +1 (555) 890-1234',
        doctor_id: doctors[2].id, // Dr. Evelyn Foster
        registrationDate: '2026-04-12'
      },
      {
        patientId: 'PAT-205',
        name: 'Marcus Aurelius',
        dob: '1971-08-20',
        gender: 'Male',
        contact_info: 'Phone: +1 (555) 678-9012\nAddress: 77 Colosseum Way, Redmond, WA\nEmergency Contact: Faustina Aurelius (Spouse) - +1 (555) 012-3456',
        doctor_id: doctors[3].id, // Dr. James Carter
        registrationDate: '2026-05-02'
      }
    ];

    const patients = await Patient.bulkCreate(patientData);
    console.log(`✅ Seeded ${patients.length} patients.`);

    console.log('🌱 Seeding Diagnoses...');
    const diagnoses = await Diagnosis.bulkCreate([
      {
        diagnosisId: 'DIA-301',
        icd_code: 'I10',
        diseaseName: 'Essential (Primary) Hypertension',
        description: 'Patient presented with elevated systolic pressure of 145 mmHg. Prescribed Lisinopril 10mg daily and advised on low-sodium dietary measures.',
        severity: 'Medium',
        diagnosisDate: '2026-01-20',
        patient_id: patients[0].id // John Doe
      },
      {
        diagnosisId: 'DIA-302',
        icd_code: 'E11.9',
        diseaseName: 'Type 2 Diabetes Mellitus without complications',
        description: 'Routine blood panel showed HbA1c at 7.2%. Initiated Metformin 500mg BID and referred to outpatient diabetes educator.',
        severity: 'Medium',
        diagnosisDate: '2026-02-15',
        patient_id: patients[0].id // John Doe
      },
      {
        diagnosisId: 'DIA-303',
        icd_code: 'J45.909',
        diseaseName: 'Unspecified Asthma, uncomplicated',
        description: 'Acute wheezing episode triggered by environmental allergies. Prescribed Albuterol inhaler PRN and Fluticasone daily controller.',
        severity: 'Low',
        diagnosisDate: '2026-02-10',
        patient_id: patients[1].id // Alice Smith
      },
      {
        diagnosisId: 'DIA-304',
        icd_code: 'G43.909',
        diseaseName: 'Migraine, unspecified, not intractable',
        description: 'Patient reports throbbing hemicranial pain preceded by visual aura. Initiated Sumatriptan 50mg abortive therapy.',
        severity: 'High',
        diagnosisDate: '2026-03-05',
        patient_id: patients[2].id // Robert Chen
      },
      {
        diagnosisId: 'DIA-305',
        icd_code: 'J02.9',
        diseaseName: 'Acute Pharyngitis, unspecified',
        description: 'Child presented with fever and painful sore throat. Rapid strep negative. Recommended supportive care, hydration, and acetaminophen.',
        severity: 'Low',
        diagnosisDate: '2026-04-13',
        patient_id: patients[3].id // Emily Watson
      },
      {
        diagnosisId: 'DIA-306',
        icd_code: 'M17.9',
        diseaseName: 'Osteoarthritis of knee, unspecified',
        description: 'Chronic bilateral joint stiffness, worse in mornings. X-ray showed moderate joint space narrowing. Prescribed Meloxicam 7.5mg daily and physical therapy.',
        severity: 'Medium',
        diagnosisDate: '2026-05-10',
        patient_id: patients[4].id // Marcus Aurelius
      }
    ]);
    console.log(`✅ Seeded ${diagnoses.length} clinical diagnoses.`);
    console.log('🎉 Database seeding complete!');
    return true;
  } catch (error) {
    console.error('❌ Failed to seed database:', error);
    throw error;
  }
};

// If executing directly from CLI
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedDatabase;
