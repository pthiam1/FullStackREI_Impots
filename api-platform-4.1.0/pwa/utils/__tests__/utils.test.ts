import { getRegionName } from '../regions';
import { getDepartementName } from '../departements';

describe('Utils Tests', () => {
    describe('Regions Utils', () => {
        it('returns correct region name for known code', () => {
            expect(getRegionName('11')).toBe('Île-de-France');
            expect(getRegionName('93')).toBe("Provence-Alpes-Côte d'Azur");
        });

        it('returns fallback string for unknown code', () => {
            expect(getRegionName('999')).toBe('Région 999');
        });
    });

    describe('Departements Utils', () => {
        it('returns correct departement name for known code', () => {
            expect(getDepartementName('75')).toBe('Paris');
            expect(getDepartementName('13')).toBe('Bouches-du-Rhône');
        });

        it('returns fallback string for unknown code', () => {
            expect(getDepartementName('999')).toBe('Département 999');
        });
    });
});
