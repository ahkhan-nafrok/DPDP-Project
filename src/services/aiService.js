// src/services/aiService.js
// Mock AI service — simulates Flask endpoints (Groq + ChromaDB RAG).
// Replace with real api calls when AI service is running on port 5000 (via Java backend proxy).

function simulateDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const MOCK_RECOMMENDATIONS = {
  'Data Collection': [
    { priority: 'HIGH',   action_type: 'IMMEDIATE', description: 'Implement explicit opt-in consent mechanisms for all data collection points. Current implicit consent model does not meet DPDP Act Section 6 requirements.' },
    { priority: 'MEDIUM', action_type: 'PROCESS',   description: 'Establish a data minimisation policy to ensure only purpose-relevant data is collected. Document the lawful basis for each data element.' },
    { priority: 'LOW',    action_type: 'MONITORING', description: 'Schedule quarterly audits of data collection forms and APIs to detect scope creep and ensure continued compliance.' },
  ],
  'Data Storage': [
    { priority: 'HIGH',   action_type: 'TECHNICAL', description: 'Encrypt all personal data at rest using AES-256. Current storage configuration lacks field-level encryption for sensitive categories.' },
    { priority: 'HIGH',   action_type: 'IMMEDIATE', description: 'Define and enforce data retention schedules. Records older than the stated retention period must be securely erased within 30 days.' },
    { priority: 'MEDIUM', action_type: 'PROCESS',   description: 'Conduct a data inventory to map all storage locations including shadow IT and cloud backups. Unknown stores present significant regulatory risk.' },
  ],
  'Consent Management': [
    { priority: 'HIGH',   action_type: 'IMMEDIATE', description: 'Deploy a Consent Manager integration as required for Significant Data Fiduciaries under DPDP Act. Manual consent tracking is not audit-ready.' },
    { priority: 'MEDIUM', action_type: 'TECHNICAL', description: 'Implement granular consent dashboards allowing data principals to view, modify, and withdraw consent per purpose in real time.' },
    { priority: 'LOW',    action_type: 'TRAINING',  description: 'Train customer-facing teams on consent language requirements. Consent notices must be in plain language and available in 22 scheduled languages.' },
  ],
  'Data Breach': [
    { priority: 'HIGH',   action_type: 'IMMEDIATE', description: 'Activate breach response protocol. DPDP Act requires notification to the Data Protection Board within 72 hours of confirmed breach detection.' },
    { priority: 'HIGH',   action_type: 'TECHNICAL', description: 'Isolate affected systems and revoke compromised credentials. Engage forensic team to determine breach scope and root cause.' },
    { priority: 'MEDIUM', action_type: 'PROCESS',   description: 'Notify affected data principals with clear, plain-language communication as mandated by the Act. Document all notifications for regulatory audit.' },
  ],
  'Data Processing': [
    { priority: 'HIGH',   action_type: 'LEGAL',     description: 'Complete a Data Protection Impact Assessment (DPIA) for all high-risk processing activities before resuming operations.' },
    { priority: 'MEDIUM', action_type: 'TECHNICAL', description: 'Implement processing logs to ensure auditability. Every processing operation must be traceable to a lawful basis and consent record.' },
    { priority: 'LOW',    action_type: 'MONITORING', description: 'Schedule bi-annual processing activity reviews to detect purpose limitation violations and update records of processing activities.' },
  ],
  'Third Party Sharing': [
    { priority: 'HIGH',   action_type: 'LEGAL',     description: 'Review and update all data processing agreements with third parties. Each agreement must include DPDP Act compliance obligations and audit rights.' },
    { priority: 'MEDIUM', action_type: 'PROCESS',   description: 'Conduct due diligence on all third-party data processors. Maintain an up-to-date vendor register with compliance status for each.' },
    { priority: 'LOW',    action_type: 'TECHNICAL', description: 'Implement data transfer monitoring to detect unauthorised or out-of-scope sharing. Alert on anomalous data egress patterns.' },
  ],
};

const MOCK_DESCRIPTIONS = {
  'COMPLIANT': 'This compliance record has been assessed and meets all applicable requirements under the Digital Personal Data Protection Act 2023. All controls are in place and operating effectively. No immediate action is required; continue scheduled monitoring.',
  'NON_COMPLIANT': 'This compliance record has been assessed and critical gaps were identified. Immediate remediation is required to meet DPDP Act obligations. Failure to act may result in regulatory scrutiny and penalties up to ₹250 crore under Section 33.',
  'IN_PROGRESS': 'Remediation activities are underway for this compliance item. Progress is on track against the defined action plan. Ensure all evidence artifacts are captured for audit trail purposes before marking complete.',
  'PENDING': 'This compliance item is awaiting initial assessment. Assign a Data Protection Officer-approved reviewer and initiate the assessment within 5 business days per internal policy. Risk exposure is unknown until assessment is complete.',
};

