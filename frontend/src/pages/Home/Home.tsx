import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { AiChat } from '@/widgets/ai-chat'
import { ContactSection } from './ui/ContactSection/ContactSection'
import { Hero } from './ui/Hero/Hero'

import { SpecialistsSection } from './ui/SpecialistsSection/SpecialistsSection'
import { SpecialistCard } from '@/widgets/specialist-card'
import { ReviewsSection } from './ui/ReviewsSection/ReviewsSection'
import { FaqSection } from './ui/FaqSection/FaqSection'
import { WhyChooseUs } from '@/pages/Home/ui/WhyChooseUs/WhyChooseUs.tsx'
import { WhyUs } from '@/pages/Home/ui/WhyUs/WhyUs.tsx'

export const Home = () => {
    return (
        <div className="home" id="home">
            <Header />

            <main className="home__content">
                <Hero />

                <section id="about">
                    <WhyChooseUs />
                </section>

                <section id="psychologists">
                    <SpecialistsSection />
                </section>

                <section id="how-it-works">
                    <WhyUs />
                </section>

                <section id="reviews">
                    <ReviewsSection />
                </section>

                <FaqSection />

                <section id="contact">
                    <ContactSection />
                </section>
            </main>

            <Footer />

            <AiChat SpecialistCard={SpecialistCard} />
        </div>
    )
}
