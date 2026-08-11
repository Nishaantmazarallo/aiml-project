import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the dashboard heading', () => {
    render(<App />);
    expect(screen.getByText('AI Placement Coach')).toBeTruthy();
  });

  it('switches to the resume analyzer view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Resume Analyzer' }));
    expect(screen.getByLabelText(/resume text/i)).toBeTruthy();
  });

  it('switches to the project ideas view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Project Ideas' }));
    expect(screen.getAllByText('Project Ideas').length).toBeGreaterThan(0);
  });
});
