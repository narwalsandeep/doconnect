import { Injectable } from '@angular/core';
import {
  AuditLog,
  BlogPost,
  Booking,
  Doctor,
  Document,
  Notification,
  Patient,
  Payment,
  Recording,
  Payout,
  Review,
  Team,
  DoctorAvailability,
  TimeSlot,
  User,
} from '../models';
import {
  createDefaultAvailability,
  generateAvailableSlots,
} from '../utils/availability.util';
import { SAMPLE_PHONE } from '../config/sample-data.config';

/**
 * Internal mock data store used by `core/data/mock/*` data sources.
 * Feature components should inject `*DataService` facades instead of this class directly.
 */
@Injectable({ providedIn: 'root' })
export class MockDataService {
  readonly specialities = [
    'Medical Oncology',
    'Radiation Oncology',
    'Surgical Oncology',
    'Haematology Oncology',
    'Paediatric Oncology',
    'Gynaecologic Oncology',
    'Cardiology',
    'General Practice',
    'Dermatology',
    'Neurology',
    'Psychiatry',
  ];

  readonly serviceTypes = [
    'Video Consultation',
    'Second Opinion',
    'MDT Review',
    'Follow-up Care',
    'Chronic Care',
    'Radiotherapy Planning',
  ];

  readonly countries = ['United Kingdom', 'India', 'United States', 'UAE', 'Germany', 'Australia'];

