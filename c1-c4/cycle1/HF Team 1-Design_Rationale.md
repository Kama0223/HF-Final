**Design Rationale Document**

**Introduction**

The Indigenous Art Atlas is a community-driven digital platform designed to record, protect, and share Indigenous artworks across Australia. The aim is to support artists, respect culture and give public a way to learn about indigenous art. This document explains about our design choices through personas, user flow, wireframes and rationale. Each decision is carefully linked to the identified user needs, cultural considerations, and usability principles in a respectful way.

**1.Personas**

**Persona 1: Chinnie Pwerle**

- Age is 65, Traditional Indigenous artist (Northern Territory)
- Goal is to preserve culture, to gain recognition, to generate fair income and to support community.
- Struggles with Limited digital literacy, inconsistent posting, low engagement on existing platforms, weak internet connectivity.
- Mostly uses mobile phone.
- Needs to get recognition for her work and a simple, reliable way to share art through online.

**Persona 2: Rose Kame Kngwarreye**

- Age is 42, Contemporary Indigenous artist (Northern Territory/Australia)
- Goals are to showcase art respectfully, protect sensitive sites, to connect with galleries and researchers.
- Struggles with cultural appropriation, lack of getting proper crediting, poor platform sensitivity, mixed digital barriers.
- Devices used is 60% mobile, 10% tablet, 30% laptop.
- Needs to be recognised, needs cultural respect and supports cultural respects.

**Persona 3: David Namatjira**

- Age is 34, Married. Self-taught, mentored by elders and art programs, Indigenous Artist (Traditional and Digital Art). From Alice Springs, Northern Territory.
- Needs an easy platform to display and sell artworks, keep them safe from getting copied, and guide upcoming artists
- Risk of art being copied or misused online, limited/slow internet in regional areas, difficulty in using websites with technical and e-commerce.
- Devices used are Lenovo Windows laptop and iPhone 8.

**2\. User Flows**

**Flow 1: User registration**

<br> <!-- Samar's file to be added here -->
<img src="imgs/User Flows/User Flow 1 - User Registration.png" width="auto"/> <br> <br>

### User Flow 2 - Submit Art
<br> <!-- Ros Martina's file to be added here -->
<br> <img src="imgs/User Flows/User Flow 2 - Submit Art.png" width="auto"/> <br> <br>

### User Flow 3 - Browse Art Listing
<br> <!-- Deepak's file to be added here -->
<img src="imgs/User Flows/user flow - browse art listing.png" width="auto"/> <br> <br>

This flow shows how visitors and users interact with the homepage, explore maps, browse listings, and view detailed artwork pages with the option to return to maps or continue exploring.

**3\. Wireframes (Key Pages)**

**Homepage**

- Main banner with the option showing “Explore the maps”.
- Interactive Leaflet map showing art markers.
- Featured artworks.
- Footer: ethics, usage guidelines, disclaimers.

**Browse Art**

- Filter sidebar.
- Sort controls like Date, Title, Artist, Location.
- Grid cards with thumbnail, title, short description, artist credit.

**Art Detail Page**

- Image gallery with navigation.
- Metadata with title, artist, type, period, condition.
- Location: generalised by default, share only with permission.
- Artist bio and profile link.
- Report button for cultural guardianship.

**Submission Form**

- 3-step process (Details, Location, Images).
- Inline validation, autosave drafts.

**4\. Design Rationale**

The design rationale describes the choices made and the reasons behind them, showing how they connect to user needs and usability principles. It also explains in detail the layout, navigation, and interaction patterns.

**Layout**

- Homepage starts with a map that connects artworks to Country and helping users easy to understand the context.
- Browse page uses a clear card layout that keeps things simple and clear with artist names visible always.
- Detail pages combine images, metadata, and artist bio in one place to build trust.

**Navigation**

- The top bar includes Home, Browse, About, Guidelines, Contact, Login/Register.
- Guidelines are given early to highlight the cultural respect.
- Filters and sorting make searching fast and transparent.
- Pagination helps on slow internet and improves accessibility even in remote area.

**Interaction**

- Submission form with 3 steps to match how artists think.
- Autosave prevents from losing data even if the internet drops out
- Sensitivity flags and ‘shared with permission’ prompts keep control with the artist.
- Simple, clear language is used instead of technical terms.

**Accessibility & Performance**

- High-contrast colours, text alternatives for images, larger tap targets on mobile.
- Compressed images, caching, and draft-first publishing support artists in remote areas.

**Safety & Consent**

- Every submission must include artist acknowledgment and confirmation of rights.
- Licensing options protects intellectual property.
- Report and takedown tools give artists and custodians control.

**Traceability to Personas**

- Chinnie values most is the easy mobile posting, featured artworks for recognition.
- Rose focuses on sensitivity options, required credits and detailed metadata for research.
- David needs licensing, provenance, compressed uploads for low bandwidth use.

**5\. Risks & Mitigations**

| **Risk** | **Mitigation Strategy** |
| --- | --- |
| Overexposure of sites | Apply default limited detail display and provide takedown tools. |
| Low digital literacy | Use step-by-step forms, inline guidance and maintain a human contact/support channel. |
| Bandwidth issues | Implement compression, caching, and pagination to improve the performance. |
| Misattribution | Requires mandatory credit fields and embed provenance metadata to ensure the accountability. |

**6\. Future Enhancements**

- Multilingual support (including other Indigenous languages).
- Collaborative draft submission.
- Draft collaboration which enables user to review before publishing.

**7\. Conclusion**

Our UX design makes the Indigenous Art Atlas is more than just a website, is a respectful cultural platform. By meeting the goals and needs of Chinnie, Rose, and David, the design values and respect Indigenous culture while enabling usability, accessibility, and trust. The Atlas is designed for everyone, can work in remote areas and for long-term.

**8.References.**

_Finest Aboriginal Art Online by Leading Indigenous Artists_. (2025, August 18). Artlandish Aboriginal Art. <https://www.aboriginal-art-australia.com/?srsltid=AfmBOoqwKgReJV8jjE1XneKAyeJT5fr7kv-NqyeYqhkMVNMXLTRWI-tT>

GitHub. (2025). _GitHub_. GitHub. <https://github.com/>

Japingka Aboriginal Art. (2025). _Japingka Aboriginal Art Gallery - Perth, Western Australia_. Japingka Aboriginal Art Gallery. <https://japingkaaboriginalart.com/>

_Login | Figma_. (2025). Figma. <https://www.figma.com/files/team/1534422837320862462/recents-and-sharing?fuid=1534422832820849653>