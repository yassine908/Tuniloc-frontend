// utils/generateInvoicePDF.js
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts;

const PRIMARY = "#0A3D62";
const ACCENT = "#82CCDD";
const LIGHT_BG = "#F0F4F8";
const MUTED = "#6B7280";
const SUCCESS = "#059669";
const WARNING = "#D97706";

const STATUS_MAP = {
  confirmed: { label: "Confirmée", color: SUCCESS },
  completed: { label: "Complétée", color: SUCCESS },
  pending:   { label: "En attente", color: WARNING },
  cancelled: { label: "Annulée", color: "#DC2626" },
};

const translateType = (type) => {
  const t = { apartment: "Appartement", house: "Maison", villa: "Villa" };
  return t[type] || type || "Logement";
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-TN", { year: "numeric", month: "long", day: "numeric" }) : "—";

export const generateInvoicePDF = (reservation) => {
  const {
    id,
    service = {},
    months = 1,
    f_price,
    price,
    created_at,
    start_date,
    end_date,
    status = "pending",
    user = {},
    nom,
    email,
    telephone,
  } = reservation;

  const totalPrice = parseFloat(f_price || price || 0).toFixed(2);
  const unitPrice = (totalPrice / months).toFixed(2);
  const dateCreation = fmtDate(created_at);
  const dateDebut = fmtDate(start_date);
  const dateFin = fmtDate(end_date);
  const statusCfg = STATUS_MAP[status?.toLowerCase()] || STATUS_MAP.pending;

  const clientName = nom || user?.name || "Client";
  const clientEmail = email || user?.email || "—";
  const clientPhone = telephone || user?.telephone || "—";

  const invoiceNum = `TL-${String(id).padStart(6, "0")}`;

  // Build property info rows
  const propertyDetails = [
    ["Titre", service.title || "—"],
    ["Type de bien", translateType(service.type)],
    ["Localisation", service.localisation || "—"],
  ];
  if (service.rooms) propertyDetails.push(["Chambres", `${service.rooms}`]);
  if (service.bathrooms) propertyDetails.push(["Salles de bain", `${service.bathrooms}`]);
  if (service.surface) propertyDetails.push(["Superficie", `${service.surface} m²`]);
  if (service.floor) propertyDetails.push(["Étage", `${service.floor}`]);
  if (service.parking) propertyDetails.push(["Parking", "Inclus"]);
  if (service.wifi) propertyDetails.push(["WiFi", "Disponible"]);
  if (service.pool) propertyDetails.push(["Piscine", "Oui"]);

  const docDefinition = {
    pageSize: "A4",
    pageMargins: [40, 40, 40, 70],

    footer: (currentPage, pageCount) => ({
      stack: [
        {
          canvas: [{ type: "line", x1: 40, y1: 0, x2: 555, y2: 0, lineWidth: 0.5, lineColor: "#E2E8F0" }],
          margin: [0, 0, 0, 8],
        },
        {
          columns: [
            { text: "TuniLoc — Plateforme de location immobilière", fontSize: 7.5, color: MUTED, width: "*" },
            { text: `Page ${currentPage}/${pageCount}`, fontSize: 7.5, color: MUTED, alignment: "right", width: "auto" },
          ],
          margin: [40, 0, 40, 0],
        },
        {
          text: "Ce document est généré automatiquement et fait office de facture.",
          fontSize: 7, color: MUTED, alignment: "center", margin: [40, 4, 40, 0],
        },
      ],
    }),

    content: [
      // ═══════════════════════════════════════
      // HEADER — Logo / Agence + N° facture
      // ═══════════════════════════════════════
      {
        columns: [
          {
            width: "55%",
            stack: [
              { text: "TuniLoc", fontSize: 26, bold: true, color: PRIMARY },
              { text: "Plateforme de Location Immobilière", fontSize: 10, color: ACCENT, bold: true, margin: [0, 2, 0, 12] },
              { text: "123 Rue de Tunis, 1000 Tunis, Tunisie", fontSize: 9, color: MUTED },
              { text: "Tél : +216 92 037 668  |  Email : contact@tuniloc.tn", fontSize: 9, color: MUTED, margin: [0, 2, 0, 0] },
              { text: "Site : www.tuniloc.tn", fontSize: 9, color: MUTED, margin: [0, 2, 0, 0] },
            ],
          },
          {
            width: "45%",
            stack: [
              { text: "FACTURE", fontSize: 28, bold: true, color: PRIMARY, alignment: "right" },
              { text: invoiceNum, fontSize: 12, bold: true, color: ACCENT, alignment: "right", margin: [0, 4, 0, 8] },
              {
                table: {
                  widths: ["auto", "*"],
                  body: [
                    [
                      { text: "Date :", fontSize: 9, bold: true, color: MUTED, border: [false, false, false, false] },
                      { text: dateCreation, fontSize: 9, color: PRIMARY, alignment: "right", border: [false, false, false, false] },
                    ],
                    [
                      { text: "Statut :", fontSize: 9, bold: true, color: MUTED, border: [false, false, false, false] },
                      { text: statusCfg.label.toUpperCase(), fontSize: 9, bold: true, color: statusCfg.color, alignment: "right", border: [false, false, false, false] },
                    ],
                  ],
                },
                layout: "noBorders",
              },
            ],
          },
        ],
      },

      // Separator
      {
        canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: PRIMARY }],
        margin: [0, 16, 0, 20],
      },

      // ═══════════════════════════════════════
      // CLIENT + LOGEMENT INFO (two columns)
      // ═══════════════════════════════════════
      {
        columns: [
          {
            width: "50%",
            stack: [
              { text: "FACTURÉ À", fontSize: 8, bold: true, color: MUTED, letterSpacing: 1.5, margin: [0, 0, 0, 8] },
              {
                table: {
                  widths: ["*"],
                  body: [[
                    {
                      stack: [
                        { text: clientName, fontSize: 13, bold: true, color: PRIMARY },
                        { text: clientEmail, fontSize: 9.5, color: MUTED, margin: [0, 3, 0, 0] },
                        { text: clientPhone, fontSize: 9.5, color: MUTED, margin: [0, 2, 0, 0] },
                      ],
                      margin: [12, 10, 12, 10],
                    },
                  ]],
                },
                layout: {
                  hLineWidth: () => 1,
                  vLineWidth: () => 1,
                  hLineColor: () => "#E2E8F0",
                  vLineColor: () => "#E2E8F0",
                  fillColor: () => LIGHT_BG,
                },
              },
            ],
          },
          {
            width: "50%",
            stack: [
              { text: "PÉRIODE DE LOCATION", fontSize: 8, bold: true, color: MUTED, letterSpacing: 1.5, margin: [0, 0, 0, 8] },
              {
                table: {
                  widths: ["*"],
                  body: [[
                    {
                      stack: [
                        {
                          columns: [
                            { text: "Début :", fontSize: 9, bold: true, color: MUTED, width: "auto" },
                            { text: dateDebut, fontSize: 9.5, color: PRIMARY, alignment: "right", width: "*" },
                          ],
                        },
                        {
                          columns: [
                            { text: "Fin :", fontSize: 9, bold: true, color: MUTED, width: "auto" },
                            { text: dateFin, fontSize: 9.5, color: PRIMARY, alignment: "right", width: "*" },
                          ],
                          margin: [0, 3, 0, 0],
                        },
                        {
                          columns: [
                            { text: "Durée :", fontSize: 9, bold: true, color: MUTED, width: "auto" },
                            { text: `${months} mois`, fontSize: 9.5, bold: true, color: PRIMARY, alignment: "right", width: "*" },
                          ],
                          margin: [0, 3, 0, 0],
                        },
                      ],
                      margin: [12, 10, 12, 10],
                    },
                  ]],
                },
                layout: {
                  hLineWidth: () => 1,
                  vLineWidth: () => 1,
                  hLineColor: () => "#E2E8F0",
                  vLineColor: () => "#E2E8F0",
                  fillColor: () => LIGHT_BG,
                },
              },
            ],
          },
        ],
        columnGap: 20,
        margin: [0, 0, 0, 24],
      },

      // ═══════════════════════════════════════
      // PROPERTY DETAILS SECTION
      // ═══════════════════════════════════════
      { text: "DÉTAILS DU LOGEMENT", fontSize: 8, bold: true, color: MUTED, letterSpacing: 1.5, margin: [0, 0, 0, 8] },
      {
        table: {
          headerRows: 0,
          widths: [140, "*"],
          body: propertyDetails.map(([label, value], i) => [
            { text: label, fontSize: 9.5, bold: true, color: PRIMARY, margin: [10, 6, 6, 6], fillColor: i % 2 === 0 ? LIGHT_BG : "#FFFFFF" },
            { text: value, fontSize: 9.5, color: "#374151", margin: [6, 6, 10, 6], fillColor: i % 2 === 0 ? LIGHT_BG : "#FFFFFF" },
          ]),
        },
        layout: {
          hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
          vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length) ? 1 : 0,
          hLineColor: () => "#E2E8F0",
          vLineColor: () => "#E2E8F0",
        },
        margin: [0, 0, 0, 24],
      },

      // ═══════════════════════════════════════
      // BILLING TABLE
      // ═══════════════════════════════════════
      { text: "DÉTAILS DE FACTURATION", fontSize: 8, bold: true, color: MUTED, letterSpacing: 1.5, margin: [0, 0, 0, 8] },
      {
        table: {
          headerRows: 1,
          widths: ["*", 70, 90, 90],
          body: [
            [
              { text: "Description", fontSize: 9, bold: true, color: "#FFFFFF", fillColor: PRIMARY, margin: [10, 8, 6, 8] },
              { text: "Durée", fontSize: 9, bold: true, color: "#FFFFFF", fillColor: PRIMARY, alignment: "center", margin: [6, 8, 6, 8] },
              { text: "Prix / mois", fontSize: 9, bold: true, color: "#FFFFFF", fillColor: PRIMARY, alignment: "right", margin: [6, 8, 6, 8] },
              { text: "Total", fontSize: 9, bold: true, color: "#FFFFFF", fillColor: PRIMARY, alignment: "right", margin: [6, 8, 10, 8] },
            ],
            [
              {
                stack: [
                  { text: `Location — ${service.title || "Logement"}`, fontSize: 9.5, bold: true, color: PRIMARY },
                  { text: `${translateType(service.type)} · ${service.localisation || ""}`, fontSize: 8, color: MUTED, margin: [0, 2, 0, 0] },
                ],
                margin: [10, 8, 6, 8],
              },
              { text: `${months} mois`, fontSize: 9.5, alignment: "center", color: "#374151", margin: [6, 10, 6, 8] },
              { text: `${unitPrice} DT`, fontSize: 9.5, alignment: "right", color: "#374151", margin: [6, 10, 6, 8] },
              { text: `${totalPrice} DT`, fontSize: 9.5, bold: true, alignment: "right", color: PRIMARY, margin: [6, 10, 10, 8] },
            ],
          ],
        },
        layout: {
          hLineWidth: (i, node) => (i <= 1 || i === node.table.body.length) ? 1 : 0.5,
          vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length) ? 1 : 0,
          hLineColor: (i) => i <= 1 ? PRIMARY : "#E2E8F0",
          vLineColor: () => "#E2E8F0",
        },
        margin: [0, 0, 0, 16],
      },

      // ═══════════════════════════════════════
      // TOTALS BOX (right aligned)
      // ═══════════════════════════════════════
      {
        columns: [
          { width: "*", text: "" },
          {
            width: 220,
            table: {
              widths: ["*", 90],
              body: [
                [
                  { text: "Sous-total HT", fontSize: 9.5, color: MUTED, margin: [10, 6, 6, 6], border: [true, true, false, false] },
                  { text: `${totalPrice} DT`, fontSize: 9.5, alignment: "right", color: "#374151", margin: [6, 6, 10, 6], border: [false, true, true, false] },
                ],
                [
                  { text: "TVA (0%)", fontSize: 9.5, color: MUTED, margin: [10, 6, 6, 6], border: [true, false, false, false] },
                  { text: "0.00 DT", fontSize: 9.5, alignment: "right", color: "#374151", margin: [6, 6, 10, 6], border: [false, false, true, false] },
                ],
                [
                  { text: "TOTAL TTC", fontSize: 12, bold: true, color: "#FFFFFF", fillColor: PRIMARY, margin: [10, 10, 6, 10] },
                  { text: `${totalPrice} DT`, fontSize: 12, bold: true, color: "#FFFFFF", fillColor: PRIMARY, alignment: "right", margin: [6, 10, 10, 10] },
                ],
              ],
            },
            layout: {
              hLineWidth: (i, node) => (i === 0 || i === node.table.body.length || i === node.table.body.length - 1) ? 1 : 0.5,
              vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length) ? 1 : 0,
              hLineColor: (i, node) => i >= node.table.body.length - 1 ? PRIMARY : "#E2E8F0",
              vLineColor: (i, node) => {
                if (i === 0 || i === node.table.widths.length) return "#E2E8F0";
                return "transparent";
              },
            },
          },
        ],
        margin: [0, 0, 0, 30],
      },

      // ═══════════════════════════════════════
      // FOOTER NOTE
      // ═══════════════════════════════════════
      {
        table: {
          widths: ["*"],
          body: [[
            {
              stack: [
                { text: "Merci pour votre confiance !", fontSize: 11, bold: true, color: PRIMARY, alignment: "center" },
                { text: "Pour toute question concernant cette facture, contactez-nous à contact@tuniloc.tn ou au +216 92 037 668.", fontSize: 8.5, color: MUTED, alignment: "center", margin: [0, 4, 0, 0] },
              ],
              margin: [16, 14, 16, 14],
            },
          ]],
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => "#E2E8F0",
          vLineColor: () => "#E2E8F0",
          fillColor: () => LIGHT_BG,
        },
      },
    ],
  };

  pdfMake.createPdf(docDefinition).download(`Facture_${invoiceNum}_${(service?.title || "location").replace(/[^a-zA-Z0-9àâéèêëïîôùûüç\s-]/gi, "").slice(0, 30).trim()}.pdf`);
}; 