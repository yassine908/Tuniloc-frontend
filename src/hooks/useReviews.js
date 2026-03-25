import { useState, useEffect, useCallback } from "react";
import { apiUrl, token } from "../components/common/http";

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
          throw new Error("Failed to fetch reviews");
        }

        const data = await response.json();

        if (append) {
          setReviews((prev) => [...prev, ...(data.data || [])]);
        } else {
          setReviews(data.data || []);
        }

        if (data.stats) {
          setStats(data.stats);
        }

        setHasMore(data.meta?.current_page < data.meta?.last_page);
        setPage(pageNum);
      } catch (err) {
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
  };
};

export default useReviews;
