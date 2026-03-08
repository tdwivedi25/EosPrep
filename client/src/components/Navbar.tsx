import { Link, useLocation } from "wouter";
import { Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import logoUrl from "@assets/generated_images/logo.png";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState<string | null>(null);
  const { toast } = useToast();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Summer Programs", path: "/summer-programs" },
    { name: "Test Prep", path: "/test-prep" },
    { name: "Volunteering", path: "/volunteering" },
    { name: "College Counseling", path: "/counseling" },
    { name: "Suggest a Program", path: "/suggest" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 top-navbar border-b border-card-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          {/* Logo */}
          <Link href="/" data-testid="link-home">
            <img
              src={logoUrl}
              alt="EosPrep Logo"
              className="h-14 md:h-20 w-auto cursor-pointer hover-elevate mt-1"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:flex-wrap items-center gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.path === "/" ? location === "/" : location.startsWith(link.path);
              const base =
                "px-4 py-2 text-sm font-medium text-foreground hover-elevate active-elevate-2 rounded-md cursor-pointer transition-colors whitespace-normal";
              const activeClass = isActive ? " underline decoration-indigo-500 decoration-2 underline-offset-8" : "";

              return (
                <Link
                  key={link.name}
                  href={link.path}
                  data-testid={`link-${link.name.toLowerCase().replace(" ", "-")}`}>
                  <span className={base + activeClass}>{link.name}</span>
                </Link>
              );
            })}

            {/* Subscribe Button */}
            <Dialog open={subscribeOpen} onOpenChange={setSubscribeOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  className="ml-2 bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
                  data-testid="button-subscribe"
                >
                  Subscribe
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Stay in the loop with EosPrep</DialogTitle>
                  <DialogDescription>
                    Get notified when we add new programs, resources, and features. No spam
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-4 space-y-3">
                  <div>
                    <Input
                      placeholder="Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-label="Name"
                    />
                  </div>

                  <div>
                    <Input
                      placeholder="Email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-label="Email"
                    />
                  </div>

                  <fieldset>
                    <legend className="text-sm font-semibold mb-2">Grade</legend>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {["9th", "10th", "11th", "12th"].map((g) => (
                        <label key={g} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={grade === g}
                            onChange={() => setGrade(grade === g ? null : g)}
                            className="accent-indigo-600"
                          />
                          <span className="text-sm">{g}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <DialogFooter>
                  <div className="flex w-full justify-end gap-2">
                    <DialogClose asChild>
                      <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                    <Button
                      onClick={async () => {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (!name || !name.trim()) {
                          toast({ title: "Enter your name" });
                          return;
                        }
                        if (!email || !emailRegex.test(email)) {
                          toast({ title: "Enter a valid email" });
                          return;
                        }

                        try {
                          const resp = await fetch("/api/subscribers", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: name.trim(), email: email.trim(), grade }),
                          });

                          if (!resp.ok) {
                            const body = (await resp.json().catch(() => ({}))) as { error?: string };
                            toast({ title: "Subscription failed", description: body?.error || resp.statusText });
                            return;
                          }

                          toast({ title: "Subscribed", description: `Thanks for subscribing, ${name}!` });
                          setEmail("");
                          setName("");
                          setGrade(null);
                          setSubscribeOpen(false);
                        } catch (err) {
                          console.error("Subscribe error:", err);
                          toast({ title: "Subscription failed", description: "Network error" });
                        }
                      }}
                    >
                      Subscribe
                    </Button>
                  </div>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          

          {/* Desktop user icon removed (kept mobile profile in mobile menu) */}

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-card-border" data-testid="mobile-menu">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const isActive =
                  link.path === "/" ? location === "/" : location.startsWith(link.path);
                const base =
                  "block px-4 py-2 text-sm font-medium text-foreground hover-elevate active-elevate-2 rounded-md cursor-pointer";
                const activeClass = isActive ? " underline decoration-indigo-500 decoration-2 underline-offset-8" : "";

                return (
                  <Link
                    key={link.name}
                    href={link.path}
                    onClick={() => setMobileMenuOpen(false)}>
                    <span
                      className={base + activeClass}
                      data-testid={`mobile-link-${link.name.toLowerCase().replace(" ", "-")}`}>
                      {link.name}
                    </span>
                  </Link>
                );
              })}

              {/* Mobile Subscribe Button */}
              <Dialog open={subscribeOpen} onOpenChange={setSubscribeOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="mt-2 w-full bg-[#FFD65A] text-[#1E2A4A] hover:opacity-95"
                    data-testid="button-subscribe-mobile"
                  >
                    Subscribe
                  </Button>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Stay in the loop with EosPrep</DialogTitle>
                    <DialogDescription>
                      Get notified when we add new programs, resources, and features. No spam
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 space-y-3">
                    <div>
                      <Input
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-label="Name"
                      />
                    </div>

                    <div>
                      <Input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-label="Email"
                      />
                    </div>

                    <fieldset>
                      <legend className="text-sm font-semibold mb-2">Grade</legend>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {["9th", "10th", "11th", "12th"].map((g) => (
                          <label key={g} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={grade === g}
                              onChange={() => setGrade(grade === g ? null : g)}
                              className="accent-indigo-600"
                            />
                            <span className="text-sm">{g}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <DialogFooter>
                    <div className="flex w-full justify-end gap-2">
                      <DialogClose asChild>
                        <Button variant="ghost">Cancel</Button>
                      </DialogClose>
                      <Button
                        onClick={async () => {
                          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                          if (!name || !name.trim()) {
                            toast({ title: "Enter your name" });
                            return;
                          }
                          if (!email || !emailRegex.test(email)) {
                            toast({ title: "Enter a valid email" });
                            return;
                          }

                          try {
                            const resp = await fetch("/api/subscribers", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ name: name.trim(), email: email.trim(), grade }),
                            });

                            if (!resp.ok) {
                              const body = (await resp.json().catch(() => ({}))) as { error?: string };
                              toast({ title: "Subscription failed", description: body?.error || resp.statusText });
                              return;
                            }

                            toast({ title: "Subscribed", description: `Thanks for subscribing, ${name}!` });
                            setEmail("");
                            setName("");
                            setGrade(null);
                            setSubscribeOpen(false);
                          } catch (err) {
                            console.error("Subscribe error:", err);
                            toast({ title: "Subscription failed", description: "Network error" });
                          }
                        }}
                      >
                        Subscribe
                      </Button>
                    </div>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
