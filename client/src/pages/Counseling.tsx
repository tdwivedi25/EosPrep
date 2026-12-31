import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { useEffect, useState } from "react";

interface Counselor {
  id: string;
  counselor: string;
  organization: string;
  description: string;
  website?: string;
}

export default function Counseling() {
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCounselors = async () => {
      try {
        const response = await fetch("/api/counseling");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Fetched data:", data); // Debug log
        setCounselors(data);
      } catch (error) {
        console.error("Error fetching counselors:", error);
        setError("Failed to load counselors. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCounselors();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <HeroSection
        title="College Counseling Hub"
        description="Explore trusted college counselors and advising services to guide your admissions journey."
        showSearch={false}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <main>
          {loading ? (
            <div className="text-center py-24">
              <p className="text-muted-foreground">Loading counselors...</p>
            </div>
          ) : error ? (
            <div className="text-center py-24">
              <p className="text-red-500">{error}</p>
            </div>
          ) : (
            <>
              <div className="flex flex-row flex-wrap gap-6 py-12 justify-center">
                {counselors.map((counselor) => (
                  <div
                    key={counselor.id}
                    className="bg-card rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                  >
                    <h3 className="text-xl font-semibold text-foreground mb-1">
                      {counselor.counselor}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {counselor.organization}
                    </p>
                    <p className="text-muted-foreground mb-4">
                      {counselor.description}
                    </p>
                    {counselor.website && (
                      <a
                        href={counselor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90 transition-colors"
                      >
                        Visit Website
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center py-12 border-t border-border mt-8">
                <p className="text-muted-foreground text-lg">
                  More counselors coming soon
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}