  readonly doctors: Doctor[] = [
    {
      id: 'doc-1',
      firstName: 'Sarah',
      lastName: 'Mitchell',
      email: 'sarah.mitchell@example.com',
      mobile: SAMPLE_PHONE.uk,
      role: 'doctor',
      country: 'United Kingdom',
      city: 'London',
      isVerified: true,
      isActive: true,
      createdAt: '2024-06-15',
      avatar: 'https://i.pravatar.cc/150?u=doc1',
      speciality: 'Medical Oncology',
      registrationNo: 'GMC-0000001',
      rating: 4.9,
      reviewCount: 127,
      firstVisitFee: 250,
      followUpFee: 150,
      currency: 'GBP',
      bio: 'Consultant Medical Oncologist with 18 years of experience in breast and lung cancer treatment.',
      experience: '18 years',
      searchVisible: true,
      timezone: 'Europe/London',
      teamIds: ['team-1'],
      serviceTypes: ['Video Consultation', 'Second Opinion', 'MDT Review'],
    },
    {
      id: 'doc-2',
      firstName: 'Raj',
      lastName: 'Patel',
      email: 'raj.patel@example.com',
      mobile: SAMPLE_PHONE.india,
      role: 'doctor',
      country: 'India',
      city: 'Mumbai',
      isVerified: true,
      isActive: true,
      createdAt: '2024-08-20',
      avatar: 'https://i.pravatar.cc/150?u=doc2',
      speciality: 'Radiation Oncology',
      registrationNo: 'MCI-0000001',
      rating: 4.7,
      reviewCount: 89,
      firstVisitFee: 8000,
      followUpFee: 5000,
      currency: 'INR',
      bio: 'Specialist in precision radiotherapy and IMRT techniques for complex cancer cases.',
      experience: '14 years',
      searchVisible: true,
      timezone: 'Asia/Kolkata',
      teamIds: ['team-1'],
      serviceTypes: ['Video Consultation', 'Radiotherapy Planning', 'Follow-up Care'],
    },
    {
      id: 'doc-3',
      firstName: 'Emily',
      lastName: 'Chen',
      email: 'emily.chen@example.com',
      mobile: SAMPLE_PHONE.us,
      role: 'doctor',
      country: 'United States',
      city: 'Boston',
      isVerified: true,
      isActive: true,
      createdAt: '2024-09-10',
      avatar: 'https://i.pravatar.cc/150?u=doc3',
      speciality: 'Haematology Oncology',
      registrationNo: 'US-MD-334521',
      rating: 4.8,
      reviewCount: 64,
      firstVisitFee: 350,
      followUpFee: 200,
      currency: 'USD',
      bio: 'Expert in leukaemia, lymphoma, and bone marrow transplant coordination.',
      experience: '12 years',
      searchVisible: true,
      timezone: 'America/New_York',
      teamIds: ['team-2'],
      serviceTypes: ['Video Consultation', 'Second Opinion', 'Chronic Care'],
    },
    {
      id: 'doc-4',
      firstName: 'Ahmed',
      lastName: 'Hassan',
      email: 'ahmed.hassan@example.com',
      mobile: '+971 50 123 4567',
      role: 'doctor',
      country: 'UAE',
      city: 'Dubai',
      isVerified: true,
      isActive: true,
      createdAt: '2025-01-05',
      avatar: 'https://i.pravatar.cc/150?u=doc4',
      speciality: 'Surgical Oncology',
      registrationNo: 'DHA-556789',
      rating: 4.6,
      reviewCount: 42,
      firstVisitFee: 1200,
      followUpFee: 800,
      currency: 'AED',
      bio: 'Leading surgical oncologist specialising in minimally invasive tumour resections.',
      experience: '16 years',
      searchVisible: true,
      timezone: 'Asia/Dubai',
      teamIds: [],
      serviceTypes: ['Video Consultation', 'MDT Review'],
    },
    {
      id: 'doc-5',
      firstName: 'Anna',
      lastName: 'Schmidt',
      email: 'anna.schmidt@example.com',
      mobile: '+49 170 1234567',
      role: 'doctor',
      country: 'Germany',
      city: 'Berlin',
      isVerified: true,
      isActive: true,
      createdAt: '2025-02-18',
      avatar: 'https://i.pravatar.cc/150?u=doc5',
      speciality: 'Paediatric Oncology',
      registrationNo: 'DE-PO-998877',
      rating: 4.9,
      reviewCount: 53,
      firstVisitFee: 280,
      followUpFee: 180,
      currency: 'EUR',
      bio: 'Dedicated paediatric oncologist with focus on childhood leukaemia and brain tumours.',
      experience: '11 years',
      searchVisible: true,
      timezone: 'Europe/Berlin',
      teamIds: ['team-2'],
      serviceTypes: ['Video Consultation', 'Follow-up Care', 'Second Opinion'],
    },
    {
      id: 'doc-7',
      firstName: 'James',
      lastName: 'Wright',
      email: 'james.wright@example.com',
      mobile: '+44 7700 900003',
      role: 'doctor',
      country: 'United Kingdom',
      city: 'Manchester',
      isVerified: true,
      isActive: true,
      createdAt: '2024-11-01',
      avatar: 'https://i.pravatar.cc/150?u=doc7',
      speciality: 'Cardiology',
      registrationNo: 'GMC-0000002',
      rating: 4.8,
      reviewCount: 96,
      firstVisitFee: 220,
      followUpFee: 130,
      currency: 'GBP',
      bio: 'Consultant cardiologist specialising in heart failure, preventive cardiology, and post-treatment cardiac monitoring.',
      experience: '15 years',
      searchVisible: true,
      timezone: 'Europe/London',
      teamIds: [],
      serviceTypes: ['Video Consultation', 'Second Opinion', 'Chronic Care'],
    },
    {
      id: 'doc-8',
      firstName: 'Priya',
      lastName: 'Nair',
      email: 'priya.nair@example.com',
      mobile: SAMPLE_PHONE.india,
      role: 'doctor',
      country: 'India',
      city: 'Bangalore',
      isVerified: true,
      isActive: true,
      createdAt: '2025-04-12',
      avatar: 'https://i.pravatar.cc/150?u=doc8',
      speciality: 'General Practice',
      registrationNo: 'MCI-GP-441122',
      rating: 4.7,
      reviewCount: 71,
      firstVisitFee: 1500,
      followUpFee: 900,
      currency: 'INR',
      bio: 'Experienced GP offering primary care, chronic disease management, and referrals to specialist networks.',
      experience: '10 years',
      searchVisible: true,
      timezone: 'Asia/Kolkata',
      teamIds: [],
      serviceTypes: ['Video Consultation', 'Follow-up Care', 'Chronic Care'],
    },
    {
      id: 'doc-6',
      firstName: 'Michael',
      lastName: "O'Brien",
      email: 'michael.obrien@example.com',
      mobile: SAMPLE_PHONE.australia,
      role: 'doctor',
      country: 'Australia',
      city: 'Sydney',
      isVerified: false,
      isActive: false,
      createdAt: '2025-11-20',
      avatar: 'https://i.pravatar.cc/150?u=doc6',
      speciality: 'Gynaecologic Oncology',
      registrationNo: 'AHPRA-MED0001234567',
      rating: 0,
      reviewCount: 0,
      firstVisitFee: 320,
      followUpFee: 190,
      currency: 'AUD',
      bio: 'Pending profile approval.',
      experience: '9 years',
      searchVisible: false,
      timezone: 'Australia/Sydney',
      teamIds: [],
    },
  ];

