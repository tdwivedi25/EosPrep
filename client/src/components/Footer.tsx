import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Footer() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [grade, setGrade] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();

  const handleSubscribe = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim()) return toast({ title: "Please enter your name" });
    if (!email || !emailRegex.test(email)) return toast({ title: "Please enter a valid email" });
    setLoading(true);
    try {
      const resp = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), grade }),
      });
      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        toast({ title: "Subscription failed", description: body?.error || resp.statusText });
        return;
      }
      toast({ title: "Subscribed", description: "Thanks for subscribing!" });
      setName("");
      setEmail("");
      setGrade(null);
    } catch (err) {
      console.error(err);
      toast({ title: "Subscription failed", description: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="top-navbar border-t border-card-border mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Join the Insider list</h3>
            <p className="text-sm text-foreground">Be the first to hear about new programs, resources, and features</p>
          </div>

          <form className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center" onSubmit={handleSubscribe}>
            <div className="md:col-span-1">
              <Label className="sr-only">Name</Label>
              <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="md:col-span-1">
              <Label className="sr-only">Email</Label>
              <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="md:col-span-1">
              <Label className="sr-only">Grade</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={grade ?? ""}
                onChange={(e) => setGrade(e.target.value || null)}
                aria-label="Grade"
              >
                <option value="">Grade (optional)</option>
                <option value="9">9</option>
                <option value="10">10</option>
                <option value="11">11</option>
                <option value="12">12</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <Button type="submit" className="w-full" disabled={loading}>
                Subscribe
              </Button>
            </div>
          </form>
        </div>
      </div>
    </footer>
  );
}
