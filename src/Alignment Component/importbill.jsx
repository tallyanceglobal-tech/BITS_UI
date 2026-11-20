import React from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const ImportButton = () => {
  const handleExport = async () => {
    const wb = new ExcelJS.Workbook();
    wb.creator = "YourApp";

    const ws = wb.addWorksheet("ImportTemplate", {
      views: [{ state: "frozen", ySplit: 1 }]
    });

    const headers = [
      "Building Name",
      "Drawing No",
      "Drawing Received Date",
      "Target Date",
      "Mark No",
      "Mark Wgt",
      "Mark Qty",
      "Total Mark Weight",
      "Item No",
      "Section Code",
      "Section Name",
      "Width (Default: 1000)",
      "Length",
      "Section Weight",
      "Item Weight",
      "Item Qty",
      "Total Item Weight"
    ];

    ws.columns = headers.map(h => ({ header: h, width: 18 }));

    const headerRow = ws.getRow(1);
    headerRow.values = headers;
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };

    const pinkFill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFC0CB" }
    };

    const totalRows = 1000;

    for (let r = 2; r <= totalRows + 1; r++) {
      const row = ws.getRow(r);

      row.getCell(15).value = {
        formula: `IF(AND(ISNUMBER(L${r}),ISNUMBER(M${r}),ISNUMBER(N${r})),(L${r}/1000)*(M${r}/1000)*N${r},"")`
      };
      row.getCell(15).fill = pinkFill;

      row.getCell(17).value = {
        formula: `IF(AND(ISNUMBER(O${r}),ISNUMBER(P${r})),O${r}*P${r},"")`
      };
      row.getCell(17).fill = pinkFill;

      row.getCell(6).value = {
        formula: `IF(ISNUMBER(Q${r}),Q${r},"")`
      };
      row.getCell(6).fill = pinkFill;

      row.getCell(8).value = {
        formula: `IF(AND(ISNUMBER(F${r}),ISNUMBER(G${r})),F${r}*G${r},"")`
      };
      row.getCell(8).fill = pinkFill;

      row.commit();
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });

    saveAs(blob, "Import_Template_PinkAutoColumns.xlsx");
  };

  return (
    <button
      onClick={handleExport}
      style={{
        background: "#2563eb",
        color: "#fff",
        padding: "12px 28px",
        borderRadius: "10px",
        border: "none",
        fontSize: "16px",
        fontWeight: 600,
        cursor: "pointer"
      }}
    >
      📥 Import Excel Template
    </button>
  );
};

const MTRButton = () => {
  const handleExportMTR = async () => {
    const wb = new ExcelJS.Workbook();
    wb.creator = "YourApp";

    const ws = wb.addWorksheet("MTRSheet", {
      views: [{ state: "frozen", ySplit: 1 }]
    });

    const headers = [
      "Building Name",
      "Drawing No",
      "Mark No",
      "Each Mark Length",
      "Mark Qty",
      "Total Mark Length",
      "Item No",
      "Section Code",
      "Section Name",
      "Length mm",
      "Item Qty",
      "Total Length"
    ];

    ws.columns = headers.map(h => ({ header: h, width: 18 }));

    const headerRow = ws.getRow(1);
    headerRow.values = headers;
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };

    const pinkFill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFC0CB" }
    };

    const totalRows = 1000;

    for (let r = 2; r <= totalRows + 1; r++) {
      const row = ws.getRow(r);

      // L (12) Total Length = (Length mm / 1000) * Item Qty
      row.getCell(12).value = {
        formula: `IF(AND(ISNUMBER(J${r}),ISNUMBER(K${r})),(J${r}/1000)*K${r},"")`
      };
      row.getCell(12).fill = pinkFill;

      // D (4) Each Mark Length = Total Length (copy down from L)
      row.getCell(4).value = {
        formula: `IF(ISNUMBER(L${r}),L${r},"")`
      };
      row.getCell(4).fill = pinkFill;

      // F (6) Total Mark Length = Each Mark Length * Mark Qty
      row.getCell(6).value = {
        formula: `IF(AND(ISNUMBER(D${r}),ISNUMBER(E${r})),D${r}*E${r},"")`
      };
      row.getCell(6).fill = pinkFill;

      row.commit();
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });

    saveAs(blob, "MTR_Sheet_Template.xlsx");
  };

  return (
    <button
      onClick={handleExportMTR}
      style={{
        background: "#2563eb",
        color: "#fff",
        padding: "12px 28px",
        borderRadius: "10px",
        border: "none",
        fontSize: "16px",
        fontWeight: 600,
        cursor: "pointer"
      }}
    >
      📥 MTR Sheet
    </button>
  );
};

const ExportButtons = () => {
  return (
    <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
      <ImportButton />
      <MTRButton />
    </div>
  );
};

export default ExportButtons;