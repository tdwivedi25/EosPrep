import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="Welcome to EosPrep"
        description="Your one stop platform to navigate college prep confidently.
Discover summer programs, test prep, volunteering opportunities, and college counseling."
        showSearch={false}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="text-center mt-2 mb-4">
          <h2 className="text-2xl font-semibold">Get Started</h2>
          <div className="mt-4 flex flex-col sm:flex-row justify-center gap-4 px-4">
            <Link href="/summer-programs" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore Summer Programs</Button>
            </Link>
            <Link href="/test-prep" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore Test Prep Resources</Button>
            </Link>
            <Link href="/volunteering" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore Volunteering</Button>
            </Link>
            <Link href="/counseling" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore College Counseling</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Social Proof */}
      <div className="text-center py-4">
        <p className="text-base sm:text-lg" style={{ color: 'var(--body-color)' }}>
          <span className="font-extrabold text-4xl" style={{ color: 'var(--heading-color)' }}>6,900+</span> Students Reached&nbsp;&nbsp;|&nbsp;&nbsp;<span className="font-extrabold text-4xl" style={{ color: 'var(--heading-color)' }}>23,000+</span> Resource Views&nbsp;&nbsp;|&nbsp;&nbsp;New Resources Added Weekly
        </p>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <div className="md:w-auto w-full flex items-center justify-center">
            <div className="max-w-md">
              <h3 className="text-2xl font-semibold text-center">What is EosPrep?</h3>
              <p className="mt-3 text-base sm:text-lg text-muted-foreground text-left">
                EosPrep, named for "Eos," meaning "dawn," is a free, student-led platform that helps high schoolers begin their college-prep journey with clarity and a fresh start. Today's students juggle SAT/ACT prep, volunteering, summer program searches, and applications, often with limited guidance, and EosPrep brings curated resources and practical tools together in one hub so students can plan, discover, and move forward with confidence.
              </p>
            </div>
          </div>
          <div className="md:w-auto w-full flex justify-center items-center">
            <img
              src="/EosPrepHome.png"
              alt="EosPrep overview"
              className="w-full max-w-sm object-contain shadow-md"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center">
            <div className="flex flex-col md:flex-row items-center md:items-stretch justify-center gap-4">
              <div className="max-w-md mx-auto h-full flex flex-col justify-center order-1 text-center">
                <h4 className="text-xl font-semibold">Why EosPrep?</h4>
                <ul className="mt-3 text-lg text-muted-foreground list-disc list-inside space-y-2 text-left mx-auto">
                  <li><strong>Centralized Resources</strong>: Access test prep, summer programs, volunteering, and college guidance all in one place.</li>
                  <li><strong>Time-Saving</strong>: Stop hunting across websites, find curated resources quickly and efficiently.</li>
                  <li><strong>Student-Focused</strong>: Built by students for students, designed to match real high school needs.</li>
                </ul>
              </div>
              <img
                src="/Compass.png"
                alt="Compass icon"
                className="max-w-xs w-auto h-auto object-contain mt-4 md:mt-0 order-2 bg-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {/* Logo removed per request */}
      </div>
    </div>
  );
}