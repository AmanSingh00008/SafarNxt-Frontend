const HOME_TITLE = 'Safarnxt — Journeys beyond ordinary';
const PAGE_TITLES = new Map([
    ['/destinations', 'Destinations'],
    ['/about', 'Our story'],
    ['/contact', 'Plan your journey'],
]);

export function getPageTitle(pathname, destinations) {
    // React Router accepts a trailing slash and matches static paths
    // case-insensitively. The destination lookup retains its exact ID matching.
    const path = pathname.replace(/\/+$/, '') || '/';
    if (path === '/') return HOME_TITLE;
    const page = PAGE_TITLES.get(path.toLowerCase());
    if (page) return page + ' | Safarnxt';
    const detail = /^\/destinations\/([^/]+)$/i.exec(path);
    if (detail) {
        let slug;
        try { slug = decodeURIComponent(detail[1]); } catch { return 'Journey not found | Safarnxt'; }
        const journey = destinations.find(row => row.id === slug);
        return journey ? journey.name + ' | Safarnxt' : 'Journey not found | Safarnxt';
    }
    return 'Page not found | Safarnxt';
}

// Use the stable main landmark instead of a potentially lazy route's heading.
// Query-only catalog filtering and the first page load must not steal focus.
export function syncPageNavigation(document, pathname, previousPathname, destinations) {
    document.title = getPageTitle(pathname, destinations);
    if (previousPathname !== null && previousPathname !== pathname) {
        document.getElementById('main-content')?.focus({ preventScroll: true });
    }
}
