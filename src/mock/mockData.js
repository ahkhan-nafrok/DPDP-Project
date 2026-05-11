// ─────────────────────────────────────────────────────────
//  MOCK DATA  —  Remove this file once the backend is ready
//  All data here simulates what the Spring Boot API returns
// ─────────────────────────────────────────────────────────

export const MOCK_USERS = [
  { id: 1, email: 'admin@dpdp.com',   password: 'admin123',   name: 'Arjun Mehta',  role: 'ADMIN',   token: 'mock-jwt-admin-token-12345'  },
  { id: 2, email: 'manager@dpdp.com', password: 'manager123', name: 'Priya Sharma', role: 'MANAGER', token: 'mock-jwt-manager-token-67890' },
  { id: 3, email: 'viewer@dpdp.com',  password: 'viewer123',  name: 'Rohit Singh',  role: 'VIEWER',  token: 'mock-jwt-viewer-token-54321'  },
];

export const MOCK_RECORDS_DATA = [
  { id: 1,  title: 'User Consent Policy Framework',          description: 'Establish and document comprehensive user consent mechanisms for all data collection activities across digital and physical channels.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 18, dueDate: '2026-07-31', createdAt: '2026-01-10T09:00:00Z', updatedAt: '2026-03-15T11:30:00Z' },
  { id: 2,  title: 'Employee Data Processing Audit',         description: 'Review and document all employee personal data processing activities to ensure full DPDP Act compliance across HR systems.', status: 'IN_PROGRESS',   category: 'Data Processing',     riskScore: 45, dueDate: '2026-05-30', createdAt: '2026-01-20T10:15:00Z', updatedAt: '2026-04-01T16:45:00Z' },
  { id: 3,  title: 'Third-Party Vendor Data Agreements',     description: 'Review and update data sharing agreements with all third-party vendors to include DPDP Act compliance clauses and obligations.', status: 'NON_COMPLIANT', category: 'Third Party Sharing',  riskScore: 82, dueDate: '2026-04-30', createdAt: '2026-02-01T08:30:00Z', updatedAt: '2026-04-05T09:20:00Z' },
  { id: 4,  title: 'Data Breach Response Protocol',          description: 'Establish and test a comprehensive data breach notification and response protocol as mandated under Section 8 of the DPDP Act.', status: 'PENDING',       category: 'Data Breach',         riskScore: 71, dueDate: '2026-06-15', createdAt: '2026-02-10T14:00:00Z', updatedAt: '2026-02-10T14:00:00Z' },
  { id: 5,  title: 'Customer Data Inventory Mapping',        description: 'Complete inventory of all customer personal data assets including collection points, storage locations, processing purposes, and retention periods.', status: 'COMPLIANT',     category: 'Data Collection',     riskScore: 30, dueDate: '2026-08-01', createdAt: '2026-01-05T11:00:00Z', updatedAt: '2026-03-20T10:00:00Z' },
  { id: 6,  title: 'Cloud Storage Compliance Review',        description: 'Evaluate cloud storage providers for DPDP Act compliance including data localisation requirements and cross-border transfer restrictions.', status: 'IN_PROGRESS',   category: 'Data Storage',        riskScore: 55, dueDate: '2026-05-15', createdAt: '2026-02-15T09:45:00Z', updatedAt: '2026-04-08T15:30:00Z' },
  { id: 7,  title: 'Marketing Consent Withdrawal Process',   description: 'Implement and test user consent withdrawal mechanisms for all marketing communications with 72-hour processing SLA.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 15, dueDate: '2026-09-30', createdAt: '2026-01-25T12:00:00Z', updatedAt: '2026-03-10T13:00:00Z' },
  { id: 8,  title: 'Children Data Protection Measures',      description: 'Implement age verification and parental consent mechanisms for users under 18 years as required under Section 9 of the DPDP Act.', status: 'NON_COMPLIANT', category: 'Data Collection',     riskScore: 91, dueDate: '2026-04-20', createdAt: '2026-03-01T08:00:00Z', updatedAt: '2026-04-06T10:00:00Z' },
  { id: 9,  title: 'Data Retention Policy Update',           description: 'Update data retention schedules to comply with DPDP Act requirements including mandatory deletion timelines for inactive accounts.', status: 'IN_PROGRESS',   category: 'Data Storage',        riskScore: 42, dueDate: '2026-06-01', createdAt: '2026-02-20T15:00:00Z', updatedAt: '2026-04-03T11:45:00Z' },
  { id: 10, title: 'Significant Data Fiduciary Assessment',  description: 'Self-assessment and documentation for potential designation as Significant Data Fiduciary under the DPDP Act, including enhanced obligations.', status: 'PENDING',       category: 'Data Processing',     riskScore: 65, dueDate: '2026-07-15', createdAt: '2026-03-05T10:30:00Z', updatedAt: '2026-03-05T10:30:00Z' },
  { id: 11, title: 'Cookie Policy Overhaul',                 description: 'Redesign cookie consent banner and underlying policy to meet explicit, informed consent requirements under the DPDP framework.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 20, dueDate: '2026-10-01', createdAt: '2026-01-18T09:00:00Z', updatedAt: '2026-03-25T16:00:00Z' },
  { id: 12, title: 'HR Payroll Data Processor Agreement',    description: 'Establish formal data processor agreement with payroll service provider covering sensitive employee financial and personal data.', status: 'IN_PROGRESS',   category: 'Third Party Sharing',  riskScore: 58, dueDate: '2026-05-20', createdAt: '2026-02-28T14:15:00Z', updatedAt: '2026-04-07T12:00:00Z' },
  { id: 13, title: 'Mobile App Privacy Controls',            description: 'Implement granular privacy controls in mobile application allowing users to manage personal data sharing preferences at category level.', status: 'NON_COMPLIANT', category: 'Data Collection',     riskScore: 76, dueDate: '2026-04-25', createdAt: '2026-03-10T11:00:00Z', updatedAt: '2026-04-04T09:30:00Z' },
  { id: 14, title: 'Data Localisation Compliance Audit',     description: 'Audit all cross-border data transfer mechanisms and implement localisation measures for sensitive personal data categories.', status: 'PENDING',       category: 'Data Storage',        riskScore: 68, dueDate: '2026-06-30', createdAt: '2026-03-15T16:00:00Z', updatedAt: '2026-03-15T16:00:00Z' },
  { id: 15, title: 'DPO Appointment and Documentation',      description: 'Appoint a qualified Data Protection Officer and document responsibilities, authority, and contact information for regulatory reporting.', status: 'COMPLIANT',     category: 'Data Processing',     riskScore: 10, dueDate: '2026-12-31', createdAt: '2026-01-08T08:00:00Z', updatedAt: '2026-02-15T10:00:00Z' },
  { id: 16, title: 'Website Privacy Notice Update',          description: 'Update the public-facing privacy notice to reflect all DPDP Act requirements in clear, plain language accessible to all users.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 12, dueDate: '2026-08-15', createdAt: '2026-01-22T09:30:00Z', updatedAt: '2026-03-01T11:00:00Z' },
  { id: 17, title: 'CRM Customer Data Cleansing',            description: 'Remove outdated and unnecessary personal data from CRM system to comply with data minimisation and purpose limitation principles.', status: 'IN_PROGRESS',   category: 'Data Storage',        riskScore: 38, dueDate: '2026-05-31', createdAt: '2026-02-25T13:00:00Z', updatedAt: '2026-04-02T14:00:00Z' },
  { id: 18, title: 'Analytics Platform Data Review',         description: 'Review and restrict personal data flowing into analytics platforms; implement data anonymisation and pseudonymisation where required.', status: 'NON_COMPLIANT', category: 'Data Processing',     riskScore: 79, dueDate: '2026-04-28', createdAt: '2026-03-12T10:00:00Z', updatedAt: '2026-04-05T15:30:00Z' },
  { id: 19, title: 'Incident Response Team Training',        description: 'Conduct mandatory DPDP Act compliance training for the data breach incident response team covering notification timelines.', status: 'PENDING',       category: 'Data Breach',         riskScore: 55, dueDate: '2026-06-20', createdAt: '2026-03-20T09:00:00Z', updatedAt: '2026-03-20T09:00:00Z' },
  { id: 20, title: 'E-commerce Checkout Consent Flow',       description: 'Redesign e-commerce checkout to include explicit data usage consent, purpose disclosure, and marketing opt-in mechanisms.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 25, dueDate: '2026-07-01', createdAt: '2026-01-30T11:00:00Z', updatedAt: '2026-03-22T13:00:00Z' },
  { id: 21, title: 'API Data Exposure Assessment',           description: 'Security assessment of all public and private APIs for exposure of personal data, authentication gaps, and authorisation failures.', status: 'IN_PROGRESS',   category: 'Data Collection',     riskScore: 62, dueDate: '2026-05-25', createdAt: '2026-03-01T14:00:00Z', updatedAt: '2026-04-06T16:00:00Z' },
  { id: 22, title: 'Biometric Data Processing Policy',       description: 'Establish special category data handling policy for biometric data collected for employee and customer authentication purposes.', status: 'NON_COMPLIANT', category: 'Data Processing',     riskScore: 88, dueDate: '2026-04-15', createdAt: '2026-03-08T08:30:00Z', updatedAt: '2026-04-03T09:00:00Z' },
  { id: 23, title: 'Data Principal Rights Portal',           description: 'Develop and launch a self-service portal for users to exercise DPDP Act rights: access, correction, erasure, and nomination of nominee.', status: 'IN_PROGRESS',   category: 'Consent Management',  riskScore: 48, dueDate: '2026-07-31', createdAt: '2026-02-15T10:00:00Z', updatedAt: '2026-04-08T11:00:00Z' },
  { id: 24, title: 'Supply Chain Data Mapping',              description: 'Map all personal data flows across the supply chain ecosystem including suppliers, distributors, and logistics partners.', status: 'PENDING',       category: 'Third Party Sharing',  riskScore: 72, dueDate: '2026-08-15', createdAt: '2026-03-25T09:00:00Z', updatedAt: '2026-03-25T09:00:00Z' },
  { id: 25, title: 'Healthcare Data Special Controls',       description: 'Implement enhanced access controls, encryption-at-rest, and audit logging for health-related personal data under special category provisions.', status: 'COMPLIANT',     category: 'Data Storage',        riskScore: 28, dueDate: '2026-09-01', createdAt: '2026-01-12T10:00:00Z', updatedAt: '2026-03-18T14:00:00Z' },
  { id: 26, title: 'Email Marketing Preference Centre',      description: 'Launch a self-service email preference centre with granular consent options per communication category and frequency.', status: 'COMPLIANT',     category: 'Consent Management',  riskScore: 15, dueDate: '2026-10-15', createdAt: '2026-01-28T11:00:00Z', updatedAt: '2026-03-05T10:00:00Z' },
  { id: 27, title: 'Legacy System Data Audit',               description: 'Audit personal data stored in legacy mainframe systems; identify data requiring deletion, migration, or enhanced protection measures.', status: 'NON_COMPLIANT', category: 'Data Storage',        riskScore: 83, dueDate: '2026-04-22', createdAt: '2026-03-03T15:00:00Z', updatedAt: '2026-04-07T14:30:00Z' },
  { id: 28, title: 'DPDP Act Board Awareness Programme',     description: 'Conduct board-level awareness sessions on DPDP Act obligations, potential penalties up to ₹250 crore, and organisational risk posture.', status: 'PENDING',       category: 'Data Processing',     riskScore: 35, dueDate: '2026-05-30', createdAt: '2026-03-22T09:00:00Z', updatedAt: '2026-03-22T09:00:00Z' },
  { id: 29, title: 'IoT Device Data Collection Review',      description: 'Review and document personal data collected by all IoT devices deployed in customer-facing environments and manufacturing plants.', status: 'IN_PROGRESS',   category: 'Data Collection',     riskScore: 59, dueDate: '2026-06-15', createdAt: '2026-02-22T13:00:00Z', updatedAt: '2026-04-04T10:30:00Z' },
  { id: 30, title: 'Annual DPDP Compliance Audit',           description: 'Comprehensive annual compliance audit covering all DPDP Act obligations with submission of audit report to the Data Protection Board.', status: 'PENDING',       category: 'Data Processing',     riskScore: 50, dueDate: '2026-12-31', createdAt: '2026-04-01T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z' },
];

// ─── Stats computed from a set of records ─────────────────────────────────────
// NOTE: byMonth is NOT computed here — it is computed dynamically in
// recordService.getStats() using actual record createdAt dates + the chosen period.
export function computeStats(records) {
  const byStatus = records.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const byCategory = records.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});

  const avgRiskScore = records.length
    ? Math.round(records.reduce((s, r) => s + (r.riskScore || 0), 0) / records.length)
    : 0;

  return {
    total:        records.length,
    compliant:    byStatus['COMPLIANT']     || 0,
    nonCompliant: byStatus['NON_COMPLIANT'] || 0,
    inProgress:   byStatus['IN_PROGRESS']   || 0,
    pending:      byStatus['PENDING']       || 0,
    byStatus,
    byCategory,
    avgRiskScore,
  };
}