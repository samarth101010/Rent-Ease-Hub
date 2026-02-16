import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'How do I book a property or vehicle?',
    answer: 'Simply browse our listings, select your desired property or vehicle, choose your dates, and click "Reserve Now". You\'ll be guided through a secure checkout process.',
  },
  {
    question: 'Is my payment secure?',
    answer: 'Yes! We use industry-standard encryption and secure payment gateways. Your payment information is never stored on our servers.',
  },
  {
    question: 'Can I cancel my booking?',
    answer: 'Yes, you can cancel your booking from your dashboard. Cancellation policies vary by listing, so please check the specific terms before booking.',
  },
  {
    question: 'How do I list my property or vehicle?',
    answer: 'Register as an owner, go to your dashboard, and click "List Your Property". Fill in the details, upload photos, set your price, and submit for approval.',
  },
  {
    question: 'What if I have issues during my rental?',
    answer: 'Contact us immediately through the support section. We have a dedicated team available 24/7 to help resolve any issues.',
  },
  {
    question: 'Are all listings verified?',
    answer: 'Yes! All listings go through our verification process before being published. We also encourage users to leave reviews for transparency.',
  },
];

const FAQ = () => {
  return (
    <section className="py-16">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Frequently Asked Questions</h2>
          <p className="text-muted-foreground">
            Everything you need to know about RentEase
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
