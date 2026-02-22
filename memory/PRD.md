# Someshwar Nath Mandir Website - Product Requirements Document

## Project Overview
**Project Name:** Someshwar Nath Mandir Website  
**Type:** Temple Website (Informational + Contact)  
**Location:** Areraj, East Champaran, Bihar  
**Nickname:** Kashi of Bihar (बिहार का काशी)

## Original Problem Statement
Create a temple website for Someshwar Nath Mandir located in Areraj, District East Champaran, Bihar. The temple is nicknamed "Kashi of Bihar" and is a 2000+ year old sacred Siddh Peeth featuring a Panchmukhi Swayambhu Shivling.

## User Personas
1. **Devotees**: Seeking darshan timings, temple information, and festival schedules
2. **Tourists**: Looking for directions, history, and cultural significance
3. **Event Planners**: Needing festival dates and temple contact information
4. **Temple Management**: Managing contact form submissions and newsletter

## Core Requirements

### Design Requirements
- **Theme:** Traditional saffron/orange with gold accents
- **Languages:** Bilingual (Hindi + English)
- **Style:** Spiritual, culturally appropriate, conversion-optimized
- **Colors:** Primary: Orange (#FF9933), Gold (#FFD700)
- **Guidelines:** No dark gradients, lucide-react icons only, proper spacing

### Functional Requirements
1. Comprehensive temple information
2. Bilingual language toggle
3. Smooth section navigation
4. Image gallery with lightbox
5. Contact form (frontend only with mock)
6. Responsive design for all devices

## What's Been Implemented (December 2024)

### Phase 1: Frontend with Mock Data ✅
**Date:** December 2024

#### Sections Created:
1. **Header**
   - Logo with Om symbol
   - Navigation menu (8 sections)
   - Language toggle (Hindi/English)
   - Mobile responsive menu

2. **Hero Section**
   - Full-screen hero with temple image
   - Temple name and nickname
   - Location information
   - Key highlights
   - CTA buttons for Darshan timings and Learn more

3. **About Section**
   - Temple introduction
   - 5 key features with checkmarks
   - Image showcase
   - Cultural significance highlight

4. **History Section**
   - 4 historical/mythological cards:
     * Ancient Establishment
     * Swayambhu Shivling
     * Lord Ram's Visit
     * Cultural Significance
   - Sacred Shivling image

5. **Darshan Timings Section**
   - 5 daily schedules
   - Special notes for Shravan and Mahashivratri
   - Abhishek timings
   - Prasad distribution times

6. **Festivals Section**
   - 5 major festivals:
     * Mahashivratri
     * Shravan Month
     * Shravan Somvar
     * Pradosh Vrat
     * Annual Fair
   - Festival crowd image

7. **Gallery Section**
   - 5 temple images provided by user
   - Lightbox modal for full view
   - Image captions in both languages

8. **Directions Section**
   - 3 transportation modes (Air, Train, Road)
   - 4 nearby major cities with distances
   - Google Maps integration link

9. **Contact Section**
   - Contact form (Name, Email, Phone, Message)
   - Temple address
   - Phone numbers
   - Email address
   - Temple image

10. **Footer**
    - Temple information
    - Quick links to all sections
    - Contact details
    - Social media placeholders
    - Copyright notice

#### Technical Implementation:
- React with functional components
- Context API for language management
- Shadcn UI components
- Lucide-react icons
- Tailwind CSS for styling
- Mock data in separate file
- Smooth scroll behavior
- Toast notifications (Sonner)

#### Files Created:
- `/app/frontend/src/mockData.js` - All temple data
- `/app/frontend/src/context/LanguageContext.js` - Language state management
- `/app/frontend/src/components/Header.js`
- `/app/frontend/src/components/Hero.js`
- `/app/frontend/src/components/About.js`
- `/app/frontend/src/components/History.js`
- `/app/frontend/src/components/Darshan.js`
- `/app/frontend/src/components/Festivals.js`
- `/app/frontend/src/components/Gallery.js`
- `/app/frontend/src/components/Directions.js`
- `/app/frontend/src/components/Contact.js`
- `/app/frontend/src/components/Footer.js`
- `/app/frontend/src/App.js` - Updated
- `/app/frontend/src/App.css` - Updated

## Prioritized Backlog

### P0 - Backend Implementation (Next Phase)
1. Contact form API endpoint
2. Newsletter subscription endpoint
3. Form data storage in MongoDB
4. Email notification system
5. Admin panel for viewing submissions

### P1 - Enhanced Features
1. Online donation system
2. Prasad booking functionality
3. Event registration
4. Daily Aarti schedule management
5. Temple news/updates section
6. Photo upload for devotees
7. Virtual darshan (live streaming)

### P2 - Advanced Features
1. Multi-language support (beyond Hindi/English)
2. Mobile app
3. Push notifications for festivals
4. Accommodation booking
5. Temple shop for puja materials
6. Volunteer registration
7. Digital prasad delivery

## Next Tasks
1. **User Review:** Get feedback on current frontend design and content
2. **Content Review:** Verify all temple information accuracy
3. **Backend Planning:** Create API contracts for contact form and newsletter
4. **Database Schema:** Design MongoDB collections for submissions
5. **Integration:** Connect frontend forms to backend APIs
6. **Testing:** Comprehensive testing of all features
7. **Content Addition:** Add more temple images if available
8. **SEO Optimization:** Meta tags, schema markup for temple
9. **Performance:** Image optimization, lazy loading

## API Contracts (For Backend Implementation)

### Contact Form
**Endpoint:** `POST /api/contact`
```json
{
  "name": "string",
  "email": "string",
  "phone": "string (optional)",
  "message": "string"
}
```

### Newsletter Subscription
**Endpoint:** `POST /api/newsletter`
```json
{
  "email": "string",
  "language": "en | hi"
}
```

## Technical Stack
- **Frontend:** React 19, Tailwind CSS, Shadcn UI
- **Backend:** FastAPI (To be implemented)
- **Database:** MongoDB (To be implemented)
- **Hosting:** Emergent Platform
- **Icons:** Lucide-react
- **Notifications:** Sonner

## Design Guidelines Followed
✅ Traditional saffron/orange with gold accents  
✅ No dark colorful gradients  
✅ Lucide-react icons (no emoji icons)  
✅ Proper spacing and layout  
✅ Bilingual support  
✅ Responsive design  
✅ Smooth transitions  
✅ Cultural appropriateness  
✅ Conversion-optimized CTAs

## Success Metrics
- User engagement with language toggle
- Contact form submissions
- Gallery image views
- Section navigation patterns
- Mobile vs desktop usage
- Average session duration

---
Last Updated: December 2024
