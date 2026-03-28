/**
 * E2E: same loan scenario as `tests/unit/utils/PMT.spec.ts` — $30,000, 10% APR,
 * monthly, 24 periods (Excel PMT(0.1/12, 24, 30000) ≈ −1384.35).
 * Assertions use the UI amounts (whole dollars via `ceilToDollars`): 1385 / 33240.
 *
 * Run backend (`npm run backend`, port 5010) and the Vite app (`npm run dev`) first.
 * Selectors need `includeShadowDom` in `cypress.config.js` — the UI is inside `<valiant-app>`.
 */
describe('Loan repayment calculator', () => {
  it('shows repayments for a basic scenario', () => {
    cy.visit('/')

    cy.get('[name="loanPurpose"]', { timeout: 10000 }).should('be.visible')

    cy.get('[name="loanPurpose"]').select('general')
    cy.get('[name="repaymentFrequency"]').select('12')
    cy.get('[name="loanTermMonths"]').select('24')
    cy.get('[name="loanAmount"]').clear()
    cy.get('[name="loanAmount"]').type('30000')
    cy.get('[name="loanAmount"]').blur()

    cy.contains('h2', 'Repayment details').should('be.visible')

    cy.contains('dt', 'Repayment (monthly)').parent().within(() => {
      cy.get('dd').invoke('text').then((text) => {
        expect(parseInt(text.replace(/\D/g, ''), 10)).to.equal(1385)
      })
    })

    cy.contains('dt', 'Total repayment').parent().within(() => {
      cy.get('dd').invoke('text').then((text) => {
        expect(parseInt(text.replace(/\D/g, ''), 10)).to.equal(33240)
      })
    })
  })

  it('shows loan amount validation below min in the results panel', () => {
    cy.visit('/')

    cy.get('[name="loanPurpose"]', { timeout: 10000 }).should('be.visible')

    cy.get('[name="loanPurpose"]').select('general')
    cy.get('[name="repaymentFrequency"]').select('12')
    cy.get('[name="loanTermMonths"]').select('24')
    cy.get('[name="loanAmount"]').clear()
    cy.get('[name="loanAmount"]').type('500')
    cy.get('[name="loanAmount"]').blur()

    cy.get('section.bg-results-bg').within(() => {
      cy.contains('Loan amount must be greater than 1000', { timeout: 10000 }).should(
        'be.visible'
      )
    })
    cy.contains('h2', 'Repayment details').should('not.exist')
  })

  it('shows loan amount validation above max in the results panel', () => {
    cy.visit('/')

    cy.get('[name="loanPurpose"]', { timeout: 10000 }).should('be.visible')

    cy.get('[name="loanPurpose"]').select('general')
    cy.get('[name="repaymentFrequency"]').select('12')
    cy.get('[name="loanTermMonths"]').select('24')
    cy.get('[name="loanAmount"]').clear()
    cy.get('[name="loanAmount"]').type('25000000')
    cy.get('[name="loanAmount"]').blur()

    cy.get('section.bg-results-bg').within(() => {
      cy.contains('Loan amount must be less than 20000000', { timeout: 10000 }).should(
        'be.visible'
      )
    })
    cy.contains('h2', 'Repayment details').should('not.exist')
  })
})
