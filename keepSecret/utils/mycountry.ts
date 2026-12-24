// 1. Extract 2-letter ISO country code (e.g., "IN", "US", "GB") from navigator
export function getCountryFromNavigator(): string {
    try {
        const rawLocale =
            (Array.isArray(navigator.languages) && navigator.languages[0]) ||
            navigator.language ||
            'en-US';

        const locale = new Intl.Locale(rawLocale);
        // .maximize() infers the default region if only a  language code is set (e.g., "hi" -> "hi-Deva-IN")
        const region = locale.region || locale.maximize().region;
        return region ? region.toUpperCase() : 'US';
    } catch {
        return 'US';
    }
}

// 2. Convert 2-letter ISO code ("IN") into flag emoji ("🇮🇳")
export function countryCodeToFlag(countryCode: string): string {
    const code = countryCode.trim().toUpperCase();
    if (code.length !== 2) return '🌐';

    return String.fromCodePoint(
        127397 + code.charCodeAt(0),
        127397 + code.charCodeAt(1)
    );
}

// 3. Get human-readable country name ("IN" -> "India")
const regionFormatter = new Intl.DisplayNames(['en'], { type: 'region' });
export function countryCodeToName(countryCode: string): string {
    try {
        return regionFormatter.of(countryCode.toUpperCase()) || countryCode.toUpperCase();
    } catch {
        return countryCode.toUpperCase();
    }
}