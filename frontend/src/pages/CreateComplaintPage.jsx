import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../api/complaints';
import {
  PlusCircle,
  Upload,
  X,
  ArrowLeft,
  Info,
  Sparkles,
  MapPin,
  FileText,
  Camera,
  Layers,
  Construction,
  Trash2,
  Droplet,
  Zap,
  HelpCircle,
  Check,
} from 'lucide-react';

const CATEGORIES = [
  { value: 'Road', label: 'Road & Potholes', desc: 'Potholes, broken asphalt, traffic hazards', icon: Construction },
  { value: 'Garbage', label: 'Sanitation & Waste', desc: 'Uncollected trash, illegal dumping, litter', icon: Trash2 },
  { value: 'Water', label: 'Water & Drainage', desc: 'Pipeline leakage, sewage overflow, contamination', icon: Droplet },
  { value: 'Electricity', label: 'Power & Lighting', desc: 'Broken streetlamps, exposed wires, outages', icon: Zap },
  { value: 'Other', label: 'Other Civic Defect', desc: 'Public parks, stray animals, general defects', icon: HelpCircle },
];

const CreateComplaintPage = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Road');
  const [area, setArea] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !category || !area.trim()) {
      setError('Please fill in all required fields marked with an asterisk (*).');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('area', area.trim());
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await createComplaint(formData);
      if (res.data?._id) {
        navigate(`/complaints/${res.data._id}`);
      } else {
        navigate('/my-complaints');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-secondary btn-sm"
        style={{ marginBottom: '1.25rem' }}
        aria-label="Back"
      >
        <ArrowLeft size={14} />
        <span>Back</span>
      </button>

      <div className="card" style={{ padding: '2.25rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.35rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-900)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PlusCircle size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary-950)', letterSpacing: '-0.025em' }}>
                File a Public Grievance
              </h1>
            </div>
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.925rem', lineHeight: 1.5 }}>
            Submit municipal defects or safety hazards directly to municipal authorities for algorithmic triage and repair.
          </p>
        </div>

        {/* Civic Guidance Callout */}
        <div
          style={{
            backgroundColor: 'var(--color-primary-50)',
            border: '1px solid var(--color-accent-border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.875rem 1.125rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            fontSize: '0.8125rem',
            color: 'var(--color-primary-900)',
            lineHeight: 1.5,
          }}
        >
          <Info size={18} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <span>
            <strong>Transparency Notice:</strong> Registered grievances are publicly indexed to allow residents in your area to upvote and verify completed field repairs.
          </span>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Section 1: Classification & Category Selector */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">
              <span>Select Grievance Category <span style={{ color: '#dc2626' }}>*</span></span>
            </label>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '0.625rem',
                marginTop: '0.5rem',
              }}
            >
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.value;
                return (
                  <div
                    key={cat.value}
                    onClick={() => setCategory(cat.value)}
                    style={{
                      padding: '0.875rem 0.625rem',
                      borderRadius: 'var(--radius-md)',
                      border: `2px solid ${isSelected ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      backgroundColor: isSelected ? 'var(--color-primary-50)' : 'var(--color-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: '0.35rem',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: isSelected ? 'var(--color-primary-900)' : 'var(--color-surface-subtle)',
                        color: isSelected ? '#ffffff' : 'var(--color-text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={16} />
                    </div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
                      {cat.label.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Hidden native select for accessibility & form compatibility */}
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ display: 'none' }}
              aria-label="Category Selection"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Section 2: Title & Locality */}
          <div className="form-group">
            <label className="form-label">
              <span>Issue Title <span style={{ color: '#dc2626' }}>*</span></span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 400 }}>
                {title.length}/150
              </span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Deep hazardous potholes on Main Boulevard near Metro Gate 2"
              value={title}
              maxLength={150}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>Locality / Sector / Street Address <span style={{ color: '#dc2626' }}>*</span></span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Sector G-9/4, Street 12, Main Market"
              value={area}
              maxLength={100}
              onChange={(e) => setArea(e.target.value)}
              required
            />
          </div>

          {/* Section 3: Detailed Description */}
          <div className="form-group">
            <label className="form-label">
              <span>Detailed Description & Safety Impact <span style={{ color: '#dc2626' }}>*</span></span>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: description.length > 1800 ? '#b91c1c' : 'var(--color-text-subtle)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {description.length} / 2000
              </span>
            </label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Provide exact landmark references, approximate depth or severity of the defect, duration of the issue, and any safety hazards to pedestrians or traffic..."
              value={description}
              maxLength={2000}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Section 4: Photo Evidence Dropzone */}
          <div className="form-group">
            <label className="form-label">
              <span>Photographic Evidence</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 400 }}>
                Optional (PNG, JPG up to 5MB)
              </span>
            </label>

            {previewUrl ? (
              <div
                style={{
                  position: 'relative',
                  width: 'fit-content',
                  marginTop: '0.5rem',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '1px solid var(--color-border)',
                }}
              >
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  style={{
                    maxWidth: '340px',
                    maxHeight: '220px',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(15, 23, 42, 0.85)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    width: '26px',
                    height: '26px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                  }}
                  title="Remove uploaded image"
                  aria-label="Remove image"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem 1.5rem',
                  border: '2px dashed var(--color-border-strong)',
                  borderRadius: 'var(--radius-lg)',
                  cursor: 'pointer',
                  backgroundColor: 'var(--color-surface-subtle)',
                  transition: 'border-color 0.15s ease, background-color 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary-600)',
                    marginBottom: '0.625rem',
                  }}
                >
                  <Camera size={22} />
                </div>
                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-main)', fontWeight: 700 }}>
                  Click to attach photo or drag file here
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', marginTop: '0.2rem' }}>
                  High-resolution photo helps officers dispatch the correct repair crew
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          {/* Form Actions */}
          <div
            style={{
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              {submitting ? 'Registering Grievance...' : 'Submit Official Grievance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateComplaintPage;
