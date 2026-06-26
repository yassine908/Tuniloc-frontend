import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@toast";
import { apiUrl, httpPost } from "../http";
import { useLanguage } from "../Language/LanguageContext";

const ServiceSharePanel = ({
  shareUrl,
  title,
  serviceId,
  previewImage = "",
  serviceType = "",
  location = "",
}) => {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const encodedUrl = encodeURIComponent(shareUrl);
  const shareMessage = t(
    `Decouvrez "${title}" sur TuniLoc`,
    `Discover "${title}" on TuniLoc`,
    `اكتشف "${title}" على توني لوك`
  );
  const encodedMessage = encodeURIComponent(shareMessage);
  const fbAppId = import.meta.env.VITE_FACEBOOK_APP_ID || "";
  const encodedRedirectUri = encodeURIComponent(shareUrl);
  const shareModalId = `share-modal-${serviceId || "service"}`;

  const typeLabel = useMemo(() => {
    const typeLabels = {
      apartment: t("Appartement", "Apartment", "شقة"),
      house: t("Maison", "House", "منزل"),
      villa: t("Villa", "Villa", "فيلا"),
    };

    return serviceType ? typeLabels[serviceType] || serviceType : "";
  }, [serviceType, t]);

  const previewDetails = [typeLabel, location].filter(Boolean).join(" · ");

  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodedMessage}%20${encodedUrl}`;
  const telegramShareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedMessage}`;
  const emailShareUrl = `mailto:?subject=${encodeURIComponent(
    t("Decouvrez ce service sur TuniLoc", "Check this service on TuniLoc", "اكتشف هذه الخدمة على توني لوك")
  )}&body=${encodeURIComponent(`${shareMessage}\n${shareUrl}`)}`;
  const smsShareUrl = `sms:?&body=${encodedMessage}%20${encodedUrl}`;
  const messengerDirectUrl = `https://www.facebook.com/dialog/send?app_id=${encodeURIComponent(fbAppId)}&link=${encodedUrl}&redirect_uri=${encodedRedirectUri}`;

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isModalOpen]);

  const trackShare = async (platform) => {
    if (!serviceId) return;

    try {
      await fetch(`${apiUrl}services/${serviceId}/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ platform }),
        keepalive: true,
      });
    } catch {
      // Tracking failure must never block share action.
    }
  };

  const copyText = async (textToCopy, silent = false) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = textToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }

      if (!silent) {
        toast.success(t("Lien copie avec succes.", "Link copied successfully.", "تم نسخ الرابط بنجاح."));
      }

      return true;
    } catch {
      toast.error(t("Impossible de copier le lien.", "Unable to copy the link.", "تعذر نسخ الرابط."));
      return false;
    }
  };

  const handleOpenExternalShare = (url, platform, sameWindow = false) => {
    trackShare(platform);

    if (sameWindow) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }

    setIsModalOpen(false);
  };

  const handleMessengerShare = async () => {
    trackShare("messenger");

    if (fbAppId) {
      window.open(messengerDirectUrl, "_blank", "noopener,noreferrer");
      setIsModalOpen(false);
      return;
    }

    const copied = await copyText(shareUrl, true);
    if (copied) {
      toast.info(
        t(
          "Lien copie. Collez-le dans Messenger.",
          "Link copied. Paste it in Messenger.",
          "تم نسخ الرابط. الصقه في ماسنجر."
        )
      );
    }
    window.open("https://www.messenger.com/", "_blank", "noopener,noreferrer");
    setIsModalOpen(false);
  };

  const handleInstagramShare = async () => {
    const shareData = { title: "TuniLoc", text: shareMessage, url: shareUrl };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        trackShare("instagram");
        setIsModalOpen(false);
        return; 
      }

      const copied = await copyText(shareUrl, true);
      if (copied) {
        trackShare("instagram");
        toast.info(
          t(
            "Lien copie. Collez-le dans votre story Instagram.",
            "Link copied. Paste it into your Instagram Story.",
            "تم نسخ الرابط. الصقه في قصة إنستغرام."
          )
        );
      }

      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
      setIsModalOpen(false);
    } catch {
      // User canceled share dialog or browser blocked sharing.
    }
  };

  const handleCopyLinkShare = async () => {
    const copied = await copyText(shareUrl);
    if (copied) {
      trackShare("copy_link");
      setIsModalOpen(false);
    }
  };

  const shareModal = isModalOpen
    ? createPortal(
        <div
          className="hdp-share-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${shareModalId}-title`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div className="hdp-share-modal" id={shareModalId}>
            <div className="hdp-share-modal-header">
              <h3 id={`${shareModalId}-title`}>
                {t("Partager ce service", "Share this service", "مشاركة هذه الخدمة")}
              </h3>
              <button
                type="button"
                className="hdp-share-modal-close"
                onClick={() => setIsModalOpen(false)}
                aria-label={t("Fermer", "Close", "اغلاق")}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <p className="hdp-share-modal-subtitle">
              {t(
                "Choisissez votre plateforme de partage.",
                "Choose your sharing platform.",
                "اختر منصة المشاركة المناسبة."
              )}
            </p>

            <div className="hdp-share-preview">
              {previewImage ? (
                <img src={previewImage} alt={title} className="hdp-share-preview-image" loading="lazy" />
              ) : (
                <div className="hdp-share-preview-fallback" aria-hidden="true">
                  <i className="bi bi-house-door" />
                </div>
              )}

              <div className="hdp-share-preview-meta">
                <p className="hdp-share-preview-title">{title}</p>
                <p className="hdp-share-preview-details">
                  {previewDetails || t("Annonce TuniLoc", "TuniLoc listing", "اعلان توني لوك")}
                </p>
              </div>
            </div>

            <div className="hdp-share-actions hdp-share-actions-modal">
              <button
                type="button"
                onClick={() => handleOpenExternalShare(facebookShareUrl, "facebook")}
                className="hdp-share-btn hdp-share-btn-facebook"
                aria-label={t("Facebook", "Facebook", "فيسبوك")}
              >
                <i className="bi bi-facebook" /> Facebook
              </button>

              <button
                type="button"
                onClick={handleInstagramShare}
                className="hdp-share-btn hdp-share-btn-instagram"
                aria-label={t("Instagram", "Instagram", "إنستغرام")}
              >
                <i className="bi bi-instagram" /> Instagram
              </button>

              <button
                type="button"
                onClick={handleMessengerShare}
                className="hdp-share-btn hdp-share-btn-messenger"
                aria-label={t("Messenger", "Messenger", "ماسنجر")}
              >
                <i className="bi bi-messenger" /> Messenger
              </button>

              <button
                type="button"
                onClick={() => handleOpenExternalShare(whatsappShareUrl, "whatsapp")}
                className="hdp-share-btn hdp-share-btn-whatsapp"
                aria-label={t("WhatsApp", "WhatsApp", "واتساب")}
              >
                <i className="bi bi-whatsapp" /> WhatsApp
              </button>

              <button
                type="button"
                onClick={() => handleOpenExternalShare(telegramShareUrl, "telegram")}
                className="hdp-share-btn hdp-share-btn-telegram"
                aria-label={t("Telegram", "Telegram", "تلغرام")}
              >
                <i className="bi bi-telegram" /> Telegram
              </button>

              <button
                type="button"
                onClick={handleCopyLinkShare}
                className="hdp-share-btn hdp-share-btn-copy"
                aria-label={t("Copier le lien", "Copy link", "نسخ الرابط")}
              >
                <i className="bi bi-link-45deg" /> {t("Copier le lien", "Copy link", "نسخ الرابط")}
              </button>

              <button
                type="button"
                onClick={() => handleOpenExternalShare(smsShareUrl, "messages", true)}
                className="hdp-share-btn hdp-share-btn-messages"
                aria-label={t("Messages", "Messages", "الرسائل")}
              >
                <i className="bi bi-chat-dots" /> {t("Messages", "Messages", "الرسائل")}
              </button>

              <button
                type="button"
                onClick={() => handleOpenExternalShare(emailShareUrl, "email", true)}
                className="hdp-share-btn hdp-share-btn-email"
                aria-label={t("E-mail", "Email", "البريد الالكتروني")}
              >
                <i className="bi bi-envelope" /> {t("E-mail", "Email", "البريد الالكتروني")}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className="hdp-share-card" aria-label={t("Partager ce service", "Share this service", "مشاركة هذه الخدمة")}>
      <button
        type="button"
        className="hdp-share-trigger"
        aria-haspopup="dialog"
        aria-controls={shareModalId}
        onClick={() => setIsModalOpen(true)}
      >
        <span>
          <i className="bi bi-share-fill" /> {t("Partager ce service", "Share this service", "مشاركة هذه الخدمة")}
        </span>
      </button>

      {shareModal}
    </div>
  );
};

export default ServiceSharePanel;
