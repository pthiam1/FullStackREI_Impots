import { render, screen, fireEvent } from '@testing-library/react'
import Sidebar from '../Sidebar'
import '@testing-library/jest-dom'

// Mock useRouter
jest.mock('next/router', () => ({
    useRouter: () => ({
        pathname: '/',
    }),
}))

describe('Sidebar Component', () => {
    it('renders the menu button', () => {
        render(<Sidebar />)
        const button = screen.getByLabelText('Menu')
        expect(button).toBeInTheDocument()
    })

    it('opens the menu when button is clicked', () => {
        render(<Sidebar />)
        const button = screen.getByLabelText('Menu')

        // Menu is initially closed (hidden off-screen or width 0)
        // In this component, it uses transform: translateX(-100%)

        // Click to open
        fireEvent.click(button)

        // Check if links are visible/rendered
        expect(screen.getByText('Impôts Locaux')).toBeInTheDocument()
        expect(screen.getByText('Accueil')).toBeInTheDocument()
        expect(screen.getByText('Évolution des taux')).toBeInTheDocument()
    })

    it('contains correct navigation links', () => {
        render(<Sidebar />)
        const button = screen.getByLabelText('Menu')
        fireEvent.click(button) // Open menu to access links

        const homeLink = screen.getByRole('link', { name: /Accueil/i })
        expect(homeLink).toHaveAttribute('href', '/')

        const serieLink = screen.getByRole('link', { name: /Évolution/i })
        expect(serieLink).toHaveAttribute('href', '/serie')

        const correlationLink = screen.getByRole('link', { name: /Corr.lation/i })
        expect(correlationLink).toHaveAttribute('href', '/correlation')

        const repartitionLink = screen.getByRole('link', { name: /R.partition/i })
        expect(repartitionLink).toHaveAttribute('href', '/repartition')
    })
})
