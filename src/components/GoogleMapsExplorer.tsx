import React, { useState } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow
} from "@vis.gl/react-google-maps";
import {
  MapPin,
  Compass,
  Navigation,
  Building,
  TreePine,
  ShieldCheck,
  Calendar,
  ExternalLink,
  Layers,
  Search,
  Info,
  Clock,
  Sparkles,
  Phone,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import firebaseConfig from "../../firebase-applet-config.json";

export interface CommunityLocation {
  id: string;
  name: string;
  category: "library" | "park" | "study" | "referral" | "sports";
  address: string;
  coordinates: { lat: number; lng: number };
  status: "active" | "pending_mou" | "appointment_only";
  statusLabel: string;
  description: string;
  operatingHours: string;
  referralNotice: string;
  phone?: string;
  notes?: string;
}

export const COMMUNITY_LOCATIONS: CommunityLocation[] = [
  {
    id: "loc-lennox-library",
    name: "Lennox Library — Teen Study Wing (Pending / TBA)",
    category: "library",
    address: "10248 Hawthorne Blvd, Lennox, CA 90304",
    coordinates: { lat: 33.9438, lng: -118.3534 },
    status: "pending_mou",
    statusLabel: "Initiated on the 14th • Pending HHS MOU (TBA)",
    description:
      "Designated teen academic study wing and reading space. Formal Memorandum of Understanding (MOU) currently in process with Department of Human Health Services.",
    operatingHours: "Schedule: By Appointment & Official Announcement (TBA)",
    referralNotice: "Strictly by appointment or counselor referral. No unauthorized walk-in classes.",
    phone: "(310) 674-0385",
    notes: "Site kickoff organized on the 14th. All public announcements pending formal MOU execution."
  },
  {
    id: "loc-lennox-park",
    name: "Lennox Park & Community Recreation Center",
    category: "park",
    address: "10828 S Condon Ave, Lennox, CA 90304",
    coordinates: { lat: 33.9372, lng: -118.3601 },
    status: "pending_mou",
    statusLabel: "Community Park Outreach • Pending County Agreement",
    description:
      "Open community park partner site for outdoor structured physical activity, mentoring walks, and team-building exercises.",
    operatingHours: "Supervised Sessions: Announced Ahead of Time",
    referralNotice: "Sessions facilitated by college student volunteers & appointed case counselors.",
    phone: "(310) 419-6712",
    notes: "Parks department collaboration letter submitted under 501(c)(3) sponsorship."
  },
  {
    id: "loc-watts-study",
    name: "Watts Youth & Cultural Study Center",
    category: "study",
    address: "103rd St & Central Ave, Watts, Los Angeles, CA 90002",
    coordinates: { lat: 33.9431, lng: -118.2548 },
    status: "appointment_only",
    statusLabel: "In-Person Study Hub • Strictly by Appointment",
    description:
      "Focused study hall and computer literacy room for youth completing court-mandated modules, resume building, and creative writing.",
    operatingHours: "Monday – Friday: 2:00 PM – 6:30 PM (Appointment Only)",
    referralNotice: "Youth must be referred through DCFS, Prop 36, or school counselor program.",
    phone: "(323) 564-0150",
    notes: "Equipped with high-speed internet, print station, and quiet audio booths."
  },
  {
    id: "loc-compton-campus",
    name: "Compton Avenue Leadership & Life Skills Campus",
    category: "referral",
    address: "Compton Ave & 108th St, Los Angeles, CA 90059",
    coordinates: { lat: 33.9385, lng: -118.2472 },
    status: "appointment_only",
    statusLabel: "Life Skills Training • Appointment / Referral Only",
    description:
      "Core campus for Youth Life Skills & Plan B Academy: 'Prepare a strong Plan B, build honest work habits, and save wisely.'",
    operatingHours: "Tuesday & Thursday: 3:30 PM – 7:00 PM",
    referralNotice: "Intake coordination managed by Founder & Executive Director.",
    phone: "(323) 567-2000",
    notes: "Classroom for young winners, cashier cash-counting drills, and mock interviews."
  },
  {
    id: "loc-sports-park",
    name: "South LA Sports & Athletic Training Ground",
    category: "sports",
    address: "Western Ave & Manchester Blvd, Los Angeles, CA 90047",
    coordinates: { lat: 33.9602, lng: -118.3092 },
    status: "active",
    statusLabel: "Active Youth Sports Field",
    description:
      "Athletic field for conditioning drills, basketball fundamentals, track & field, and stress reduction through healthy physical movement.",
    operatingHours: "Wednesday & Saturday: 9:00 AM – 1:00 PM",
    referralNotice: "Open to enrolled Second Chances Academy mentees with signed physical consent form.",
    phone: "(323) 778-0120",
    notes: "Coached by certified youth trainers and certified volunteer alumni."
  },
  {
    id: "loc-hhs-office",
    name: "HHS Regional Coordination & Case Office",
    category: "referral",
    address: "510 S Vermont Ave, Los Angeles, CA 90020",
    coordinates: { lat: 34.0664, lng: -118.2917 },
    status: "pending_mou",
    statusLabel: "County HHS Liaison • Administrative Registry",
    description:
      "Central liaison office for county mental health, youth diversion, and family support agency communications.",
    operatingHours: "Business Hours: 8:00 AM – 5:00 PM",
    referralNotice: "Official agency communications only. Managed through Command Agent Portal.",
    phone: "(213) 738-4601",
    notes: "Primary coordination node for county-wide MOU documentation."
  }
];

export const GoogleMapsExplorer: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<CommunityLocation | null>(COMMUNITY_LOCATIONS[0]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [mapType, setMapType] = useState<"roadmap" | "hybrid">("roadmap");

  // Read Maps API Key from environment or fallback to Firebase applet config key
  const mapsApiKey =
    (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
    (firebaseConfig as any).apiKey ||
    "";

  const filteredLocations = COMMUNITY_LOCATIONS.filter((loc) => {
    const matchesCategory = activeCategory === "all" || loc.category === activeCategory;
    const matchesSearch =
      !searchFilter.trim() ||
      loc.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      loc.address.toLowerCase().includes(searchFilter.toLowerCase()) ||
      loc.description.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getPinColor = (category: CommunityLocation["category"], status: CommunityLocation["status"]) => {
    if (status === "pending_mou") return { background: "#f59e0b", glyph: "#78350f" }; // Amber
    if (category === "library" || category === "study") return { background: "#3b82f6", glyph: "#1e3a8a" }; // Blue
    if (category === "sports") return { background: "#10b981", glyph: "#064e3b" }; // Emerald
    if (category === "park") return { background: "#06b6d4", glyph: "#164e63" }; // Cyan
    return { background: "#8b5cf6", glyph: "#4c1d95" }; // Purple
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0b132b] via-[#111d3b] to-[#0b132b] border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                Google Maps Platform
              </span>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Multi-State 501(c)(3) Sites
              </span>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold">
                Advanced Markers & Places
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2">
              Community Partner & Mentorship Sites Map
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl mt-1 leading-relaxed">
              Explore educational library hubs, regional parks, and counselor referral sites. In accordance with organizational guidelines, all classroom and youth tutoring sessions are <strong>strictly by appointment or counselor referral</strong>; Lennox Library & park sessions launched on the 14th remain <strong>Pending official HHS & County MOU / To Be Announced (TBA)</strong>.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <a
              href="https://sites.google.com/apwth.org/youth-mentorship-portal/home"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs shadow-lg transition cursor-pointer"
            >
              <span>Youth Mentorship Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Grid: Controls & Locations List (Left 4 cols) + Google Map (Right 8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Filter and Location Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* Search and Category Filters */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search by site name, city, address..."
                className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2.5 border border-slate-800 focus:border-amber-400 outline-none placeholder:text-slate-500"
              />
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { id: "all", label: "All Sites" },
                { id: "library", label: "Libraries" },
                { id: "park", label: "Parks" },
                { id: "study", label: "Study Halls" },
                { id: "referral", label: "Life Skills" },
                { id: "sports", label: "Sports" }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-amber-500 text-slate-950 shadow-md font-bold"
                      : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Locations Scroll List */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredLocations.map((loc) => {
              const isSelected = selectedLocation?.id === loc.id;
              const isPending = loc.status === "pending_mou";

              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-left space-y-2 ${
                    isSelected
                      ? "bg-amber-950/40 border-amber-500/60 shadow-lg ring-1 ring-amber-500/30"
                      : "bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                          isPending
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                            : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                        }`}
                      >
                        {loc.category === "library" ? (
                          <Building className="w-4 h-4" />
                        ) : loc.category === "park" ? (
                          <TreePine className="w-4 h-4" />
                        ) : (
                          <MapPin className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{loc.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{loc.address}</p>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 ${
                        isPending
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      }`}
                    >
                      {isPending ? "Pending MOU (TBA)" : "Appointment Only"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 font-light line-clamp-2 leading-relaxed">
                    {loc.description}
                  </p>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{loc.operatingHours.split(":")[0]}</span>
                    </span>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                        loc.address
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold"
                    >
                      <span>Directions</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Google Map Interactive Canvas */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-2xl relative">
            {/* Map Header Controls */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white font-mono uppercase">
                  Los Angeles & South Bay Regional Map
                </span>
              </div>

              {/* Toggle Map View Style */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setMapType("roadmap")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                    mapType === "roadmap"
                      ? "bg-amber-500 text-slate-950 shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Roadmap
                </button>
                <button
                  onClick={() => setMapType("hybrid")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                    mapType === "hybrid"
                      ? "bg-amber-500 text-slate-950 shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Satellite
                </button>
              </div>
            </div>

            {/* Google Maps Container */}
            <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 relative">
              <APIProvider apiKey={mapsApiKey} libraries={["places", "marker"]}>
                <Map
                  defaultCenter={{ lat: 33.9438, lng: -118.3300 }}
                  defaultZoom={12}
                  mapId="DEMO_MAP_ID"
                  mapTypeId={mapType}
                  internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                  style={{ width: "100%", height: "100%" }}
                  gestureHandling="greedy"
                  disableDefaultUI={false}
                >
                  {filteredLocations.map((loc) => {
                    const pinColor = getPinColor(loc.category, loc.status);
                    const isSelected = selectedLocation?.id === loc.id;

                    return (
                      <AdvancedMarker
                        key={loc.id}
                        position={loc.coordinates}
                        onClick={() => setSelectedLocation(loc)}
                        title={loc.name}
                      >
                        <Pin
                          background={isSelected ? "#f59e0b" : pinColor.background}
                          borderColor="#0f172a"
                          glyphColor="#ffffff"
                          scale={isSelected ? 1.25 : 1.0}
                        />
                      </AdvancedMarker>
                    );
                  })}

                  {selectedLocation && (
                    <InfoWindow
                      position={selectedLocation.coordinates}
                      onCloseClick={() => setSelectedLocation(null)}
                      headerContent={
                        <div className="font-bold text-xs text-slate-900 pr-4">
                          {selectedLocation.name}
                        </div>
                      }
                    >
                      <div className="text-slate-800 text-xs p-1 max-w-xs space-y-2">
                        <div className="text-[11px] font-mono text-slate-600">
                          {selectedLocation.address}
                        </div>
                        <div className="text-[11px] text-slate-700 leading-snug">
                          {selectedLocation.description}
                        </div>
                        <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[10px] text-amber-900 font-semibold">
                          {selectedLocation.referralNotice}
                        </div>
                        <div className="pt-1 flex items-center justify-between text-[11px]">
                          <span className="font-mono text-slate-500">
                            {selectedLocation.phone || "By Appt Only"}
                          </span>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                              selectedLocation.address
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                          >
                            <span>Open Directions</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </Map>
              </APIProvider>
            </div>

            {/* Bottom Status Ribbon */}
            <div className="mt-3 p-3 bg-slate-950/90 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  <strong>Legal Notice:</strong> All locations operate by appointment & referral only under Multi-State 501(c)(3) guidelines.
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                Google Maps API Connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
