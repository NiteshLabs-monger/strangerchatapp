import { useState } from 'react';
import { SlidersHorizontal, X, Globe } from 'lucide-react';
import type { MatchPreferences } from '../../types/type.ts';
import { countryCodeToFlag } from '../../utils/mycountry.ts';
import {useChatStore} from '../store/usechatstore.ts';




interface MatchFiltersProps {
    handleStartSession?: () => void;
    prefs: MatchPreferences;
    onChange: (updated: MatchPreferences) => void;
    setShowFilters?: (show: boolean) => void;
}

const COUNTRIES = [
    { code: 'IN', label: 'India' },
    { code: 'US', label: 'United States' },
    { code: 'GB', label: 'United Kingdom' },
    { code: 'CA', label: 'Canada' },
    { code: 'AU', label: 'Australia' },
    { code: 'DE', label: 'Germany' },
    { code: 'BR', label: 'Brazil' },
    { code: 'JP', label: 'Japan' },
];

export function MatchFilters({ prefs, onChange,setShowFilters }: MatchFiltersProps) {
    
    const handleStartSessionFromStore = useChatStore((state) => state.handleStartSession);
    const [tagInput, setTagInput] = useState('');
    const commonInterests = useChatStore((state) => state.commonInterests);
    
    
    
   

    
   

    const addInterest = (raw: string) => {
        const clean = raw.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
        if (!clean || prefs.Interests.includes(clean) || prefs.Interests.length >= 6) return;
        onChange({ ...prefs, Interests: [...prefs.Interests, clean] });
        setTagInput('');
    };

    return (
        <div className="w-full max-w-md mx-auto p-4 rounded-sm sm:text-sm md:text bg-amber-950/90 border border-amber-500/30 text-white space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFE66D]">
                <SlidersHorizontal size={16} />
                <span>Match Filters</span>
            </div>

            {/* 1. Your Own Profile */}
            <div className="p-3 rounded-xl bg-amber-900/40 border border-amber-700/40 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/80">
                    Your Profile
                </p>
                <div className="grid grid-cols-3 gap-2">
                    <div>
                        <label className="block text-xs text-amber-200/80 mb-1">Gender</label>
                        <select
                            value={prefs.MyGender}
                            onChange={(e) =>
                                onChange({ ...prefs, MyGender: e.target.value as MatchPreferences['MyGender'] })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                        >
                            <option value="male">male</option>
                            <option value="female">female</option>
                            <option value="other">other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs text-amber-200/80 mb-1">Age (18+)</label>
                        <input
                            type="number"
                            min={18}
                            max={99}
                            value={prefs.MyAge}
                            onChange={(e) =>
                                onChange({ ...prefs, MyAge: Math.max(18, Number(e.target.value)) })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                        />
                    </div>

                    <div className='gap-2'>
                        <label className="block text-xs text-amber-200/80 mb-1">Country</label>
                       <span className={`fi fi-${prefs.MyCountry.toLowerCase()}`}></span>
                        <span>{ prefs.MyCountry }</span>
                       
                    </div>
                </div>
            </div>

            {/* 2. Partner Gender Filter */}
            <div>
                <label className="block text-xs text-amber-200/80 mb-1.5">Looking for</label>
                <div className="grid grid-cols-3 gap-2">
                    {(['any', 'male', 'female'] as const).map((g) => (
                        <button
                            key={g}
                            type="button"
                            onClick={() => onChange({ ...prefs, PreferredGender: g })}
                            className={`py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${prefs.PreferredGender === g
                                    ? 'bg-amber-400 text-amber-950'
                                    : 'bg-amber-900/60 text-amber-200 hover:bg-amber-800'
                                }`}
                        >
                            {g === 'any' ? 'Everyone' : g}
                        </button>
                    ))}
                </div>
            </div>
         
            {/* 3. Partner Country & Age Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="flex items-center gap-1 text-xs text-amber-200/80 mb-1.5">
                        <Globe size={12} />
                        <span>Partner Country</span>
                    </label>
                    <select
                        value={prefs.PreferredCountry}
                        onChange={(e) => onChange({ ...prefs, PreferredCountry: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                    >
                        <option value="ANY">Global (Any Country)</option>
                        {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                                {c.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <div className="flex justify-between text-xs text-amber-200/80 mb-1.5">
                        <span>Age Range</span>
                        <span className="font-bold text-[#FFE66D]">
                            {prefs.MinAge}–{prefs.MaxAge}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            min={18}
                            max={prefs.MaxAge}
                            value={prefs.MinAge}
                            onChange={(e) =>
                                onChange({ ...prefs, MinAge: Math.max(18, Number(e.target.value)) })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm text-center outline-none"
                        />
                        <span className="text-amber-400 text-xs font-bold">to</span>
                        <input
                            type="number"
                            min={prefs.MinAge}
                            max={99}
                            value={prefs.MaxAge}
                            onChange={(e) =>
                                onChange({ ...prefs, MaxAge: Math.min(99, Number(e.target.value)) })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm text-center outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* 4. Interest Tags Filter */}
            <div>
                <label className="block text-xs text-amber-200/80 mb-1.5">Interests (Optional)</label>
                <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-amber-900/50 border border-amber-700/50">
                    {prefs.Interests.map((tag) => (
                        <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950"
                        >
                            #{tag}
                            <button
                                type="button"
                                onClick={() =>
                                    onChange({ ...prefs, Interests: prefs.Interests.filter((t) => t !== tag) })
                                }
                            >
                                <X size={12} />
                            </button>
                        </span>
                    ))}
                    <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',') {
                                e.preventDefault();
                                addInterest(tagInput);
                            }
                        }}
                        placeholder="Type & press Enter..."
                        className="flex-1 min-w-27.5 bg-transparent text-xs text-white placeholder-amber-300/50 outline-none"
                    />
                </div>
            </div>
            <button
                onClick={
                    () => {
                        handleStartSessionFromStore();
                         setShowFilters && setShowFilters(false);
                    }}
                className="px-4 py-2 w-full text-center bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition-colors"
            >
                find a stranger
            </button>

            
                <legend className="text-xs text-amber-300/70">Matching results</legend>
            
            
                    <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-amber-900/50 border border-amber-700/50">
                        {commonInterests.map((tag) => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950"
                            >
                                #{tag}
                               
                            </span>
                        ))}
                        
                    </div>
                


        </div>
    );
}