// utils/generateInvoicePDF.js
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

// Important : on doit indiquer où trouver les fonts (sinon police défectueuse)
pdfMake.vfs = pdfFonts.pdfMake.vfs;

export const generateInvoicePDF = (reservation) => {
  const {
    id,
    service = {},
    months = 1,
    f_price,
    price,
    created_at,
    status = "pending",
    user = {}, // si tu as les infos du client
  } = reservation;

  const totalPrice = parseFloat(f_price || price || 0).toFixed(2);
  const dateCreation = new Date(created_at).toLocaleDateString("fr-TN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const docDefinition = {
    pageSize: "A4",
    pageMargins: [40, 60, 40, 60],

    header: {
      text: "FACTURE - Location de logement",
      alignment: "center",
      margin: [0, 30, 0, 0],
      style: "header",
    },

    footer: (currentPage, pageCount) => ({
      text: `Page ${currentPage} sur ${pageCount} | Généré le ${new Date().toLocaleDateString("fr-FR")}`,
      alignment: "center",
      margin: [0, 20, 0, 0],
      fontSize: 9,
      color: "#666",
    }),

    content: [
      // Infos société / émetteur (à personnaliser)
      {
        columns: [
          {
            width: "50%",
            text: [
              { text: "Votre Agence Immobilière\n", bold: true, fontSize: 16 },
              "123 Rue de Tunis\n",
              "1000 Tunis, Tunisie\n",
              "Tél: +216 12 345 678\n",
              "Email: contact@agence.tn\n",
            ],
            margin: [0, 0, 0, 30],
          },
          {
            width: "50%",
            text: [
              { text: `Facture N° #${id}\n`, alignment: "right", bold: true, fontSize: 14 },
              { text: `Date: ${dateCreation}\n`, alignment: "right" },
              { text: `Statut: ${status.toUpperCase()}`, alignment: "right", color: status === "confirmed" ? "green" : "orange" },
            ],
            margin: [0, 0, 0, 30],
          },
        ],
      },

      // Client
      {
        text: "Facturé à :",
        style: "subheader",
        margin: [0, 0, 0, 8],
      },
      {
        text: [
          `${user?.name || "Client"}\n`,
          `${user?.email || "—"}`,
        ],
        margin: [0, 0, 0, 30],
      },

      // Tableau des détails
      {
        style: "tableExample",
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto", "auto"],
          body: [
            [
              { text: "Description", bold: true, fillColor: "#f0f0f0" },
              { text: "Durée", bold: true, fillColor: "#f0f0f0", alignment: "center" },
              { text: "Prix unitaire", bold: true, fillColor: "#f0f0f0", alignment: "right" },
              { text: "Total", bold: true, fillColor: "#f0f0f0", alignment: "right" },
            ],
            [
              `Location ${service.type || "logement"} : ${service.title || "—"}`,
              `${months} mois`,
              `${(totalPrice / months).toFixed(2)} DT`,
              `${totalPrice} DT`,
            ],
          ],
        },
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => "#aaa",
          vLineColor: () => "#aaa",
        },
        margin: [0, 0, 0, 30],
      },

      // Total final
      {
        columns: [
          { width: "*", text: "" },
          {
            width: "auto",
            table: {
              widths: ["auto", "auto"],
              body: [
                [{ text: "Montant total HT", bold: true }, { text: `${totalPrice} DT`, alignment: "right" }],
                [{ text: "TVA (0%)", bold: true }, { text: "0 DT", alignment: "right" }],
                [
                  { text: "TOTAL TTC", bold: true, fontSize: 14 },
                  { text: `${totalPrice} DT`, bold: true, fontSize: 14, alignment: "right" },
                ],
              ],
            },
            layout: "noBorders",
          },
        ],
      },

      // Mention légale
      {
        text: "Paiement sécurisé – Merci de votre confiance !",
        alignment: "center",
        margin: [0, 40, 0, 0],
        italics: true,
        color: "#555",
      },
    ],

    styles: {
      header: { fontSize: 22, bold: true, color: "#1e3a8a" },
      subheader: { fontSize: 14, bold: true, color: "#444" },
      tableExample: { margin: [0, 5, 0, 15] },
    },
  };

  pdfMake.createPdf(docDefinition).download(`facture_${id}_${service?.title?.slice(0, 20) || "location"}.pdf`);
}; 