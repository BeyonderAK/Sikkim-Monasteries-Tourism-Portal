import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu, LogOut, User } from "lucide-react";
import ThemeToggle from "@/components/ui/theme-toggle";
import { useAuth } from "@/contexts/AuthContext";
import { LoginDialog } from "@/components/auth/LoginDialog";
import mountainLogo from "@assets/png5_1757193490912.png";

export default function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/monasteries", label: "Monasteries" },
    { href: "/places", label: "Places" },
    { href: "/gallery", label: "Gallery" },
    { href: "/travel-guide", label: "Travel Guide" },
  ];

  const isActive = (href: string) => {
    return location === href || (href !== "/" && location.startsWith(href));
  };

  return (
    <nav className={`sticky top-0 z-50 shadow-sm transition-all duration-300 border-b border-border/30 ${isScrolled ? 'bg-background/80 backdrop-blur-md' : 'bg-background'}`}>
      <div className={`container mx-auto px-4 md:px-6 lg:px-8 transition-all duration-300 ${isScrolled ? 'py-4' : 'py-6'}`}>
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-4 cursor-pointer group transition-all duration-200" data-testid="navbar-logo">
              <div className="w-24 h-12 flex items-center justify-center transition-all duration-200 overflow-hidden -mt-2">
                <img 
                  src={mountainLogo} 
                  alt="Explore Sikkim" 
                  className="w-40 h-28 object-contain" 
                  loading="eager"
                  decoding="async"
                />
              </div>
              <h1 className="font-serif font-bold text-xl text-foreground group-hover:text-primary transition-colors duration-200">
                Explore Sikkim
              </h1>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link-hover text-foreground hover:text-primary transition-colors ${
                  isActive(item.href) ? "text-primary font-semibold" : ""
                }`}
                data-testid={`nav-link-${item.label.toLowerCase().replace(" ", "-")}`}
              >
                {item.label}
              </Link>
            ))}
            
            <ThemeToggle />
            
            {/* Auth Section */}
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={currentUser.photoURL || ''} alt={currentUser.displayName || currentUser.email || ''} />
                      <AvatarFallback>
                        {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {currentUser.displayName || 'User'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {currentUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={() => setShowLoginDialog(true)}
                className="bg-[#0a1930] hover:bg-primary text-primary-foreground font-medium px-6 py-2 rounded-full ml-2 transition-colors duration-200"
              >
                Sign in
              </Button>
            )}
          </div>
          
          {/* Mobile Menu */}
          <div className="flex items-center space-x-2 md:hidden">
            <ThemeToggle />
            {!currentUser && (
              <Button 
                onClick={() => setShowLoginDialog(true)}
                className="bg-[#0a1930] hover:bg-primary text-primary-foreground font-medium px-4 py-1 rounded-full text-sm transition-colors duration-200"
              >
                Sign in
              </Button>
            )}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:scale-105 transition-all duration-200" data-testid="mobile-menu-trigger">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col space-y-4 mt-6">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`text-lg nav-link-hover ${
                        isActive(item.href) 
                          ? "text-primary font-semibold" 
                          : "text-foreground hover:text-primary"
                      } transition-colors`}
                      onClick={() => setIsOpen(false)}
                      data-testid={`mobile-nav-link-${item.label.toLowerCase().replace(" ", "-")}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  
                  {/* Mobile Auth Section */}
                  <div className="mt-6 pt-6 border-t">
                    {currentUser ? (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={currentUser.photoURL || ''} alt={currentUser.displayName || currentUser.email || ''} />
                            <AvatarFallback>
                              {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{currentUser.displayName || 'User'}</p>
                            <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                          </div>
                        </div>
                        <Button 
                          onClick={() => {
                            logout();
                            setIsOpen(false);
                          }}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Log out
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => {
                          setShowLoginDialog(true);
                          setIsOpen(false);
                        }}
                        className="bg-[#0a1930] hover:bg-primary text-primary-foreground font-medium px-6 py-2 rounded-full w-full transition-colors duration-200"
                      >
                        Sign in
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      
      <LoginDialog 
        open={showLoginDialog} 
        onOpenChange={setShowLoginDialog} 
      />
    </nav>
  );
}
