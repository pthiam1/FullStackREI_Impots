import { render, screen, fireEvent } from '@testing-library/react';
import SeriePage from '../../pages/serie';
import '@testing-library/jest-dom';

// Mock du graphique car HTMLCanvasElement n'est pas supporté par défaut dans JSDOM sans config lourde
jest.mock('../../components/charts/TimeSeriesChart', () => {
    return function DummyChart({ anneeDebut, anneeFin, impot }: { anneeDebut: number, anneeFin: number, impot: string }) {
        return <div data-testid="mock-chart">{`Chart: ${impot} ${anneeDebut}-${anneeFin}`}</div>;
    };
});

describe('Page Integration - Série Temporelle', () => {
    it('updates chart parameters when inputs change', () => {
        render(<SeriePage />);

        // Vérifier l'état initial
        expect(screen.getByText('Analyse des Taux d\'Imposition')).toBeInTheDocument();
        expect(screen.getByTestId('mock-chart')).toHaveTextContent('Chart: TFPB 2017-2022');

        // Changer le type d'impôt
        // Note: getByLabelText cherche le label associé à l'input/select
        const selectImpot = screen.getByLabelText(/Type d'impôt/i);
        fireEvent.change(selectImpot, { target: { value: 'TH' } });

        // Vérifier que le graphique a reçu la nouvelle prop
        expect(screen.getByTestId('mock-chart')).toHaveTextContent('Chart: TH 2017-2022');

        // Changer l'année de début
        const inputDebut = screen.getByLabelText(/Année de début/i);
        fireEvent.change(inputDebut, { target: { value: '2019' } });

        expect(screen.getByTestId('mock-chart')).toHaveTextContent('Chart: TH 2019-2022');
    });
});