export const aiService = {
  // POST /records/:id/ai/recommend
  async getRecommendations(record) {
    await simulateDelay(1800);
    // Simulate occasional failure (10% chance) to test retry logic
    if (Math.random() < 0.1) throw new Error('AI service temporarily unavailable.');
    const recs = MOCK_RECOMMENDATIONS[record.category] || MOCK_RECOMMENDATIONS['Data Processing'];
    return {
      recommendations: recs,
      generated_at: new Date().toISOString(),
      model_used: 'llama-3.3-70b-versatile',
      is_fallback: false,
      meta: { confidence: 0.87, tokens_used: 312, response_time_ms: 1243, cached: false },
    };
  },

  // POST /records/:id/ai/describe
  async getDescription(record) {
    await simulateDelay(1200);
    return {
      description: MOCK_DESCRIPTIONS[record.status] || MOCK_DESCRIPTIONS['PENDING'],
      generated_at: new Date().toISOString(),
      is_fallback: false,
    };
  },

  // GET /records/:id/ai/generate-report — SSE streaming (simulated)
  // Returns an object with a start() method and a cancel() method.
  streamReport(record, { onToken, onDone, onError }) {
    const fullReport = `DPDP ACT COMPLIANCE REPORT
Record: ${record.title}
Category: ${record.category}
Status: ${record.status}
Risk Score: ${record.riskScore}/100
Generated: ${new Date().toLocaleString()}

EXECUTIVE SUMMARY
This report provides a comprehensive assessment of compliance obligations under the Digital Personal Data Protection Act 2023 for the above-referenced matter. The current status of ${record.status} indicates ${record.status === 'COMPLIANT' ? 'satisfactory adherence to all applicable provisions' : 'remediation activity is required to achieve full compliance'}.

REGULATORY CONTEXT
The DPDP Act establishes a rights-based framework for the processing of digital personal data. As a Data Fiduciary, the organisation bears primary responsibility for lawful processing, implementing adequate security safeguards, and enabling data principal rights including access, correction, erasure, and nomination.

FINDINGS
1. ${record.category} controls have been evaluated against DPDP Act Sections 4–16 and relevant Board regulations.
2. Risk assessment score of ${record.riskScore}/100 reflects ${record.riskScore >= 70 ? 'high residual risk requiring urgent attention' : record.riskScore >= 40 ? 'moderate risk with identified control gaps' : 'low residual risk with minor improvement opportunities'}.
3. Due date of ${record.dueDate} must be met to avoid potential enforcement action.

RECOMMENDATIONS
${(MOCK_RECOMMENDATIONS[record.category] || MOCK_RECOMMENDATIONS['Data Processing']).map((r, i) => `${i + 1}. [${r.priority}] ${r.description}`).join('\n')}

CONCLUSION
Immediate action on HIGH priority items is essential. The Data Protection Officer should review this report, assign ownership for each recommendation, and track remediation progress through this Compliance Centre.`;

    const tokens = fullReport.split('');
    let i = 0;
    let cancelled = false;
    let timeoutId;

    function sendNext() {
      if (cancelled) return;
      if (i >= tokens.length) {
        onDone?.();
        return;
      }
      // Send 3-8 chars at a time to simulate token streaming
      const chunkSize = Math.floor(Math.random() * 6) + 3;
      const chunk = tokens.slice(i, i + chunkSize).join('');
      onToken?.(chunk);
      i += chunkSize;
      timeoutId = setTimeout(sendNext, 18);
    }

    return {
      start() { setTimeout(sendNext, 300); },
      cancel() {
        cancelled = true;
        clearTimeout(timeoutId);
      },
    };
  },

  // POST /ai/query — RAG-based question answering
  async query(question) {
    await simulateDelay(1500);
    const answers = {
      'penalty': 'Under DPDP Act Section 33, penalties can reach ₹250 crore for significant breaches. The Data Protection Board determines penalties based on nature, gravity, and duration of the breach.',
      'consent': 'Valid consent under DPDP Act must be free, specific, informed, unconditional, and unambiguous. It must be given through a clear affirmative action and can be withdrawn at any time.',
      'right': 'Data principals have the right to access information, correction, erasure, grievance redressal, and nomination under DPDP Act Sections 11–14.',
      'breach': 'Data breaches must be reported to the Data Protection Board as soon as possible. There is no fixed 72-hour window in the DPDP Act — the Board will specify timelines via regulations.',
      'default': `Based on the DPDP Act 2023 framework, your query about "${question}" relates to data principal rights and fiduciary obligations. The Act requires Data Fiduciaries to maintain transparency, implement security safeguards, and process data only for specified, lawful purposes.`,
    };

    const key = Object.keys(answers).find(k => question.toLowerCase().includes(k)) || 'default';
    return {
      answer: answers[key],
      sources: ['DPDP Act 2023, Chapter II', 'MeitY Data Protection Guidelines', 'Compliance Centre Knowledge Base'],
      generated_at: new Date().toISOString(),
      is_fallback: false,
    };
  },
};

export default aiService;