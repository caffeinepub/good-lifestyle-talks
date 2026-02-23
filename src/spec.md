# Good Lifestyle Talks

## Current State

Fresh Caffeine project with shadcn/ui components installed. No backend or frontend application code exists yet. Only boilerplate React setup with Internet Identity provider and React Query configured.

## Requested Changes (Diff)

### Add

**Backend:**
- Talk submission system (create, read, list talks)
- Talk data model: title, speaker name, topic/category, description, date, duration
- Upvote/like system for talks
- Comment system for discussions on talks
- Filtering and sorting (by category, popularity, date)

**Frontend:**
- Landing page with featured/popular talks
- Talk listing page with filters (category, sort by date/popularity)
- Individual talk detail page with comments
- Talk submission form
- Upvote/like buttons
- Comment creation and display
- Responsive design with modern lifestyle-focused aesthetic

### Modify

None (new application)

### Remove

None (new application)

## Implementation Plan

1. **Select Components:**
   - Authorization component for user authentication and content moderation
   
2. **Backend Generation:**
   - Talk management (CRUD operations)
   - Upvote/like tracking per user per talk
   - Comment system with user attribution
   - Category/topic filtering
   - Sorting by popularity (upvotes) and date
   - User authorization for content creation

3. **Frontend Implementation:**
   - Home page: hero section + featured/popular talks grid
   - Browse page: filterable talk list (categories: Health, Fitness, Nutrition, Mental Wellness, Mindfulness, Work-Life Balance)
   - Talk detail page: full information + upvote button + comment thread
   - Submit talk page: form for authenticated users
   - Navigation bar with auth status
   - Responsive card-based layouts
   - Integration with backend APIs
   - Internet Identity authentication flow

## UX Notes

- Clean, modern design emphasizing wellness and positivity
- Easy discovery through categories and sorting
- Social engagement through upvotes and comments
- Simple talk submission flow for community contributions
- Clear visual hierarchy for talk information
- Mobile-friendly interface for on-the-go browsing