  readonly patients: Patient[] = [
    {
      id: 'pat-1',
      firstName: 'Emma',
      lastName: 'Thompson',
      email: 'emma.thompson@example.com',
      mobile: SAMPLE_PHONE.uk,
      role: 'patient',
      country: 'United Kingdom',
      city: 'Manchester',
      isVerified: true,
      isActive: true,
      createdAt: '2025-03-10',
      avatar: 'https://i.pravatar.cc/150?u=pat1',
      dob: '1985-04-12',
      gender: 'Female',
      address: '123 Sample Street',
      postcode: 'DM1 1AA',
      medicalSummary: 'Stage II breast cancer, diagnosed March 2025. Currently on hormone therapy.',
    },
    {
      id: 'pat-2',
      firstName: 'David',
      lastName: 'Williams',
      email: 'david.williams@example.com',
      mobile: '+44 7700 900001',
      role: 'patient',
      country: 'United Kingdom',
      city: 'Birmingham',
      isVerified: true,
      isActive: true,
      createdAt: '2025-05-22',
      avatar: 'https://i.pravatar.cc/150?u=pat2',
      dob: '1972-09-28',
      gender: 'Male',
      address: '456 Demo Avenue',
      postcode: 'DM2 2BB',
      medicalSummary: 'Lung cancer follow-up after chemotherapy cycle 4.',
    },
    {
      id: 'pat-3',
      firstName: 'Priya',
      lastName: 'Sharma',
      email: 'priya.sharma@example.com',
      mobile: SAMPLE_PHONE.india,
      role: 'patient',
      country: 'India',
      city: 'Delhi',
      isVerified: true,
      isActive: true,
      createdAt: '2025-08-01',
      avatar: 'https://i.pravatar.cc/150?u=pat3',
      dob: '1990-01-15',
      gender: 'Female',
      address: '789 Sample Park',
      postcode: 'DM3 3CC',
      medicalSummary: 'Seeking second opinion on lymphoma treatment plan.',
    },
  ];

  readonly pendingSignups: User[] = [
    {
      id: 'pending-1',
      firstName: 'Michael',
      lastName: "O'Brien",
      email: 'michael.obrien@example.com',
      mobile: SAMPLE_PHONE.australia,
      role: 'doctor',
      country: 'Australia',
      city: 'Sydney',
      isVerified: false,
      isActive: false,
      createdAt: '2025-11-20',
      avatar: 'https://i.pravatar.cc/150?u=doc6',
    },
    {
      id: 'pending-2',
      firstName: 'Lisa',
      lastName: 'Brown',
      email: 'lisa.brown@example.com',
      mobile: '+44 7700 900002',
      role: 'patient',
      country: 'United Kingdom',
      city: 'Leeds',
      isVerified: false,
      isActive: false,
      createdAt: '2025-11-28',
      avatar: 'https://i.pravatar.cc/150?u=pat4',
    },
  ];

