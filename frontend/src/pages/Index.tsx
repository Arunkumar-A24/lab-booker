import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMyBookings } from '@/hooks/useBookings';
import { AuthPage } from '@/components/AuthPage';
import { Header } from '@/components/Header';
import { Dashboard } from '@/components/Dashboard';
import { MyBookings } from '@/components/MyBookings';
import { NotificationBanner } from '@/components/NotificationBanner';

const Index = () => {
  const { user, profile, loading, signOut } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'my-bookings'>('dashboard');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const { bookings: myBookings, loading: myBookingsLoading, refetch: refetchMyBookings } = useMyBookings(user?.id);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthPage onAuthSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        profile={profile}
        onLogout={handleLogout}
        onViewChange={setCurrentView}
        currentView={currentView}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Notification Banner */}
        {notification && (
          <div className="mb-6">
            <NotificationBanner
              type={notification.type}
              message={notification.message}
              onClose={() => setNotification(null)}
            />
          </div>
        )}

        {currentView === 'dashboard' ? (
          <Dashboard profile={profile} onNotification={handleNotification} />
        ) : (
          <MyBookings
            bookings={myBookings}
            loading={myBookingsLoading}
            onRefetch={refetchMyBookings}
            onNotification={handleNotification}
          />
        )}
      </main>
    </div>
  );
};

export default Index;
