import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
// logo removed from Home screen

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
      
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <div className="md:w-auto w-full flex items-center justify-center">
            <div className="max-w-md">
              <h3 className="text-2xl font-semibold text-center">What is EosPrep?</h3>
              <p className="mt-3 text-lg text-muted-foreground text-left">
                Today's students are juggling SAT/ACT prep, volunteering opportunities, summer program searches,
                and the college application process—often with limited guidance. EosPrep is a free, student-led
                platform designed to help high schoolers navigate the ambiguous and overwhelming college
                preparation process. With a suite of integrated tools and curated resources, students can
                manage every step of their college journey from one centralized hub.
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
          <div className="text-center">
            <h4 className="text-xl font-semibold">Our Mission</h4>
                <p className="mt-2 text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
              "To support students in their college prep journey by consolidating academic, testing, and planning
              resources in one place."
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center">
            <div className="flex flex-col md:flex-row items-center md:items-stretch justify-center gap-4">
              <div className="max-w-md h-full flex flex-col justify-center order-1">
                <h4 className="text-xl font-semibold text-center md:text-left">Why EosPrep?</h4>
                <ul className="mt-3 text-lg text-muted-foreground list-disc list-inside space-y-2 text-center md:text-left">
                  <li>Centralized Resources: Access test prep, summer programs, volunteering, and college guidance all in one place.</li>
                  <li>Time-Saving: Stop hunting across websites—find curated resources quickly and efficiently.</li>
                  <li>Student-Focused: Built by students for students, designed to match real high school needs.</li>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="text-center mt-2 mb-6">
          <h2 className="text-2xl font-semibold">Get Started</h2>
          <div className="mt-4 flex flex-col sm:flex-row justify-center gap-4 px-4">
            <Link href="/summer-programs" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore Summer Programs</Button>
            </Link>
            <Link href="/test-prep" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">Explore Test Prep Resources</Button>
            </Link>
          </div>
          <div className="mt-4">
            <p className="text-lg text-muted-foreground text-center">
              Additional resources, including volunteering opportunities and college counseling, are launching soon.
            </p>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Logo removed per request */}
      </div>
    </div>
  );
}
