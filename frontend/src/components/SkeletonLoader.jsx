import React from 'react';

export const CardSkeleton = () => (
  <div className="card skeleton-card">
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <div className="skeleton" style={{ width: '80px', height: '22px', borderRadius: '9999px' }} />
        <div className="skeleton" style={{ width: '90px', height: '22px', borderRadius: '9999px' }} />
      </div>
      <div className="skeleton" style={{ width: '85%', height: '20px', marginBottom: '0.5rem' }} />
      <div className="skeleton" style={{ width: '100%', height: '14px', marginBottom: '0.35rem' }} />
      <div className="skeleton" style={{ width: '65%', height: '14px', marginBottom: '0.75rem' }} />
      <div className="skeleton" style={{ width: '120px', height: '14px' }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
      <div className="skeleton" style={{ width: '60px', height: '28px', borderRadius: 'var(--radius-sm)' }} />
      <div className="skeleton" style={{ width: '80px', height: '28px', borderRadius: 'var(--radius-sm)' }} />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="table-container">
    <table className="custom-table">
      <thead>
        <tr>
          <th><div className="skeleton" style={{ width: '60px', height: '14px' }} /></th>
          <th><div className="skeleton" style={{ width: '70px', height: '14px' }} /></th>
          <th><div className="skeleton" style={{ width: '120px', height: '14px' }} /></th>
          <th><div className="skeleton" style={{ width: '60px', height: '14px' }} /></th>
          <th><div className="skeleton" style={{ width: '40px', height: '14px' }} /></th>
          <th><div className="skeleton" style={{ width: '60px', height: '14px' }} /></th>
          <th style={{ textAlign: 'right' }}><div className="skeleton" style={{ width: '50px', height: '14px', marginLeft: 'auto' }} /></th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <tr key={i}>
            <td><div className="skeleton" style={{ width: '80px', height: '20px', borderRadius: '9999px' }} /></td>
            <td><div className="skeleton" style={{ width: '75px', height: '20px', borderRadius: '9999px' }} /></td>
            <td>
              <div className="skeleton" style={{ width: '160px', height: '16px', marginBottom: '4px' }} />
              <div className="skeleton" style={{ width: '90px', height: '12px' }} />
            </td>
            <td><div className="skeleton" style={{ width: '65px', height: '18px', borderRadius: '9999px' }} /></td>
            <td><div className="skeleton" style={{ width: '30px', height: '16px' }} /></td>
            <td><div className="skeleton" style={{ width: '70px', height: '14px' }} /></td>
            <td style={{ textAlign: 'right' }}>
              <div className="skeleton" style={{ width: '65px', height: '26px', borderRadius: 'var(--radius-sm)', marginLeft: 'auto' }} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const DetailSkeleton = () => (
  <div style={{ maxWidth: '900px', margin: '0 auto' }}>
    <div className="skeleton" style={{ width: '70px', height: '32px', marginBottom: '1.25rem', borderRadius: 'var(--radius-sm)' }} />
    <div className="card" style={{ marginBottom: '1.5rem', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <div className="skeleton" style={{ width: '90px', height: '24px', borderRadius: '9999px' }} />
        <div className="skeleton" style={{ width: '100px', height: '24px', borderRadius: '9999px' }} />
        <div className="skeleton" style={{ width: '110px', height: '24px', borderRadius: '9999px' }} />
      </div>
      <div className="skeleton" style={{ width: '75%', height: '32px', marginBottom: '1rem' }} />
      <div className="skeleton" style={{ width: '50%', height: '16px', marginBottom: '1.5rem' }} />
      <div className="skeleton" style={{ width: '100%', height: '100px', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)' }} />
      <div className="skeleton" style={{ width: '100%', height: '240px', borderRadius: 'var(--radius-lg)' }} />
    </div>
  </div>
);
