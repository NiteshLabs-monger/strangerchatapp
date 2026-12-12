import { useState } from 'react';
import { SlidersHorizontal, X, Globe } from 'lucide-react';
import type { MatchPreferences } from '../../types/type.ts';

interface MatchFiltersProps {
    prefs: MatchPreferences;
    onChange: (updated: MatchPreferences) => void;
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

export function MatchFilters({ prefs, onChange }: MatchFiltersProps) {
    const [tagInput, setTagInput] = useState('');

    const addInterest = (raw: string) => {
        const clean = raw.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
        if (!clean || prefs.interests.includes(clean) || prefs.interests.length >= 6) return;
        onChange({ ...prefs, interests: [...prefs.interests, clean] });
        setTagInput('');
    };

    return (
        <div className="w-full max-w-md mx-auto p-4 rounded-2xl bg-amber-950/90 border border-amber-500/30 text-white space-y-4 shadow-xl">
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
                            value={prefs.myGender}
                            onChange={(e) =>
                                onChange({ ...prefs, myGender: e.target.value as MatchPreferences['myGender'] })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                        >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs text-amber-200/80 mb-1">Age (18+)</label>
                        <input
                            type="number"
                            min={18}
                            max={99}
                            value={prefs.myAge}
                            onChange={(e) =>
                                onChange({ ...prefs, myAge: Math.max(18, Number(e.target.value)) })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-amber-200/80 mb-1">Country</label>
                        <select
                            value={prefs.myCountry}
                            onChange={(e) => onChange({ ...prefs, myCountry: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm outline-none"
                        >
                            {COUNTRIES.map((c) => (
                                <option key={c.code} value={c.code}>
                                    {c.label}
                                </option>
                            ))}
                        </select>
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
                            onClick={() => onChange({ ...prefs, preferredGender: g })}
                            className={`py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${prefs.preferredGender === g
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
                        value={prefs.preferredCountry}
                        onChange={(e) => onChange({ ...prefs, preferredCountry: e.target.value })}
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
                            {prefs.minAge}–{prefs.maxAge}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            min={18}
                            max={prefs.maxAge}
                            value={prefs.minAge}
                            onChange={(e) =>
                                onChange({ ...prefs, minAge: Math.max(18, Number(e.target.value)) })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-amber-950 border border-amber-700 text-xs sm:text-sm text-center outline-none"
                        />
                        <span className="text-amber-400 text-xs font-bold">to</span>
                        <input
                            type="number"
                            min={prefs.minAge}
                            max={99}
                            value={prefs.maxAge}
                            onChange={(e) =>
                                onChange({ ...prefs, maxAge: Math.min(99, Number(e.target.value)) })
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
                    {prefs.interests.map((tag) => (
                        <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950"
                        >
                            #{tag}
                            <button
                                type="button"
                                onClick={() =>
                                    onChange({ ...prefs, interests: prefs.interests.filter((t) => t !== tag) })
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
        </div>
    );
}