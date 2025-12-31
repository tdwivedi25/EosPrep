import { Link, useLocation } from "wouter";
import { Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import logoUrl from "@assets/generated_images/logo.png";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Summer Program Finder", path: "/summer-programs" },
    { name: "Test Prep", path: "/test-prep" },
    { name: "Volunteering Hub", path: "/volunteering" },
    { name: "College Counseling", path: "/counseling" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 top-navbar border-b border-card-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" data-testid="link-home">
            <img
              src={logoUrl}
              alt="EosPrep Logo"
              className="h-12 md:h-16 w-auto cursor-pointer hover-elevate mt-1"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive =
                link.path === "/" ? location === "/" : location.startsWith(link.path);
              const base =
                "px-4 py-2 text-sm font-medium text-foreground hover-elevate active-elevate-2 rounded-md cursor-pointer transition-colors";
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
                  <Link key={link.name} href={link.path}>
                    <span
                      className={base + activeClass}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid={`mobile-link-${link.name.toLowerCase().replace(" ", "-")}`}>
                      {link.name}
                    </span>
                  </Link>
                );
              })}
              <div className="px-4 py-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  data-testid="button-mobile-profile"
                >
                  <User className="h-4 w-4" />
                  Profile
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
