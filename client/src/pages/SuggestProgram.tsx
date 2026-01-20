import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";

export default function SuggestProgram() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [websiteLink, setWebsiteLink] = useState("");
  const [submitterName, setSubmitterName] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [grades, setGrades] = useState<string[]>([]);

  const toggleGrade = (g: string) => {
    setGrades((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (submitterEmail && !emailRegex.test(submitterEmail)) {
      setSubmitting(false);
      const { toast } = useToast();
      toast({ title: "Enter a valid email" });
      return;
    }
    try {
      const resp = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, websiteLink, grades, submitterName, submitterEmail }),
      });

      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(text || `Status ${resp.status}`);
      }

      alert("Thanks! Your suggestion was received.");
      setName("");
      setCategory("");
      setWebsiteLink("");
      setSubmitterName("");
      setSubmitterEmail("");
      setGrades([]);
    } catch (err) {
      console.error(err);
      alert("Failed to submit suggestion. Try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection
        title="Suggest a Program"
        description="Know a great program we should list? Suggest it here and help other students discover opportunities."
        showSearch={false}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-lg md:text-xl font-medium text-muted-foreground">
          <p>Submissions are reviewed before appearing on EosPrep.</p>
          <p className="mt-2">We verify links, relevance, and clarity to keep resources accurate and useful.</p>
        </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-6">
          <form onSubmit={handleSubmit}>
            <p className="text-sm text-muted-foreground mb-4">* = required</p>
            <div className="space-y-4">
              <div>
                <Label>Program / Event Name <span className="text-red-600 ml-1">*</span></Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div>
                <Label className="mb-2 block">Category <span className="text-red-600 ml-1">*</span></Label>
                <Select value={category} onValueChange={(v) => setCategory(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="summer">Summer program</SelectItem>
                    <SelectItem value="test-prep">Test prep</SelectItem>
                    <SelectItem value="volunteering">Volunteering</SelectItem>
                    <SelectItem value="counseling">College counseling</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Website link <span className="text-red-600 ml-1">*</span></Label>
                <Input type="url" value={websiteLink} onChange={(e) => setWebsiteLink(e.target.value)} />
              </div>

              <div>
                <Label>Submitted By (your name) <span className="text-red-600 ml-1">*</span></Label>
                <Input value={submitterName} onChange={(e) => setSubmitterName(e.target.value)} />
              </div>

              <div>
                <Label>Email for further information <span className="text-red-600 ml-1">*</span></Label>
                <Input type="email" value={submitterEmail} onChange={(e) => setSubmitterEmail(e.target.value)} />
              </div>

              <div>
                <Label className="mb-2 block">Who is this for? (grades 9–12) <span className="text-red-600 ml-1">*</span></Label>
                <div className="flex flex-wrap items-center gap-4">
                  {['9','10','11','12'].map((g) => (
                    <label key={g} className="inline-flex items-center gap-2 w-1/2 sm:w-auto">
                      <Checkbox checked={grades.includes(g)} onCheckedChange={() => toggleGrade(g)} />
                      <span className="text-sm">Grade {g}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit">Submit Suggestion</Button>
              </div>
              <p className="text-sm text-muted-foreground mt-3">Submission does not guarantee publication.</p>
            </div>
          </form>
        </Card>
      </div>
      </div>
    </div>
  );
}
