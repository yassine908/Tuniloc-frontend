# SuggestedProperties Component - Integration Guide

## Component Created ✅
- **Location**: `src/components/common/SuggestedProperties.jsx`
- **Styles**: `src/css/SuggestedProperties.css` (already exists)
- **API Endpoint**: `suggestions/{serviceId}?type=city&limit=6`

## Features Implemented
✅ Horizontal scrollable list (responsive grid)
✅ Property cards with image, title, location, price, availability badge
✅ Section title: "Logements similaires"
✅ Subtitle: "Vous pourriez aussi aimer"
✅ Hover effects (scale + shadow)
✅ "Voir plus" button → redirects to `/listings`
✅ Skeleton loader for loading state
✅ Mobile-friendly horizontal scroll
✅ Default suggestion type: `city`
✅ Auto-fetch from API

---

## Integration Steps

### 1. **HomeDetails.jsx**

#### Step 1.1: Import the component
Add this import at the top of the file (around line 7):

```jsx
import SuggestedProperties from "./SuggestedProperties";
```

#### Step 1.2: Add the component to JSX
Place it before the `<Footer />` component (around line 700+):

```jsx
{/* Suggested Properties Section */}
<SuggestedProperties
  serviceId={params.id}
  currentPath="/home"
/>

<Footer />
```

---

### 2. **ClientdetailsPage.jsx**

#### Step 2.1: Import the component
Add this import at the top (around line 6):

```jsx
import SuggestedProperties from "../common/SuggestedProperties";
```

#### Step 2.2: Add the component to JSX
Place it before the closing main div or footer section:

```jsx
{/* Suggested Properties Section */}
<SuggestedProperties
  serviceId={id}
  currentPath="/client/services"
/>
```

---

## Component Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `serviceId` | number/string | ✅ Yes | - | The current service/property ID to get suggestions for |
| `currentPath` | string | ❌ No | "/home" | Base path for property links (e.g., /home, /client/services) |

---

## Component Behavior

### Auto-fetching
- Component automatically fetches suggestions when `serviceId` changes
- Default filter: `type=city` (properties in same city)
- Limit: 6 properties max

### Loading State
- Shows 4 skeleton cards while loading
- Smooth animation effect

### Empty State
- Component returns `null` if no properties found
- Component returns `null` if error occurs
- No visual clutter when no suggestions available

### Mobile Responsiveness
- Desktop: Grid layout (4 columns)
- Tablet: Grid layout (responsive)
- Mobile: Horizontal scroll with snap points

---

## API Response Expected Format

```json
{
  "status": true,
  "message": "Suggestions récupérées avec succès",
  "data": {
    "suggestions": [
      {
        "id": 1,
        "title": "Appartement moderne",
        "localisation": "Tunis",
        "price": 800,
        "image": "properties/image.jpg",
        "availability": 1,
        "images": [
          {
            "id": 1,
            "service_id": 1,
            "name": "properties/image.jpg",
            "sort_order": 1
          }
        ]
      }
    ]
  }
}
```

---

## Styling Classes Used (from SuggestedProperties.css)

- `.sp-wrap` - Main container
- `.sp-head` - Header with title and "Voir plus" button
- `.sp-title` - "Logements similaires"
- `.sp-subtitle` - "Vous pourriez aussi aimer"
- `.sp-track` - Grid container for cards
- `.sp-card` - Individual property card
- `.sp-image-wrap` - Image container
- `.sp-badge` - Availability badge (sp-badge--ok / sp-badge--ko)
- `.sp-body` - Card content
- `.sp-card-title` - Property title
- `.sp-location` - Location with icon
- `.sp-price` - Price display
- `.sp-more-btn` - "Voir plus" button

---

## Example Usage

```jsx
import React from "react";
import SuggestedProperties from "./SuggestedProperties";

function PropertyDetailPage() {
  const propertyId = 42;

  return (
    <div>
      {/* Your property details here */}

      {/* Suggested properties */}
      <SuggestedProperties
        serviceId={propertyId}
        currentPath="/properties"
      />
    </div>
  );
}
```

---

## Customization Options

### Change Suggestion Type
Edit line 24 in `SuggestedProperties.jsx`:

```jsx
// Default: city-based suggestions
`${apiUrl}suggestions/${serviceId}?type=city&limit=6`

// Type-based suggestions (apartment, house, etc.)
`${apiUrl}suggestions/${serviceId}?type=type&limit=6`

// Price-based suggestions
`${apiUrl}suggestions/${serviceId}?type=price&limit=6`
```

### Change Property Limit
Modify `limit` parameter (max 12):

```jsx
`${apiUrl}suggestions/${serviceId}?type=city&limit=8`
```

### Change "Voir plus" Link
Edit line 132 in `SuggestedProperties.jsx`:

```jsx
<Link to="/listings" className="sp-more-btn">
  Voir plus
</Link>
```

---

## Troubleshooting

### Issue: Properties not loading
✅ **Check**: API endpoint is accessible
✅ **Check**: `serviceId` prop is passed correctly
✅ **Check**: API returns `status: true`

### Issue: Images not showing
✅ **Check**: `fileUrl` in `http.jsx` points to correct backend URL
✅ **Check**: Image paths in database are correct
✅ **Check**: Storage folder has correct permissions

### Issue: Mobile scroll not working
✅ **Check**: CSS file is imported
✅ **Check**: Browser supports horizontal scroll
✅ **Check**: Parent container has no `overflow: hidden`

---

## Next Steps

1. Import the component in both pages
2. Add the component to JSX with correct props
3. Test on different screen sizes
4. Verify API response format matches expected structure
5. Test different suggestion types (city, type, price)

---

**Component is ready to use! 🚀**
