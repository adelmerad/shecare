import Link from "next/link"
import { Heart } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">SheCare</span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-md leading-relaxed">
              Empowering women through their breast cancer journey with comprehensive, accessible, and personalized care
              that addresses both physical and emotional needs.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#features" className="text-muted-foreground hover:text-foreground transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/consultations" className="text-muted-foreground hover:text-foreground transition-colors">
                  Teleconsultation
                </Link>
              </li>
              <li>
                <Link href="/health-tracker" className="text-muted-foreground hover:text-foreground transition-colors">
                  Health Tracking
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-muted-foreground hover:text-foreground transition-colors">
                  Community
                </Link>
              </li>
              <li>
                <Link href="/wellness" className="text-muted-foreground hover:text-foreground transition-colors">
                  Mental Wellness
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#contact" className="text-muted-foreground hover:text-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/resources" className="text-muted-foreground hover:text-foreground transition-colors">
                  Resources
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            © 2025 SheCare. All rights reserved. Made with ❤️ for women battling breast cancer.
          </p>
          <p className="text-sm text-muted-foreground mt-2 sm:mt-0">HIPAA Compliant • SOC 2 Certified</p>
        </div>
      </div>
    </footer>
  )
}