  readonly bookings: Booking[] = [
    {
      id: 'bk-1',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-06-05',
      time: '10:00',
      endTime: '10:30',
      type: 'first_visit',
      status: 'confirmed',
      amount: 250,
      currency: 'GBP',
      paymentStatus: 'paid',
      problemSummary: 'Recently diagnosed with Stage II breast cancer. Seeking treatment plan discussion.',
    },
    {
      id: 'bk-2',
      patientId: 'pat-2',
      patientName: 'David Williams',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-06-03',
      time: '14:00',
      endTime: '14:30',
      type: 'follow_up',
      status: 'confirmed',
      amount: 150,
      currency: 'GBP',
      paymentStatus: 'paid',
      problemSummary: 'Follow-up after chemotherapy cycle 4.',
    },
    {
      id: 'bk-6',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-06-12',
      time: '15:00',
      endTime: '15:30',
      type: 'follow_up',
      status: 'confirmed',
      amount: 150,
      currency: 'GBP',
      paymentStatus: 'paid',
      problemSummary: 'Review blood panel results and adjust care plan.',
    },
    {
      id: 'bk-3',
      patientId: 'pat-3',
      patientName: 'Priya Sharma',
      doctorId: 'doc-2',
      doctorName: 'Dr. Raj Patel',
      date: '2026-06-08',
      time: '09:30',
      endTime: '10:00',
      type: 'first_visit',
      status: 'pending_payment',
      amount: 8000,
      currency: 'INR',
      paymentStatus: 'pending',
      problemSummary: 'Second opinion on lymphoma radiotherapy plan.',
    },
    {
      id: 'bk-4',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      doctorId: 'doc-3',
      doctorName: 'Dr. Emily Chen',
      date: '2026-05-20',
      time: '11:00',
      endTime: '11:30',
      type: 'first_visit',
      status: 'completed',
      amount: 350,
      currency: 'USD',
      paymentStatus: 'paid',
      notes: 'Recommended additional blood panel. Patient to follow up in 4 weeks.',
    },
    {
      id: 'bk-5',
      patientId: 'pat-2',
      patientName: 'David Williams',
      doctorId: 'doc-4',
      doctorName: 'Dr. Ahmed Hassan',
      date: '2026-05-15',
      time: '16:00',
      endTime: '16:30',
      type: 'mdt',
      status: 'cancelled',
      amount: 1200,
      currency: 'AED',
      paymentStatus: 'refunded',
    },
  ];

  readonly teams: Team[] = [
    {
      id: 'team-1',
      name: 'London MDT — Breast Cancer',
      city: 'London',
      country: 'United Kingdom',
      doctorIds: ['doc-1', 'doc-2'],
      doctorNames: ['Dr. Sarah Mitchell', 'Dr. Raj Patel'],
      totalFee: 250,
      currency: 'GBP',
    },
    {
      id: 'team-2',
      name: 'Boston MDT — Haematology',
      city: 'Boston',
      country: 'United States',
      doctorIds: ['doc-3', 'doc-5'],
      doctorNames: ['Dr. Emily Chen', 'Dr. Anna Schmidt'],
      totalFee: 630,
      currency: 'USD',
    },
  ];

  readonly reviews: Review[] = [
    {
      id: 'rev-1',
      patientName: 'Emma Thompson',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      rating: 5,
      comment: 'Dr. Mitchell was incredibly thorough and compassionate. She explained everything clearly.',
      status: 'approved',
      createdAt: '2025-10-15',
    },
    {
      id: 'rev-2',
      patientName: 'David Williams',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      rating: 4,
      comment: 'Very knowledgeable doctor. Wait time was slightly longer than expected.',
      status: 'approved',
      createdAt: '2025-11-02',
    },
    {
      id: 'rev-3',
      patientName: 'Priya Sharma',
      doctorId: 'doc-2',
      doctorName: 'Dr. Raj Patel',
      rating: 5,
      comment: 'Excellent consultation. Highly recommend for radiotherapy opinions.',
      status: 'pending',
      createdAt: '2025-11-25',
    },
  ];

