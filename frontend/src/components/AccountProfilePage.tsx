import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Ticket,
  SlidersHorizontal,
  Bell,
  Globe,
  Shield,
  ChevronDown,
  Check,
} from 'lucide-react';

type ProfileTab = 'personal' | 'journeys' | 'preferences' | 'notifications' | 'language' | 'privacy';

const SIDEBAR_ITEMS: { id: ProfileTab; label: string; icon: typeof User }[] = [
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'journeys', label: 'My Journeys', icon: Ticket },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'language', label: 'Language', icon: Globe },
  { id: 'privacy', label: 'Privacy Settings', icon: Shield },
];

export default function AccountProfilePage() {
  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const [fullName, setFullName] = useState('Rohan Sharma');
  const [email, setEmail] = useState('rohan.sharma@railyatra.in');
  const [homeStation, setHomeStation] = useState('New Delhi (NDLS)');
  const [preferredClass, setPreferredClass] = useState('AC 2 Tier (2A)');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-7"
        >
          <h1 className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
            Your Railyatra Account
          </h1>
          <p className="text-[14.5px] text-muted-brown mt-2">
            Manage your passenger profile, preferred routes, and notification settings.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Account Sidebar */}
          <aside className="lg:col-span-4 glass-champagne rounded-[24px] p-6">
            <div className="flex items-center gap-4 pb-6 border-b border-outline-warm/45">
              <div className="w-14 h-14 rounded-full bg-burgundy text-cream flex items-center justify-center font-display text-[22px] tracking-wider shrink-0">
                RS
              </div>
              <div className="min-w-0">
                <div className="font-display text-[24px] uppercase tracking-[0.02em] text-burgundy leading-none truncate">
                  {fullName}
                </div>
                <div className="text-[12.5px] text-muted-brown mt-1 truncate">{email}</div>
              </div>
            </div>

            <nav aria-label="Account sections" className="mt-4 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-burgundy text-cream shadow-[0_8px_18px_-6px_rgba(58,16,20,0.4)]'
                        : 'text-charcoal hover:bg-sand/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Form / Content Panel */}
          <section className="lg:col-span-8 glass-champagne rounded-[24px] p-6 sm:p-8">
            {activeTab === 'personal' ? (
              <form onSubmit={handleSave}>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-outline-warm/45">
                  <h2 className="font-display text-[28px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
                    Personal Information
                  </h2>
                  <span className="text-[12.5px] text-muted-brown">Member since Oct 2026</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="acct-name"
                      className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="acct-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] text-charcoal focus:border-burgundy/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acct-email"
                      className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="acct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] text-charcoal focus:border-burgundy/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acct-station"
                      className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
                    >
                      Home Station
                    </label>
                    <input
                      id="acct-station"
                      type="text"
                      value={homeStation}
                      onChange={(e) => setHomeStation(e.target.value)}
                      className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] text-charcoal focus:border-burgundy/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acct-class"
                      className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
                    >
                      Preferred Class
                    </label>
                    <div className="relative">
                      <select
                        id="acct-class"
                        value={preferredClass}
                        onChange={(e) => setPreferredClass(e.target.value)}
                        className="w-full h-11 pl-4 pr-9 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
                      >
                        <option>AC First Class (1A)</option>
                        <option>AC 2 Tier (2A)</option>
                        <option>AC 3 Tier (3A)</option>
                        <option>Executive Chair (EC)</option>
                        <option>AC Chair Car (CC)</option>
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-muted-brown absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-outline-warm/45 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[13px] text-sage-text inline-flex items-center gap-1.5">
                    {savedNotice && (
                      <>
                        <Check className="w-4 h-4" /> Changes saved locally (demo preview)
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFullName('Rohan Sharma');
                        setEmail('rohan.sharma@railyatra.in');
                        setHomeStation('New Delhi (NDLS)');
                        setPreferredClass('AC 2 Tier (2A)');
                      }}
                      className="h-10 px-6 rounded-full bg-ivory-pure/85 border border-outline-warm/70 font-display text-[12.5px] tracking-[0.12em] uppercase text-charcoal hover:bg-sand/50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-10 px-7 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine shadow-[0_8px_18px_-6px_rgba(58,16,20,0.4)] cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div>
                <h2 className="font-display text-[28px] uppercase tracking-[0.02em] text-burgundy font-normal mb-3">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
                </h2>
                <p className="text-[14px] text-muted-brown leading-relaxed">
                  Preferences for this section will synchronize automatically once connected to your
                  live RAILYATRA account backend.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
