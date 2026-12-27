import { useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { destinations } from "../store/useTravelStore";
import { DestinationCard } from "../components/ui/DestinationCard";

import { destinationOptions, filterDestinations, sortDestinations, countDestinationOptions, parseCatalogParams, updateCatalogParams, catalogFilterSummary, travelMonths, countTravelMonths, catalogReturnSearch, clearCatalogParams } from '../store/destinationFilters.js';

const regions = destinationOptions(destinations, 'region');
const types = destinationOptions(destinations, 'type');

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const searchInput = useRef(null);
  const returnSearch = catalogReturnSearch(params, destinations);
  const { region, type, search, order, month = '' } = parseCatalogParams(params, destinations);
  const setRegion = value => setParams(updateCatalogParams(params,'region',value));
  const setType = value => setParams(updateCatalogParams(params,'type',value));
  const setSearch = value => setParams(updateCatalogParams(params,'q',value), { replace:true });
  const setMonth = value => setParams(updateCatalogParams(params,'month',value));
  const setOrder = value => setParams(updateCatalogParams(params,'sort',value));
  const filtered = useMemo(() => sortDestinations(filterDestinations(destinations, region, type, search, month), order), [region, type, search, order, month]);

  const summary = catalogFilterSummary({region,type,search,order,month});
  const regionCounts = countDestinationOptions(filterDestinations(destinations, '', type, search, month), 'region');
  const typeCounts = countDestinationOptions(filterDestinations(destinations, region, '', search, month), 'type');
  const monthCounts = countTravelMonths(filterDestinations(destinations, region, type, search));

  return (
    <section className="min-h-screen bg-ink px-6 pb-28 pt-40 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow eyebrow-hover">The collection</p>
        <h1 className="serif mt-5 max-w-2xl text-5xl leading-tight sm:text-6xl hover-heading cursor-default">
          Places with a lasting effect.
        </h1>

        <div className="mt-12 flex flex-wrap gap-5 border-y border-white/10 py-5">
          <label className="text-sm">Search destinations, trip types, seasons or highlights
            <input ref={searchInput} className="ml-2 bg-ink p-2" type="search" maxLength={120} value={search}
              onChange={event => setSearch(event.target.value)} />
          </label>
          <label className="text-sm">Region
            <select className="ml-2 bg-ink p-2" value={region} onChange={event => setRegion(event.target.value)}>
              <option value="">All regions</option>
              {regions.map(value => <option key={value} value={value}>{value} ({regionCounts.get(value) ?? 0})</option>)}
            </select>
          </label>
          <label className="text-sm">Trip type
            <select className="ml-2 bg-ink p-2" value={type} onChange={event => setType(event.target.value)}>
              <option value="">All types</option>
              {types.map(value => <option key={value} value={value}>{value} ({typeCounts.get(value) ?? 0})</option>)}
            </select>
          </label>
          <label className="text-sm">Travel month
            <select className="ml-2 bg-ink p-2" value={month} onChange={event => setMonth(event.target.value)}>
              <option value="">Any month</option>
              {travelMonths.map(value => <option key={value} value={value}>{value} ({monthCounts.get(value) ?? 0})</option>)}
            </select>
          </label>
          <label className="text-sm">Sort journeys
            <select className="ml-2 bg-ink p-2" value={order} onChange={event => setOrder(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </label>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <p role="status">{filtered.length} {filtered.length === 1 ? 'journey' : 'journeys'}</p>
          {!!summary.length && <button type="button" className="filter-btn" onClick={() => {
            // The reset button disappears when the filters clear; keep keyboard
            // users on the persistent search control instead of dropping focus.
            searchInput.current?.focus();
            setParams(clearCatalogParams(params));
          }}>Reset catalog view</button>}
        </div>
        {!!summary.length && <p className="mt-3 text-sm text-white/65">Active: {summary.join(' · ')}</p>}
        {!filtered.length && <p className="mt-8 text-white/65">No journeys match. Try changing one of your filters.</p>}

        {/* Cards */}
        <motion.div
          layout
          className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((d, i) => (
            <DestinationCard key={d.id} destination={d} index={i} catalogSearch={returnSearch} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