  readonly blogs: BlogPost[] = [
    {
      id: 'blog-1',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      title: 'Understanding Breast Cancer Staging',
      excerpt: 'A comprehensive guide to TNM staging and what it means for your treatment plan.',
      content: 'Breast cancer staging helps determine the extent of cancer in the body...',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=400&fit=crop',
      publishedAt: '2025-10-01',
      status: 'published',
    },
    {
      id: 'blog-2',
      doctorId: 'doc-2',
      doctorName: 'Dr. Raj Patel',
      title: 'Advances in Radiation Therapy 2025',
      excerpt: 'How IMRT and proton therapy are improving outcomes with fewer side effects.',
      content: 'Modern radiation therapy has evolved significantly...',
      image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&h=400&fit=crop',
      publishedAt: '2025-11-10',
      status: 'published',
    },
    {
      id: 'blog-3',
      doctorId: 'doc-3',
      doctorName: 'Dr. Emily Chen',
      title: 'Living Well During Chemotherapy',
      excerpt: 'Practical tips for managing side effects and maintaining quality of life.',
      content: 'Chemotherapy can be challenging, but there are many strategies...',
      image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800&h=400&fit=crop',
      publishedAt: '2025-11-20',
      status: 'published',
    },
  ];

  readonly payments: Payment[] = [
    {
      id: 'pay-1',
      bookingId: 'bk-1',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      amount: 250,
      currency: 'GBP',
      gbpAmount: 250,
      status: 'paid',
      date: '2026-06-01',
      method: 'Visa •••• 4242',
      description: 'First visit — Dr. Sarah Mitchell',
    },
    {
      id: 'pay-2',
      bookingId: 'bk-2',
      patientId: 'pat-2',
      patientName: 'David Williams',
      amount: 150,
      currency: 'GBP',
      gbpAmount: 150,
      status: 'paid',
      date: '2026-05-28',
      method: 'Mastercard •••• 5555',
      description: 'Follow-up — Dr. Sarah Mitchell',
    },
    {
      id: 'pay-3',
      bookingId: 'bk-5',
      patientId: 'pat-2',
      patientName: 'David Williams',
      amount: 1200,
      currency: 'AED',
      gbpAmount: 258,
      status: 'refunded',
      date: '2026-05-10',
      method: 'Visa •••• 4242',
      description: 'MDT consultation — Dr. Ahmed Hassan (cancelled)',
    },
    {
      id: 'pay-4',
      bookingId: 'bk-4',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      amount: 350,
      currency: 'USD',
      gbpAmount: 276,
      status: 'paid',
      date: '2026-05-18',
      method: 'Visa •••• 4242',
      description: 'First visit — Dr. Emily Chen',
    },
    {
      id: 'pay-5',
      bookingId: 'bk-1',
      patientId: 'pat-1',
      patientName: 'Emma Thompson',
      amount: 62.5,
      currency: 'GBP',
      gbpAmount: 62.5,
      status: 'partial_refund',
      date: '2026-05-25',
      method: 'Visa •••• 4242',
      description: 'Partial refund — rescheduled appointment',
    },
  ];

  readonly notifications: Notification[] = [
    {
      id: 'n-1',
      title: 'Appointment Reminder',
      message: 'Your consultation with Dr. Sarah Mitchell is tomorrow at 10:00 AM.',
      read: false,
      createdAt: '2026-06-04',
      type: 'info',
    },
    {
      id: 'n-2',
      title: 'Payment Confirmed',
      message: 'Payment of £250.00 for booking #BK-1 has been confirmed.',
      read: false,
      createdAt: '2026-06-01',
      type: 'success',
    },
    {
      id: 'n-3',
      title: 'Profile Update Approved',
      message: 'Your consultation fee change has been approved by admin.',
      read: true,
      createdAt: '2026-05-25',
      type: 'success',
    },
  ];

  readonly documents: Document[] = [
    {
      id: 'doc-file-1',
      title: 'Mammography Report',
      description: 'Latest mammography scan from Sample General Hospital',
      fileName: 'mammography_report_march2025.pdf',
      uploadedAt: '2026-06-01',
      bookingId: 'bk-1',
    },
    {
      id: 'doc-file-2',
      title: 'Blood Test Results',
      description: 'Full blood count and tumour markers',
      fileName: 'blood_test_results.pdf',
      uploadedAt: '2026-06-01',
      bookingId: 'bk-1',
    },
    {
      id: 'doc-file-3',
      title: 'CT Scan',
      description: 'Chest CT scan showing lung nodules',
      fileName: 'ct_scan_chest.dcm',
      uploadedAt: '2026-05-28',
      bookingId: 'bk-2',
    },
  ];

