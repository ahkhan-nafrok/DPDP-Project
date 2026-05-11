// src/pages/CreateEditFormPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import recordService from '../services/recordService';

const STATUS_OPTIONS  = ['PENDING', 'IN_PROGRESS', 'COMPLIANT', 'NON_COMPLIANT'];
const CATEGORY_OPTIONS = [
  'Data Collection', 'Data Storage', 'Data Processing',
  'Data Breach', 'Consent Management', 'Third Party Sharing',
];
const STATUS_LABELS = {
  PENDING: 'Pending', IN_PROGRESS: 'In Progress',
  COMPLIANT: 'Compliant', NON_COMPLIANT: 'Non-Compliant',
};

const EMPTY_FORM = {
  title: '', description: '', status: 'PENDING',
  category: '', riskScore: '', dueDate: '', assignedTo: '',
};

function validate(form) {
  const errors = {};
  if (!form.title.trim())                errors.title    = 'Title is required.';
  if (form.title.trim().length > 200)    errors.title    = 'Title must be under 200 characters.';
  if (!form.category)                    errors.category = 'Please select a category.';
  if (form.riskScore !== '' && (isNaN(Number(form.riskScore)) || Number(form.riskScore) < 0 || Number(form.riskScore) > 100)) {
    errors.riskScore = 'Risk score must be 0–100.';
  }
  return errors;
}

function FormField({ label, name, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition min-h-[44px] ${
    hasError ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'
  }`;

export default function CreateEditFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    recordService.getById(id)
      .then(r => {
        setForm({
          title:      r.title || '',
          description: r.description || '',
          status:     r.status || 'PENDING',
          category:   r.category || '',
          riskScore:  r.riskScore?.toString() || '',
          dueDate:    r.dueDate ? r.dueDate.slice(0, 10) : '',
          assignedTo: r.assignedTo || '',
        });
      })
      .catch(() => navigate('/records'))
      .finally(() => setLoadingRecord(false));
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll to first error
      document.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit) {
        await recordService.update(id, form);
        navigate(`/records/${id}`);
      } else {
        const created = await recordService.create(form);
        navigate(`/records/${created.id}`);
      }
    } catch (err) {
      setErrors({ submit: err.message || 'Something went wrong. Please try again.' });
      setSubmitting(false);
    }
  };

  if (loadingRecord) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="h-8 bg-gray-100 rounded-xl w-48 mb-6 animate-pulse" />
        <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 bg-gray-100 rounded w-24" />
              <div className="h-12 bg-gray-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#1B4F8A] transition-colors mb-3"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? 'Edit Compliance Record' : 'New Compliance Record'}
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {isEdit ? 'Update the details for this compliance item.' : 'Create a new DPDP compliance tracking record.'}
        </p>
      </div>

      {/* Global error */}
      {errors.submit && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-5 mb-5">
          <h2 className="text-sm font-bold text-gray-700 pb-3 border-b border-gray-100">Basic Information</h2>

          <FormField label="Title" name="title" required error={errors.title}>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Q3 Consent Mechanism Audit"
              maxLength={200}
              data-error={errors.title ? true : undefined}
              className={inputClass(errors.title)}
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-300">{form.title.length}/200</span>
            </div>
          </FormField>

          <FormField label="Description" name="description" error={errors.description}>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the compliance obligation, scope, and context…"
              className={`${inputClass(false)} resize-none`}
            />
          </FormField>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-5 mb-5">
          <h2 className="text-sm font-bold text-gray-700 pb-3 border-b border-gray-100">Classification</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField label="Category" name="category" required error={errors.category}>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass(errors.category)}
              >
                <option value="">Select a category…</option>
                {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>

            <FormField label="Status" name="status" required error={errors.status}>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass(false)}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </FormField>

            <FormField label="Risk Score (0–100)" name="riskScore" error={errors.riskScore}>
              <div className="relative">
                <input
                  type="number"
                  name="riskScore"
                  value={form.riskScore}
                  onChange={handleChange}
                  placeholder="e.g. 65"
                  min="0"
                  max="100"
                  className={inputClass(errors.riskScore)}
                />
                {form.riskScore !== '' && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className={`text-xs font-semibold ${
                      Number(form.riskScore) >= 70 ? 'text-red-500' :
                      Number(form.riskScore) >= 40 ? 'text-amber-500' : 'text-emerald-500'
                    }`}>
                      {Number(form.riskScore) >= 70 ? 'HIGH' : Number(form.riskScore) >= 40 ? 'MED' : 'LOW'}
                    </span>
                  </div>
                )}
              </div>
            </FormField>

            <FormField label="Due Date" name="dueDate" error={errors.dueDate}>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className={inputClass(errors.dueDate)}
              />
            </FormField>

            <FormField label="Assigned To" name="assignedTo" error={errors.assignedTo}>
              <input
                type="text"
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                placeholder="e.g. Priya Sharma"
                className={inputClass(false)}
              />
            </FormField>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#1B4F8A] text-white text-sm font-bold rounded-xl hover:bg-[#163d6b] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] transition-all min-h-[44px]"
          >
            {submitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                {isEdit ? 'Saving…' : 'Creating…'}
              </>
            ) : (
              isEdit ? 'Save Changes' : 'Create Record'
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 sm:flex-initial px-8 py-3 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors min-h-[44px]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}