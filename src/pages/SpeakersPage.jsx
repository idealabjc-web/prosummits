import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Footer from "../components/Footer";
import { client, urlFor } from "../lib/sanity";
import { SPEAKERS } from "../data/constants";
import MasonryGrid from "../components/ui/masonry-grid";
import "../styles/pages.css";
import "../styles/Ambassadors.css";
import "../styles/MasonryGrid.css";
import AnimatedSpeakersGallery from "../components/AnimatedSpeakersGallery";
import coverImg from "../assets/ambassadors/Ambassador-img.png";
import banner2Img from "../assets/ambassadors/S_Calleri.jpg";
import banner1Img from "../assets/ambassadors/T_Calleri.jpg";

const ALL_17_SPEAKERS_FALLBACK = [
  {
    name: "Dr. Ignacio Bonasa Alzuria",
    role: "Brand Ambassador",
    location: "Toronto, Canada",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/669e46ffa5a1223941197eef7c8c30a0893e82dc-919x1377.jpg",
  },
  {
    name: "Giselle Arellano - Geronimo",
    role: "Brand Ambassador",
    location: "Miami, FL, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/37c65f184503537acd5ae3ba154818be2a4d22d2-1131x1600.jpg",
  },
  {
    name: "Argie Nell Nichols",
    role: "Keynote Speaker",
    location: "Los Angeles, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/66cd3786899559220f245c756b36714e9062c644-658x800.jpg",
  },
  {
    name: "Dr. Coylette James",
    role: "Guest Speaker",
    location: "New York, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/95a6878f540b87b024f12ad37c2b053e04df353c-400x400.jpg",
  },
  {
    name: "Amanda Bailey",
    role: "Keynote Speaker",
    location: "London, UK",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/8ba65824187abb2c0d585954a44b1cd76414f4c4-800x800.jpg",
  },
  {
    name: "Lydia gray",
    role: "Brand Ambassador",
    location: "Tokyo, Japan",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/cb1fa9fdd9f9219754cd439d633eca24561733e9-1600x898.jpg",
  },
  {
    name: "Debra Diana",
    role: "Brand Ambassador",
    location: "Dubai, UAE",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/78aa206043583c3083a4675aeb91e3e38da149e5-721x721.jpg",
  },
  {
    name: "Sayeda Naosheen Saberi",
    role: "Guest Speaker",
    location: "Dubai, UAE",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/3f25a641927853fa89b66b4d67533593b4d8e257-324x306.jpg",
  },
  {
    name: "Dr. Amanda Fernandez",
    role: "Brand Ambassador",
    location: "London, UK",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/81ee97b2a90bb68a0f5cf7d4f2dc12594beb0666-800x800.jpg",
  },
  {
    name: "Julia Evans",
    role: "Brand Ambassador",
    location: "Paris, France",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/108e2499aeb8471dafffba0cb27bcba6215abcdf-1551x1551.jpg",
  },
  {
    name: "Danielle Hurt",
    role: "Keynote Speaker",
    location: "Chicago, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/ea52a73ee7994be531b27b716599404fab191107-400x400.jpg",
  },
  {
    name: "Dorothy D Hart",
    role: "Guest Speaker",
    location: "Atlanta, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/177d0a2694677e54843581a3cd6eef4b6dde9d9b-400x400.jpg",
  },
  {
    name: "Kate Campbell",
    role: "Keynote Speaker",
    location: "Melbourne, Australia",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/35b9fb87197b2c0c328ac4ad565fe84c38baaee9-1024x1280.jpg",
  },
  {
    name: "Masood Hassan Qureshi",
    role: "Guest Speaker",
    location: "Toronto, Canada",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/2e2a7790204f88a4b3fb6ba71dd7dd4edd682fa7-800x1200.jpg",
  },
  {
    name: "Ken Wachsberger",
    role: "Guest Speaker",
    location: "Ann Arbor, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/1aba8ac0de4c3f743bd4148639dff3101ad29661-274x229.jpg",
  },
  {
    name: "Jameilla Jenell Robinson-Frazier",
    role: "Keynote Speaker",
    location: "Houston, USA",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/30ee0e5753efbc1c05e966860a9eab0e6d548b75-800x800.jpg",
  },
  {
    name: "Helen Perry",
    role: "Guest Speaker",
    location: "London, UK",
    imageUrl: "https://cdn.sanity.io/images/gmr7l147/production/fe677281c07eaf2f8d2a0a353551d415d1d28f70-687x1222.jpg",
  },
];

/**
 * SpeakersPage
 * Dedicated page showcasing all event speakers with expanded bios.
 */
