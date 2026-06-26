import { useState, useEffect, useCallback } from "react";
import { apiUrl, token, httpGet, httpPost } from "../common/http";

/**
 * Hook for managing reviews for a specific service
 * @param {number|string} serviceId - The ID of the service
 * @returns {object} Reviews state and methods
 */
const useReviews = (serviceId) => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);

  // Review eligibility state
  const [canReview, setCanReview] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

  const fetchReviews = useCallback(
    async (pageNum = 1, append = false) => {
      if (!serviceId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${apiUrl}services/${serviceId}/reviews?page=${pageNum}`,
          {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: token() ? `Bearer ${token()}` : "",
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Failed to fetch reviews:", response.status, errorText);
          throw new Error("Failed to fetch reviews");
        }

        const data = await response.json();
        console.log("Reviews API response:", data);

        // Handle different response structures
        let reviewsData = [];
        if (Array.isArray(data)) {
          reviewsData = data;
        } else if (data.data) {
          reviewsData = Array.isArray(data.data) ? data.data : [];
        } else if (data.reviews) {
          reviewsData = Array.isArray(data.reviews) ? data.reviews : [];
        }

        if (append) {
          setReviews((prev) => [...prev, ...reviewsData]);
        } else {
          setReviews(reviewsData);
        }

        // Handle stats from different possible locations
        if (data.stats) {
          setStats(data.stats);
        } else if (data.statistics) {
          setStats(data.statistics);
        } else if (data.data?.stats) {
          setStats(data.data.stats);
        }

        // Handle pagination
        const meta = data.meta || data.pagination || {};
        setHasMore(
          meta.current_page < meta.last_page ||
          meta.currentPage < meta.lastPage ||
          false
        );
        setPage(pageNum);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [serviceId]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchReviews(page + 1, true);
    }
  }, [loading, hasMore, page, fetchReviews]);

  /**
   * Check if user can review a specific reservation
   * Calls the backend canReview endpoint
   * @param {number|string} reservationId - The reservation ID to check
   * @returns {Promise<object>} The eligibility result
   */
  const checkCanReview = useCallback(async (reservationId) => {
    if (!reservationId) {
      setCanReview(false);
      setAlreadyReviewed(false);
      return { canReview: false, alreadyReviewed: false };
    }

    setEligibilityLoading(true);

    try {
      const response = await fetch(
        `${apiUrl}reviews/can-review/${reservationId}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token()}`,
          },
        }
      );

      if (!response.ok) {
        // Handle 403/404 errors gracefully
        const errorData = await response.json().catch(() => ({}));
        console.warn("canReview check failed:", errorData.message || response.status);
        setCanReview(false);
        setAlreadyReviewed(false);
        return { canReview: false, alreadyReviewed: false, error: errorData.message };
      }

      const data = await response.json();

      setCanReview(data.can_review || false);
      setAlreadyReviewed(data.already_reviewed || false);

      return {
        canReview: data.can_review || false,
        alreadyReviewed: data.already_reviewed || false,
        reservationStatus: data.reservation_status,
      };
    } catch (err) {
      console.error("Error checking review eligibility:", err);
      setCanReview(false);
      setAlreadyReviewed(false);
      return { canReview: false, alreadyReviewed: false, error: err.message };
    } finally {
      setEligibilityLoading(false);
    }
  }, []);

  const submitReview = useCallback(
    async (reviewData) => {
      if (!serviceId) {
        throw new Error("Service ID is required");
      }

      const response = await fetch(`${apiUrl}reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({
          service_id: serviceId,
          ...reviewData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit review");
      }

      const result = await response.json();

      // Update eligibility state after successful submission
      setCanReview(false);
      setAlreadyReviewed(true);

      // Reset to page 1 and refetch
      setPage(1);
      await fetchReviews(1, false);

      return result;
    },
    [serviceId, fetchReviews]
  );

  useEffect(() => {
    if (serviceId) {
      fetchReviews(1, false);
    }
  }, [serviceId, fetchReviews]);

  return {
    reviews,
    stats,
    loading,
    hasMore,
    error,
    loadMore,
    submitReview,
    refetch: () => fetchReviews(1, false),
    // Review eligibility
    canReview,
    alreadyReviewed,
    eligibilityLoading,
    checkCanReview,
  };
};

export default useReviews;
