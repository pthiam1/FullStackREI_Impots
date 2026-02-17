import { render, screen, fireEvent } from '@testing-library/react';
import CorrelationPage from '../../pages/correlation';
import '@testing-library/jest-dom';

// Mock du ScatterPlot
jest.mock('../../components/charts/ScatterPlot', () => {
    return function DummyScatter({ annee, departement, impot }: { annee: number, departement: string, impot: string }) {
        return <div data-testid="mock-scatter">{`Scatter: ${impot} ${annee} ${departement}`}</div>;
    };
});

describe('Page Integration - Corrélation', () => {
    it('updates scatter plot parameters', () => {
        render(<CorrelationPage />);

        expect(screen.getByText('Analyse de Corrélation')).toBeInTheDocument();
        // Default values: 2017, 76 (Seine-Maritime), TFPB
        expect(screen.getByTestId('mock-scatter')).toHaveTextContent('Scatter: TFPB 2017 76');

        // Changer le département
        const selectDept = screen.getByLabelText(/Département/i);
        fireEvent.change(selectDept, { target: { value: '75' } }); // Paris

        expect(screen.getByTestId('mock-scatter')).toHaveTextContent('Scatter: TFPB 2017 75');

        // Changer l'année
        const inputAnnee = screen.getByLabelText(/Année/i);
        fireEvent.change(inputAnnee, { target: { value: '2020' } });

        expect(screen.getByTestId('mock-scatter')).toHaveTextContent('Scatter: TFPB 2020 75');
    });
});
