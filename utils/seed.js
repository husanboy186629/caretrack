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
        fullName: 'Dr. Sarah Connor',
        specialization: 'Cardiology',
        department: 'Cardiovascular Care',
        phone: '+1 (555) 019-2834',
        email: 's.connor@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-102',
        fullName: 'Dr. Alistair Vance',
        specialization: 'Neurology',
        department: 'Neurological Sciences',
        phone: '+1 (555) 012-9988',
        email: 'a.vance@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-103',
        fullName: 'Dr. Evelyn Foster',
        specialization: 'Pediatrics',
        department: 'Pediatric Medicine',
        phone: '+1 (555) 014-5511',
        email: 'e.foster@medicore.com',
        availability: 'On Call'
      },
      {
        doctorId: 'DOC-104',
        fullName: 'Dr. James Carter',
        specialization: 'Orthopedics',
        department: 'Orthopedic Surgery',
        phone: '+1 (555) 018-7744',
        email: 'j.carter@medicore.com',
        availability: 'Available'
      },
      {
        doctorId: 'DOC-105',
        fullName: 'Dr. Maya Patel',
        specialization: 'General Medicine',
        department: 'Family Practice',
        phone: '+1 (555) 017-3322',
        email: 'm.patel@medicore.com',
        availability: 'Away'
      }
    ]);
    console.log(`✅ Seeded ${doctors.length} clinical doctors.`);

    console.log('🌱 Seeding Patients...');
    const patientData = [
      {
        patientId: 'PAT-201',
        fullName: 'John Doe',
        age: 45,
        gender: 'Male',
        phone: '+1 (555) 234-5678',
        address: '123 Pinecrest Avenue, Seattle, WA',
        emergencyContact: 'Jane Doe (Wife) - +1 (555) 234-5679',
        assignedDoctorId: doctors[0].id, // Dr. Sarah Connor
        registrationDate: '2026-01-15'
      },
      {
        patientId: 'PAT-202',
        fullName: 'Alice Smith',
        age: 29,
        gender: 'Female',
        phone: '+1 (555) 345-6789',
        address: '789 Oakridge Drive, Bellevue, WA',
        emergencyContact: 'Robert Smith (Father) - +1 (555) 987-6543',
        assignedDoctorId: doctors[2].id, // Dr. Evelyn Foster
        registrationDate: '2026-02-10'
      },
      {
        patientId: 'PAT-203',
        fullName: 'Robert Chen',
        age: 62,
        gender: 'Male',
        phone: '+1 (555) 456-7890',
        address: '456 Maple Leaf Court, Tacoma, WA',
        emergencyContact: 'Lisa Chen (Daughter) - +1 (555) 654-3210',
        assignedDoctorId: doctors[1].id, // Dr. Alistair Vance
        registrationDate: '2026-03-01'
      },
      {
        patientId: 'PAT-204',
        fullName: 'Emily Watson',
        age: 8,
        gender: 'Female',
        phone: '+1 (555) 567-8901',
        address: '101 Cedar Lane, Kirkland, WA',
        emergencyContact: 'Thomas Watson (Father) - +1 (555) 890-1234',
        assignedDoctorId: doctors[2].id, // Dr. Evelyn Foster
        registrationDate: '2026-04-12'
      },
      {
        patientId: 'PAT-205',
        fullName: 'Marcus Aurelius',
        age: 55,
        gender: 'Male',
        phone: '+1 (555) 678-9012',
        address: '77 Colosseum Way, Redmond, WA',
        emergencyContact: 'Faustina Aurelius (Spouse) - +1 (555) 012-3456',
        assignedDoctorId: doctors[3].id, // Dr. James Carter
        registrationDate: '2026-05-02'
      }
    ];

    const patients = await Patient.bulkCreate(patientData);
    console.log(`✅ Seeded ${patients.length} patients.`);

    console.log('🌱 Seeding Diagnoses...');
    const diagnoses = await Diagnosis.bulkCreate([
      {
        diagnosisId: 'DIA-301',
        ICDCode: 'I10',
        diseaseName: 'Essential (Primary) Hypertension',
        description: 'Patient presented with elevated systolic pressure of 145 mmHg. Prescribed Lisinopril 10mg daily and advised on low-sodium dietary measures.',
        severityLevel: 'Moderate',
        diagnosisDate: '2026-01-20',
        patientId: patients[0].id // John Doe
      },
      {
        diagnosisId: 'DIA-302',
        ICDCode: 'E11.9',
        diseaseName: 'Type 2 Diabetes Mellitus without complications',
        description: 'Routine blood panel showed HbA1c at 7.2%. Initiated Metformin 500mg BID and referred to outpatient diabetes educator.',
        severityLevel: 'Moderate',
        diagnosisDate: '2026-02-15',
        patientId: patients[0].id // John Doe
      },
      {
        diagnosisId: 'DIA-303',
        ICDCode: 'J45.909',
        diseaseName: 'Unspecified Asthma, uncomplicated',
        description: 'Acute wheezing episode triggered by environmental allergies. Prescribed Albuterol inhaler PRN and Fluticasone daily controller.',
        severityLevel: 'Low',
        diagnosisDate: '2026-02-10',
        patientId: patients[1].id // Alice Smith
      },
      {
        diagnosisId: 'DIA-304',
        ICDCode: 'G43.909',
        diseaseName: 'Migraine, unspecified, not intractable',
        description: 'Patient reports throbbing hemicranial pain preceded by visual aura. Initiated Sumatriptan 50mg abortive therapy.',
        severityLevel: 'High',
        diagnosisDate: '2026-03-05',
        patientId: patients[2].id // Robert Chen
      },
      {
        diagnosisId: 'DIA-305',
        ICDCode: 'J02.9',
        diseaseName: 'Acute Pharyngitis, unspecified',
        description: 'Child presented with fever and painful sore throat. Rapid strep negative. Recommended supportive care, hydration, and acetaminophen.',
        severityLevel: 'Low',
        diagnosisDate: '2026-04-13',
        patientId: patients[3].id // Emily Watson
      },
      {
        diagnosisId: 'DIA-306',
        ICDCode: 'M17.9',
        diseaseName: 'Osteoarthritis of knee, unspecified',
        description: 'Chronic bilateral joint stiffness, worse in mornings. X-ray showed moderate joint space narrowing. Prescribed Meloxicam 7.5mg daily and physical therapy.',
        severityLevel: 'Moderate',
        diagnosisDate: '2026-05-10',
        patientId: patients[4].id // Marcus Aurelius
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
