import { Button } from '@/components/ui/button';
import { Shield, LogOut, User, Calendar } from 'lucide-react';
import { Profile } from '@/types/booking';

interface HeaderProps {
  profile: Profile | null;
  onLogout: () => void;
  onViewChange: (view: 'dashboard' | 'my-bookings') => void;
  currentView: 'dashboard' | 'my-bookings';
}

export function Header({ profile, onLogout, onViewChange, currentView }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">Cyber-Range Lab Portal</h1>
              <p className="text-xs text-muted-foreground">Booking Management System</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={currentView === 'dashboard' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('dashboard')}
              className="gap-2"
            >
              <Calendar className="w-4 h-4" />
              Dashboard
            </Button>
            <Button
              variant={currentView === 'my-bookings' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('my-bookings')}
              className="gap-2"
            >
              <User className="w-4 h-4" />
              My Bookings
            </Button>
          </nav>

          <div className="flex items-center gap-4">
            {profile && (
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <span className="text-foreground font-medium">{profile.username}</span>
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={onLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden flex gap-2 pb-3">
          <Button
            variant={currentView === 'dashboard' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewChange('dashboard')}
            className="flex-1 gap-2"
          >
            <Calendar className="w-4 h-4" />
            Dashboard
          </Button>
          <Button
            variant={currentView === 'my-bookings' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewChange('my-bookings')}
            className="flex-1 gap-2"
          >
            <User className="w-4 h-4" />
            My Bookings
          </Button>
        </div>
      </div>
    </header>
  );
}
