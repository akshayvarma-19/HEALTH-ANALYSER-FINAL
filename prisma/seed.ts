import { PrismaClient, Role, RiskLevel, StressLevel, AppointmentStatus, ComplaintStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Prisma seeding...');

  // Hash password '123'
  const hashedPassword = await bcrypt.hash('123', 10);

  // 1. Create Departments
  const cseDept = await prisma.department.upsert({
    where: { code: 'CSE' },
    update: {},
    create: {
      name: 'Computer Science & Engineering',
      code: 'CSE',
      totalStudents: 450,
      avgStressScore: 12.4,
      highRiskCount: 8,
      hotspotCount: 3,
    },
  });

  const eceDept = await prisma.department.upsert({
    where: { code: 'ECE' },
    update: {},
    create: {
      name: 'Electronics & Communication',
      code: 'ECE',
      totalStudents: 380,
      avgStressScore: 9.8,
      highRiskCount: 4,
      hotspotCount: 1,
    },
  });

  // 2. Demo Account: Student 1 (akshay)
  const akshayUser = await prisma.user.upsert({
    where: { username: 'akshay' },
    update: { password: hashedPassword },
    create: {
      username: 'akshay',
      password: hashedPassword,
      role: Role.STUDENT,
      name: 'Akshay Varma',
      email: 'akshay@student.edu',
      student: {
        create: {
          studentIdCode: 'STU-101',
          departmentId: cseDept.id,
          year: 3,
        },
      },
    },
    include: { student: true },
  });

  // 3. Demo Account: Student 2 (deshana)
  const deshanaUser = await prisma.user.upsert({
    where: { username: 'deshana' },
    update: { password: hashedPassword },
    create: {
      username: 'deshana',
      password: hashedPassword,
      role: Role.STUDENT,
      name: 'Deshana K',
      email: 'deshana@student.edu',
      student: {
        create: {
          studentIdCode: 'STU-102',
          departmentId: eceDept.id,
          year: 2,
        },
      },
    },
    include: { student: true },
  });

  // 4. Demo Account: Counselor (ram)
  const ramUser = await prisma.user.upsert({
    where: { username: 'ram' },
    update: { password: hashedPassword },
    create: {
      username: 'ram',
      password: hashedPassword,
      role: Role.COUNSELOR,
      name: 'Dr. Ram Sharma',
      email: 'ram@counselor.edu',
      counselor: {
        create: {
          counselorCode: 'CNS-201',
          title: 'Senior Clinical Psychologist',
          departmentId: cseDept.id,
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
          specialties: 'Academic Stress, Anxiety & GAD-7 Diagnostics',
          availability: '09:00 - 10:00, 11:00 - 12:00, 14:00 - 15:00',
        },
      },
    },
    include: { counselor: true },
  });

  // 5. Demo Account: Institution (srm)
  const srmUser = await prisma.user.upsert({
    where: { username: 'srm' },
    update: { password: hashedPassword },
    create: {
      username: 'srm',
      password: hashedPassword,
      role: Role.INSTITUTION,
      name: 'SRM Institute of Science and Technology',
      email: 'admin@srm.edu',
      institution: {
        create: {
          institutionCode: 'INS-501',
          name: 'SRM Institute of Science and Technology',
          location: 'Kattankulathur, Chennai',
        },
      },
    },
    include: { institution: true },
  });

  console.log('✅ Demo accounts seeded successfully:');
  console.log('   - Student: akshay / 123 (STU-101)');
  console.log('   - Student: deshana / 123 (STU-102)');
  console.log('   - Counselor: ram / 123 (CNS-201)');
  console.log('   - Institution: srm / 123 (INS-501)');

  // Seed sample GAD-7 assessment for Akshay
  if (akshayUser.student) {
    const existingAss = await prisma.assessment.findFirst({
      where: { studentId: akshayUser.student.id },
    });

    if (!existingAss) {
      const assessment = await prisma.assessment.create({
        data: {
          studentId: akshayUser.student.id,
          wellnessScore: 45,
          gad7Score: 12,
          anxietySeverity: 'Moderate',
          riskPriority: RiskLevel.MEDIUM,
          stressLevel: StressLevel.HIGH,
          sleepQuality: 'Average',
          aiSummary: 'Akshay Varma (STU-101): Assessment indicates GAD-7 score of 12 (Moderate Anxiety). Student experiences frequent restlessness and academic worry.',
          suggestedActivities: '5-Minute Box Breathing, Reduce screen-time after 9 PM, Book a 1-on-1 counseling consultation',
          recommendedCounselorId: ramUser.counselor?.id,
          whyThisScore: 'GAD-7 score 12/21 (Moderate anxiety), high stress metrics, and disrupted sleep duration (5.5 hrs).',
          confidence: 94,
          isCrisis: false,
          answers: {
            create: [
              { questionId: 'q1', questionText: 'Feeling nervous, anxious or on edge', scoreValue: 2, answerLabel: 'More than half the days' },
              { questionId: 'q2', questionText: 'Unable to stop worrying', scoreValue: 2, answerLabel: 'More than half the days' },
              { questionId: 'q3', questionText: 'Worrying too much', scoreValue: 2, answerLabel: 'More than half the days' },
              { questionId: 'q4', questionText: 'Trouble relaxing', scoreValue: 1, answerLabel: 'Several days' },
              { questionId: 'q5', questionText: 'Restlessness', scoreValue: 2, answerLabel: 'More than half the days' },
              { questionId: 'q6', questionText: 'Easily annoyed or irritable', scoreValue: 2, answerLabel: 'More than half the days' },
              { questionId: 'q7', questionText: 'Feeling afraid something awful might happen', scoreValue: 1, answerLabel: 'Several days' },
            ],
          },
        },
      });

      // Seed Appointment for Akshay with Dr. Ram
      if (ramUser.counselor) {
        await prisma.appointment.create({
          data: {
            appointmentCode: `ap-${Date.now()}`,
            studentId: akshayUser.student.id,
            counselorId: ramUser.counselor.id,
            assessmentId: assessment.id,
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            timeSlot: '09:00 - 10:00',
            mode: 'Video',
            status: AppointmentStatus.PENDING,
          },
        });
      }
    }
  }

  // Seed sample complaint for Ram Counselor
  if (ramUser.counselor) {
    const existingCmp = await prisma.complaint.findFirst({
      where: { counselorId: ramUser.counselor.id },
    });
    if (!existingCmp) {
      await prisma.complaint.create({
        data: {
          complaintCode: `cmp-${Date.now()}`,
          counselorId: ramUser.counselor.id,
          category: 'Facility',
          subject: 'Video Tele-Health Connectivity Latency',
          description: 'High packet drop during peak hours between 14:00 - 16:00 in Block C.',
          status: ComplaintStatus.PENDING,
        },
      });
    }
  }

  console.log('✅ Initial assessments, appointments, and complaints seeded.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
