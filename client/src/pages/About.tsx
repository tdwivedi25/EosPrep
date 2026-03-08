import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <HeroSection
        title="About EosPrep"
        description="Learn about EosPrep’s mission and founding purpose, and how the platform is designed to make college preparation more accessible and less overwhelming for students."
        showSearch={false}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-6">
        <section className="text-center">
          <h4 className="text-2xl font-semibold">Our Mission</h4>
          <p className="mt-1 text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-snug break-words">
            To support students in their college prep journey by consolidating academic, testing, and planning resources in one place.
          </p>
        </section>

        <section className="mt-4 text-lg text-muted-foreground">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-semibold">About the Founder</h2>
              <p className="text-base sm:text-lg leading-snug break-words">
                Hi, I’m Tanvi Dwivedi, a high school junior at Stockton Early College Academy and the founder of EosPrep. I’ve always been curious about how things work and driven to solve problems—whether teaching myself to code, exploring engineering projects, or creating opportunities for others in my community.
              </p>
              <p className="text-base sm:text-lg leading-snug break-words">
                That drive led me to start FemTech (
                <a href="https://thefemtech.org" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                  thefemtech.org
                </a>
                ), a program that introduces girls in grades 3–8 to STEM through workshops, competitions, and mentorship. Seeing the impact of providing access and guidance firsthand inspired me to expand that mission with EosPrep—a platform that centralizes college prep resources, test prep, scholarships, and volunteer opportunities, so all students can navigate the process with confidence.
              </p>
              <p className="text-base sm:text-lg leading-snug break-words">
                Every feature of EosPrep reflects my belief that curiosity, initiative, and access to resources can transform challenges into opportunities. My goal is to empower students to explore their passions, take initiative, and reach their full potential.
              </p>
            </div>

            <div className="w-40 h-52 md:w-56 md:h-72 flex-shrink-0">
              <img
                src="/Founder.jpg"
                alt="Tanvi Dwivedi"
                className="w-full h-full object-cover object-bottom rounded-md shadow-md"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