export default function SpeakersPage() {
  const [speakers, setSpeakers] = useState([]);
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const isAmbassadorsPage = location.pathname.includes("ambassadors");

  useEffect(() => { 
    window.scrollTo(0, 0); 
    
    const fetchSpeakers = async () => {
      try {
        const query = isAmbassadorsPage 
          ? `*[_type == "speaker" && personType == "ambassador"] | order(_createdAt desc)`
          : `*[_type == "speaker" && (personType == "speaker" || !defined(personType))] | order(_createdAt desc)`;
          
        const data = await client.fetch(query);
        const fallbackData = SPEAKERS.filter(s => 
          isAmbassadorsPage ? s.personType === "ambassador" : s.personType !== "ambassador"
        );
        if (data && data.length > 0) {
          // Merge: use ALL Sanity speakers + any local speakers not already in Sanity (by trimmed name)
          const sanityNames = new Set(data.map(s => s.name?.trim().toLowerCase()).filter(Boolean));
          const extras = fallbackData.filter(s => !sanityNames.has(s.name?.trim().toLowerCase()));
          setSpeakers([...data, ...extras]);
        } else {
          setSpeakers(fallbackData);
        }
      } catch (err) {
        console.error("Error fetching speakers:", err);
        setSpeakers(SPEAKERS.filter(s => 
          isAmbassadorsPage ? s.personType === "ambassador" : s.personType !== "ambassador"
        ));
      } finally {
        setLoading(false);
      }
    };

    fetchSpeakers();
  }, [isAmbassadorsPage]);

  // Display ALL speakers from Sanity (plus fallback speakers if Sanity is unreachable), with NO hard limit
  const allSpeakers = useMemo(() => {
    const resolvedFromLive = (speakers || []).map((s) => {
      const normalizedName = s.name?.trim().toLowerCase();
      const fallback = ALL_17_SPEAKERS_FALLBACK.find(
        (f) => f.name.trim().toLowerCase() === normalizedName
      );
      return {
        ...fallback,
        ...s,
        name: s.name?.trim() || fallback?.name || "Featured Speaker",
        role: s.role || fallback?.role || "Featured Speaker",
        location: s.location || fallback?.location || "Global Faculty",
      };
    });

    if (resolvedFromLive.length === 0) {
      return ALL_17_SPEAKERS_FALLBACK;
    }

    const existingNames = new Set(
      resolvedFromLive.map((s) => s.name?.trim().toLowerCase()).filter(Boolean)
    );
    const missingFallbacks = ALL_17_SPEAKERS_FALLBACK.filter(
      (f) => !existingNames.has(f.name.trim().toLowerCase())
    );
    return [...resolvedFromLive, ...missingFallbacks];
  }, [speakers]);

  const getSpeakerImage = (speaker) => {
    if (speaker.image) {
      try {
        return urlFor(speaker.image).width(600).url();
      } catch {
        // continue to fallback
      }
    }
    return (
      speaker.imageUrl ||
      speaker.img ||
      speaker.legacyImageUrl ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80"
    );
  };

  const roles = [
    { icon: "🎤", title: "Expert Keynotes", desc: "Our speakers deliver high-impact keynote presentations at global conferences and panel discussions.", color: "#7B2FBE" },
    { icon: "🌐", title: "Thought Leadership", desc: "They lead conversations on emerging trends, connecting professionals and advocates in their regions.", color: "#E01F5C" },
    { icon: "📢", title: "Global Advocacy", desc: "Speakers amplify our mission through scientific insight, public speaking, and grassroots engagement.", color: "#F47B20" },
    { icon: "🤝", title: "Expert Mentorship", desc: "They mentor emerging leaders, supporting delegates in their scientific and professional growth journeys.", color: "#6DBE45" },
  ];

  // Animation variants
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <div className="page-fade">
      {/* Hero */}
      <section className="page-hero">
        <Link to="/" className="page-hero-back">← Back to Home</Link>
        <span className="page-hero-tag" style={{ color: "#7B2FBE" }}>
          {isAmbassadorsPage ? "Global Brand Ambassadors" : "Global Thought Leaders"}
        </span>
        <h1>
          Meet Our<br />
          <em>{isAmbassadorsPage ? "Brand Ambassadors" : "World-Class Speakers"}</em>
        </h1>
        <p className="page-hero-desc">
          {isAmbassadorsPage 
            ? "Meet the dedicated brand ambassadors who represent and amplify the ProSummits mission across the globe."
            : "Meet the visionary experts, industry leaders, and researchers who shape the conversations at ProSummits conferences worldwide."
          }
        </p>
        <div className="scroll-indicator">
          <div className="mouse">
            <div className="wheel"></div>
          </div>
          <span className="scroll-text">Meet {isAmbassadorsPage ? "Ambassadors" : "Speakers"}</span>
        </div>
      </section>

      {/* Featured Cover Image */}
      <div className="page-content" style={{ paddingTop: 0 }}>
        <motion.div className="featured-banner" {...fadeIn}>
          <img
            src={coverImg}
            alt="ProSummits Homepage Cover"
          />
        </motion.div>
      </div>

      {/* Full-Page Side-by-Side Banners */}
      <div className="page-content" style={{ paddingTop: 0 }}>
        <div className="poster-grid">
          <motion.div {...fadeIn}>
            <img
              src={banner2Img}
              alt="Ambassador Info 2"
            />
          </motion.div>
          <motion.div {...fadeIn}>
            <img
              src={banner1Img}
              alt="Ambassador Info 1"
            />
          </motion.div>
        </div>
      </div>

      <div className="page-content speakers-page-content">
        <div style={{ marginBottom: 64 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,.4)' }}>
              Loading speakers...
            </div>
          ) : isAmbassadorsPage ? (
            <div className="amb-grid">
              {speakers.map((s, i) => {
                const imgUrl = s.image
                  ? urlFor(s.image).width(400).url()
                  : s.img || s.legacyImageUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80";
                
                return (
                  <div key={s._id || i} className="amb-card">
                    <div className="amb-av">
                      {imgUrl ? <img src={imgUrl} alt={s.name || `Ambassador ${i}`} /> : (s.initials || "A")}
                    </div>
                    <div className="amb-name">{s.name}</div>
                    <div className="amb-role">{s.role}</div>
                    <div className="amb-loc">{s.location}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {/* Circular Orbital Animation */}
              <AnimatedSpeakersGallery speakers={speakers} />

              {/* Interactive 3D Parallax Masonry Grid with ALL Speakers */}
              <div className="speaker-masonry-section">
                <div className="speaker-masonry-header">
                  <span className="section-tag" style={{ color: "#F47B20" }}>
                    Global Faculty &amp; Keynotes
                  </span>
                  <h2 className="section-title">
                    Distinguished <em style={{ color: "#F47B20" }}>Speakers Gallery</em>
                  </h2>
                  <p className="section-desc" style={{ margin: "0 auto" }}>
                    Explore all {allSpeakers.length} esteemed global keynote speakers, researchers, and thought leaders shaping our 2026–2027 summits. Hover over each portrait to experience the interactive 3D parallax tilt.
                  </p>
                </div>

                <MasonryGrid
                  items={allSpeakers}
                  className="masonry-columns columns-1 sm:columns-2 lg:columns-3 xl:columns-4"
                  gap="1.5rem"
                  renderItem={(speaker, index) => {
                    const imgUrl = getSpeakerImage(speaker);

                    return (
                      <div className="speaker-masonry-card">
                        <div className="speaker-masonry-img-wrapper">
                          <img
                            src={imgUrl}
                            alt={speaker.name || `Speaker ${index + 1}`}
                            className="speaker-masonry-img"
                            loading="lazy"
                            onError={(e) => {
                              // If CDN image fails, fallback to unsplash
                              e.currentTarget.src =
                                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80";
                            }}
                          />
                          <div className="speaker-masonry-overlay" />
                          <div className="speaker-masonry-name-plate">
                            <h3 className="speaker-masonry-name">{speaker.name}</h3>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
              </div>
            </>
          )}
        </div>

        {/* What Speakers Do */}
        <div className="sec-head ctr" style={{ marginBottom: 40 }}>
          <span className="section-tag" style={{ color: "#E01F5C" }}>Speaker Program</span>
          <h2 className="section-title">
            Our Speaker <em style={{ color: "#E01F5C" }}>Contributions</em>
          </h2>
          <p className="section-desc" style={{ margin: "0 auto" }}>
            Our speakers play a vital role in extending ProSummits' reach and impact
            around the world through expert knowledge, advocacy, and mentorship.
          </p>
        </div>

        <div className="values-grid" style={{ marginBottom: 64 }}>
          {roles.map((r, i) => (
            <div key={i} className="value-card"
              style={{ borderColor: r.color + "33" }}
              onMouseEnter={ev => ev.currentTarget.style.borderColor = r.color + "77"}
              onMouseLeave={ev => ev.currentTarget.style.borderColor = r.color + "33"}
            >
              <div className="value-icon"
                style={{ background: r.color + "18", border: `1px solid ${r.color}44` }}
              >
                {r.icon}
              </div>
              <div>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Become a Speaker CTA */}
        <div className="sec-head ctr" style={{ marginBottom: 32 }}>
          <span className="section-tag" style={{ color: "#F9C515" }}>Collaborate</span>
          <h2 className="section-title">
            Join Our <em style={{ color: "#F9C515" }}>Global Faculty</em>
          </h2>
          <p className="section-desc" style={{ margin: "0 auto" }}>
            Are you a researcher, leader, or innovator with a story to tell? We're always looking
            for world-class speakers to join our global network.
          </p>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Link to="/register" className="btn-g" style={{ marginRight: 14 }}>
            Apply to Speak
          </Link>
          <Link to="/events" className="btn-o">
            Explore Events
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