  readonly recordings: Recording[] = [
    {
      id: 'rec-1',
      bookingId: 'bk-4',
      patientName: 'Emma Thompson',
      doctorName: 'Dr. Emily Chen',
      date: '2026-05-20',
      duration: '28 min',
      expiresAt: '2026-08-18',
    },
    {
      id: 'rec-2',
      bookingId: 'bk-2',
      patientName: 'David Williams',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-05-10',
      duration: '30 min',
      expiresAt: '2026-08-08',
    },
    {
      id: 'rec-3',
      bookingId: 'bk-1',
      patientName: 'Emma Thompson',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-05-28',
      duration: '45 min',
      expiresAt: '2026-08-26',
    },
    {
      id: 'rec-4',
      bookingId: 'bk-6',
      patientName: 'Emma Thompson',
      doctorName: 'Dr. Sarah Mitchell',
      date: '2026-05-15',
      duration: '32 min',
      expiresAt: '2026-08-13',
    },
  ];

  readonly payouts: Payout[] = [
    {
      id: 'po-1',
      doctorId: 'doc-1',
      doctorName: 'Dr. Sarah Mitchell',
      amount: 4200,
      currency: 'GBP',
      gbpAmount: 4200,
      period: 'May 2026',
      status: 'pending',
      dueDate: '2026-06-10',
      bookingCount: 28,
    },
    {
      id: 'po-2',
      doctorId: 'doc-2',
      doctorName: 'Dr. Raj Patel',
      amount: 185000,
      currency: 'INR',
      gbpAmount: 1850,
      period: 'May 2026',
      status: 'pending',
      dueDate: '2026-06-10',
      bookingCount: 22,
    },
    {
      id: 'po-3',
      doctorId: 'doc-3',
      doctorName: 'Dr. Emily Chen',
      amount: 3100,
      currency: 'USD',
      gbpAmount: 2450,
      period: 'May 2026',
      status: 'paid',
      dueDate: '2026-06-10',
      paidDate: '2026-06-02',
      bookingCount: 15,
    },
    {
      id: 'po-4',
      doctorId: 'doc-4',
      doctorName: 'Dr. Ahmed Hassan',
      amount: 9600,
      currency: 'AED',
      gbpAmount: 2060,
      period: 'April 2026',
      status: 'paid',
      dueDate: '2026-05-10',
      paidDate: '2026-05-08',
      bookingCount: 12,
    },
  ];

  readonly auditLogs: AuditLog[] = [
    {
      id: 'audit-1',
      user: 'James Wilson (Admin)',
      action: 'Approved doctor profile',
      entity: 'Dr. Sarah Mitchell',
      timestamp: '2026-06-01 09:15:00',
      ip: '192.168.1.10',
    },
    {
      id: 'audit-2',
      user: 'Emma Thompson (Patient)',
      action: 'Created booking',
      entity: 'Booking #BK-1',
      timestamp: '2026-06-01 08:42:00',
      ip: '82.132.45.67',
    },
    {
      id: 'audit-3',
      user: 'Dr. Sarah Mitchell (Doctor)',
      action: 'Cancelled booking',
      entity: 'Booking #BK-5',
      timestamp: '2026-05-14 16:30:00',
      ip: '203.0.113.45',
    },
    {
      id: 'audit-4',
      user: 'James Wilson (Admin)',
      action: 'Approved review',
      entity: 'Review #REV-1',
      timestamp: '2026-05-12 11:00:00',
      ip: '192.168.1.10',
    },
    {
      id: 'audit-5',
      user: 'James Wilson (Admin)',
      action: 'Updated payout status',
      entity: 'Payout #PO-1',
      timestamp: '2026-05-10 14:22:00',
      ip: '192.168.1.10',
    },
    {
      id: 'audit-6',
      user: 'David Williams (Patient)',
      action: 'Updated profile',
      entity: 'Patient #PAT-2',
      timestamp: '2026-05-08 10:05:00',
      ip: '82.132.45.68',
    },
    {
      id: 'audit-7',
      user: 'Dr. Raj Patel (Doctor)',
      action: 'Created availability block',
      entity: 'Schedule #SCH-12',
      timestamp: '2026-05-05 17:40:00',
      ip: '203.0.113.46',
    },
  ];

