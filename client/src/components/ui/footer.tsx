import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mountain, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white section-padding border-t border-border/20">
      <div className="container mx-auto container-padding">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Mountain className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-serif font-bold text-xl">Sikkim Monasteries</h3>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed max-w-xs">
              Your trusted guide to discovering the spiritual heritage and natural beauty of Sikkim's sacred monasteries and cultural landmarks.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <Link href="/monasteries" className="hover:text-primary transition-colors">
                  Explore Monasteries
                </Link>
              </li>
              <li>
                <Link href="/places" className="hover:text-primary transition-colors">
                  Tourist Places
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-primary transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/travel-guide" className="hover:text-primary transition-colors">
                  Travel Guide
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
            <div className="space-y-3 text-gray-300 text-sm">
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4" />
                <span>info@sikkimmonasteries.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4" />
                <span>Gangtok, Sikkim, India</span>
              </div>
            </div>
          </div>
          
          {/* Newsletter */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Stay Updated</h4>
            <p className="text-gray-300 text-sm mb-4">
              Subscribe to our newsletter for travel tips and monastery updates.
            </p>
            <div className="flex">
              <Input
                type="email"
                placeholder="Your email"
                className="flex-1 rounded-r-none border-r-0 bg-gray-800 border-gray-600 text-white placeholder:text-gray-400"
                data-testid="newsletter-email"
              />
              <Button className="rounded-l-none bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="newsletter-subscribe">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <hr className="border-gray-700 my-8" />
        <div className="flex flex-col md:flex-row justify-between items-center text-gray-300 text-sm">
          <p className="text-gray-300">&copy; 2024 Sikkim Monasteries & Tourism Portal. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Terms of Service
            </a>
            <Link href="/admin" className="hover:text-primary transition-colors" data-testid="admin-link">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
