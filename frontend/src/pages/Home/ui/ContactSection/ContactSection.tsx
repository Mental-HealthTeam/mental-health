import { Container } from '@/shared/ui/Container'

import { ContactForm } from './ContactForm.tsx'
import { ContactInfo } from './ContactInfo.tsx'

import './ContactSection.scss'

export const ContactSection = () => {
    return (
        <section className="contact-section">
            <Container className="contact-section__container">
                <ContactInfo />

                <ContactForm />
            </Container>
        </section>
    )
}