  getDoctorById(id: string): Doctor | undefined {
    return this.doctors.find((d) => d.id === id);
  }

  getPatientById(id: string): Patient | undefined {
    return this.patients.find((p) => p.id === id);
  }

  getBookingById(id: string): Booking | undefined {
    return this.bookings.find((b) => b.id === id);
  }

  getBlogById(id: string): BlogPost | undefined {
    return this.blogs.find((b) => b.id === id);
  }

  private readonly availabilityStorageKey = 'doconnect-availability';

  getDoctorAvailability(doctorId: string): DoctorAvailability {
    const stored = this.loadStoredAvailability(doctorId);
    return stored ?? createDefaultAvailability(doctorId);
  }

  saveDoctorAvailability(availability: DoctorAvailability): void {
    const all = this.loadAllStoredAvailability();
    all[availability.doctorId] = availability;
    localStorage.setItem(this.availabilityStorageKey, JSON.stringify(all));
  }

  getAvailableSlots(doctorId: string): TimeSlot[] {
    const availability = this.getDoctorAvailability(doctorId);
    return generateAvailableSlots(availability, this.bookings);
  }

  private loadAllStoredAvailability(): Record<string, DoctorAvailability> {
    const raw = localStorage.getItem(this.availabilityStorageKey);
    if (!raw) return {};
    try {
      return JSON.parse(raw) as Record<string, DoctorAvailability>;
    } catch {
      return {};
    }
  }

  private loadStoredAvailability(doctorId: string): DoctorAvailability | null {
    const all = this.loadAllStoredAvailability();
    const stored = all[doctorId];
    if (!stored || !this.isValidAvailability(stored)) {
      return null;
    }
    return stored;
  }

  private isValidAvailability(value: DoctorAvailability): boolean {
    return (
      Array.isArray(value.weeklySchedule) &&
      value.weeklySchedule.length === 7 &&
      value.weeklySchedule.every(
        (day) =>
          typeof day.enabled === 'boolean' &&
          Array.isArray(day.windows) &&
          day.windows.length > 0 &&
          day.windows.every((w) => typeof w.start === 'string' && typeof w.end === 'string'),
      ) &&
      Array.isArray(value.blockedDates) &&
      typeof value.rules?.minNoticeHours === 'number' &&
      typeof value.rules?.maxBookingsPerDay === 'number'
    );
  }

  getDashboardStats(role: 'admin'): {
    doctors: number;
    patients: number;
    bookings: number;
    revenue: number;
    pendingApprovals: number;
    pendingReviews: number;
  };
  getDashboardStats(role: 'doctor'): {
    upcoming: number;
    patients: number;
    earnings: number;
    reviews: number;
  };
  getDashboardStats(role: 'patient' | string): {
    upcoming: number;
    completed: number;
    documents: number;
    spent: number;
  };
  getDashboardStats(role: string) {
    if (role === 'admin') {
      return {
        doctors: this.doctors.length,
        patients: this.patients.length,
        bookings: this.bookings.length,
        revenue: 28450,
        pendingApprovals: this.pendingSignups.length,
        pendingReviews: this.reviews.filter((r) => r.status === 'pending').length,
      };
    }
    if (role === 'doctor') {
      return {
        upcoming: this.bookings.filter((b) => b.status === 'confirmed').length,
        patients: this.patients.length,
        earnings: 12400,
        reviews: this.reviews.filter((r) => r.doctorId === 'doc-1').length,
      };
    }
    return {
      upcoming: this.bookings.filter((b) => b.patientId === 'pat-1' && b.status === 'confirmed').length,
      completed: this.bookings.filter((b) => b.patientId === 'pat-1' && b.status === 'completed').length,
      documents: this.documents.length,
      spent: 600,
    };
  }
}
