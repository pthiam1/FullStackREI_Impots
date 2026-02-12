import { render, screen, fireEvent } from '@testing-library/react';
import RepartitionPage from '../../pages/repartition';
import '@testing-library/jest-dom';

// Mock du PieChart
jest.mock('../../components/charts/PieChart', () => {
    return function DummyPie({ annee, impot }: { annee: number, impot: string }) {
        return <div data-testid="mock-pie">{`Pie: ${impot} ${annee}`}</div>;
    };
});

describe('Page Integration - Répartition', () => {
    it('updates pie chart parameters', () => {
        render(<RepartitionPage />);

        expect(screen.getByText('🗺️ Répartition Régionale')).toBeInTheDocument();
        expect(screen.getByTestId('mock-pie')).toHaveTextContent('Pie: TFPB 2022');

        // Changer l'année
        const inputAnnee = screen.getByLabelText(/Année/i);
        fireEvent.change(inputAnnee, { target: { value: '2019' } });

        expect(screen.getByTestId('mock-pie')).toHaveTextContent('Pie: TFPB 2019');

        // Changer l'impôt
        const selectImpot = screen.getByLabelText(/Type d'impôt/i);
        fireEvent.change(selectImpot, { target: { value: 'CFE' } });

        expect(screen.getByTestId('mock-pie')).toHaveTextContent('Pie: CFE 2019');
    });
});
