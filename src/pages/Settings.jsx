import React from 'react';
import { useSettings } from '../features/settings/SettingsContext';
import { useToast } from '../components/Feedback/ToastContext';
import { RotateCcw, Monitor, Accessibility, Compass, ShieldAlert } from 'lucide-react';
import { PAKISTANI_AIRPORTS } from '../constants/airports';

export const Settings = () => {
  const {
    theme,
    setTheme,
    density,
    setDensity,
    reduceMotion,
    setReduceMotion,
    homeAirport,
    setHomeAirport,
    resetAllPreferences
  } = useSettings();

  const { showToast } = useToast();

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    showToast(`Theme switched to ${newTheme.toUpperCase().replace('_', ' ')}`, 'info');
  };

  const handleDensityChange = (newDensity) => {
    setDensity(newDensity);
    showToast(`Display density set to ${newDensity}`, 'info');
  };

  const handleReduceMotionToggle = (e) => {
    setReduceMotion(e.target.checked);
    showToast(e.target.checked ? 'Animations disabled.' : 'Animations enabled.', 'info');
  };

  const handleHomeAirportChange = (e) => {
    setHomeAirport(e.target.value);
    showToast(`Home Airport changed to ${e.target.value}`, 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 space-y-10 text-aviation-text flex-grow flex flex-col justify-start">
      
      <div className="space-y-2 select-none">
        <h1 className="text-3xl font-bold font-sans tracking-tight">FIDS Control Deck</h1>
        <p className="text-sm text-aviation-muted font-sans uppercase tracking-wider">
          Configure preferences, layout density, and home station parameters
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left/Center Columns: Configurations */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Theme & Styling */}
          <section className="bg-white border border-aviation-border rounded-lg p-6 space-y-6 shadow-subtle select-none">
            <h2 className="text-lg font-semibold font-sans flex items-center gap-2.5 border-b border-aviation-border/60 pb-3">
              <Monitor size={18} className="text-aviation-accent" />
              Theme Configuration
            </h2>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <span className="block text-xs font-semibold text-aviation-muted uppercase tracking-wider">Select Theme Preset</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Cloud White Theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange('cloud-white')}
                    className={`flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${
                      theme === 'cloud-white' 
                        ? 'border-aviation-accent bg-aviation-accent-subtle/20 shadow-sm' 
                        : 'border-aviation-border hover:border-aviation-accent/25 hover:bg-aviation-bg/30'
                    }`}
                  >
                    <div className="w-12 h-6 rounded bg-[#f5f5f7] border border-black/5 mb-2.5 flex items-center justify-center shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-[#0071e3]"></div>
                    </div>
                    <span className="text-xs font-bold">Cloud White</span>
                    <span className="text-[10px] text-aviation-muted mt-0.5">Vibrant blue accent</span>
                  </button>

                  {/* Terminal Light Theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange('terminal-light')}
                    className={`flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${
                      theme === 'terminal-light' 
                        ? 'border-aviation-accent bg-aviation-accent-subtle/20 shadow-sm' 
                        : 'border-aviation-border hover:border-aviation-accent/25 hover:bg-aviation-bg/30'
                    }`}
                  >
                    <div className="w-12 h-6 rounded bg-[#fafafa] border border-black/5 mb-2.5 flex items-center justify-center shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-[#1d1d1f]"></div>
                    </div>
                    <span className="text-xs font-bold">Terminal Light</span>
                    <span className="text-[10px] text-aviation-muted mt-0.5">Sleek slate monochrome</span>
                  </button>

                  {/* Morning Flight Theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange('morning-flight')}
                    className={`flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${
                      theme === 'morning-flight' 
                        ? 'border-aviation-accent bg-aviation-accent-subtle/20 shadow-sm' 
                        : 'border-aviation-border hover:border-aviation-accent/25 hover:bg-aviation-bg/30'
                    }`}
                  >
                    <div className="w-12 h-6 rounded bg-[#fbfaf7] border border-black/5 mb-2.5 flex items-center justify-center shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-[#b8860b]"></div>
                    </div>
                    <span className="text-xs font-bold">Morning Flight</span>
                    <span className="text-[10px] text-aviation-muted mt-0.5">Bronze on dawn cream</span>
                  </button>

                </div>
              </div>
            </div>
          </section>

          {/* FIDS Layout density */}
          <section className="bg-white border border-aviation-border rounded-lg p-6 space-y-6 shadow-subtle select-none">
            <h2 className="text-lg font-semibold font-sans flex items-center gap-2.5 border-b border-aviation-border/60 pb-3">
              <Monitor size={18} className="text-aviation-accent" />
              Information Density
            </h2>
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-aviation-muted uppercase tracking-wider">Display Row Padding</span>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleDensityChange('comfortable')}
                  className={`py-3.5 border rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    density === 'comfortable' 
                      ? 'border-aviation-accent bg-aviation-accent-subtle/20 shadow-sm' 
                      : 'border-aviation-border hover:border-aviation-accent/25 hover:bg-aviation-bg/30'
                  }`}
                >
                  Comfortable spacing
                </button>
                <button
                  type="button"
                  onClick={() => handleDensityChange('compact')}
                  className={`py-3.5 border rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    density === 'compact' 
                      ? 'border-aviation-accent bg-aviation-accent-subtle/20 shadow-sm' 
                      : 'border-aviation-border hover:border-aviation-accent/25 hover:bg-aviation-bg/30'
                  }`}
                >
                  Compact view
                </button>
              </div>
            </div>
          </section>

          {/* Accessibility options */}
          <section className="bg-white border border-aviation-border rounded-lg p-6 space-y-6 shadow-subtle select-none">
            <h2 className="text-lg font-semibold font-sans flex items-center gap-2.5 border-b border-aviation-border/60 pb-3">
              <Accessibility size={18} className="text-aviation-accent" />
              Accessibility & Animation
            </h2>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label htmlFor="reduceMotion" className="block text-sm font-semibold cursor-pointer">
                  Reduce Motion (Disable Transitions)
                </label>
                <span className="text-xs text-aviation-muted block">
                  Reduces visual motion, disabling smooth transitions and page shimmers.
                </span>
              </div>
              <input
                id="reduceMotion"
                type="checkbox"
                checked={reduceMotion}
                onChange={handleReduceMotionToggle}
                className="w-5 h-5 accent-aviation-accent bg-aviation-bg border-aviation-border rounded-sm focus:ring-0 cursor-pointer transition-colors duration-150"
              />
            </div>
          </section>

        </div>

        {/* Right Column: Station Overview & Reset */}
        <div className="space-y-8">
          
          {/* Default Station Hub Selector Card */}
          <section className="bg-white border border-aviation-border rounded-lg p-6 space-y-4 shadow-subtle">
            <h2 className="text-xs font-bold font-sans border-b border-aviation-border/60 pb-3 uppercase tracking-widest text-aviation-muted flex items-center gap-2 select-none">
              <Compass size={14} className="text-aviation-accent" />
              Station Administration
            </h2>
            <div className="space-y-2 text-xs">
              <label htmlFor="homeAirport" className="block uppercase text-[10px] tracking-wider text-aviation-muted font-bold select-none">Default Station Hub</label>
              <select
                id="homeAirport"
                value={homeAirport}
                onChange={handleHomeAirportChange}
                className="w-full px-3.5 py-2.5 bg-aviation-bg border border-aviation-border focus:border-aviation-accent text-xs font-semibold text-aviation-text rounded-sm focus:outline-none transition-colors cursor-pointer"
              >
                {PAKISTANI_AIRPORTS.map(ap => (
                  <option key={ap.iata} value={ap.iata}>
                    {ap.iata} — {ap.city}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Reset Preferences */}
          <section className="bg-white border border-aviation-border rounded-lg p-6 space-y-4 shadow-subtle select-none">
            <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-red-500 flex items-center gap-2">
              <ShieldAlert size={14} />
              Danger Zone
            </h2>
            <p className="text-xs text-aviation-muted leading-relaxed font-medium">
              Resets all stored local variables (Favorites list, custom theme presets, and density settings) back to defaults.
            </p>
            <button
              onClick={() => {
                if (window.confirm("Perform hard reset? This will wipe your saved home airport, favorites, and themes.")) {
                  resetAllPreferences();
                  showToast('Console reset successfully.', 'success');
                }
              }}
              className="w-full py-2.5 bg-red-500/[0.04] hover:bg-red-500/[0.08] text-red-600 border border-red-500/10 font-sans font-bold text-xs rounded-md btn-animate flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <RotateCcw size={14} />
              Reset Console
            </button>
          </section>

        </div>

      </div>

    </div>
  );
};
